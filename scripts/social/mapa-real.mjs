// Mini-mapa REAL para redes (dueño, 08/12/2026: "el mini mapa que sea real, no una referencia").
// Antes era un damero girado "estilo porteño" con un alfiler: no mostraba las calles de verdad. Ahora el mapa se dibuja
// con la geometría real de OpenStreetMap (calles, parques, agua y vías del tren alrededor del lugar), en los colores
// de la marca. Nada de Google Maps ni de mosaicos de terceros: los datos son abiertos (ODbL) y llevan "© OpenStreetMap".
//
// - Los datos se bajan una vez de Overpass y quedan en content/social/mapas/<clave>.json (el robot dibuja sin red).
// - mapaRealSvg(): mapa de un lugar (placas, render.mjs). mapaDeParadas(): datos para Remotion (varias paradas).
// - Si no hay datos, NO se dibuja un mapa inventado: la placa va sin mapa.
//
// Uso: node scripts/social/mapa-real.mjs --cola   → baja los mapas que falten para la cola de hoy en adelante.
//      node scripts/social/mapa-real.mjs <lugar>  → baja el mapa de un lugar de src/places/coords.ts.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fechaBA } from '../../src/lib/fechaBA.ts';

export const DIR = 'content/social/mapas';
// Servidores públicos de Overpass (el principal suele dar 502 cuando está cargado; se prueba el otro).
const OVERPASS = ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter'];
/** Más de ~5 km de lado: el mapa no ayuda a ubicarse (paradas muy lejos); va sin mapa. */
export const LADO_MAXIMO = 0.045;
const COS = Math.cos((-34.6 * Math.PI) / 180);
/** Medio lado del mapa de un lugar, en grados de latitud (≈450 m para cada lado). */
export const RADIO_LUGAR = 0.004;
export const ATRIBUCION = '© OpenStreetMap';
/**
 * Lugares enormes donde el zoom de siempre deja el cuadro tapado por el propio lugar (dueño, 08/12/2026: "aleja un
 * poco el zoom"): medio lado del recuadro en grados, en lugar de RADIO_LUGAR.
 */
export const ZOOM_LUGAR = { 'cementerio-chacarita': 0.009 };
/** Recuadro del mapa de una placa: el lugar al centro, con el zoom propio si es un lugar muy grande. */
export const recuadroLugar = (id) => recuadro([coordsLugar(id)], { minimo: ZOOM_LUGAR[id] ?? RADIO_LUGAR });

/** Ancho del trazo de cada tipo de calle (en px para un mapa de 300 px; se escala con el tamaño). */
const TRAZO = { motorway: 7, trunk: 7, primary: 5.5, secondary: 4.5, tertiary: 3.5, residential: 2, living_street: 1.6, pedestrian: 2.2, unclassified: 1.8 };

let COORDS = null;
/** [lat, lon] de los lugares del sitio (src/places/coords.ts, que sale de OpenStreetMap). */
export function coordsLugar(id) {
  if (!COORDS) {
    COORDS = {};
    const f = 'src/places/coords.ts';
    if (existsSync(f)) for (const [, k, la, lo] of readFileSync(f, 'utf8').matchAll(/'([a-z0-9-]+)':\s*\[(-?\d+\.\d+),\s*(-?\d+\.\d+)\]/g)) COORDS[k] = [Number(la), Number(lo)];
  }
  return COORDS[id] ?? null;
}

/** Recuadro cuadrado (en metros) [sur, oeste, norte, este] que contiene los puntos, con margen y un lado mínimo. */
export function recuadro(puntos, { margen = 0.0025, minimo = RADIO_LUGAR } = {}) {
  const lats = puntos.map((p) => p[0]);
  const lons = puntos.map((p) => p[1]);
  const cLa = (Math.min(...lats) + Math.max(...lats)) / 2;
  const cLo = (Math.min(...lons) + Math.max(...lons)) / 2;
  const medio = Math.max(minimo, (Math.max(...lats) - Math.min(...lats)) / 2 + margen, ((Math.max(...lons) - Math.min(...lons)) / 2) * COS + margen);
  const r = (x) => Math.round(x * 1e4) / 1e4;
  return [r(cLa - medio), r(cLo - medio / COS), r(cLa + medio), r(cLo + medio / COS)];
}

