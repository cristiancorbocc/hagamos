// Control de seguridad antes de publicar (skill pre-deploy-security-gate). Sin dependencias: no suma riesgo propio.
//
//   npm run seguridad                 → secretos + cabeceras + security.txt + npm audit (necesita red)
//   npm run seguridad -- --sin-red    → lo mismo sin npm audit (para el check local)
//   npm run seguridad -- --prod       → además compara las cabeceras reales de www.chehagamos.com
//   npm run seguridad -- --historial  → además busca secretos en TODO el historial de git (todas las ramas)
//
// Sale con código 1 si algo bloquea. Nunca imprime un secreto entero: solo archivo, línea y tipo.
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { createInterface } from 'node:readline';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

/** Patrones de secretos conocidos (formato de cada proveedor). */
export const SECRET_PATTERNS = [
  ['Google API key', /AIza[0-9A-Za-z_-]{35}/],
  ['Clave privada', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ['Cuenta de servicio de Google', /"private_key"\s*:/],
  ['Token de GitHub', /\b(ghp_[A-Za-z0-9]{36}|github_pat_[A-Za-z0-9_]{40,}|gh[ousr]_[A-Za-z0-9]{36})\b/],
  ['Clave de OpenAI/Anthropic', /\bsk-(ant-)?[A-Za-z0-9_-]{20,}/],
  ['Token de Slack', /\bxox[baprs]-[A-Za-z0-9-]{10,}/],
  ['Clave de AWS', /\bAKIA[0-9A-Z]{16}\b/],
  ['Token de Meta', /\bEAA[A-Za-z0-9]{60,}/],
  ['Token OAuth de Google', /\bya29\.[A-Za-z0-9_-]{20,}|\b1\/\/0[A-Za-z0-9_-]{30,}/],
  ['Token de TikTok', /\b(act|rft)\.[A-Za-z0-9]{30,}/],
  // Los tokens de TikTok para empresas no tienen prefijo propio: se frena el valor pegado al lado de su nombre.
  ['Clave de TikTok para empresas', /TIKTOK_EMPRESA_(SECRET|REFRESH_TOKEN)\s*[=:]\s*["']?[A-Za-z0-9._~-]{16,}/],
  ['Clave de Firecrawl', /\bfc-[a-f0-9]{32}\b/],
  ['Token de acceso de X', /\b\d{6,20}-[A-Za-z0-9]{35,50}\b/],
  ['Token de Pinterest', /\bpin[ar][._][A-Za-z0-9._-]{30,}/],
];

/**
 * `.env.example` es la única excepción a FORBIDDEN_FILES: lista los nombres de las claves para el que arma el .env, y
 * solo pasa si todas están vacías (KEY= sin nada). Con un valor cargado, es un secreto más.
 */
export const envExampleProblems = (text) =>
  text
    .split(/\r?\n/)
    .map((l, i) => ({ l: l.trim(), i: i + 1 }))
    .filter(({ l }) => l && !l.startsWith('#') && !/^[A-Z][A-Z0-9_]*=$/.test(l))
    .map(({ l, i }) => `línea ${i}: "${l.split('=')[0]}" tiene que quedar vacía (KEY=)`);
/** Archivos que pueden traer secretos y nunca se suben. */
/** Archivos que pueden traer secretos y nunca se suben. */
export const FORBIDDEN_FILES = /(^|\/)(\.env(\.[\w-]+)?|.*\.pem|.*\.p12|id_rsa|credentials\.json|.*service[-_]?account.*\.json|che-hagamos-.*\.json)$/i;

export function findSecrets(text) {
  const out = [];
  text.split('\n').forEach((line, i) => {
    for (const [name, re] of SECRET_PATTERNS) if (re.test(line)) out.push({ line: i + 1, name });
  });
  return out;
}

/** Problemas de las cabeceras (texto de _headers o cabeceras HTTP ya unidas como "nombre: valor"). */
export function headerProblems(text, { hsts = false } = {}) {
  const h = text.toLowerCase();
  const p = [];
  const csp = /content-security-policy:\s*([^\n]+)/.exec(h)?.[1] ?? '';
  if (!csp) p.push('falta Content-Security-Policy');
  else {
    const script = /script-src([^;]*)/.exec(csp)?.[1] ?? /default-src([^;]*)/.exec(csp)?.[1] ?? '';
    if (/'unsafe-inline'|'unsafe-eval'|\*(?![.\w])/.test(script)) p.push(`script-src permite código inyectado (${script.trim()})`);
    if (!/object-src 'none'/.test(csp)) p.push("CSP sin object-src 'none'");
    if (!/frame-ancestors 'none'|frame-ancestors 'self'/.test(csp)) p.push('CSP sin frame-ancestors');
    if (!/base-uri 'self'|base-uri 'none'/.test(csp)) p.push('CSP sin base-uri');
  }
  if (!/x-content-type-options:\s*nosniff/.test(h)) p.push('falta X-Content-Type-Options: nosniff');
  if (!/x-frame-options:\s*(deny|sameorigin)/.test(h)) p.push('falta X-Frame-Options');
  if (!/referrer-policy:/.test(h)) p.push('falta Referrer-Policy');
  if (!/permissions-policy:[^\n]*camera=\(\)[^\n]*microphone=\(\)/.test(h)) p.push('Permissions-Policy no bloquea cámara y micrófono');
  if (hsts && !/strict-transport-security:\s*max-age=\d{7,}/.test(h)) p.push('falta HSTS (max-age de al menos 6 meses)');
  return p;
}

/** Problemas de un security.txt (RFC 9116): Contact y Expires obligatorios, Expires futuro y a menos de un año. */
export function securityTxtProblems(text, now = new Date()) {
  const p = [];
  if (!/^Contact:\s*(mailto:|https:)\S+/m.test(text)) p.push('security.txt sin Contact (mailto: o https:)');
  const exp = /^Expires:\s*(\S+)/m.exec(text)?.[1];
  if (!exp) p.push('security.txt sin Expires');
  else {
    const t = Date.parse(exp);
    if (Number.isNaN(t)) p.push('Expires no es una fecha');
    else if (t <= now.getTime()) p.push('security.txt vencido');
    else if (t - now.getTime() > 366 * 86400000) p.push('Expires a más de un año (RFC 9116 recomienda menos)');
  }
  return p;
}

/**
 * Problemas de un workflow de GitHub Actions: sin `permissions:` arriba (hereda los permisos por defecto del repo),
 * `pull_request_target`/`workflow_run` (corren código ajeno con secretos) y datos del evento interpolados en el YAML
 * (inyección de comandos con un título de PR o de issue).
 */
export function workflowProblems(text) {
  const p = [];
  if (!/^permissions:/m.test(text)) p.push('sin bloque permissions: arriba (poné contents: read y subí solo lo que haga falta)');
  if (/^\s*(pull_request_target|workflow_run):/m.test(text)) p.push('trigger pull_request_target/workflow_run');
  if (/permissions:\s*write-all/.test(text)) p.push('permissions: write-all');
  if (/skills\/watch\b|watch\.mjs/.test(text)) p.push('usa la skill watch, que es solo para sesiones locales (decisión del 06/12/2026)');
  const n = text.split(/\r?\n/).filter((l) => /\$\{\{\s*github\.(event|head_ref)/.test(l)).length;
  if (n) p.push(`datos del evento interpolados (${n} línea/s): pasalos por env:`);
  return p;
}

/** Secretos en los parches de todo el historial. Saltea los tests y este archivo (traen patrones de ejemplo). */
export function historySecrets(lines, st = { file: '', commit: '' }) {
  const out = new Set();
  for (const line of lines) {
    if (line.startsWith('commit ')) st.commit = line.slice(7, 14);
    else if (line.startsWith('+++ b/')) st.file = line.slice(6);
    else if (line.startsWith('+') && !/\.test\.[jt]sx?$|scripts\/security\/gate\.mjs$/.test(st.file))
      for (const s of findSecrets(line.slice(1))) out.add(`${st.commit} ${st.file} (${s.name})`);
  }
  return [...out];
}

const walk = (dir) => readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? walk(join(dir, f)) : [join(dir, f)]));

if (process.argv[1]?.endsWith('gate.mjs')) {
  const args = process.argv.slice(2);
  const block = [];
  const warn = [];

  // 1) Secretos en lo que está en git y en lo que se publica (dist/).
  const tracked = execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' }).split('\0').filter(Boolean);
  for (const f of tracked) {
    if (/(^|\/)\.env\.example$/.test(f)) for (const pr of envExampleProblems(readFileSync(f, 'utf8'))) block.push(`${f}, ${pr}`);
    else if (FORBIDDEN_FILES.test(f)) block.push(`archivo que no se sube: ${f}`);
  }
  const files = [...tracked.filter((f) => !/package-lock\.json$|\.(png|jpe?g|webp|mp4|mp3|woff2?|ttf|ico|pdf|zip)$/i.test(f)), ...(existsSync('dist') ? walk('dist').filter((f) => /\.(html|js|txt|json|xml|md|css)$/.test(f)) : [])];
  for (const f of files) {
    if (!existsSync(f)) continue;
    for (const s of findSecrets(readFileSync(f, 'utf8'))) block.push(`posible secreto (${s.name}) en ${f}:${s.line}`);
  }

  // 1b) Workflows de GitHub Actions: permisos declarados y sin triggers riesgosos.
  for (const f of tracked.filter((t) => /^\.github\/workflows\/.+\.ya?ml$/.test(t)))
    for (const p of workflowProblems(readFileSync(f, 'utf8'))) block.push(`${f}: ${p}`);

  // 1c) Historial completo de git (solo con --historial: tarda).
  if (args.includes('--historial')) {
    // En streaming: con videos e imágenes el historial pesa más de 1 GB (los binarios no se leen).
    const git = spawn('git', ['log', '--all', '-p', '--no-color', '--format=commit %H']);
    const st = { file: '', commit: '' };
    const found = new Set();
    for await (const line of createInterface({ input: git.stdout, crlfDelay: Infinity })) for (const h of historySecrets([line], st)) found.add(h);
    for (const h of found) block.push(`posible secreto en el historial: ${h}`);
    if (!found.size) console.log('historial: ningún secreto en ningún commit de ninguna rama');
  }

  // 2) Cabeceras que publica Cloudflare Pages (dist/_headers).
  if (existsSync('dist/_headers')) for (const p of headerProblems(readFileSync('dist/_headers', 'utf8'), { hsts: /strict-transport-security/i.test(readFileSync('dist/_headers', 'utf8')) })) block.push(`_headers: ${p}`);
  else warn.push('no hay dist/_headers (corré npm run build antes)');

  // 3) security.txt (RFC 9116), si ya existe.
  const sec = 'dist/.well-known/security.txt';
  if (existsSync(sec)) for (const p of securityTxtProblems(readFileSync(sec, 'utf8'))) block.push(p);
  else warn.push('todavía no hay /.well-known/security.txt');

  // 4) Dependencias con vulnerabilidades altas o críticas (necesita red).
  if (!args.includes('--sin-red')) {
    const r = spawnSync('npm audit --audit-level=high --json', { encoding: 'utf8', shell: true });
    try {
      const v = JSON.parse(r.stdout).metadata.vulnerabilities;
      if (v.high + v.critical > 0) block.push(`npm audit: ${v.critical} críticas y ${v.high} altas (npm audit fix)`);
      else if (v.moderate) warn.push(`npm audit: ${v.moderate} moderadas`);
    } catch {
      warn.push('npm audit no respondió (¿sin red?)');
    }
  }

  // 5) Cabeceras reales en producción.
  if (args.includes('--prod')) {
    const res = await fetch('https://www.chehagamos.com/', { method: 'HEAD' });
    const text = [...res.headers].map(([k, v]) => `${k}: ${v}`).join('\n');
    for (const p of headerProblems(text, { hsts: true })) warn.push(`producción: ${p}`);
  }

  for (const w of warn) console.log(`aviso: ${w}`);
  if (block.length) {
    for (const b of block) console.error(`✗ ${b}`);
    process.exit(1);
  }
  console.log(`ok seguridad: ${files.length} archivos sin secretos, cabeceras en regla${args.includes('--sin-red') ? '' : ', dependencias sin fallas altas'}`);
}
