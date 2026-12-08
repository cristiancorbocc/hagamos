// Umbral de gastronomía (dueño, 08/12/2026): todo lugar de comer o beber que recomendamos tiene que tener buena nota y
// muchas opiniones en Google Maps. Sin API ni tarjeta (dueño: "no quiero poner la tarjeta"): Claude mira la ficha
// pública de cada lugar en el navegador, 30 por día (tarea programada "gastronomia-umbral"), y anota con
// scripts/gastronomia-umbral.mjs solo el NIVEL que alcanza, nunca la nota, la cantidad ni reseñas.
// Hay dos cortes en juego hasta que el dueño confirme uno; se anota el nivel para que ninguno obligue a re-chequear.
// Lógica pura, con tests en src/places/umbralGastro.test.ts.

export const CORTES = {
  /** 4,3★, 500 opiniones (y 10 años abierto, que se mira en la fuente). Sesión de River, 08/12. */
  exigente: { estrellas: 4.3, opiniones: 500 },
  /** 4,0★, 100 opiniones (y 2 años abierto). Sesión de gastronomía, 08/12. */
  amplio: { estrellas: 4, opiniones: 100 },
};
/** Tope por día (dueño: "de a 30 por día"). */
export const POR_DIA = 30;
/** Días que vale un chequeo (igual que la verificación de lugares volátiles). */
export const VIGENCIA_DIAS = 45;
export const ESTADOS = ['pasa-exigente', 'pasa-amplio', 'no-pasa', 'cerrado', 'no-encontrado'];

/** Tipos de comer y beber del sitio (places.ts). */
export const KINDS_GASTRO = [
  'Café y bar', 'Bar notable', 'Café de especialidad', 'Coctelería', 'Cervecería', 'Terraza',
  'Restaurante', 'Parrilla', 'Bodegón', 'Pizzería', 'Heladería',
];

export const normalizar = (s) =>
  String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();

/** Lee "4.5" o "4,5" y "8,503" u "8.503" como en la ficha de Maps. */
export const numero = (s) => {
  const t = String(s ?? '').trim();
  if (/^\d+[.,]\d$/.test(t)) return Number(t.replace(',', '.'));
  return Number(t.replace(/[.,\s]/g, ''));
};

/** Nivel que alcanza un lugar (se calcula en memoria; a disco va solo el nivel). */
export function nivel(estrellas, opiniones) {
  const ok = (c) => estrellas >= c.estrellas && opiniones >= c.opiniones;
  if (ok(CORTES.exigente)) return 'pasa-exigente';
  if (ok(CORTES.amplio)) return 'pasa-amplio';
  return 'no-pasa';
}

/** ¿Pasa el corte vigente? (`corte`: 'exigente' | 'amplio'). */
export const pasa = (estado, corte) =>
  estado === 'pasa-exigente' || (corte === 'amplio' && estado === 'pasa-amplio');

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

/** Cuántos quedan hoy: 30 menos los ya chequeados hoy. */
export const cupoDeHoy = (estado, hoy, porDia = POR_DIA) =>
  Math.max(0, porDia - Object.values(estado).filter((e) => e.chequeado === hoy).length);