export const claveDe = (bbox) => bbox.map((x) => x.toFixed(4)).join('_').replace(/-/g, 'm');
export const archivoDe = (bbox) => `${DIR}/${claveDe(bbox)}.json`;

/** Consulta de Overpass: calles (según el tamaño del recuadro), parques, agua, costa y vías del tren. */
export function consulta(bbox) {
  const b = bbox.join(',');
  const grande = bbox[2] - bbox[0] > 0.018; // más de ~2 km de lado: sin calles de barrio (serían una mancha)
  const calles = grande ? 'motorway|trunk|primary|secondary|tertiary' : 'motorway|trunk|primary|secondary|tertiary|residential|living_street|pedestrian|unclassified';
  return `[out:json][timeout:40];(way["highway"~"^(${calles})$"](${b});way["leisure"~"^(park|garden|pitch|stadium)$"](${b});way["landuse"~"^(cemetery|grass|recreation_ground)$"](${b});way["amenity"="grave_yard"](${b});way["natural"="water"](${b});way["waterway"="riverbank"](${b});way["natural"="coastline"](${b});way["railway"="rail"](${b}););out geom(${b});`;
}

/**
 * Tramos dentro del recuadro (Overpass recorta la geometría y deja null en los puntos de afuera), sin puntos a menos
 * de ~4 m del anterior y redondeados a 5 decimales (≈1 m): el archivo queda chico.
 */
function tramos(geom) {
  const out = [[]];
  for (const g of geom ?? []) {
    if (!g) {
      if (out.at(-1).length) out.push([]);
      continue;
    }
    const p = [Math.round(g.lat * 1e5) / 1e5, Math.round(g.lon * 1e5) / 1e5];
    const t = out.at(-1);
    const u = t.at(-1);
    if (!u || Math.hypot(p[0] - u[0], (p[1] - u[1]) * COS) > 0.00004) t.push(p);
  }
  return out.filter((t) => t.length > 1);
}

/** Respuesta de Overpass → { vias, verdes, agua, costa, tren } con listas de [lat, lon]. */
export function ordenar(elements, bbox) {
  const d = { bbox, fuente: 'OpenStreetMap (ODbL)', vias: [], verdes: [], agua: [], costa: [], tren: [] };
  for (const e of elements ?? []) {
    const t = e.tags ?? {};
    const ts = tramos(e.geometry);
    if (!ts.length) continue;
    // Polígonos (parques, agua) recortados: los tramos se unen (lo de afuera igual no se ve).
    if (t.highway) for (const p of ts) d.vias.push({ k: t.highway, p });
    else if (t.leisure || t.landuse || t.amenity) d.verdes.push(ts.flat());
    else if (t.natural === 'water' || t.waterway === 'riverbank') d.agua.push(ts.flat());
    else if (t.natural === 'coastline') d.costa.push(...ts);
    else if (t.railway) d.tren.push(...ts);
  }
  // Las calles grandes arriba de las chicas.
  d.vias.sort((a, b) => (TRAZO[a.k] ?? 2) - (TRAZO[b.k] ?? 2));
  return d;
}

/** Datos guardados de un recuadro (o null). */
export function leerMapa(bbox) {
  const f = archivoDe(bbox);
  return existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : null;
}

