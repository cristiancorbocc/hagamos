// Memoria de números por publicación (auditoría RED-48, 21/12/2026). Cada red devuelve solo sus últimas 20 publicaciones
// (unos 3 días a 6 por día), así que el aprendizaje se olvidaba de todo lo anterior: los tres «gratis este finde» que más
// rindieron ya no estaban cuando se calcularon los pesos. Acá se guarda el último número visto de cada publicación.
// Lo actualiza analyze-learnings.mjs en cada turno. Sin textos de comentarios ni datos de personas.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { leerManual, mediaQueDecide } from './instagram-manual.mjs';

export const HISTORIAL_PIEZAS = 'content/social/datos/historial.json';
export const LISTA_DE = { instagram: 'media', tiktok: 'videos', youtube: 'videos', facebook: 'posts' };
const DIAS = 180;
// Solo lo que usa el aprendizaje.
const CAMPOS = {
  instagram: ['timestamp', 'media_type', 'like_count', 'comments_count', 'insights'],
  tiktok: ['title', 'create_time', 'view_count', 'like_count', 'comment_count', 'share_count'],
  youtube: ['publishedAt', 'viewCount', 'likeCount', 'commentCount', 'averageViewPercentage', 'averageViewDuration'],
  facebook: ['createdAt', 'url', 'reactions', 'comments', 'shares'],
};
const leer = (f, d) => (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : d);
const cuando = (x) => (x.create_time ? Number(x.create_time) * 1000 : Date.parse(x.timestamp ?? x.publishedAt ?? x.createdAt ?? ''));

/** Suma la bajada de una red al historial (puro). Un dato con error no pisa al último bueno. */
export function acumular(hist = {}, red, items = [], visto = new Date().toISOString()) {
  const de = { ...(hist[red] ?? {}) };
  for (const x of items) {
    if (!x?.id || x.insights?.error) continue;
    const previo = de[x.id];
    if (previo?.visto > visto) continue;
    const fila = Object.fromEntries(CAMPOS[red].filter((c) => x[c] != null).map((c) => [c, x[c]]));
    if (fila.title) fila.title = String(fila.title).slice(0, 160);
    de[x.id] = { ...previo, ...fila, visto };
  }
  const corte = Date.parse(visto) - DIAS * 864e5;
  for (const [id, x] of Object.entries(de)) if (cuando(x) < corte) delete de[id];
  return { ...hist, [red]: de };
}

/** Lo que bajó hoy la red más lo que ya no devuelve (puro). */
export function conHistorial(red, items = [], hist = {}) {
  const de = hist[red] ?? {};
  const hoy = new Set(items.map((x) => String(x.id)));
  // Una publicación de hoy cuyos números fallaron usa los últimos buenos.
  const actuales = items.map((x) => (x.insights?.error && de[x.id] ? { ...x, insights: de[x.id].insights } : x));
  return [...actuales, ...Object.entries(de).filter(([id]) => !hoy.has(id)).map(([id, x]) => ({ id, ...x }))];
}

/** Publicaciones de una red con toda su historia, desde los archivos. Instagram: solo la cuenta nueva cuando ya alcanza. */
export function publicaciones(red, datos = 'content/social/datos') {
  const nueva = red === 'instagram' ? mediaQueDecide(leerManual(datos)) : null;
  if (nueva) return nueva;
  return conHistorial(red, leer(`${datos}/${red}.json`, {})[LISTA_DE[red]] ?? [], leer(`${datos}/historial.json`, {}));
}

/** Actualiza content/social/datos/historial.json con las bajadas de hoy. */
export function actualizarHistorial(datos = 'content/social/datos') {
  let hist = leer(`${datos}/historial.json`, {});
  let ultimo = hist.fetchedAt ?? '';
  for (const red of Object.keys(LISTA_DE)) {
    const d = leer(`${datos}/${red}.json`, {});
    if (!d.fetchedAt || d.error) continue;
    hist = acumular(hist, red, d[LISTA_DE[red]] ?? [], d.fetchedAt);
    if (d.fetchedAt > ultimo) ultimo = d.fetchedAt;
  }
  // "fetchedAt": en un choque de dos turnos guardar.mjs se queda con el más nuevo.
  writeFileSync(`${datos}/historial.json`, `${JSON.stringify({ ...hist, fetchedAt: ultimo })}\n`);
  return hist;
}
