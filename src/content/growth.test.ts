import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { snapshotMarkdown, socialSummary, upcomingCount } from '../../scripts/growth-snapshot.mjs';

describe('foto del día del motor de crecimiento', () => {
  it('cuenta lo vigente en los próximos días, incluida la cartelera que sigue', () => {
    const events = [
      { start: '2026-12-01', end: '2026-12-31', free: true },
      { start: '2026-12-05', free: false },
      { start: '2026-12-20' },
      { start: '2026-11-01', end: '2026-11-30', free: true },
    ];
    expect(upcomingCount(events, '2026-12-04', 3)).toEqual({ total: 2, free: 1 });
  });

  it('resume las redes y arma la página sin romperse con datos vacíos', () => {
    const social = socialSummary({ tiktok: { videos: [{ view_count: 100 }, { view_count: 300 }] } });
    expect(social.tiktok).toEqual({ posts: 2, avgViews: 200 });
    const md = snapshotMarkdown({
      today: '2026-12-04',
      analytics: {},
      agenda: { total: 0, free: 0 },
      weather: [],
      social,
      photos: { places: 0, placesWithout: 0, events: 0, eventsWithout: 0 },
      guardian: { pages: 0, problems: 0, deadSources: 0 },
      plans: { total: 0, published: 0 },
      previous: [],
    });
    expect(md).toContain('# Foto del día · 2026-12-04');
    expect(md).toContain('Sin conexión');
    expect(md).not.toMatch(/undefined|NaN/);
  });
});
