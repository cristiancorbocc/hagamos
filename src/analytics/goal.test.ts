import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { pacing } from '../../scripts/lib/goal.mjs';

describe('meta de visitas del mes', () => {
  it('calcula lo acumulado, el ritmo que falta y la proyección', () => {
    const rows = [
      { date: '20261201', sessionDefaultChannelGroup: 'Direct', sessions: 18 },
      { date: '20261202', sessionDefaultChannelGroup: 'Organic Search', sessions: 30 },
      { date: '20261202', sessionDefaultChannelGroup: 'Organic Social', sessions: 52 },
    ];
    const g = pacing(rows, '2026-12-03', { month: '2026-12', sessions: 100_000 });
    expect(g.sessions).toBe(100);
    expect(g.daysElapsed).toBe(2);
    expect(g.daysLeft).toBe(29);
    expect(g.neededPerDay).toBe(Math.ceil(99_900 / 29));
    expect(g.pace7).toBe(50);
    expect(g.projection).toBe(100 + 50 * 29);
    expect(g.onTrack).toBe(false);
    expect(Object.keys(g.byChannel)[0]).toBe('Organic Social');
    expect(g.engagedSessions).toBe(0);
  });

  it('lleva también las sesiones con interacción (el número de verdad)', () => {
    const g = pacing([{ date: '20261207', sessionDefaultChannelGroup: 'Direct', sessions: 10, engagedSessions: 7 }], '2026-12-08');
    expect(g.engagedSessions).toBe(7);
  });
});
