// Relacionados de las guías ("Más lugares de la zona", listas por tipo, gratis, con chicos): no repiten lo que la
// guía ya mostró. Se resuelven una sola vez por guía, así la página, el Markdown y el índice ven lo mismo.
// Se excluyen los lugares de los bloques `places` (en cualquier parte de la guía) y los de relacionados anteriores;
// el límite se cumple con otros lugares del mismo filtro. Si no queda nada, el bloque sale (con su título si quedaba solo).
import { PLACES } from '../places/places';
import type { Block, Post } from './posts';

type Where = Extract<Block, { type: 'placesWhere' }>;

export function placesWhereList(b: Where, shown: ReadonlySet<string>) {
  return PLACES.filter(
    (p) =>
      !shown.has(p.id) &&
      (!b.zone || p.zone === b.zone) &&
      (!b.free || p.free) &&
      (!b.kids || p.kids) &&
      (!b.kinds || b.kinds.includes(p.kind)),
  ).slice(0, b.limit ?? 6);
}

export function resolveRelated(post: Post): Post {
  if (!post.blocks.some((b) => b.type === 'placesWhere')) return post;
  const shown = new Set(post.blocks.flatMap((b) => (b.type === 'places' ? b.ids : [])));
  const out: Block[] = [];
  post.blocks.forEach((b, i) => {
    if (b.type !== 'placesWhere') {
      out.push(b);
      return;
    }
    const ids = placesWhereList(b, shown).map((p) => p.id);
    if (ids.length > 0) {
      ids.forEach((id) => shown.add(id));
      out.push({ type: 'places', ids });
      return;
    }
    // Vacío: no se muestra. Si el título y su texto quedaban solos, se van con él.
    const next = post.blocks[i + 1];
    if (next && next.type !== 'h2' && next.type !== 'cta' && next.type !== 'faq') return;
    let k = out.length;
    while (k > 0 && out[k - 1]!.type === 'p') k--;
    if (k > 0 && out[k - 1]!.type === 'h2') out.length = k - 1;
  });
  return { ...post, blocks: out };
}