/** Baja de Overpass el recuadro si no está guardado. Devuelve los datos o null si falló (nunca tira). */
export async function asegurarMapa(bbox, { fetchFn = fetch, espera = 3000 } = {}) {
  const ya = leerMapa(bbox);
  if (ya) return ya;
  if (bbox[2] - bbox[0] > LADO_MAXIMO) return null;
  for (let intento = 0; intento < 4; intento++) {
    try {
      const res = await fetchFn(OVERPASS[intento % OVERPASS.length], {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'chehagamos-redes/1.0' },
        body: `data=${encodeURIComponent(consulta(bbox))}`,
        signal: AbortSignal.timeout(60_000),
      });
      if (!res.ok) throw new Error(`Overpass ${res.status}`);
      const datos = ordenar((await res.json()).elements, bbox);
      if (!datos.vias.length) throw new Error('sin calles');
      mkdirSync(DIR, { recursive: true });
      writeFileSync(archivoDe(bbox), `${JSON.stringify(datos)}\n`);
      return datos;
    } catch (e) {
      if (intento === 3) console.log(`::warning::mapa ${claveDe(bbox)}: ${String(e.message ?? e).slice(0, 120)} (la pieza sale sin mapa)`);
      else await new Promise((r) => setTimeout(r, espera * (intento + 1)));
    }
  }
  return null;
}

/** Proyección del recuadro a un cuadrado de `lado` px. */
export const proyector = (bbox, lado) => {
  const [s, w, n, e] = bbox;
  return ([la, lo]) => [Math.round(((lo - w) / (e - w)) * lado * 10) / 10, Math.round(((n - la) / (n - s)) * lado * 10) / 10];
};

const ruta = (pts, xy) => pts.map((p, i) => `${i ? 'L' : 'M'}${xy(p).join(' ')}`).join('');

/**
 * SVG del mapa real de un recuadro: fondo, agua, verdes, vías del tren, calles y los alfileres. `puntos`: [lat, lon] de
 * los lugares (el primero, o `actual`, resaltado). Devuelve null si no hay datos guardados.
 */
