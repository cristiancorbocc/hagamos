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
// Día nuevo (dueño, 19/12/2026: «Quiero que actualices los 3 planes a las 00.00hs de todos los días»): el HTML de la
// portada se arma con la fecha del build ("Los 3 de hoy", números de hoy, últimos días). Sin un build después de la
// medianoche, Google y el primer vistazo mostraban los planes de ayer hasta el próximo commit. La corrida programada
// CRON_DIA_NUEVO (00:01 ART = 03:01 UTC) sube siempre, aunque main no tenga nada nuevo. GitHub puede demorar unos
// minutos las corridas programadas: el cambio queda en el aire entre las 00:05 y las 00:20 más o menos.
//
// Compuerta (auditoría ING-02, 10/12/2026): si entre lo que está en el aire y el main que se va a subir cambió código
// del sitio (CODIGO_SITIO), la subida corre lint y tests antes de armar. En rojo no sube nada y queda en el aire la
// versión anterior. Lo que suben los robots (agenda, placas, videos, datos) no cambia código: sale sin esa espera.
//
//   node scripts/subida/cloudflare.mjs decidir            → en el workflow: ¿subir?, ¿a producción o a la vista previa?
//   node scripts/subida/cloudflare.mjs compuerta          → ¿cambió código del sitio desde lo que está en el aire?
//   node scripts/subida/cloudflare.mjs huella             → dist/version.json con el commit que se sube
//   node scripts/subida/cloudflare.mjs comprobar <base>   → después de subir: version.json, portada, agenda y /ig
//   node scripts/subida/cloudflare.mjs avisar <quién>     → desde un robot: pide la subida (nunca falla)
import { execFileSync } from 'node:child_process';
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';

/** Corrida programada del día nuevo (03:01 UTC = 00:01 ART): sube siempre. Igual que en subida-cloudflare.yml. */
export const CRON_DIA_NUEVO = '1 3 * * *';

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
 * - `diaNuevo`: la corrida programada de las 00:01 ART (CRON_DIA_NUEVO), que sube aunque no haya nada nuevo.
 */
