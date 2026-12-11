// Qué pieza de redes trae personas al sitio (auditoría RED-30, 10/12/2026). Cruza las visitas de GA4 que llegan
// desde redes (content/analytics/latest.json → social.rows: día, red, campaña, utm_content, página de llegada y cuántas
// desde Argentina) con lo publicado (content/social/publicado y la cola):
//   - exacta: el link llevaba la pieza en utm_content (tarjeta de Threads y sticker de la historia de Instagram);
//   - por página y día: en el texto de los posts los links van limpios (dueño, 09/12/2026: «quedan horribles las
//     utms»). La visita es de la pieza de esa red que llevaba a esa página y salió ese día o hasta 2 días antes (la más
//     nueva). Si dos piezas de la misma red salieron el mismo día hacia la misma página, la visita queda compartida;
//   - desde el 11/12/2026 el registro guarda `link_final` por red (el destino exacto que salió, con el motivo de
//     motivo-link.mjs): la visita se ata a esa página y no a la ruta de la cola. Sin `link_final` (registros viejos), la cola;
//   - sin pieza: las bios (/ig, /tt…), los pines (se miden por pin, con su propio utm_content), WhatsApp y lo que no
//     coincide.
// Personas = sesiones desde Argentina: los lectores de links de Meta entran desde centros de datos de afuera.
//
//   node scripts/social/por-pieza.mjs          → tabla de las piezas que trajeron gente (últimos 28 días)
//   node scripts/social/por-pieza.mjs --json   → el cruce completo
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { paginaDe } from './link-medido.mjs';
import { salio } from './registro.mjs';
import { fechaBA } from '../../src/lib/fechaBA.ts';

/** Redes cuyo post lleva un link al sitio que se puede clicar (en el texto, la descripción o la tarjeta). */
export const REDES_CON_LINK = ['facebook', 'threads', 'youtube'];
/** Días después de salir en los que una visita a esa página todavía se le cuenta a la pieza. */
export const DIAS = 2;
const PIEZA = /^\d{4}-\d{2}-\d{2}(-\d+)?$/;
const REDES = ['instagram', 'facebook', 'threads', 'youtube', 'tiktok'];
const NOMBRE = { instagram: 'Instagram', facebook: 'Facebook', threads: 'Threads', youtube: 'YouTube', tiktok: 'TikTok', pinterest: 'Pinterest', whatsapp: 'WhatsApp' };

