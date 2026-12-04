import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { fit, ogFindePng, ogFindeSvg } from '../../scripts/og-finde.mjs';
import { findeOg } from './findeOg';
import type { AgendaEvent } from './importer';

const ev = (id: string, venue: string, free = true, recurring = false) =>
  ({ id, title: `Plan ${id}`, venue, free, recurring, start: '2026-12-05', end: '2026-12-06' }) as unknown as AgendaEvent;

describe('vista previa de /agenda/este-finde', () => {
  it('elige hasta 3 planes gratis de lugares distintos, lo puntual primero, con la fecha del finde', () => {
    const events = [ev('a', 'Usina', true, true), ev('b', 'Usina'), ev('c', 'Recoleta'), ev('d', 'Colón', false), ev('e', 'Palermo'), ev('f', 'Boca')];
    const og = findeOg(events, '2026-12-04');
    expect(og.label).toBe('sábado 5 y domingo 6 de diciembre');
    expect(og.picks.map((p) => p.venue)).toEqual(['Usina', 'Recoleta', 'Palermo']);
    expect(og.picks[0]!.title).toBe('Plan b');
  });

  it('dibuja una imagen liviana, corta los títulos largos y tiene un texto de respaldo sin planes', () => {
    expect(fit('a'.repeat(200), 40)).toMatch(/…$/);
    expect(fit('Feria', 40)).toBe('Feria');
    const svg: string = ogFindeSvg({ label: 'sábado 5 y domingo 6 de diciembre', picks: [] });
    expect(svg).toContain('<svg');
    const png: Buffer = ogFindePng({ label: 'sábado 5 y domingo 6 de diciembre', picks: [{ title: 'Feliz Palermo', venue: 'Palermo Soho' }] });
    expect(png.length).toBeLessThan(150 * 1024);
  });
});