export function decidir({ hayLlaves, evento, cloudflareConstruye, pendientes: pend = null, diaNuevo = false }) {
  if (!hayLlaves) {
    return { subir: false, motivo: 'faltan CLOUDFLARE_API_TOKEN o CLOUDFLARE_ACCOUNT_ID en Secrets: no se sube nada (Cloudflare sigue armando el sitio solo)' };
  }
  if (cloudflareConstruye !== false) {
    if (evento === 'schedule') return { subir: false, motivo: 'la construcción automática de Cloudflare sigue prendida: el sitio lo publica Cloudflare' };
    return { subir: true, destino: 'vista-previa', rama: RAMA_PRUEBA, motivo: 'prueba: Cloudflare sigue armando producción, acá va la vista previa' };
  }
  if (evento === 'schedule' && diaNuevo) {
    return { subir: true, destino: 'produccion', rama: 'main', motivo: 'producción: día nuevo (00:00 ART), la portada arma los 3 de hoy' };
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
 * Archivos que cambian el sitio armado o su control: el código de src/ (no sus tests), el middleware, lo que corre en el
 * build (prerender y sus imágenes), las dependencias y la configuración de TypeScript, Vite, ESLint y Node, y el service
 * worker y el manifiesto de public/. El contenido (content/, placas y videos de public/redes) no entra: igual que en
 * ci.yml, sale sin tests.
 */
export const CODIGO_SITIO =
  /^(?:src\/(?!.*\.test\.tsx?$)|functions\/|scripts\/(?:prerender|og-finde)\.mjs$|scripts\/lib\/archivo\.mjs$|index\.html$|package(?:-lock)?\.json$|vite\.config\.[cm]?[jt]s$|tsconfig[^/]*\.json$|eslint\.config\.[cm]?js$|\.nvmrc$|public\/[^/]+\.(?:js|css|html|webmanifest)$)/;
/** GitHub muestra hasta 300 archivos por comparación: con 300 no se puede saber si hay más. */
const TOPE_ARCHIVOS = 300;

/**
 * ¿Corre lint y tests esta subida? Sí si entre lo que está en el aire (`vivo`) y el main que se sube (`head`) cambió
 * código del sitio, y también si no se puede saber (sin dato de lo que está en el aire, sin comparación de GitHub o
 * con la historia separada). `comparacion`: la respuesta de GitHub a /compare/<vivo>...<head>.
 */
export function compuerta({ vivo, head, comparacion }) {
  const corto = (s) => String(s).slice(0, 8);
  if (!vivo) return { tests: true, motivo: 'no se sabe qué está en el aire: lint y tests por las dudas' };
  if (vivo === head) return { tests: false, motivo: `en el aire ya está ${corto(head)}: no cambió nada` };
  if (!comparacion) return { tests: true, motivo: `GitHub no dio la comparación con ${corto(vivo)}: lint y tests por las dudas` };
  if (comparacion.status === 'identical' || comparacion.status === 'behind') return { tests: false, motivo: `${corto(head)} no trae nada nuevo respecto de lo que está en el aire` };
  if (comparacion.status !== 'ahead') return { tests: true, motivo: `la historia se separó de lo que está en el aire (${comparacion.status}): lint y tests` };
  const files = comparacion.files ?? [];
  if (files.length >= TOPE_ARCHIVOS) return { tests: true, motivo: `más de ${TOPE_ARCHIVOS - 1} archivos cambiados desde ${corto(vivo)}: lint y tests por las dudas` };
  const codigo = [...new Set(files.flatMap((f) => [f.filename, f.previous_filename]).filter((f) => f && CODIGO_SITIO.test(f)))];
  if (!codigo.length) return { tests: false, motivo: `desde ${corto(vivo)} no cambió código del sitio (${files.length} archivos de contenido, robots o tests): sube sin esperar tests` };
  const lista = `${codigo.slice(0, 3).join(', ')}${codigo.length > 3 ? ` y ${codigo.length - 3} más` : ''}`;
  return { tests: true, motivo: `cambió código del sitio desde ${corto(vivo)} (${lista}): lint y tests antes de subir` };
}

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
  let diaNuevo = false;
  try {
    const ev = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'));
    quien = ev?.client_payload?.de ?? '';
    diaNuevo = evento === 'schedule' && ev?.schedule === CRON_DIA_NUEVO;
  } catch {
    // sin datos del evento (corrida local)
  }
  let construye = null;
  let pend = null;
  let vivo = null;
  if (hayLlaves) {
    let proyecto;
    try {
      proyecto = await cloudflare(`/pages/projects/${PROYECTO}`);
    } catch (e) {
      console.log(`::error title=Subida a Cloudflare::${anotar(`Cloudflare no dejó leer el proyecto "${PROYECTO}" (${e.message}). Revisá que el token tenga el permiso Account → Cloudflare Pages → Edit y que CLOUDFLARE_ACCOUNT_ID sea el ID de la cuenta.`)}`);
      process.exit(1);
    }
    construye = construyeCloudflare(proyecto);
    vivo = commitEnElAire(proyecto);
    if (construye === false && evento === 'schedule' && !diaNuevo) {
      pend = vivo === head ? [] : vivo ? pendientes(await github(`/compare/${vivo}...${head}`).catch(() => null)) : null;
    }
    console.log(`Cloudflare: construcción automática ${construye === false ? 'apagada' : construye ? 'prendida' : 'sin dato'}; en el aire: ${vivo ?? 'sin dato'}.`);
  }
  const d = decidir({ hayLlaves, evento, cloudflareConstruye: construye, pendientes: pend, diaNuevo });
  salida('subir', d.subir ? 'true' : 'false');
  if (d.subir) {
    salida('rama', d.rama);
    salida('base', baseDe(d.rama));
    salida('vivo', vivo ?? '');
  }
  const texto = `${d.subir ? (d.destino === 'produccion' ? 'Sube a producción' : 'Sube la vista previa') : 'No sube'}: ${d.motivo}${quien ? ` · pedido por ${quien}` : ''}`;
  console.log(`::notice title=Subida a Cloudflare::${anotar(texto)}`);
}

/**
 * En el job que sube, con el main ya bajado: ¿cambió código del sitio desde lo que está en el aire? Deja tests=true o
 * false para el paso "Lint y tests". VIVO viene de `decidir`; si falta, se lee version.json del sitio.
 */
async function cmdCompuerta() {
  const head = commitLocal();
  let vivo = process.env.VIVO?.trim() || null;
  if (!vivo) {
    vivo = await fetch(`${SITIO}/version.json?c=${Date.now()}`, { cache: 'no-store', signal: AbortSignal.timeout(15000) })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => (/^[0-9a-f]{40}$/.test(j?.commit ?? '') ? j.commit : null), () => null);
  }
  const comparacion = vivo && vivo !== head ? await github(`/compare/${vivo}...${head}`).catch(() => null) : null;
  const c = compuerta({ vivo, head, comparacion });
  salida('tests', c.tests ? 'true' : 'false');
  console.log(`::notice title=Compuerta de la subida::${anotar(c.motivo)}`);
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
  else if (cmd === 'compuerta') await cmdCompuerta();
  else if (cmd === 'huella') cmdHuella();
  else if (cmd === 'comprobar') await cmdComprobar(arg);
  else if (cmd === 'avisar') await cmdAvisar(arg ?? '');
  else {
    console.log('Uso: node scripts/subida/cloudflare.mjs decidir | compuerta | huella | comprobar <base> | avisar <quién>');
    process.exit(2);
  }
}