/** Día de Buenos Aires (AAAA-MM-DD) de un instante ISO. */
export const diaBA = (iso) => fechaBA(Date.parse(iso));
const sumarDias = (dia, n) => new Date(Date.parse(`${dia}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);

/** Página de llegada de GA4 sin query, hash ni barra final; null si no hay dato. */
export function rutaDe(landingPage) {
  const p = String(landingPage ?? '').split(/[?#]/)[0];
  if (!p.startsWith('/')) return null;
  return p.length > 1 ? p.replace(/\/+$/, '') : p;
}

/**
 * Lo que salió de cada pieza: [{ stem, ruta, redes: { facebook: '2026-12-10', … } }]. La fecha es el día de Buenos
 * Aires en que salió en esa red (registro de content/social/publicado). Sin link al sitio, `ruta` es null.
 */
export function piezasPublicadas({ root = '.' } = {}) {
  const dirPub = path.join(root, 'content/social/publicado');
  const dirCola = path.join(root, 'content/social/cola');
  if (!existsSync(dirPub)) return [];
  const leer = (f) => {
    try {
      return JSON.parse(readFileSync(f, 'utf8'));
    } catch {
      return null;
    }
  };
  const out = [];
  for (const f of readdirSync(dirPub)) {
    const stem = f.replace(/\.json$/, '');
    if (!f.endsWith('.json') || !PIEZA.test(stem)) continue;
    const reg = leer(path.join(dirPub, f)) ?? {};
    const redes = {};
    for (const red of REDES) if (salio(reg[red]) && reg[red].at) redes[red] = diaBA(reg[red].at);
    if (!Object.keys(redes).length) continue;
    const post = leer(path.join(dirCola, f));
    const ruta = post?.link ? (paginaDe(post.link)?.ruta ?? null) : null;
    // Destino que de verdad salió en cada red (link_final); si el registro no lo trae, el de la cola.
    const rutas = {};
    for (const red of Object.keys(redes)) rutas[red] = (reg[red]?.link_final ? paginaDe(reg[red].link_final)?.ruta : null) ?? ruta;
    out.push({ stem, ruta, rutas, redes });
  }
  return out;
}

/** Tipo de destino de una ruta: barrio, lista por tipo de lugar, ficha de un lugar u otra página. */
export function tipoDestino(ruta) {
  const r = String(ruta ?? '');
  if (/^\/barrios\/[^/]+/.test(r)) return '/barrios/…';
  if (/^\/lugares\/tipo\/[^/]+/.test(r)) return '/lugares/tipo/…';
  if (/^\/lugares\/[^/]+$/.test(r)) return 'ficha de un lugar';
  if (/^\/(escapadas|agenda|blog|ideas|salida)(\/|$)/.test(r)) return `${r.split('/')[1]}`.replace(/^/, '/') + (r.split('/').length > 2 ? '/…' : '');
  return r ? 'otra página' : 'sin destino';
}

/** ¿Por qué una visita desde redes no tiene pieza? */
function motivoSinPieza(fila) {
  if (fila.network === 'pinterest') return 'pines (se miden por pin)';
  if (fila.network === 'whatsapp') return 'WhatsApp';
  if (fila.network === 'instagram' || fila.network === 'tiktok') return `bio o perfil de ${NOMBRE[fila.network]}`;
  return 'sin pieza que coincida';
}

/**
 * Reparte las visitas desde redes entre las piezas. Devuelve { piezas: [...], sinPieza, total }: cada entrada de
 * `piezas` es una pieza (o varias, si la visita quedó compartida) con sesiones, personas (desde Argentina), personas
 * con interacción, cuántas fueron exactas y por red. `personas` es null si las filas no traen el país (reportes de
 * GA4 anteriores al 10/12/2026).
 */
export function atribuir(filas = [], piezas = [], { dias = DIAS } = {}) {
  const porStem = new Map(piezas.map((p) => [p.stem, p]));
  const grupos = new Map();
  const sinPieza = { sesiones: 0, personas: 0, motivos: {} };
  const total = { sesiones: 0, personas: 0, atribuidas: 0 };
  const porDestino = {};
  const conPais = filas.some((f) => f.sessionsAR != null);
  for (const f of filas) {
    const sesiones = Number(f.sessions) || 0;
    const personas = Number(f.sessionsAR) || 0;
    total.sesiones += sesiones;
    total.personas += personas;
    let stems = null;
    let exacta = false;
    if (f.content && porStem.has(f.content)) {
      stems = [f.content];
      exacta = true;
    } else if (REDES_CON_LINK.includes(f.network)) {
      const ruta = rutaDe(f.landingPage);
      const cand = ruta
        ? piezas.filter((p) => (p.rutas?.[f.network] ?? p.ruta) === ruta && p.redes[f.network] && p.redes[f.network] <= f.date && f.date <= sumarDias(p.redes[f.network], dias))
        : [];
      if (cand.length) {
        const ultima = cand.map((p) => p.redes[f.network]).sort().at(-1);
        stems = cand.filter((p) => p.redes[f.network] === ultima).map((p) => p.stem).sort();
      }
    }
    if (!stems) {
      const m = motivoSinPieza(f);
      sinPieza.sesiones += sesiones;
      sinPieza.personas += personas;
      sinPieza.motivos[m] = (sinPieza.motivos[m] ?? 0) + (conPais ? personas : sesiones);
      continue;
    }
    total.atribuidas += personas;
    {
      const rutaDestino = porStem.get(stems[0])?.rutas?.[f.network] ?? porStem.get(stems[0])?.ruta ?? rutaDe(f.landingPage);
      const d = (porDestino[tipoDestino(rutaDestino)] ??= { sesiones: 0, personas: 0 });
      d.sesiones += sesiones;
      d.personas += personas;
    }
    const clave = stems.join(' + ');
    const g = grupos.get(clave) ?? { piezas: stems, ruta: porStem.get(stems[0])?.rutas?.[f.network] ?? porStem.get(stems[0])?.ruta ?? null, sesiones: 0, personas: 0, conInteraccion: 0, exactas: 0, redes: {} };
    g.sesiones += sesiones;
    g.personas += personas;
    g.conInteraccion += Number(f.engagedAR) || 0;
    if (exacta) g.exactas += conPais ? personas : sesiones;
    g.redes[f.network] = (g.redes[f.network] ?? 0) + (conPais ? personas : sesiones);
    grupos.set(clave, g);
  }
  const orden = (a, b) => b.personas - a.personas || b.sesiones - a.sesiones || a.piezas[0].localeCompare(b.piezas[0]);
  return {
    piezas: [...grupos.values()].sort(orden).map((g) => (conPais ? g : { ...g, personas: null, conInteraccion: null })),
    sinPieza: conPais ? sinPieza : { ...sinPieza, personas: null },
    total: conPais ? total : { ...total, personas: null, atribuidas: null },
    porDestino: Object.fromEntries(Object.entries(porDestino).sort((a, b) => b[1].personas - a[1].personas || b[1].sesiones - a[1].sesiones)),
    conPais,
  };
}

/** Renglones para LEARNINGS.md: las piezas que más personas trajeron y lo que quedó sin pieza. */
export function renglones(a, { max = 5, rango = 'últimos 28 días' } = {}) {
  const unidad = (n) => `${n} ${a.conPais ? 'persona' : 'visita'}${n === 1 ? '' : 's'}`;
  const L = [`## Personas al sitio por pieza (GA4, ${rango}; personas = sesiones desde Argentina)`];
  if (!a.total.sesiones) return [...L, '- Todavía no hay visitas desde redes para repartir.'];
  if (!a.conPais) L.push('- El reporte de GA4 todavía no trae el país: se cuentan visitas (con los lectores de links de Meta). Desde el próximo reporte, personas.');
  const lista = a.piezas.filter((g) => (a.conPais ? g.personas : g.sesiones) > 0).slice(0, max);
  for (const g of lista) {
    const n = a.conPais ? g.personas : g.sesiones;
    const redes = Object.entries(g.redes).map(([r, x]) => `${NOMBRE[r] ?? r} ${x}`).join(', ');
    const como = g.exactas ? (g.exactas === n ? 'por utm_content' : `${g.exactas} por utm_content`) : 'por página y día';
    L.push(`- ${g.piezas.join(' + ')} · ${unidad(n)} (${redes}; ${como})${g.ruta ? ` · ${g.ruta}` : ''}`);
  }
  if (!lista.length) L.push(`- Ninguna pieza trajo ${a.conPais ? 'personas' : 'visitas'} en el período.`);
  const dest = Object.entries(a.porDestino ?? {}).filter(([, x]) => (a.conPais ? x.personas : x.sesiones) > 0);
  if (dest.length) L.push(`- Por destino: ${dest.map(([d, x]) => `${d} ${unidad(a.conPais ? x.personas : x.sesiones)}`).join(', ')}.`);
  const sin = a.conPais ? a.sinPieza.personas : a.sinPieza.sesiones;
  const motivos = Object.entries(a.sinPieza.motivos).filter(([, x]) => x > 0).sort((x, y) => y[1] - x[1]).map(([m, x]) => `${m} ${x}`).join(', ');
  L.push(`- Sin pieza: ${unidad(sin)}${motivos ? ` (${motivos})` : ''}. Total desde redes: ${unidad(a.conPais ? a.total.personas : a.total.sesiones)}.`);
  return L;
}

/** Lee el reporte de GA4 y lo publicado, y reparte. */
export function medirPorPieza({ root = '.', dias = DIAS } = {}) {
  const f = path.join(root, 'content/analytics/latest.json');
  let social = null;
  try {
    social = JSON.parse(readFileSync(f, 'utf8')).social ?? null;
  } catch {
    social = null;
  }
  return { rango: social?.range ?? 'sin reporte de GA4', ...atribuir(social?.rows ?? [], piezasPublicadas({ root }), { dias }) };
}

if (process.argv[1]?.replace(/\\/g, '/').endsWith('scripts/social/por-pieza.mjs')) {
  const r = medirPorPieza();
  if (process.argv.includes('--json')) console.log(JSON.stringify(r, null, 2));
  else console.log(renglones(r, { max: 20, rango: r.rango }).join('\n'));
}
