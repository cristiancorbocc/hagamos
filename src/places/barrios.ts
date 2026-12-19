// Páginas de barrio (11/12/2026): todo barrio con lugares en la guía tiene página; con dos o más lugares y una intro
// escrita (BARRIO_INTROS) se indexa; con menos queda "noindex, follow" hasta que tenga contenido propio. Un barrio sin
// planes con fecha nunca queda sin salida: muestra sus lugares y los planes de los barrios vecinos con la distancia.
import { barrioSlug } from '../events/zones';
import { PLACE_COORDS } from './coords';
import { BARRIO_INTROS } from './details';
import { PLACES } from './places';

/** Centro aproximado de barrios que todavía no tienen lugares con coordenadas (para medir distancias a los vecinos). */
const CENTRO_APROX: Readonly<Record<string, readonly [number, number]>> = {
  'Vélez Sarsfield': [-34.6335, -58.4985],
  'Villa Lugano': [-34.6832, -58.4672],
};

export const MIN_LUGARES_INDEXABLE = 2;

const lugaresDe = (b: string) => PLACES.filter((p) => p.barrio === b && p.zone !== 'Escapadas');

/** Todos los barrios con página (con o sin intro escrita), en orden alfabético. */
export const BARRIOS_TODOS: readonly string[] = [
  ...new Set([...PLACES.filter((p) => p.zone !== 'Escapadas').map((p) => p.barrio), ...Object.keys(CENTRO_APROX), ...Object.keys(BARRIO_INTROS)]),
].sort((a, b) => a.localeCompare(b, 'es'));

export const barrioPaginaDeSlug = (slug: string) => BARRIOS_TODOS.find((b) => barrioSlug(b) === slug) ?? null;

/** Se indexa solo con contenido real: intro escrita y dos lugares o más. */
export const barrioIndexable = (b: string) => Boolean(BARRIO_INTROS[b]) && lugaresDe(b).length >= MIN_LUGARES_INDEXABLE;

const KIND_PLURAL = (kinds: string[]) => (kinds.length ? ` (${kinds.join(', ').toLowerCase()})` : '');

/** Intro del barrio: la escrita a mano o, si no hay, una armada solo con los lugares de la guía (sin datos nuevos). */
export function barrioIntroDe(b: string): string {
  const escrita = BARRIO_INTROS[b];
  if (escrita) return escrita;
  const l = lugaresDe(b);
  if (l.length === 0) {
    return `${b} es un barrio porteño que todavía no tiene lugares propios en la guía de Che, hagamos. Mirá abajo qué hay en los barrios de al lado y a qué distancia queda cada plan.`;
  }
  const nombres = l.map((p) => p.name);
  const lista = nombres.length === 1 ? nombres[0] : `${nombres.slice(0, -1).join(', ')} y ${nombres[nombres.length - 1]}`;
  return `${b} es un barrio de Buenos Aires donde la guía de Che, hagamos tiene ${l.length === 1 ? 'un lugar' : `${l.length} lugares`}${KIND_PLURAL([...new Set(l.map((p) => p.kind))])}: ${lista}. Las actividades con fecha de los barrios de al lado aparecen más abajo, con la distancia.`;
}

export function barrioCentro(b: string): readonly [number, number] | null {
  const pts = lugaresDe(b).flatMap((p) => (PLACE_COORDS[p.id] ? [PLACE_COORDS[p.id]!] : []));
  if (pts.length) return [pts.reduce((s, c) => s + c[0], 0) / pts.length, pts.reduce((s, c) => s + c[1], 0) / pts.length];
  return CENTRO_APROX[b] ?? null;
}

export function km(a: readonly [number, number], b: readonly [number, number]): number {
  const r = Math.PI / 180;
  const h = Math.sin(((b[0] - a[0]) * r) / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(((b[1] - a[1]) * r) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

/** "a 1,8 km", "a menos de 1 km": distancia en línea recta entre centros, redondeada. */
export function kmTexto(d: number): string {
  if (d < 1) return 'a menos de 1 km';
  return `a ${d < 10 ? d.toFixed(1).replace('.', ',') : Math.round(d)} km`;
}

/** Barrios con página más cercanos (de menor a mayor distancia), sin el propio. */
export function barriosVecinos(b: string, max = 6): Array<{ barrio: string; km: number }> {
  const c = barrioCentro(b);
  if (!c) return [];
  return BARRIOS_TODOS.filter((x) => x !== b)
    .flatMap((x) => {
      const cx = barrioCentro(x);
      return cx ? [{ barrio: x, km: km(c, cx) }] : [];
    })
    .sort((p, q) => p.km - q.km)
    .slice(0, max);
}
