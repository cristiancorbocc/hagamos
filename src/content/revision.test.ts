import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { MISSION_FILES, reviewItems, revisionMarkdown, rotation } from '../../scripts/revision-rotativa.mjs';
import { POSTS } from '../blog/posts';
import { PLACES } from '../places/places';

describe('revisión rotativa (always-on, nada queda afuera)', () => {
  it('lo nunca revisado va primero, después lo más viejo', () => {
    const items = reviewItems({
      missions: [{ id: 'a', title: 'A', updatedAt: '2026-11-11T00:00:00Z', file: 'x' }],
      places: [
        { id: 'b', name: 'B', verified: '2026-12-02' },
        { id: 'c', name: 'C' },
      ],
      posts: [{ slug: 'd', title: 'D', published: '2026-10-01' }],
    });
    expect(rotation(items).map((i: { id: string }) => i.id)).toEqual(['c', 'd', 'a', 'b']);
  });

  it('el ciclo incluye todos los planes, lugares y guías', () => {
    const missions = MISSION_FILES.flatMap((f: string) => JSON.parse(readFileSync(f, 'utf8')));
    expect(missions.length).toBeGreaterThanOrEqual(47);
    const items = reviewItems({ missions, places: PLACES, posts: POSTS });
    expect(items).toHaveLength(missions.length + PLACES.length + POSTS.length);
    const md = revisionMarkdown(items, { perDay: 10, today: '2026-12-04' });
    expect(md).toContain('## Lote de hoy');
    expect(md.match(/^\| \d+ \|/gm)).toHaveLength(10);
  });
});
