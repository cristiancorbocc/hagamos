import { describe, expect, it } from 'vitest';
import { PLACES } from '../places/places';
import { VENUE_FICHAS } from '../photos/eventPhoto';
import { SALAS_FICHAS, comoEsElLugar, salaDe } from './sala';

describe('Cómo es el lugar (UX-15)', () => {
  it('cada sala tiene un texto corto, sin precios ni horarios, y la fuente que se abrió', () => {
    expect(SALAS_FICHAS.length).toBeGreaterThan(15);
    for (const s of SALAS_FICHAS) {
      expect(s.texto.length, s.nombre).toBeGreaterThanOrEqual(80);
      expect(s.texto.length, s.nombre).toBeLessThanOrEqual(280);
      expect(s.texto, s.nombre).toMatch(/\.$/);
      expect(s.texto, s.nombre).not.toMatch(/\$|\bapp\b|!|\d\s*(h|hs|horas)\b|imperdible|mágic|icónic|único en/i);
      expect(s.fuente, s.nombre).toMatch(/^https:\/\//);
      expect(s.fuente, s.nombre).not.toMatch(/google\.|tripadvisor|wikipedia/);
      expect(s.verificado, s.nombre).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
    expect(new Set(SALAS_FICHAS.map((s) => s.nombre)).size).toBe(SALAS_FICHAS.length);
  });

  it('reconoce la sala por su nombre, nunca por parecido', () => {
    const una = SALAS_FICHAS[0]!;
    expect(salaDe(una.nombre)).toBe(una);
    expect(salaDe(`${una.nombre} - Sala chica`)).toBe(una);
    expect(salaDe(`${una.nombre.toUpperCase()} (planta alta)`)).toBe(una);
    expect(salaDe(`Bar al lado de ${una.nombre}`)).toBeUndefined();
    expect(comoEsElLugar('')).toBeNull();
    expect(comoEsElLugar('Una sala que no conocemos')).toBeNull();
  });

  it('sin texto propio usa la frase de la ficha del lugar y lleva a ella', () => {
    const [, id] = VENUE_FICHAS.find(([, f]) => f === 'teatro-colon')!;
    const p = PLACES.find((x) => x.id === id)!;
    expect(comoEsElLugar('Teatro Colón')).toEqual({ texto: p.why, ficha: { to: `/lugares/${id}`, nombre: p.name } });
  });
});
