// Barrio oficial de un punto (límites de BA Data, los mismos del mapa del molde «¿De qué barrio es?»). En ese juego una
// respuesta mal es lo peor que puede pasar: el robot comprueba cada ronda por coordenadas antes de armar el video.
// Comprobado el 21/12/2026 con las coordenadas del sitio: coincide con 728 de 744 lugares (los otros están en un límite).
import { readFileSync } from 'node:fs';

const DATOS = 'remotion/moldes/datos/barrios-svg.json';
// El dibujo ocupa justo el recuadro de la Ciudad: estos son sus bordes.
const OESTE = -58.5315, ANCHO = 0.1964, NORTE = -34.5265, ALTO = 0.1789;
let mapa = null;
const datos = () => (mapa ??= JSON.parse(readFileSync(DATOS, 'utf8')));
export const normal = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]/g, '');

/** Nombre del barrio (como en barrios-svg.json) de un punto [lat, lon]; null si queda fuera de la Ciudad. */
export function barrioDe([lat, lon]) {
  const { W, H, barrios } = datos();
  const x = ((lon - OESTE) / ANCHO) * W, y = ((NORTE - lat) / ALTO) * H;
  for (const [k, b] of Object.entries(barrios)) {
    let r = false;
    for (const parte of b.d.split('M').slice(1)) {
      const p = [...parte.matchAll(/(-?[\d.]+)[ ,](-?[\d.]+)/g)].map((m) => [Number(m[1]), Number(m[2])]);
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        if ((p[i][1] > y) !== (p[j][1] > y) && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) r = !r;
      }
    }
    if (r) return k;
  }
  return null;
}

/** Problemas de las rondas del juego (vacío = están bien). */
export function problemasDeRondas(items) {
  const out = [];
  const oficiales = new Map(Object.keys(datos().barrios).map((k) => [normal(k), k]));
  if (items?.length !== 3) out.push(`el juego lleva 3 rondas y la pieza tiene ${items?.length ?? 0}`);
  for (const r of items ?? []) {
    const q = `«${r.lugar}»`;
    if (r.opciones?.length !== 3 || new Set(r.opciones.map(normal)).size !== 3) out.push(`${q}: van 3 opciones distintas`);
    for (const o of r.opciones ?? []) if (!oficiales.has(normal(o))) out.push(`${q}: «${o}» no es uno de los 48 barrios oficiales`);
    // Dueño, 27/12/2026: «Estación Retiro, ¿dónde queda? Retiro… el juego no tiene sentido». El nombre no puede decir un barrio.
    const palabras = ` ${String(r.lugar ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]+/g, ' ').trim()} `;
    for (const o of new Set([...(r.opciones ?? []), r.geo ?? ''])) {
      const b = String(o).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]+/g, ' ').trim();
      if (b && palabras.includes(` ${b} `)) { out.push(`${q}: el nombre del lugar ya dice un barrio de las opciones («${o}»): el juego se contesta solo, cambiá el lugar`); break; }
    }
    const ok = r.opciones?.[r.correcta];
    if (!datos().barrios[r.geo]) out.push(`${q}: "geo" tiene que ser un nombre de barrios-svg.json`);
    if (normal(ok ?? '') !== normal(r.geo ?? '')) out.push(`${q}: la opción correcta («${ok}») no es el barrio del mapa («${r.geo}»)`);
    if (!Array.isArray(r.punto)) out.push(`${q}: falta "punto": [lat, lon] para comprobar el barrio`);
    else { const b = barrioDe(r.punto); if (b !== r.geo) out.push(`${q}: por coordenadas queda en ${b ?? 'ningún barrio de la Ciudad'}, no en ${r.geo}`); }
  }
  return out;
}
