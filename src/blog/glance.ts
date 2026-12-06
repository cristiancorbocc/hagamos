// "De un vistazo": tabla comparativa automática para las guías que no tienen una propia. Sale de los lugares que la
// guía ya recomienda (bloques `places`), con datos duros de la ficha: barrio, tipo, si es gratis y si va con chicos.
// Sin horarios ni precios (cambian). Va justo después de la respuesta directa del primer párrafo.
import { EN_KIND } from '../places/en';
import { PLACES } from '../places/places';
import type { Block, Post } from './posts';

const MIN_ROWS = 3;
const MAX_ROWS = 12;

export function glanceTable(post: Post): Extract<Block, { type: 'table' }> | null {
  if (post.blocks.some((b) => b.type === 'table')) return null;
  const ids = [...new Set(post.blocks.flatMap((b) => (b.type === 'places' ? b.ids : [])))];
  const places = ids.flatMap((id) => PLACES.filter((p) => p.id === id)).slice(0, MAX_ROWS);
  if (places.length < MIN_ROWS) return null;
  const en = post.lang === 'en';
  return {
    type: 'table',
    caption: en ? 'At a glance: the places in this guide' : 'De un vistazo: los lugares de esta guía',
    head: en ? ['Place', 'Neighborhood', 'Type', 'Entry', 'With kids'] : ['Lugar', 'Barrio', 'Tipo', 'Entrada', 'Con chicos'],
    rows: places.map((p) => [
      p.name,
      p.barrio,
      en ? EN_KIND[p.kind] : p.kind,
      p.free ? (en ? 'Free' : 'Gratis') : en ? 'Check the official site' : 'Confirmala en la fuente',
      p.kids ? (en ? 'Yes' : 'Sí') : '—',
    ]),
  };
}

/** La guía con su tabla "De un vistazo" después del primer párrafo (si no tiene tabla propia y hay datos). */
export function withGlance(post: Post): Post {
  const table = glanceTable(post);
  if (!table || post.blocks[0]?.type !== 'p') return post;
  return { ...post, blocks: [post.blocks[0], table, ...post.blocks.slice(1)] };
}
