import { describe, expect, it } from 'vitest';
import { POSTS, type Post } from './posts';
import { resolveRelated } from './related';

const idsOf = (p: Post) => p.blocks.flatMap((b) => (b.type === 'places' ? b.ids : []));

describe('blog: relacionados sin repetir lo que la guía ya mostró', () => {
  it('"Más lugares de la zona" de Palermo no repite los lugares del cuerpo', () => {
    const raw = POSTS.find((p) => p.slug === 'que-hacer-en-palermo')!;
    const cuerpo = new Set(idsOf(raw));
    const r = resolveRelated(raw);
    const lista = r.blocks.filter((b) => b.type === 'places');
    // Bloques de lugares escritos a mano + la lista de "Más lugares de la zona" (la última).
    expect(lista.length).toBe(raw.blocks.filter((b) => b.type === 'places').length + 1);
    for (const id of (lista[lista.length - 1] as { ids: string[] }).ids) expect(cuerpo.has(id), id).toBe(false);
  });

  it('ninguna guía repite un lugar en sus relacionados', () => {
    for (const p of POSTS) {
      const cuerpo = new Set(idsOf(p));
      const r = resolveRelated(p).blocks.filter((b) => b.type === 'places');
      const escritos = p.blocks.filter((b) => b.type === 'places').length;
      const vistos = new Set<string>();
      for (const b of r.slice(escritos > 0 ? 0 : 0)) {
        if (!p.blocks.includes(b)) for (const id of b.ids) { expect(cuerpo.has(id) || vistos.has(id), `${p.slug}: ${id}`).toBe(false); vistos.add(id); }
      }
    }
  });

  it('si no queda nada, el bloque y su título sale y nunca queda vacío', () => {
    const base = POSTS.find((p) => p.slug === 'que-hacer-en-palermo')!;
    const todos = resolveRelated({
      ...base,
      blocks: [
        { type: 'p', text: 'x' },
        { type: 'h2', text: 'Solo' },
        { type: 'p', text: 'y' },
        { type: 'placesWhere', zone: 'Palermo y Chacarita', limit: 500 },
        { type: 'placesWhere', zone: 'Palermo y Chacarita' },
      ],
    });
    expect(todos.blocks.at(-1)!.type).toBe('places');
    const sin = resolveRelated({
      ...base,
      blocks: [
        { type: 'h2', text: 'Solo' },
        { type: 'p', text: 'y' },
        { type: 'placesWhere', zone: 'Palermo y Chacarita', limit: 500 },
        { type: 'h2', text: 'Otro' },
        { type: 'placesWhere', zone: 'Palermo y Chacarita' },
        { type: 'p', text: 'z' },
      ],
    });
    expect(sin.blocks.filter((b) => b.type === 'places' && b.ids.length === 0)).toHaveLength(0);
  });
});
