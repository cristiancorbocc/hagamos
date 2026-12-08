// Música propia con groove para los videos con voz (dueño, 06/12/2026: "pulso urbano / groove relajado: boombap
// instrumental suave, indie groove o house chill acorde a la vibra del plan"). Sale de banco-musical/catalogo.json
// (pistas propias hechas en local con MusicGen; el dueño aprobó usarlas el 05/12/2026). Solo pistas "disponible".
// Si no hay ninguna que sirva, el robot sigue con el catálogo CC BY de siempre (musica.mjs).
import { existsSync, readFileSync } from 'node:fs';

export const CATALOGO = 'banco-musical/catalogo.json';
/** Moods con pulso que acompañan voz, por vibra del plan (de más a menos preferido). */
export const VIBRAS = {
  noche: ['lofi-focus', 'neo-soul', 'urbano'],
  tarde: ['neo-soul', 'lofi-focus', 'urbano'],
  dia: ['urbano', 'energetico', 'neo-soul'],
};

/** Vibra del plan según la hora de la primera parada (o del turno). */
export function vibraDe(post) {
  const h = Number((post?.remotion?.paradas?.[0]?.hora ?? post?.publishAt ?? '12:00').slice(0, 2));
  return h >= 20 || h < 6 ? 'noche' : h >= 16 ? 'tarde' : 'dia';
}

export function pistasGroove(file = CATALOGO) {
  if (!existsSync(file)) return [];
  return JSON.parse(readFileSync(file, 'utf8')).pistas.filter((p) => p.estado === 'disponible' && !p.id.startsWith('ejemplo-') && Object.values(VIBRAS).flat().includes(p.mood) && existsSync(p.ruta));
}

/** La pista que mejor va con la vibra, sin repetir las recién usadas. { id, file, bpm, mood, para_voz } o null. */
export function elegirPistaPropia({ vibra = 'tarde', usadas = [], pistas = pistasGroove() } = {}) {
  const orden = VIBRAS[vibra] ?? VIBRAS.tarde;
  // `usadas` va del más viejo al más nuevo. Si todas sonaron, la que sonó hace más (nunca la misma dos veces seguidas).
  const libres = pistas.filter((p) => !usadas.includes(p.id));
  const ultimoUso = (p) => usadas.lastIndexOf(p.id);
  const pool = libres.length ? libres : [...pistas].sort((a, b) => ultimoUso(a) - ultimoUso(b)).slice(0, Math.max(1, Math.ceil(pistas.length / 2)));
  const puntaje = (p) => (orden.includes(p.mood) ? 10 - orden.indexOf(p.mood) * 3 : 0) + (p.para_voz ? 2 : 0);
  const p = [...pool].sort((a, b) => puntaje(b) - puntaje(a) || ultimoUso(a) - ultimoUso(b))[0];
  return p ? { id: p.id, file: p.ruta, bpm: p.medicion?.bpm_estimado ?? p.bpm, mood: p.mood, para_voz: Boolean(p.para_voz) } : null;
}
