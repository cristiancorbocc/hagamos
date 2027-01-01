// Motivo para entrar, con fechas (dueño, 11/12/2026, skill hagamos-redes-alcance §4; control desde el 19/12/2026, mejora M-1912).
// La regla pedía dos cosas que nada frenaba: (1) el cierre de Instagram y TikTok dice «link en el perfil» + qué hay en la
// web con un número real contado de la página, y (2) a 21 días o menos de una fecha especial (src/events/fechas.ts), al
// menos 2 piezas por día mandan a la página de esa fecha. Instagram tuvo 1600 de alcance y 2-3 visitas: el cierre decía
// «Confirmalo en la fuente: chehagamos.com», sin motivo y sin decir dónde tocar.
// No toca el video ni el molde: solo `link` y el cierre de los textos de Instagram y TikTok.
//   node scripts/social/motivo-fecha.mjs <AAAA-MM-DD>            muestra qué cambiaría
//   node scripts/social/motivo-fecha.mjs <AAAA-MM-DD> --aplicar  lo escribe en la cola del día
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { FECHAS, MINIMO_ACTIVIDADES, proximaFecha } from '../../src/events/fechas.ts';
import { lugaresDelSitio } from './anti-turista.mjs';
import { paginaDe, SITE } from './link-medido.mjs';

/** Desde cuándo manda el control (la cola del 21/12/2026 en adelante). */
export const MOTIVO_DESDE = '2026-12-21';
/** A cuántos días de una fecha especial empieza la regla. */
export const DIAS_REGLA = 21;
/** Piezas por día que mandan a la página de fecha. */
export const MIN_POR_DIA = 2;
/** Fechas que no tienen su propio empuje: Nochebuena va dentro de Navidad (pedido: Navidad hasta el 25/12). */
const SUBSUMIDAS = new Set(['nochebuena']);
export const FRASE_PERFIL = /link en el perfil/i;

