// Subida del sitio a Cloudflare Pages desde GitHub (dueño, 10/12/2026: «Avancemos con tu recomendación»).
//
// Por qué: Cloudflare Free arma el sitio hasta 500 veces por mes, y del 1 al 9/12 hubo 661 commits que disparaban una
// construcción. Pasado el tope, el sitio queda congelado y las redes se quedan sin sus placas y videos (Instagram los
// baja del sitio). Ahora GitHub arma el sitio (gratis, porque el repo es público) y lo sube ya armado con Wrangler al
// MISMO proyecto ("Direct Upload"). Eso no es una construcción de Cloudflare.
//
// El cambio no deja ningún rato sin publicar:
//   - Mientras la construcción automática de Cloudflare siga prendida, acá se sube solo una vista previa
//     (https://subida-directa.hagamos.pages.dev), para probar sin tocar el sitio.
//   - Cuando el dueño la apaga (Settings → Build → Branch control), la corrida siguiente ya sube a producción. Lo decide
//     la configuración del proyecto en Cloudflare, no un cambio en el repo.
//
// Los robots suben a main con el token de Actions, y lo que se sube así no dispara otros flujos de GitHub. Por eso,
// después de guardar algo que se tiene que ver en el sitio (placas, videos, agenda), piden la subida con `avisar`
// (repository_dispatch "subir-sitio"). Además, cada 30 minutos una revisión sube si en main hay un commit sin
// [skip ci] que todavía no está en el aire.
//
//   node scripts/subida/cloudflare.mjs decidir            → en el workflow: ¿subir?, ¿a producción o a la vista previa?
//   node scripts/subida/cloudflare.mjs huella             → dist/version.json con el commit que se sube
//   node scripts/subida/cloudflare.mjs comprobar <base>   → después de subir: version.json, portada, agenda y /ig
//   node scripts/subida/cloudflare.mjs avisar <quién>     → desde un robot: pide la subida (nunca falla)
import { execFileSync } from 'node:child_process';
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';

/** Proyecto de Cloudflare Pages (hagamos.pages.dev; dominio propio www.chehagamos.com). */
export const PROYECTO = 'hagamos';
/** Rama de las vistas previas de prueba: https://subida-directa.hagamos.pages.dev */
export const RAMA_PRUEBA = 'subida-directa';
/** Sitio en el aire (el mismo de src/config/site.ts). */
export const SITIO = 'https://www.chehagamos.com';
/** Evento con el que un robot pide la subida (repository_dispatch). */
export const EVENTO = 'subir-sitio';
/**
 * Marcas con las que GitHub y Cloudflare saltean un commit. Las buscan en TODO el mensaje, también en el cuerpo: un
 * commit que solo NOMBRA la marca al explicar algo tampoco dispara nada (pasó con 889ab752, el 10/12/2026). Por eso acá
 * también se mira el mensaje entero.
 */
export const SALTEAR = /\[(skip ci|ci skip|no ci|skip actions|actions skip)\]/i;

/** ¿Alguno de estos mensajes de commit pide que se publique? */
export const pideDeploy = (mensajes) => mensajes.some((m) => !SALTEAR.test(String(m)));

/**
 * ¿Cloudflare sigue armando producción solo con cada push? true o false; null si la respuesta no lo dice.
 * Un proyecto sin `source` es de subida directa: no arma nada.
 */
export function construyeCloudflare(proyecto) {
  if (!proyecto) return null;
  if (!proyecto.source) return false;
  const c = proyecto.source.config;
  if (!c) return null;
  return c.deployments_enabled !== false && c.production_deployments_enabled !== false;
}

/** Commit de lo que está en el aire (el último deploy de producción), o null. */
export const commitEnElAire = (proyecto) => proyecto?.canonical_deployment?.deployment_trigger?.metadata?.commit_hash ?? null;

/**
 * Mensajes de los commits de main que todavía no están en el aire, a partir de la comparación de GitHub
 * (`/compare/<en el aire>...<main>`). [] = nada pendiente; null = no se sabe (se sube por las dudas).
 */
export function pendientes(comparacion) {
  if (!comparacion) return null;
  // "behind": lo que está en el aire es más nuevo que este main (otra corrida ya subió algo después).
  if (comparacion.status === 'identical' || comparacion.status === 'behind') return [];
  if (comparacion.status !== 'ahead') return null; // "diverged": se subió otra cosa; se vuelve a main
  const mensajes = (comparacion.commits ?? []).map((c) => c?.commit?.message ?? '');
  return (comparacion.total_commits ?? mensajes.length) > mensajes.length ? null : mensajes;
}

