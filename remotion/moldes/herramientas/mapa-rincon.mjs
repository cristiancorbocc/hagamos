// Mapa real de «El barrio que no te contaron» (componente rincon): las cuatro calles que encierran la manzana, con la
// geometría de OpenStreetMap (ODbL). La pieza lleva "rincon": { "centro": [lat, lon] } y "corte.mapa.calles" con las
// cuatro calles por su nombre en OpenStreetMap y su lado (n, e, s, o). Si las calles no se cruzan, el robot frena: nunca se
// dibuja un mapa inventado. El mapa bajado se puede guardar en remotion/moldes/auto/mapas/<stem>.json (se usa sin red).
//
// Uso: node remotion/moldes/herramientas/mapa-rincon.mjs <pieza.json>   → baja el mapa y lo guarda.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const DIR = 'remotion/moldes/auto/mapas';
const OVERPASS = ['https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter'];
const COS = Math.cos((-34.6 * Math.PI) / 180);
/** Medio lado de la zona que se consulta para buscar las esquinas (≈ 550 m). */
const RADIO = 0.005;
/** La manzana ocupa 1/5 del ancho del mapa: con el zoom del molde entra entera, con los carteles y arriba del subtítulo. */
const VECES = 5;

export const archivoMapa = (stem) => `${DIR}/${stem}.json`;

/** Distancia en grados de latitud. */
const dist = (a, b) => Math.hypot(a[0] - b[0], (a[1] - b[1]) * COS);

/** Esquina de dos calles: el punto que comparten más cerca del centro; null si no se cruzan. */
export function esquina(vias, a, b, centro) {
  const A = new Set(vias.filter((v) => v.n === a).flatMap((v) => v.p.map(String)));
  const comunes = vias.filter((v) => v.n === b).flatMap((v) => v.p).filter((p) => A.has(String(p)));
  return comunes.sort((x, y) => dist(x, centro) - dist(y, centro))[0] ?? null;
}

/** Las cuatro esquinas en el orden que espera el molde: NO, NE, SE, SO. */
export function esquinasDe(vias, calles, centro) {
  const de = (lado) => {
    const c = calles.filter((x) => x.lado === lado);
    if (c.length !== 1) throw new Error(`el mapa necesita una calle por lado (n, e, s, o): falta o sobra "${lado}"`);
    return c[0].n;
  };
  return [['n', 'o'], ['n', 'e'], ['s', 'e'], ['s', 'o']].map(([l1, l2]) => {
    const p = esquina(vias, de(l1), de(l2), centro);
    if (!p) throw new Error(`en OpenStreetMap «${de(l1)}» y «${de(l2)}» no se cruzan cerca de ese punto: revisá los nombres`);
    return p;
  });
}

/** ¿El punto queda adentro de la manzana? */
export function adentro(p, poligono) {
  let r = false;
  for (let i = 0, j = poligono.length - 1; i < poligono.length; j = i++) {
    const [y1, x1] = poligono[i], [y2, x2] = poligono[j];
    if ((y1 > p[0]) !== (y2 > p[0]) && p[1] < ((x2 - x1) * (p[0] - y1)) / (y2 - y1) + x1) r = !r;
  }
  return r;
}

/** Recuadro del dibujo alrededor de la manzana. */
export function recuadroDe(esq) {
  const la = esq.map((p) => p[0]), lo = esq.map((p) => p[1]);
  const cLa = (Math.min(...la) + Math.max(...la)) / 2, cLo = (Math.min(...lo) + Math.max(...lo)) / 2;
  const lado = Math.max(Math.max(...la) - Math.min(...la), (Math.max(...lo) - Math.min(...lo)) * COS);
  const medio = Math.max((lado * VECES) / 2, 0.002);
  const r = (x) => +x.toFixed(5);
  return [r(cLa - medio * 1.3), r(cLo - medio / COS), r(cLa + medio * 1.3), r(cLo + medio / COS)];
}

/** Respuesta de Overpass → { vias, verdes, tren } (los puntos de afuera del recuadro cortan el trazo). */
export function ordenar(elements) {
  const vias = [], verdes = [], tren = [];
  for (const e of elements ?? []) {
    const p = (e.geometry ?? []).filter(Boolean).map((g) => [+g.lat.toFixed(6), +g.lon.toFixed(6)]);
    if (p.length < 2) continue;
    if (e.tags?.highway) vias.push({ k: e.tags.highway, n: e.tags.name ?? '', p });
    else if (e.tags?.railway) tren.push(p);
    else verdes.push(p);
  }
  return { vias, verdes, tren };
}

export async function overpass(bbox) {
  const b = bbox.join(',');
  const q = `[out:json][timeout:40];(way["highway"~"^(primary|secondary|tertiary|residential|living_street|pedestrian|unclassified)$"](${b});way["leisure"~"^(park|pitch|stadium)$"](${b});way["railway"="rail"](${b}););out geom;`;
  const fallas = [];
  for (const espera of [0, 15, 40]) {
    if (espera) await new Promise((r) => setTimeout(r, espera * 1000));
    for (const u of OVERPASS) {
      try {
        const r = await fetch(u, { method: 'POST', body: 'data=' + encodeURIComponent(q), headers: { 'User-Agent': 'chehagamos-mapas/1.0', 'Content-Type': 'application/x-www-form-urlencoded' }, signal: AbortSignal.timeout(45000) });
        if (r.ok) return ordenar((await r.json()).elements);
        fallas.push(`${new URL(u).host} ${r.status}`);
      } catch (e) { fallas.push(`${new URL(u).host} ${e.message}`); }
    }
  }
  throw new Error(`no se pudo bajar el mapa de OpenStreetMap: ${fallas.slice(-3).join(' · ')}`);
}

/** El mapa de la pieza: el guardado si existe; si no, se baja. */
export async function mapaRincon(pieza) {
  const guardado = archivoMapa(pieza.stem);
  if (existsSync(guardado)) return JSON.parse(readFileSync(guardado, 'utf8'));
  const centro = pieza.rincon?.centro, calles = pieza.corte?.mapa?.calles ?? [];
  if (!Array.isArray(centro) || centro.length !== 2) throw new Error('falta "rincon": { "centro": [lat, lon] } para dibujar el mapa');
  const [la, lo] = centro;
  const d = await overpass([la - RADIO, lo - RADIO / COS, la + RADIO, lo + RADIO / COS]);
  const paradas = esquinasDe(d.vias, calles, centro);
  if (!adentro(centro, paradas)) throw new Error('el lugar no queda adentro de esas cuatro calles: revisá los lados');
  return { bbox: recuadroDe(paradas), ...d, paradas };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const pieza = JSON.parse(readFileSync(process.argv[2], 'utf8'));
  const m = await mapaRincon(pieza);
  mkdirSync(DIR, { recursive: true });
  writeFileSync(archivoMapa(pieza.stem), JSON.stringify(m));
  console.log(`mapa de ${pieza.stem}: ${m.vias.length} calles, esquinas ${m.paradas.map((p) => p.join(',')).join(' | ')}`);
}
