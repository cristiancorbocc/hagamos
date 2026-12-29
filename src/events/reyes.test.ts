import { describe, expect, it } from 'vitest';
import curated from '../../content/curated-events.json';
import { filterEvents } from './agenda';
import { fechaSummary } from './fechaSummary';
import type { AgendaEvent } from './importer';
import { landingFromPath } from './landings';
import { visperasDeReyes } from './reyes';

const evs = curated as AgendaEvent[];
const resumen = (today: string) => fechaSummary(landingFromPath('/agenda/dia-de-reyes', today)!, evs, today)!;

describe('Día de Reyes: los planes de las vísperas', () => {
  it('la página nombra los buzones y el martes 5, y responde dónde dejar la carta', () => {
    const s = resumen('2026-12-30');
    expect(s.text).toMatch(/15 buzones rojos.*martes 5.*Parque Rivadavia/);
    expect(s.faq.map((x) => x.q)).toContain('¿Dónde dejar la carta a los Reyes Magos en Buenos Aires?');
    expect(new Set(s.faq.map((x) => x.q)).size).toBe(s.faq.length);
    expect(s.description!.length).toBeLessThanOrEqual(160);
  });

  it('el 6 ya no invita a las vísperas, y otro año no repite lo de este', () => {
    expect(resumen('2027-01-06').text).not.toMatch(/buzones/);
    expect(visperasDeReyes('2028-01-06', '2027-12-30')).toBeNull();
  });

  it('los dos planes están en la agenda del 5 y no en la del 6', () => {
    const ids = ['cur-buzones-rojos-reyes-2027', 'cur-noche-de-jugueterias-reyes-2027'];
    const del = (d: string) => filterEvents(evs, d, '2026-12-30').map((e) => e.id).filter((id) => ids.includes(id)).sort();
    expect(del('2027-01-05')).toEqual(ids);
    expect(del('2027-01-06')).toEqual([]);
  });
});
