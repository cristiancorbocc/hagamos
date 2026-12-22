import '../events/agendaData';
import { describe, expect, it } from 'vitest';
import { corregirBusqueda } from '../pages/SearchPage';
import { corregir, crearVocabulario, distancia, sonido } from './corregir';

describe('corrector del buscador (UX-03, 22/12/2026)', () => {
  it('cuenta letras de diferencia, también dos dadas vuelta', () => {
    expect(distancia('palermo', 'palermo', 2)).toBe(0);
    expect(distancia('palremo', 'palermo', 2)).toBe(1);
    expect(distancia('palrmo', 'palermo', 2)).toBe(1);
    expect(distancia('teatro', 'museo', 1)).toBeGreaterThan(1);
  });

  it('lo que suena igual es igual', () => {
    expect(sonido('elado')).toBe(sonido('helado'));
    expect(sonido('serveza')).toBe(sonido('cerveza'));
    expect(sonido('pizeria')).toBe(sonido('pizzería'));
  });

  it('con los datos del sitio: los casos de la auditoría y otros comunes', () => {
    for (const [mal, bien] of [
      ['pizeria', 'pizzería'],
      ['piza', 'pizza'],
      ['teatro colom', 'teatro Colón'],
      ['bolichess', 'boliche'],
      ['palrmo', 'Palermo'],
      ['muceo en recolta', 'museo en Recoleta'],
    ] as const)
      expect(corregirBusqueda(mal)?.toLowerCase(), mal).toBe(bien.toLowerCase());
  });

  it('lo bien escrito no se toca: tipos, barrios, preguntas, plurales e inglés', () => {
    for (const q of ['pizzería', 'museos', 'San Telmo', '¿Qué hago el domingo con lluvia en Palermo?', 'birra', 'where to eat tonight in Palermo', 'free museums', 'recitales gratis'])
      expect(corregirBusqueda(q), q).toBeNull();
  });

  it('una palabra real que no está en el sitio no se cambia por otra', () => {
    for (const q of ['vegano', 'casino', 'kosher', 'hostel', 'padel']) expect(corregirBusqueda(q), q).toBeNull();
  });

  it('a medio escribir no es un error', () => {
    for (const q of ['paler', 'pizz', 'parri', 'muse']) expect(corregirBusqueda(q), q).toBeNull();
  });

  it('lo que no se parece a nada queda como está, y no inventa por la primera letra', () => {
    const v = crearVocabulario(['Palermo'], ['Carmen de Patagones'], ['una descripción']);
    expect(corregir('zzqxwvk', v)).toBeNull();
    expect(corregir('ramen', v)).toBeNull();
    expect(corregir('descripción', v)).toBeNull();
  });
});
