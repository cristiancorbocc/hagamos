import { describe, expect, it } from 'vitest';
import type { AgendaEvent } from '../events/importer';
import { enlacesDeEvento } from './EventEnlaces';

const evento = (x: Partial<AgendaEvent>): AgendaEvent =>
  ({
    id: 'e1', title: 'Obra', category: 'Teatro', venue: 'Sala X', address: '', barrio: 'Palermo', start: '2026-12-31', end: '2026-12-31', schedule: '21 h', days: ['2026-12-31'],
    free: null, ticketUrl: '', sourceName: 'Fuente', sourceUrl: 'https://example.com', sourceLicense: '', fetchedAt: '2026-12-22', description: '', lat: null, lng: null, recurring: false, ...x,
  }) as unknown as AgendaEvent;
const HOY = '2026-12-22';
const muchos = (x: Partial<AgendaEvent>) => Array.from({ length: 8 }, (_, i) => evento({ id: `m${i}`, ...x }));

describe('enlaces de una ficha de actividad (SA-04)', () => {
  it('siempre lleva a su barrio y a su tipo, y a la página de su fecha si tiene planes de sobra', () => {
    const rutas = enlacesDeEvento(evento({}), HOY, muchos({})).map((x) => x.to);
    expect(rutas).toEqual(expect.arrayContaining(['/barrios/palermo', '/agenda/categoria/teatro', '/agenda/fin-de-ano', '/agenda/diciembre-2026']));
    expect(rutas).not.toContain('/agenda/ano-nuevo');
    expect(rutas).not.toContain('/agenda/este-finde');
  });

  it('no enlaza una fecha flaca (menos planes que el mínimo: no se indexa)', () => {
    expect(enlacesDeEvento(evento({}), HOY, [evento({})]).map((x) => x.to)).not.toContain('/agenda/fin-de-ano');
  });

  it('sin barrio conocido igual tiene salida; lo que depende del día va marcado', () => {
    const l = enlacesDeEvento(evento({ barrio: '', venue: '' }), HOY, muchos({}));
    expect(l.map((x) => x.to)).toContain('/agenda/categoria/teatro');
    expect(l.filter((x) => /fin-de-ano|diciembre/.test(x.to)).every((x) => x.vivo)).toBe(true);
    expect(new Set(l.map((x) => x.to)).size).toBe(l.length);
  });
});
