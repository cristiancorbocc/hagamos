import { describe, expect, it } from 'vitest';
import curated from '../../content/curated-events.json';
import { CURATED_FRESH_DAYS, freshCurated, needsReconfirm } from './agenda';
import { validateEvent, type AgendaEvent } from './importer';

const base: AgendaEvent = {
  id: 'cur-x', title: 'Recital', description: '', category: 'Música', venue: 'Sala', address: '', barrio: 'Palermo',
  lat: null, lng: null, free: null, start: '2026-12-10', end: '2026-12-10', schedule: 'Jueves 10 de diciembre',
  sourceUrl: 'https://example.com/evento', sourceName: 'Sala', sourceLicense: 'Verificado por Che, hagamos en la fuente oficial', fetchedAt: '2026-12-02',
};

describe('agenda investigada y verificada', () => {
  it('cada actividad es válida, con fuente https, id cur- y verificación no futura', () => {
    for (const e of curated as AgendaEvent[]) {
      expect(validateEvent(e), e.id).toEqual([]);
      expect(e.id, e.id).toMatch(/^cur-/);
      expect(e.sourceUrl, e.id).toMatch(/^https:\/\//);
      expect(e.fetchedAt <= new Date(Date.now() + 86400000).toISOString().slice(0, 10), e.id).toBe(true);
    }
  });

  it(`sale sola solo si terminó; sin re-verificar en ${CURATED_FRESH_DAYS} días se ve con aviso (dueño, 06/12)`, () => {
    expect(freshCurated([base], '2026-12-05')).toHaveLength(1);
    expect(freshCurated([base], '2026-12-20')).toHaveLength(0); // terminó
    const larga = { ...base, end: '2027-03-01' };
    expect(freshCurated([larga], '2026-12-20')).toHaveLength(1); // 18 días sin verificar: sigue
    expect(needsReconfirm(larga, '2026-12-20')).toBe(true);
    expect(needsReconfirm(larga, '2026-12-10')).toBe(false);
    expect(needsReconfirm({ ...larga, id: 'tba-1' }, '2026-12-20')).toBe(false); // fuentes abiertas: las renueva el robot
  });
});
