// B-roll atmosférico (dueño, 06/12/2026): planos detalle y de atmósfera por categoría, nunca el plano frontal genérico
// de gente mirando a cámara. Lo usan banco-libre.mjs (Pixabay), broll.mjs (escenas) y el banco visual en Python
// (scripts/visual/ba_visual.py lee content/social/banco/busquedas.json).
import { existsSync, readFileSync } from 'node:fs';

export const BUSQUEDAS = 'content/social/banco/busquedas.json';
export const CATEGORIAS = ['vibra', 'luz', 'textura', 'calle', 'mesa', 'arte'];

/** Tags que delatan la foto de banco genérica: posando, sonriendo a cámara, retrato, selfie, oficina. */
const GENERICO = /\b(portrait|selfie|posing|pose|model|smiling|smile|looking at camera|businessman|businesswoman|office|headshot|happy (?:woman|man|people|couple|family)|thumbs up|teamwork|handshake|studio shot)\b/i;
/** Tags que suman: detalle, textura, luz, manos, objetos, calle sin protagonista. */
const ATMOSFERA = /\b(close[- ]?up|detail|macro|texture|bokeh|light|lights|neon|shadow|silhouette|hands|steam|smoke|reflection|window|rain|drops|street|cobblestone|facade|tiles|wall|mural|graffiti|table|glass|coffee|wine|vinyl|record|book|candle|lamp|sunset|dusk|night|blur|motion|tram|bus)\b/gi;

/** true si el clip o la foto es el plano genérico de banco que no queremos. */
export const esGenerico = (tags = '') => GENERICO.test(String(tags));

/** Cuánto huele a atmósfera (0 = nada). */
export const puntajeAtmosfera = (tags = '') => new Set((String(tags).match(ATMOSFERA) ?? []).map((t) => t.toLowerCase())).size;

/** Búsquedas por categoría; el archivo puede traer { categorias: { vibra: [...], ... } } o la lista vieja. */
export function busquedasPorCategoria(file = BUSQUEDAS) {
  if (!existsSync(file)) return {};
  const j = JSON.parse(readFileSync(file, 'utf8'));
  return j.categorias ?? { general: j.busquedas ?? [] };
}

/** Lista plana (categoría primero), para los scripts que recorren todo. */
export const busquedasPlanas = (file = BUSQUEDAS) => Object.entries(busquedasPorCategoria(file)).flatMap(([cat, qs]) => qs.map((q) => ({ cat, q })));
