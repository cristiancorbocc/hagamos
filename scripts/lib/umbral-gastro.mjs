// Umbral de gastronomía (dueño, 08/12/2026): todo lugar de comer o beber que recomendamos tiene ≥ 4,0 estrellas y
// ≥ 100 puntuaciones en Google Maps. Lo chequea scripts/gastronomia-umbral.mjs con la Places API, 30 por día, sin salir
// de la franja gratuita (1.000 consultas Enterprise por mes). Acá vive la lógica pura (con tests en
// src/places/umbralGastro.test.ts). Nunca se guarda la nota, la cantidad ni reseñas: solo pasa/no pasa y la fecha.

export const UMBRAL = { estrellas: 4, puntuaciones: 100 };
/** Tope del robot por corrida (el dueño: 30 por día). */
export const POR_DIA = 30;
/** Tope duro del mes, por debajo de las 1.000 gratis de Text Search Enterprise. */
export const TOPE_MES = 950;
/** Días que vale un chequeo (igual que la verificación de lugares volátiles). */
export const VIGENCIA_DIAS = 45;

/** Tipos de comer y beber del sitio (places.ts). */
export const KINDS_GASTRO = [
  'Café y bar', 'Bar notable', 'Café de especialidad', 'Coctelería', 'Cervecería', 'Terraza',
  'Restaurante', 'Parrilla', 'Bodegón', 'Pizzería', 'Heladería',
];

export const normalizar = (s) =>
  String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();

// Palabras que no identifican a un lugar (todos se llaman "bar", "café", "pizzería"...).
const GENERICAS = new Set([
  'el', 'la', 'los', 'las', 'de', 'del', 'y', 'e', 'bar', 'cafe', 'confiteria', 'pizzeria', 'restaurante', 'resto',
  'bodegon', 'parrilla', 'heladeria', 'cerveceria', 'club', 'the', 'buenos', 'aires', 'notable',
]);

const tokens = (s) => normalizar(s).split(' ').filter((t) => t.length > 1 && !GENERICAS.has(t));

/** ¿El resultado de Maps es el mismo lugar? Todas las palabras distintivas del nombre (sin paréntesis) aparecen. */
export function mismoLugar(nombre, nombreMaps) {
  const propio = tokens(String(nombre).replace(/\(.*?\)/g, ' '));
  const maps = new Set(tokens(nombreMaps));
  if (propio.length === 0) return normalizar(nombre) === normalizar(nombreMaps);
  return propio.every((t) => maps.has(t));
}

/**
 * Resultado de un chequeo a partir de los lugares que devolvió la API (solo se lee, no se guarda).
 * @returns {{ estado: 'pasa'|'no-pasa'|'cerrado'|'no-encontrado', placeId?: string }}
 */
export function evaluar(nombre, places, umbral = UMBRAL) {
  const p = (places ?? []).find((x) => mismoLugar(nombre, x?.displayName?.text ?? ''));
  if (!p) return { estado: 'no-encontrado' };
  if (p.businessStatus === 'CLOSED_PERMANENTLY') return { estado: 'cerrado', placeId: p.id };
  const ok = (p.rating ?? 0) >= umbral.estrellas && (p.userRatingCount ?? 0) >= umbral.puntuaciones;
  return { estado: ok ? 'pasa' : 'no-pasa', placeId: p.id };
}

const diasEntre = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000);

/**
 * Los próximos a chequear: primero los nunca chequeados, del barrio con menos planes al de más; después los vencidos
 * (más viejos primero). `planesPorBarrio` usa el barrio normalizado.
 */
export function elegir(candidatos, estado, planesPorBarrio, hoy, cupo) {
  const nb = (c) => planesPorBarrio[normalizar(c.barrio)] ?? 0;
  const nuevos = candidatos.filter((c) => !estado[c.id]).sort((a, b) => nb(a) - nb(b) || a.id.localeCompare(b.id));
  const vencidos = candidatos
    .filter((c) => estado[c.id] && diasEntre(estado[c.id].chequeado, hoy) >= VIGENCIA_DIAS)
    .sort((a, b) => estado[a.id].chequeado.localeCompare(estado[b.id].chequeado));
  return [...nuevos, ...vencidos].slice(0, Math.max(0, cupo));
}

/** Cuántas consultas quedan hoy sin pasar el tope diario ni el del mes. */
export function cupoDeHoy(uso, mes, porDia = POR_DIA, topeMes = TOPE_MES) {
  const usadas = uso?.mes === mes ? uso.consultas : 0;
  return Math.max(0, Math.min(porDia, topeMes - usadas));
}
