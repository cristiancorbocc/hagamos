// Control de lo prometido al dueño (28/12/2026: «cosas que no están funcionando y esto ya me está irritando»). Dice en
// una línea por compromiso si salió hoy o no. Lo suma el orquestador a su parte de las 11:30 (rojo si falta).
// Solo lee: GitHub (sin token) y, si está, el
// registro privado de envíos a anunciantes (fuera del repo; acá no se imprime a quién ni con qué números).
//   node scripts/compromisos.mjs [--fecha AAAA-MM-DD]   → sale con 1 si falta algo
import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const REPO = 'cristiancorbocc/hagamos';
export const ENVIOS = join(homedir(), 'HAGAMOS_privado', 'publicidad', 'envios.log');
/** Avisos (issues) que le llegan por mail al dueño. `lunes`: solo ese día. */
export const AVISOS = [
  { etiqueta: 'reporte', nombre: 'Reporte diario (08:00)' },
  { etiqueta: 'reporte-semanal', nombre: 'Reporte semanal de visitas (lunes 08:15)', lunes: true },
  { etiqueta: 'analisis-contenido', nombre: 'Análisis semanal de contenido (lunes 08:15)', lunes: true },
];

export const esLunes = (fecha) => new Date(`${fecha}T12:00:00Z`).getUTCDay() === 1;
const horaBA = (iso) => new Date(Date.parse(iso) - 3 * 3600e3).toISOString().slice(11, 16);
const diaBA = (iso) => new Date(Date.parse(iso) - 3 * 3600e3).toISOString().slice(0, 10);

/** Compromisos del día (puro). `issues`: etiqueta → [{ created_at, html_url }]; `envios`: texto del registro o null. */
export function controlar({ fecha, issues = {}, envios = null, resumen = null }) {
  const out = [];
  for (const a of AVISOS.filter((x) => !x.lunes || esLunes(fecha))) {
    if (!issues[a.etiqueta]) { out.push({ nombre: a.nombre, estado: 'sin dato', detalle: 'GitHub no contestó' }); continue; }
    const i = issues[a.etiqueta].find((x) => diaBA(x.created_at) === fecha);
    out.push({ nombre: a.nombre, estado: i ? 'salió' : 'falta', detalle: i ? `${horaBA(i.created_at)} · ${i.html_url}` : 'no se publicó hoy' });
  }
  if (esLunes(fecha)) {
    if (resumen !== null) out.push({ nombre: 'Resumen de los lunes', estado: resumen ? 'salió' : 'falta', detalle: resumen ? `content/semanal/${fecha}.md` : 'no está en el repo' });
    if (envios !== null) {
      const l = envios.split(/\r?\n/).find((x) => x.replace(/^\uFEFF/, '').startsWith(fecha.split('-').reverse().join('/')) && / enviado /.test(x));
      out.push({ nombre: 'Reporte al anunciante (lunes 09:00)', estado: l ? 'salió' : 'falta', detalle: l ? (l.match(/\d{2}:\d{2}/)?.[0] ?? 'hoy') : 'no hay envío de hoy en el registro' });
    }
  }
  return out;
}

const SIGNO = { salió: '✅', falta: '❌', 'sin dato': '⚠️' };
/** Consulta y controla el día `fecha` (sin token). Lo usan esta línea de comandos y el parte del orquestador. */
export async function revisar(fecha) {
  const json = async (u) => { const r = await fetch(u, { headers: { 'User-Agent': 'node' }, signal: AbortSignal.timeout(15000) }); return r.status === 404 ? false : r.ok ? r.json() : null; };
  const issues = {};
  for (const a of AVISOS.filter((x) => !x.lunes || esLunes(fecha))) {
    issues[a.etiqueta] = await json(`https://api.github.com/repos/${REPO}/issues?labels=${a.etiqueta}&state=all&per_page=5`).catch(() => null);
  }
  const res = esLunes(fecha) ? await fetch(`https://raw.githubusercontent.com/${REPO}/main/content/semanal/${fecha}.md`, { method: 'HEAD', signal: AbortSignal.timeout(15000) }).then((r) => r.ok).catch(() => null) : null;
  return controlar({ fecha, issues, resumen: res, envios: existsSync(ENVIOS) ? readFileSync(ENVIOS, 'utf8') : null });
}

if (process.argv[1]?.endsWith('compromisos.mjs')) {
  const i = process.argv.indexOf('--fecha');
  const lista = await revisar(i > 0 ? process.argv[i + 1] : new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10));
  for (const c of lista) console.log(`${SIGNO[c.estado]} ${c.nombre}: ${c.estado} (${c.detalle})`);
  process.exitCode = lista.some((c) => c.estado === 'falta') ? 1 : 0;
}