const sumarDias = (/** @type {string} */ iso, /** @type {number} */ n) => new Date(Date.parse(`${iso}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
const dias = (/** @type {string} */ a, /** @type {string} */ b) => Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 864e5);

/** La fecha especial (la más cercana, sin los findes de enero) a 21 días o menos de `day`; null si no hay.
 * @param {string} day
 */
export function fechaDelDia(day) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day ?? '')) return null;
  const hasta = sumarDias(day, DIAS_REGLA);
  const c = FECHAS.filter((f) => !f.finde && !SUBSUMIDAS.has(f.slug))
    .map((fecha) => ({ fecha, date: proximaFecha(fecha, day) }))
    .filter((x) => x.date !== null && x.date <= hasta)
    .sort((a, b) => String(a.date).localeCompare(String(b.date)));
  return c[0] ? { fecha: c[0].fecha, date: /** @type {string} */ (c[0].date), path: `/agenda/${c[0].fecha.slug}`, dias: dias(day, /** @type {string} */ (c[0].date)) } : null;
}

/** ¿El día cae en la regla? (desde la cola del 21/12 y con una fecha a 21 días o menos) @param {string} day */
export const reglaDelDia = (day) => (day ?? '') >= MOTIVO_DESDE && fechaDelDia(day) !== null;

/** ¿El link va a la página de esa fecha? @param {any} post @param {{ path: string }} f */
export const vaALaFecha = (post, f) => paginaDe(post?.link ?? '')?.ruta === f.path;

/** Planes que la página de la fecha lista ese día (el mismo conteo del sitio). @param {string} date @param {any} agenda */
export async function planesDelDia(date, agenda) {
  const { occursBetween } = await import('../../src/events/importer.ts');
  return agenda.filter((/** @type {any} */ e) => occursBetween(e, date, date)).length;
}

/** Cierre de Instagram y TikTok: qué hay en la web, con número real, y dónde tocar. Sin el link (va en el perfil).
 * @param {any} post
 * @param {{ fechaPagina?: { fecha: any, n: number } | null }} [o]
 */
export function cierrePerfil(post, { fechaPagina = null } = {}) {
  if (fechaPagina && fechaPagina.n >= MINIMO_ACTIVIDADES) return `Los ${fechaPagina.n} planes para ${fechaPagina.fecha.name}, con horario y lugar: link en el perfil.`;
  const ruta = paginaDe(post?.link ?? '')?.ruta ?? '';
  const lugares = lugaresDelSitio();
  if (ruta === '/mapa') return `Los ${lugares.length} lugares de la guía en un mapa: link en el perfil.`;
  if (ruta.startsWith('/lugares/')) {
    const l = lugares.find((x) => x.id === ruta.split('/')[2]);
    const otros = l ? lugares.filter((x) => x.barrio === l.barrio).length - 1 : 0;
    if (l && otros >= 1) return `Cómo llegar y otros ${otros} lugares de ${l.barrio} en la guía: link en el perfil.`;
    return 'Cómo llegar y la fuente para confirmar horarios: link en el perfil.';
  }
  if (ruta.startsWith('/agenda/')) return `Los planes de la lista, con horario y lugar: link en el perfil.`;
  return 'Todo el plan en la web: link en el perfil.';
}

/** Reemplaza la frase que nombra a chehagamos.com (o suma el cierre antes de los créditos).
 * @param {string} caption @param {string} cierre
 */
export function conCierreIg(caption, cierre) {
  if (!caption) return caption;
  if (FRASE_PERFIL.test(caption)) return caption;
  const re = /[^.!?\n]*\bchehagamos\.com\b[^\n]*/;
  if (re.test(caption.split('\n\nMúsica')[0])) return caption.replace(re, (m) => (m.startsWith(' ') ? ' ' : '') + cierre);
  const i = caption.search(/\n\n(Música|Fotos):/);
  return i < 0 ? `${caption}\n\n${cierre}` : `${caption.slice(0, i)}\n\n${cierre}${caption.slice(i)}`;
}

/** TikTok: el cierre va antes de los hashtags de la primera línea. @param {string} caption @param {string} cierre */
export function conCierreTikTok(caption, cierre) {
  if (!caption) return caption;
  if (FRASE_PERFIL.test(caption)) return caption;
  const [primera, ...resto] = caption.split('\n');
  const m = primera.match(/^(.*?)(\s+#.*)?$/);
  const cuerpo = (m?.[1] ?? primera).trimEnd();
  return [`${cuerpo} ${cierre}${m?.[2] ?? ''}`, ...resto].join('\n');
}

/** Problemas de UNA pieza (sin agenda): desde el 21/12, con una fecha a 21 días o menos, IG y TikTok dicen «link en el perfil».
 * @param {any} post
 */
export function motivoPiezaProblems(post) {
  const day = post?.date ?? '';
  if (!reglaDelDia(day)) return [];
  const e = [];
  const ig = post.instagram && !post.instagram.skip ? post.instagram.caption ?? '' : null;
  const tt = post.tiktok && !post.tiktok.skip ? post.tiktok.caption ?? '' : null;
  if (ig !== null && !FRASE_PERFIL.test(ig)) e.push('motivo para entrar: la leyenda de Instagram tiene que cerrar con «link en el perfil» y qué hay en la web (node scripts/social/motivo-fecha.mjs <fecha> --aplicar)');
  if (tt !== null && !FRASE_PERFIL.test(tt)) e.push('motivo para entrar: el texto de TikTok tiene que cerrar con «link en el perfil» y qué hay en la web (node scripts/social/motivo-fecha.mjs <fecha> --aplicar)');
  return e;
}

/** Problemas del DÍA: al menos 2 piezas con `link` a la página de la fecha (si el día tiene menos, todas). @param {any[]} posts @param {string} day */
export function motivoDiaProblems(posts, day) {
  if (!reglaDelDia(day)) return [];
  const f = fechaDelDia(day);
  if (!f) return [];
  const vivas = posts.filter((p) => p && !p.borrado);
  const n = vivas.filter((p) => vaALaFecha(p, f)).length;
  const pide = Math.min(MIN_POR_DIA, vivas.length);
  return n < pide ? [`${day}: ${n} de ${vivas.length} piezas mandan a ${f.path} (${f.fecha.name} es en ${f.dias} días; la regla pide ${MIN_POR_DIA} por día a la página de fecha)`] : [];
}

// Sin `await` a nivel de módulo: threads.mjs termina importando este mismo archivo (vía validate.mjs) y se traba.
async function main() {
  const day = process.argv[2];
  const aplicar = process.argv.includes('--aplicar');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day ?? '')) throw new Error('Uso: node scripts/social/motivo-fecha.mjs <AAAA-MM-DD> [--aplicar]');
  const f = fechaDelDia(day);
  if (!f) {
    console.log(`${day}: sin fecha especial a ${DIAS_REGLA} días o menos`);
    return;
  }
  const { leerAgenda } = await import('./threads.mjs');
  const n = await planesDelDia(f.date, leerAgenda(day));
  const fechaPagina = { fecha: f.fecha, n };
  const dir = 'content/social/cola';
  const stems = readdirSync(dir).filter((x) => x.startsWith(day) && /^\d{4}-\d{2}-\d{2}(-[2-9])?\.json$/.test(x)).map((x) => x.slice(0, -5)).sort();
  const posts = stems.map((s) => ({ s, p: JSON.parse(readFileSync(`${dir}/${s}.json`, 'utf8')) })).filter((x) => !x.p.borrado);
  console.log(`${day}: ${f.fecha.name} en ${f.dias} días; ${f.path} lista ${n} planes ese día`);
  let aFecha = posts.filter((x) => vaALaFecha(x.p, f)).length;
  // Las que faltan para llegar a 2: primero las que mandan a una página general (/mapa, portadas); si no, las últimas.
  const general = (/** @type {any} */ p) => ['/mapa', '/agenda', '/lugares', '/'].includes(paginaDe(p.link ?? '')?.ruta ?? '/');
  const candidatas = posts.filter((x) => !vaALaFecha(x.p, f)).sort((a, b) => Number(general(b.p)) - Number(general(a.p)));
  for (const x of candidatas) {
    if (aFecha >= Math.min(MIN_POR_DIA, posts.length) || n < MINIMO_ACTIVIDADES) break;
    const viejo = x.p.link;
    const nuevo = `${SITE}${f.path}`;
    const swap = (/** @type {any} */ t) => (typeof t === 'string' ? t.split(viejo).join(nuevo) : t);
    x.p.link = nuevo;
    if (x.p.facebook?.text) x.p.facebook.text = swap(x.p.facebook.text);
    if (x.p.youtube?.description) x.p.youtube.description = swap(x.p.youtube.description);
    if (x.p.threads?.text) x.p.threads.text = swap(x.p.threads.text);
    aFecha++;
    console.log(`  ${x.s}: link ${viejo} -> ${nuevo}`);
  }
  for (const x of posts) {
    const cierre = cierrePerfil(x.p, { fechaPagina: vaALaFecha(x.p, f) ? fechaPagina : null });
    if (x.p.instagram?.caption) x.p.instagram.caption = conCierreIg(x.p.instagram.caption, cierre);
    if (x.p.tiktok?.caption) x.p.tiktok.caption = conCierreTikTok(x.p.tiktok.caption, cierre);
    console.log(`  ${x.s}: ${cierre}`);
    if (aplicar && existsSync(`${dir}/${x.s}.json`)) writeFileSync(`${dir}/${x.s}.json`, `${JSON.stringify(x.p, null, 2)}\n`);
  }
  if (!aplicar) console.log('(simulación: con --aplicar se escribe en la cola)');
}

if (process.argv[1]?.endsWith('motivo-fecha.mjs')) {
  main().catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
}