export function mapaSvg(datos, lado, { ink, accent, fondo, puntos = [], actual = 0, atribucion = true }) {
  if (!datos) return null;
  const xy = proyector(datos.bbox, lado);
  const k = lado / 300;
  const capas = [
    `<rect width="${lado}" height="${lado}" fill="${fondo}"/>`,
    ...datos.agua.map((p) => `<path d="${ruta(p, xy)}Z" fill="${ink}" fill-opacity="0.14"/>`),
    ...datos.verdes.map((p) => `<path d="${ruta(p, xy)}Z" fill="${accent}" fill-opacity="0.13"/>`),
    ...datos.costa.map((p) => `<path d="${ruta(p, xy)}" fill="none" stroke="${ink}" stroke-opacity="0.35" stroke-width="${2 * k}"/>`),
    ...datos.tren.map((p) => `<path d="${ruta(p, xy)}" fill="none" stroke="${ink}" stroke-opacity="0.4" stroke-width="${1.6 * k}" stroke-dasharray="${5 * k} ${4 * k}"/>`),
    ...datos.vias.map((v) => `<path d="${ruta(v.p, xy)}" fill="none" stroke="${ink}" stroke-opacity="${(TRAZO[v.k] ?? 2) > 3 ? 0.62 : 0.34}" stroke-width="${(TRAZO[v.k] ?? 2) * k}" stroke-linecap="round" stroke-linejoin="round"/>`),
  ];
  if (puntos.length > 1) capas.push(`<path d="${ruta(puntos, xy)}" fill="none" stroke="${accent}" stroke-width="${4 * k}" stroke-dasharray="${8 * k} ${6 * k}" stroke-linecap="round"/>`);
  puntos.forEach((p, i) => {
    const [x, y] = xy(p);
    const es = i === actual;
    capas.push(es ? `<circle cx="${x}" cy="${y}" r="${30 * k}" fill="${accent}" fill-opacity="0.2"/><path transform="translate(${x - 18 * k} ${y - 48 * k}) scale(${1.5 * k})" fill="${accent}" d="M12 0C5.4 0 0 5.2 0 11.7 0 20.4 12 32 12 32s12-11.6 12-20.3C24 5.2 18.6 0 12 0z"/><circle cx="${x}" cy="${y - 30.5 * k}" r="${6.5 * k}" fill="${fondo}"/>` : `<circle cx="${x}" cy="${y}" r="${9 * k}" fill="${accent}" stroke="${fondo}" stroke-width="${3 * k}"/>`);
  });
  if (atribucion) capas.push(`<text x="${lado - 14 * k}" y="${lado - 9 * k}" text-anchor="end" font-family="Archivo, sans-serif" font-size="${Math.max(11, 11 * k)}" fill="${ink}" fill-opacity="0.55">${ATRIBUCION}</text>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${lado}" height="${lado}" viewBox="0 0 ${lado} ${lado}"><defs><clipPath id="c"><rect width="${lado}" height="${lado}" rx="${18 * k}"/></clipPath></defs><g clip-path="url(#c)">${capas.join('')}</g></svg>`;
}

/** Mapa real de un lugar del sitio (placas). null si el lugar no tiene coordenadas o el mapa no está bajado. */
export function mapaRealSvg(lugar, lado, colores) {
  const c = coordsLugar(lugar);
  if (!c) return null;
  const s = mapaSvg(leerMapa(recuadroLugar(lugar)), lado, { ...colores, puntos: [c] });
  return s ? Buffer.from(s) : null;
}

/** Datos del mapa de las paradas de un video (Remotion). null si faltan coordenadas o datos. */
export function mapaDeParadas(paradas) {
  const pts = (paradas ?? []).map((p) => p.coords).filter(Boolean);
  if (!pts.length) return null;
  return leerMapa(recuadro(pts));
}

/** Recuadros que necesita una pieza de la cola: uno por lugar con mapa en las placas y uno para el video. */
export function recuadrosDe(post) {
  const out = [];
  for (const s of post?.slides ?? []) if (s.grafico && s.lugar && coordsLugar(s.lugar)) out.push(recuadroLugar(s.lugar));
  const pts = (post?.remotion?.paradas ?? []).map((p) => p.coords ?? (p.lugar ? coordsLugar(p.lugar) : null)).filter(Boolean);
  if (pts.length) out.push(recuadro(pts));
  return out;
}

async function cli() {
  const arg = process.argv[2];
  let recuadros = [];
  if (arg === '--cola') {
    const hoy = fechaBA();
    const dir = 'content/social/cola';
    for (const f of readdirSync(dir).filter((x) => /^\d{4}-\d{2}-\d{2}(-\d)?\.json$/.test(x) && x.slice(0, 10) >= hoy)) recuadros.push(...recuadrosDe(JSON.parse(readFileSync(`${dir}/${f}`, 'utf8'))));
  } else if (arg && coordsLugar(arg)) recuadros = [recuadroLugar(arg)];
  else throw new Error('Uso: node scripts/social/mapa-real.mjs --cola | <lugar>');
  const unicos = [...new Map(recuadros.filter((b) => b[2] - b[0] <= LADO_MAXIMO).map((b) => [claveDe(b), b])).values()];
  // --tope <segundos> (por defecto 240): en el robot no puede comerse el tiempo de los videos; lo que falta, la próxima.
  const i = process.argv.indexOf('--tope');
  const tope = (i > 0 ? Number(process.argv[i + 1]) : 240) * 1000;
  const inicio = Date.now();
  let nuevos = 0;
  for (const b of unicos) {
    if (leerMapa(b)) continue;
    if (Date.now() - inicio > tope) {
      console.log('mapas: tope de tiempo, el resto en la próxima corrida');
      break;
    }
    if (await asegurarMapa(b)) nuevos++;
    await new Promise((r) => setTimeout(r, 1500)); // amable con el servidor público de Overpass
  }
  console.log(`mapas: ${unicos.length} necesarios, ${nuevos} bajados ahora`);
}

if (process.argv[1]?.endsWith('mapa-real.mjs')) cli().catch((e) => {
  console.error(e);
  process.exit(1);
});