/**
 * ¿Subir, y adónde?
 * - `evento`: el de GitHub (push, repository_dispatch, workflow_dispatch, schedule).
 * - `cloudflareConstruye`: lo que dice `construyeCloudflare`.
 * - `pendientes`: solo para la revisión programada.
 */
export function decidir({ hayLlaves, evento, cloudflareConstruye, pendientes: pend = null }) {
  if (!hayLlaves) {
    return { subir: false, motivo: 'faltan CLOUDFLARE_API_TOKEN o CLOUDFLARE_ACCOUNT_ID en Secrets: no se sube nada (Cloudflare sigue armando el sitio solo)' };
  }
  if (cloudflareConstruye !== false) {
    if (evento === 'schedule') return { subir: false, motivo: 'la construcción automática de Cloudflare sigue prendida: el sitio lo publica Cloudflare' };
    return { subir: true, destino: 'vista-previa', rama: RAMA_PRUEBA, motivo: 'prueba: Cloudflare sigue armando producción, acá va la vista previa' };
  }
  if (evento === 'schedule' && pend) {
    if (!pend.length) return { subir: false, motivo: 'el sitio ya tiene lo último de main' };
    if (!pideDeploy(pend)) return { subir: false, motivo: 'lo nuevo de main es todo [skip ci]' };
  }
  const por = evento === 'schedule' ? 'revisión: main tiene commits que no están en el aire' : `aviso (${evento})`;
  return { subir: true, destino: 'produccion', rama: 'main', motivo: `producción: ${por}` };
}

/** Dirección donde se comprueba lo subido. */
export const baseDe = (rama) => (rama === 'main' ? SITIO : `https://${RAMA_PRUEBA}.${PROYECTO}.pages.dev`);

/**
 * Pide la subida del sitio desde un robot (repository_dispatch). Lo que sube un robot con el token de Actions no
 * dispara otros flujos; esto sí. Nunca tira: si no sale, la revisión de cada 30 minutos sube igual.
 */
export async function avisarSubida({ de = '', token = process.env.SUBIDA_TOKEN || process.env.GITHUB_TOKEN, repo = process.env.GITHUB_REPOSITORY } = {}) {
  if (!token || !repo) return { ok: false, sinToken: true, motivo: 'sin token de GitHub (fuera de Actions)' };
  try {
    const r = await fetch(`https://api.github.com/repos/${repo}/dispatches`, {
      method: 'POST',
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        'X-GitHub-Api-Version': '2022-11-28',
      },
      body: JSON.stringify({ event_type: EVENTO, client_payload: { de: String(de).slice(0, 120) } }),
      signal: AbortSignal.timeout(15000),
    });
    return r.status === 204 ? { ok: true } : { ok: false, motivo: `GitHub respondió ${r.status}` };
  } catch (e) {
    return { ok: false, motivo: String(e?.message ?? e).slice(0, 120) };
  }
}

// ---------- Línea de comandos ----------
const anotar = (t) => String(t).replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A');
const salida = (clave, valor) => process.env.GITHUB_OUTPUT && appendFileSync(process.env.GITHUB_OUTPUT, `${clave}=${valor}\n`);
const commitLocal = () => execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

async function cloudflare(ruta) {
  const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}${ruta}`, {
    headers: { Authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN}` },
    signal: AbortSignal.timeout(20000),
  });
  const j = await r.json().catch(() => null);
  if (!r.ok || !j?.success) {
    const e = j?.errors?.[0];
    throw new Error(`HTTP ${r.status}${e ? ` (${e.code}: ${e.message})` : ''}`);
  }
  return j.result;
}

