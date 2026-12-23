import { describe, expect, it } from 'vitest';
import { fichaDeSala } from '../photos/eventPhoto';
import { placeCoords, nearbyCombos } from '../places/nearby';
import { PLACES } from '../places/places';
import { lugarDeSala } from './lugarDeSala';

const id = (v: string) => lugarDeSala(v)?.id;

describe('la ficha de la sala de una actividad', () => {
  it('la reconoce por el nombre exacto, por la lista de las fotos o por un alias', () => {
    expect(id('Bebop Club')).toBe('bebop-club');
    expect(id('SALÓN MARABU')).toBe('salon-marabu');
    expect(id('Teatro Ciego - Palermo')).toBe('teatro-ciego');
    expect(id('La Trastienda')).toBe('la-trastienda');
    expect(id('Humboldt | Niceto Club')).toBe('humboldt-sala-palermo');
    expect(id('Club Villa Malcom')).toBe('club-villa-malcolm');
    expect(id('Tramway Histórico de Buenos Aires')).toBe('tranvia-historico-de-caballito');
  });

  it('nunca por parecido', () => {
    for (const v of ['', 'Plaza Dorrego', 'Asociación Armenia', 'Bar al lado de Bebop Club', 'Una sala que no conocemos']) expect(id(v), v).toBeUndefined();
  });

  it('ninguna sala con ficha se recomienda a sí misma en "Combinar con algo cerca"', () => {
    for (const p of PLACES) {
      const from = placeCoords(p.id);
      const sala = from && lugarDeSala(p.name);
      if (!from || !sala) continue;
      expect(nearbyCombos(from, { excludeId: [sala.id, fichaDeSala(p.name)] }).map((c) => c.place.id), p.name).not.toContain(p.id);
    }
  });
});
