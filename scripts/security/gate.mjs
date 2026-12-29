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
  // Pegado a una palabra con guion y todo en minúscula es una dirección web, no una clave (28/12/2026: «…-kilo-sk-nit-de-llum-y-…»).
  ['Clave de OpenAI/Anthropic', /(?<![a-z0-9]-)\bsk-(ant-)?[A-Za-z0-9_-]{20,}|\bsk-(?=[A-Za-z0-9_-]*[A-Z])[A-Za-z0-9_-]{20,}/],
  ['Token de Slack', /\bxox[baprs]-[A-Za-z0-9-]{10,}/],
  ['Clave de AWS', /\bAKIA[0-9A-Z]{16}\b/],
  ['Token de Meta', /\bEAA[A-Za-z0-9]{60,}/],
  ['Token OAuth de Google', /\bya29\.[A-Za-z0-9_-]{20,}|\b1\/\/0[A-Za-z0-9_-]{30,}/],
  ['Token de TikTok', /\b(act|rft)\.[A-Za-z0-9]{30,}/],
  // Los tokens de TikTok para empresas no tienen prefijo propio: se frena el valor pegado al lado de su nombre.
  ['Clave de TikTok para empresas', /TIKTOK_EMPRESA_(SECRET|REFRESH_TOKEN)\s*[=:]\s*["']?[A-Za-z0-9._~-]{16,}/],
  // Claves sin prefijo propio: se frena el valor pegado al lado de su nombre (no ${{ secrets.X }} ni $X).
  ['Clave de los robots junto a su nombre', /\b(CLOUDFLARE_API_TOKEN|GH_SECRETS_TOKEN|FB_TOKEN|YT_REFRESH_TOKEN|THREADS_ACCESS_TOKEN|PINTEREST_REFRESH_TOKEN|PINTEREST_APP_SECRET|TIKTOK_REFRESH_TOKEN|TIKTOK_CLIENT_SECRET|PASAPORCHE_GOOGLE_CLIENT_SECRET|BING_WEBMASTER_API_KEY)\s*[=:]\s*["']?[A-Za-z0-9._~-]{20,}/],
  ['Clave de Firecrawl', /\bfc-[a-f0-9]{32}\b/],
  ['Token de acceso de X', /\b\d{6,20}-[A-Za-z0-9]{35,50}\b/],
  ['Token de Pinterest', /\bpin[ar][._][A-Za-z0-9._-]{30,}/],
  // Formatos que el proyecto usa y el control no veía (auditoría SEG-04, 10/12/2026).
  ['Token de Instagram', /\bIGAA[A-Za-z0-9_-]{40,}/],
  ['Secreto de cliente de Google', /\bGOCSPX-[A-Za-z0-9_-]{20,}/],
  ['Clave de Pixabay', /\b\d{6,10}-[0-9a-f]{32}\b/],
  ['Contraseña de aplicación de Gmail', /GMAIL_APP_PASSWORD\s*[=:]\s*["']?[a-z]{4} ?[a-z]{4} ?[a-z]{4} ?[a-z]{4}\b/],
];

/**
 * `.env.example` es la única excepción a FORBIDDEN_FILES: lista los nombres de las claves para el que arma el .env, y
 * solo pasa si todas están vacías (KEY= sin nada). Con un valor cargado, es un secreto más.
 * @param {any} text
 */
export const envExampleProblems = (text) =>
  text
    .split(/\r?\n/)
    .map((/** @type {any} */ l, /** @type {any} */ i) => ({ l: l.trim(), i: i + 1 }))
    .filter(({ l }) => l && !l.startsWith('#') && !/^[A-Z][A-Z0-9_]*=$/.test(l))
    .map(({ l, i }) => `línea ${i}: "${l.split('=')[0]}" tiene que quedar vacía (KEY=)`);
/**
 * Archivos que pueden traer secretos y nunca se suben. `client_secret*.json` y `token.json` son los del OAuth de
 * YouTube y Google (SEG-04).
 */
export const FORBIDDEN_FILES = /(^|\/)(\.env(\.[\w-]+)?|.*\.pem|.*\.p12|id_rsa|credentials\.json|client_secret.*\.json|token\.json|.*service[-_]?account.*\.json|che-hagamos-.*\.json)$/i;

/**
 * @param {any} text
 */
export function findSecrets(text) {
  const out = [];
  text.split('\n').forEach((/** @type {any} */ line, /** @type {any} */ i) => {
    for (const [name, re] of SECRET_PATTERNS) if (re.test(line)) out.push({ line: i + 1, name });
  });
  return out;
}

/** Problemas de las cabeceras (texto de _headers o cabeceras HTTP ya unidas como "nombre: valor").
 * @param {any} text
 * @param {Record<string, any>} opts
 */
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

/** Problemas de un security.txt (RFC 9116): Contact y Expires obligatorios, Expires futuro y a menos de un año.
 * @param {any} text
 * @param {any} [now]
 */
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
 * Pasos de un workflow (el texto de cada `- …` de cada `steps:`). Alcanza con el YAML de este repo: sangría pareja,
 * un paso por guion.
 * @param {any} text
 */
export function pasosDeWorkflow(text) {
  const pasos = [];
  let sangria = null;
  let actual = null;
  const cerrar = () => {
    if (actual) pasos.push(actual.join('\n'));
    actual = null;
  };
  for (const linea of text.split(/\r?\n/)) {
    const steps = /^(\s*)steps:\s*$/.exec(linea);
    if (steps) {
      cerrar();
      sangria = steps[1].length + 2;
      continue;
    }
    if (sangria === null) continue;
    const ind = linea.search(/\S/);
    if (ind === -1 || linea.trimStart().startsWith('#')) {
      actual?.push(linea);
      continue;
    }
    if (ind === sangria && linea.slice(ind).startsWith('- ')) {
      cerrar();
      actual = [linea];
    } else if (ind < sangria) {
      cerrar();
      sangria = null;
    } else actual?.push(linea);
  }
  cerrar();
  return pasos;
}

/** Bloques `env:` a nivel del workflow o de un job (sangría 0 o 4 en este repo), con sus líneas.
 * @param {any} text
 */
function envDeJobOWorkflow(text) {
  const lineas = text.split(/\r?\n/);
  const out = [];
  lineas.forEach((/** @type {any} */ l, /** @type {any} */ i) => {
    const m = /^( {0}| {4})env:\s*$/.exec(l);
    if (!m) return;
    const bloque = [];
    for (let j = i + 1; j < lineas.length; j++) {
      const ind = lineas[j].search(/\S/);
      if (ind !== -1 && ind <= m[1].length) break;
      bloque.push(lineas[j]);
    }
    out.push(bloque.join('\n'));
  });
  return out;
}

const TOKEN_DE_ACTIONS = /\$\{\{\s*(github\.token|secrets\.GITHUB_TOKEN)\s*\}\}/;
// apt-get queda afuera: son paquetes firmados de Ubuntu, no de npm ni PyPI.
const INSTALA_DE_TERCEROS = /\b(npm (ci|install|i)\b|npx |pip3? install)/;

/**
 * Paquetes de un `pip install` sin versión fija (`==`). Los `-r archivo` se revisan con `leer(archivo)`: cada
 * requisito tiene que ir con `==` (mejor con --hash).
 * @param {any} text
 * @param {any} [leer]
 */
export function pipSinVersion(text, leer = () => null) {
  const out = [];
  const conValor = new Set(['-r', '--requirement', '-c', '--constraint', '-i', '--index-url', '--extra-index-url', '-f', '--find-links', '-t', '--target', '--prefix', '--root']);
  for (const linea of text.split(/\r?\n/)) {
    const m = /\bpip3? install\b(.*)$/.exec(linea);
    if (!m) continue;
    const args = m[1].split(/\s*(?:\|\||&&|;|\||>|#)/)[0].trim().split(/\s+/).filter(Boolean);
    for (let i = 0; i < args.length; i++) {
      const a = args[i];
      if (conValor.has(a)) {
        if (a === '-r' || a === '--requirement') {
          const archivo = args[i + 1];
          const texto = leer(archivo);
          if (texto === null) out.push(`${archivo} (no se pudo leer)`);
          else
            for (const req of texto.replace(/\\\r?\n/g, ' ').split(/\r?\n/).map((/** @type {any} */ r) => r.split('#')[0].trim()).filter(Boolean))
              if (!/^[A-Za-z0-9_.[\]-]+==[^\s;]+/.test(req)) out.push(`${archivo}: ${req.split(/\s/)[0]}`);
        }
        i++;
      } else if (!a.startsWith('-') && !/==/.test(a)) out.push(a);
    }
  }
  return out;
}

/**
 * Problemas de un workflow de GitHub Actions: sin `permissions:` arriba (hereda los permisos por defecto del repo),
 * `pull_request_target`/`workflow_run` (corren código ajeno con secretos) y datos del evento interpolados en el YAML
 * (inyección de comandos con un título de PR o de issue). Desde el 10/12/2026 (auditoría SEG-02), además: checkouts
 * sin `persist-credentials: false` (el token queda en .git/config para todos los pasos), el token de Actions en el
 * env del job o en un paso que instala paquetes de terceros, y `pip install` sin versión fija. `leer(ruta)` da el texto
 * de los `-r requirements` (null si no existe).
 * @param {any} text
 * @param {Record<string, any>} opts
 */
export function workflowProblems(text, { leer = () => null } = {}) {
  const p = [];
  if (!/^permissions:/m.test(text)) p.push('sin bloque permissions: arriba (poné contents: read y subí solo lo que haga falta)');
  if (/^\s*(pull_request_target|workflow_run):/m.test(text)) p.push('trigger pull_request_target/workflow_run');
  if (/permissions:\s*write-all/.test(text)) p.push('permissions: write-all');
  if (/skills\/watch\b|watch\.mjs/.test(text)) p.push('usa la skill watch, que es solo para sesiones locales (decisión del 06/12/2026)');
  const n = text.split(/\r?\n/).filter((/** @type {any} */ l) => /\$\{\{\s*github\.(event|head_ref)/.test(l)).length;
  if (n) p.push(`datos del evento interpolados (${n} línea/s): pasalos por env:`);
  for (const paso of pasosDeWorkflow(text)) {
    const nombre = /name:\s*(.+)/.exec(paso)?.[1]?.trim() ?? /uses:\s*(\S+)/.exec(paso)?.[1] ?? paso.trim().split('\n')[0];
    const us = /^\s*(?:-\s*)?uses:\s*([^\s#]+)/m.exec(paso)?.[1];
    if (us && !us.startsWith('./') && !/@[0-9a-f]{40}$/.test(us)) p.push(`acción de terceros sin fijar por SHA de 40 caracteres: ${us}`);
    if (/uses:\s*actions\/checkout@/.test(paso) && !/persist-credentials:\s*false/.test(paso))
      p.push(`checkout sin persist-credentials: false (el token queda en .git/config para todos los pasos): ${nombre}`);
    if (TOKEN_DE_ACTIONS.test(paso) && INSTALA_DE_TERCEROS.test(paso.replace(/^\s*#.*$/gm, '')))
      p.push(`el paso "${nombre}" tiene el token de Actions y también instala o corre paquetes de terceros: separalos`);
  }
  if (envDeJobOWorkflow(text).some((b) => TOKEN_DE_ACTIONS.test(b) || /\$\{\{\s*secrets\./.test(b)))
    p.push('token o secreto en el env del job o del workflow: pasalo solo al paso que lo usa');
  const pip = pipSinVersion(text.replace(/^\s*#.*$/gm, ''), leer);
  if (pip.length) p.push(`pip install sin versión fija: ${[...new Set(pip)].join(', ')}`);
  return p;
}

/** Secretos en los parches de todo el historial. Saltea los tests y este archivo (traen patrones de ejemplo).
 * @param {any} lines
 * @param {any} [st]
 */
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

/**
 * @param {any} dir
 */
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
  const files = [...tracked.filter((f) => !/package-lock\.json$|\.(png|jpe?g|webp|mp4|mp3|woff2?|ttf|ico|pdf|zip)$/i.test(f)), ...(existsSync('dist') ? walk('dist').filter((/** @type {any} */ f) => /\.(html|js|txt|json|xml|md|css)$/.test(f)) : [])];
  for (const f of files) {
    if (!existsSync(f)) continue;
    for (const s of findSecrets(readFileSync(f, 'utf8'))) block.push(`posible secreto (${s.name}) en ${f}:${s.line}`);
  }

  // 1b) Workflows de GitHub Actions: permisos declarados y sin triggers riesgosos.
  const leer = (/** @type {any} */ ruta) => (ruta && existsSync(ruta) ? readFileSync(ruta, 'utf8') : null);
  for (const f of tracked.filter((t) => /^\.github\/workflows\/.+\.ya?ml$/.test(t)))
    for (const p of workflowProblems(readFileSync(f, 'utf8'), { leer })) block.push(`${f}: ${p}`);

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

  // 4) Dependencias con vulnerabilidades altas o críticas (necesita red). Remotion tiene su propio lockfile y se
  //    audita aparte (auditoría SEG-04, 10/12/2026: la alerta de ws entró por remotion/package-lock.json).
  if (!args.includes('--sin-red')) {
    for (const dir of ['.', 'remotion']) {
      if (!existsSync(`${dir}/package-lock.json`)) continue;
      const raiz = dir === '.';
      const donde = raiz ? 'npm audit' : `npm audit (${dir}/)`;
      const r = spawnSync(`npm audit --audit-level=high --json${raiz ? '' : ` --prefix ${dir}`}`, { encoding: 'utf8', shell: true });
      try {
        const v = JSON.parse(r.stdout).metadata.vulnerabilities;
        const arreglo = raiz ? 'npm audit fix' : 'subí todos los paquetes de Remotion juntos a la última versión';
        if (v.high + v.critical > 0) block.push(`${donde}: ${v.critical} críticas y ${v.high} altas (${arreglo})`);
        else if (v.moderate) warn.push(`${donde}: ${v.moderate} moderadas`);
      } catch {
        warn.push(`${donde} no respondió (¿sin red?)`);
      }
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