async function github(ruta) {
  const t = process.env.GITHUB_TOKEN;
  const r = await fetch(`https://api.github.com/repos/${process.env.GITHUB_REPOSITORY}${ruta}`, {
    headers: { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', ...(t ? { Authorization: `Bearer ${t}` } : {}) },
    signal: AbortSignal.timeout(20000),
  });
  return r.ok ? r.json() : null;
}

async function cmdDecidir() {
  const evento = process.env.GITHUB_EVENT_NAME ?? 'workflow_dispatch';
  const head = process.env.GITHUB_SHA ?? '';
  const hayLlaves = Boolean(process.env.CLOUDFLARE_API_TOKEN && process.env.CLOUDFLARE_ACCOUNT_ID);
  let quien = '';
  try {
    quien = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'))?.client_payload?.de ?? '';
  } catch {
    // sin datos del evento (corrida local)
  }
  let construye = null;
  let pend = null;
  if (hayLlaves) {
    let proyecto;
    try {
      proyecto = await cloudflare(`/pages/projects/${PROYECTO}`);
    } catch (e) {
      console.log(`::error title=Subida a Cloudflare::${anotar(`Cloudflare no dejó leer el proyecto "${PROYECTO}" (${e.message}). Revisá que el token tenga el permiso Account → Cloudflare Pages → Edit y que CLOUDFLARE_ACCOUNT_ID sea el ID de la cuenta.`)}`);
      process.exit(1);
    }
    construye = construyeCloudflare(proyecto);
    const vivo = commitEnElAire(proyecto);
    if (construye === false && evento === 'schedule') {
      pend = vivo === head ? [] : vivo ? pendientes(await github(`/compare/${vivo}...${head}`).catch(() => null)) : null;
    }
    console.log(`Cloudflare: construcción automática ${construye === false ? 'apagada' : construye ? 'prendida' : 'sin dato'}; en el aire: ${vivo ?? 'sin dato'}.`);
  }
  const d = decidir({ hayLlaves, evento, cloudflareConstruye: construye, pendientes: pend });
  salida('subir', d.subir ? 'true' : 'false');
  if (d.subir) {
    salida('rama', d.rama);
    salida('base', baseDe(d.rama));
  }
  const texto = `${d.subir ? (d.destino === 'produccion' ? 'Sube a producción' : 'Sube la vista previa') : 'No sube'}: ${d.motivo}${quien ? ` · pedido por ${quien}` : ''}`;
  console.log(`::notice title=Subida a Cloudflare::${anotar(texto)}`);
}

function cmdHuella() {
  const commit = commitLocal();
  writeFileSync('dist/version.json', `${JSON.stringify({ commit, construido: new Date().toISOString() })}\n`);
  console.log(`dist/version.json → ${commit}`);
}

async function cmdComprobar(base) {
  if (!/^https:\/\/[a-z0-9.-]+$/.test(base ?? '')) {
    console.log(`::error title=Subida a Cloudflare::Dirección inválida para comprobar: ${anotar(base ?? '(vacía)')}`);
    process.exit(1);
  }
  const commit = commitLocal();
  // 1) La versión nueva tiene que estar en el aire (hasta 3 minutos).
  let visto = null;
  for (let i = 0; i < 18; i++) {
    visto = await fetch(`${base}/version.json?c=${Date.now()}`, { cache: 'no-store', signal: AbortSignal.timeout(15000) })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => j?.commit ?? null, () => null);
    if (visto === commit) break;
    await esperar(10000);
  }
  const fallas = [];
  if (visto !== commit) fallas.push(`${base}/version.json muestra ${visto ?? 'nada'} y se subió ${commit}`);
  // 2) Portada, agenda y un link corto de bio (prueba que las Functions también subieron).
  for (const ruta of ['/', '/agenda']) {
    const r = await fetch(`${base}${ruta}`, { signal: AbortSignal.timeout(15000) }).catch(() => null);
    if (r?.status !== 200) fallas.push(`${base}${ruta} respondió ${r?.status ?? 'nada'}`);
  }
  const ig = await fetch(`${base}/ig`, { redirect: 'manual', signal: AbortSignal.timeout(15000) }).catch(() => null);
  if (ig?.status !== 302 || !String(ig.headers.get('location')).includes('utm_source=instagram')) {
    fallas.push(`${base}/ig respondió ${ig?.status ?? 'nada'} (las Functions tienen que redirigir con 302)`);
  }
  if (fallas.length) {
    console.log(`::error title=Subida a Cloudflare::${anotar(fallas.join(' · '))}`);
    process.exit(1);
  }
  console.log(`::notice title=Subida a Cloudflare::${anotar(`En el aire: ${base} con ${commit.slice(0, 8)} (portada, agenda y /ig responden).`)}`);
}

async function cmdAvisar(de) {
  const r = await avisarSubida({ de });
  if (r.ok) console.log('Subida del sitio pedida a Cloudflare.');
  else if (r.sinToken) console.log(`Subida del sitio sin pedir: ${r.motivo}. La revisión de cada 30 minutos sube igual.`);
  else console.log(`::warning title=Subida a Cloudflare::${anotar(`No se pudo pedir la subida (${r.motivo}). La revisión de cada 30 minutos sube igual.`)}`);
}

if (process.argv[1]?.replace(/\\/g, '/').endsWith('scripts/subida/cloudflare.mjs')) {
  const [cmd, arg] = process.argv.slice(2);
  if (cmd === 'decidir') await cmdDecidir();
  else if (cmd === 'huella') cmdHuella();
  else if (cmd === 'comprobar') await cmdComprobar(arg);
  else if (cmd === 'avisar') await cmdAvisar(arg ?? '');
  else {
    console.log('Uso: node scripts/subida/cloudflare.mjs decidir | huella | comprobar <base> | avisar <quién>');
    process.exit(2);
  }
}
