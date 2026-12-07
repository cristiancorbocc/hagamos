// Dueño, 07/12/2026: "En el subtítulo corregí redacción y coherencia" (salían "para tirarte en el", "de chicos y se",
// "Último día del finde" sin signos).
import { describe, expect, it } from 'vitest';
import { frasesDe } from '../../remotion/src/editorial';
// @ts-expect-error módulo JS de scripts sin tipos
import { puntuar } from '../../scripts/social/voz.mjs';

const conTiempos = (ws: string[]) => ws.map((w, i) => ({ w, t0: i * 0.3, t1: i * 0.3 + 0.25 }));
const renglones = (texto: string, dicho: string) => frasesDe(puntuar(conTiempos(dicho.split(' ')), texto)).map((f: { w: string }[]) => f.map((p) => p.w).join(' '));

describe('subtítulos', () => {
  it('devuelve los signos del guion a lo que dijo la voz', () => {
    expect(renglones('¡¿Último día del finde?! Elegí uno de estos tres y salí.', 'Último día del finde Elegí uno de estos tres y salí')).toEqual(['¡¿Último día del finde?!', 'Elegí uno de estos', 'tres y salí.']);
  });
  it('nunca corta en artículo, preposición o conjunción ni deja una palabra sola', () => {
    const r = renglones('Segunda: *Parque Avellaneda*, para tirarte en el pasto con mate.', 'Segunda Parque Avellaneda para tirarte en el pasto con mate');
    expect(r).toEqual(['Segunda:', 'Parque Avellaneda,', 'para tirarte en el pasto', 'con mate.']);
    for (const x of renglones('La República de los Niños es de 1951.', 'La República de los Niños es de 1951')) expect(x).not.toMatch(/ (el|la|los|de|y|se|en)$/);
    expect(renglones('La República de los Niños es de 1951.', 'La República de los Niños es de 1951').at(-1)).not.toBe('1951.');
  });
});
