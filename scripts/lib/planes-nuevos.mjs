// Planes nuevos de un día para el reporte diario (dueño, 15/12/2026: "cuántos planes nuevos sumamos en el día
// anterior al día del reporte"). Compara lo que había en el repositorio a la medianoche de Buenos Aires al empezar y
// al terminar ese día: un plan es nuevo si su id no estaba antes. Cuenta lo mismo que el contador "en la guía" de la
// portada: agenda (fuentes abiertas + curada, solo lo vigente), lugares y escapadas (en auto y en avión).
import { execFileSync } from 'node:child_process';

export const ARCHIVOS = {
  agenda: ['content/curated-events.json', 'content/events.json'],
  lugares: ['src/places/places.ts'],
  escapadas: ['src/escapadas/escapadas.ts', 'src/escapadas/avion.ts'],
};

const idsAgenda = (textos, desde) => {
  const ids = new Set();
  for (const t of textos) {
    if (!t) continue;
    for (const e of JSON.parse(t)) if (e?.id && (!desde || !e.end || e.end >= desde)) ids.add(e.id);
  }
  return ids;
};
const idsPorPatron = (textos, re) => {
  const ids = new Set();
  for (const t of textos) for (const m of String(t ?? '').matchAll(re)) ids.add(m[1]);
  return ids;
};
const LUGAR = /^ {2}\{ id: '([^']+)', name:/gm;
const ESCAPADA = /^ {4}slug: '([^']+)'/gm;

/** Ids de cada tipo a partir del texto de los archivos (`textos[ruta]`). `desde`: agenda vigente desde ese día. */
export function idsDePlanes(textos, desde) {
  const de = (tipo) => ARCHIVOS[tipo].map((f) => textos[f]);
  return {
    agenda: idsAgenda(de('agenda'), desde),
    lugares: idsPorPatron(de('lugares'), LUGAR),
    escapadas: idsPorPatron(de('escapadas'), ESCAPADA),
  };
}

/** Cuántos ids de `despues` no estaban en `antes`, por tipo y en total. */
export function contarNuevos(antes, despues) {
  const r = {};
  for (const tipo of Object.keys(ARCHIVOS)) r[tipo] = [...despues[tipo]].filter((id) => !antes[tipo].has(id)).length;
  r.total = r.agenda + r.lugares + r.escapadas;
  return r;
}

const git = (args) => execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
const textosEn = (rev) =>
  Object.fromEntries(Object.values(ARCHIVOS).flat().map((f) => {
    try { return [f, git(['show', `${rev}:${f}`])]; } catch { return [f, '']; }
  }));

/**
 * Planes nuevos del día `fecha` (AAAA-MM-DD, hora de Buenos Aires) según el historial de git. Devuelve null si no
 * hay historial suficiente (copia sin historia o repo más nuevo que ese día).
 */
export function planesNuevosDelDia(fecha) {
  const medianoche = (d) => `${d}T03:00:00Z`; // 00:00 en Buenos Aires (UTC−3, sin horario de verano)
  const siguiente = new Date(Date.parse(`${fecha}T12:00:00Z`) + 86400000).toISOString().slice(0, 10);
  try {
    const revAntes = git(['rev-list', '-1', '--first-parent', `--before=${medianoche(fecha)}`, 'HEAD']);
    const revDespues = git(['rev-list', '-1', '--first-parent', `--before=${medianoche(siguiente)}`, 'HEAD']);
    if (!revAntes || !revDespues) return null;
    const antes = idsDePlanes(textosEn(revAntes));
    const despues = idsDePlanes(textosEn(revDespues), fecha);
    if (!despues.lugares.size) return null;
    return contarNuevos(antes, despues);
  } catch {
    return null;
  }
}
