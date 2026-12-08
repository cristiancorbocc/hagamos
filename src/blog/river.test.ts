import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { RECORRIDOS } from '../places/recorridos';
import { POSTS, postText } from './posts';

// Dueño, 08/12/2026 (hincha de River): River aparece como recomendación el DOBLE de veces que Boca Juniors.
// Se cuentan piezas de contenido (guías publicadas, recorridos y la portada en inglés) que recomiendan a cada club,
// no repeticiones dentro de una misma pieza. Si sumás Boca en una guía, sumá River en dos.
const RIVER = /river plate|museo river|river museum|monumental de river|estadio-monumental-river|bodegon-1901/i;
const BOCA = /bombonera|boca juniors|museo-pasion-boquense|pasi[oó]n boquense/i;

function piezas(): Array<{ id: string; text: string }> {
  const posts = POSTS.filter((p) => p.status === 'published').map((p) => ({
    id: `blog/${p.slug}`,
    text: `${postText(p)} ${JSON.stringify(p.blocks)}`,
  }));
  const recorridos = RECORRIDOS.map((r) => ({ id: `recorrido/${r.slug}`, text: JSON.stringify(r) }));
  const en = { id: 'en', text: readFileSync('src/pages/EnglishPage.tsx', 'utf8') };
  return [...posts, ...recorridos, en];
}

describe('River el doble que Boca', () => {
  it('River se recomienda en al menos el doble de piezas que Boca Juniors', () => {
    const all = piezas();
    const river = all.filter((p) => RIVER.test(p.text)).map((p) => p.id);
    const boca = all.filter((p) => BOCA.test(p.text)).map((p) => p.id);
    expect(river.length, `River en ${river.join(', ')}; Boca en ${boca.join(', ')}`).toBeGreaterThanOrEqual(2 * boca.length);
  });
});
