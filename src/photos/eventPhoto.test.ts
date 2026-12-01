import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import AGENDA from '../../content/events.json';
import { CATEGORIES, type AgendaEvent } from '../events/importer';
import { EXTRA_PHOTOS } from './credits';
import { eventPhoto } from './eventPhoto';

describe('foto de cada actividad', () => {
  it('sede conocida: foto real de la sede; si no, foto ilustrativa del tipo', () => {
    expect(eventPhoto({ venue: 'Palacio Libertad · Auditorio Nacional', category: 'Música' })).toEqual({ src: '/fotos/palacio-libertad.webp', illustrative: false });
    expect(eventPhoto({ venue: 'Sala Martín Coronado / Teatro San Martín', category: 'Teatro' }).src).toBe('/fotos/teatro-san-martin.webp');
    expect(eventPhoto({ venue: 'Teatro Colón', category: 'Danza' })).toEqual({ src: '/lugares/teatro-colon.webp', illustrative: false });
    expect(eventPhoto({ venue: 'Un lugar cualquiera', category: 'Teatro' })).toEqual({ src: '/fotos/cervantes.webp', illustrative: true });
    expect(eventPhoto({ venue: '', category: 'Otros' }).illustrative).toBe(true);
  });

  it('todas las fotos existen y tienen crédito, para cada tipo y cada actividad de la agenda real', () => {
    const srcs = new Set([
      ...CATEGORIES.map((category) => eventPhoto({ venue: '', category }).src),
      ...(AGENDA as AgendaEvent[]).map((e) => eventPhoto(e).src),
    ]);
    for (const src of srcs) {
      expect(existsSync(`public${src}`), src).toBe(true);
      if (src.startsWith('/fotos/')) expect(EXTRA_PHOTOS[src.slice(7, -5)], src).toBeDefined();
    }
  });

  it('casi la mitad de la agenda tiene la foto real de su sede', () => {
    const events = AGENDA as AgendaEvent[];
    const real = events.filter((e) => !eventPhoto(e).illustrative).length;
    expect(real / events.length).toBeGreaterThan(0.35);
  });
});
