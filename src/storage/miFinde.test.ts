import { describe, expect, it } from 'vitest';
import type { AgendaEvent } from '../events/importer';
import type { Place } from '../places/places';
import { GUEST_SCHEMA_VERSION, emptyGuestData, isBookmarked, migrate, savedCount, withBookmark, withoutBookmark } from './guestStorage';
import { miFinde } from './miFinde';

const NOW = new Date('2026-12-04T15:00:00Z');
const ev = (id: string, start: string, end: string) => ({ id, title: id, start, end, venue: 'Sala', free: true }) as unknown as AgendaEvent;
const place = (id: string) => ({ id, name: id, barrio: 'Palermo', kind: 'Parque' }) as unknown as Place;

describe('guardar actividades y lugares', () => {
  it('lo guardado antes (solo planes, sin marcadores) se lee igual, sin avisar recuperación', () => {
    const old = { version: GUEST_SCHEMA_VERSION, items: { 'plan-uno': { id: 'plan-uno', status: 'saved', savedAt: '2026-11-01T10:00:00.000Z' } } };
    const { data, recovered } = migrate(old);
    expect(recovered).toBe(false);
    expect(data.items['plan-uno']?.status).toBe('saved');
    expect(data.bookmarks).toBeUndefined();
  });

  it('guarda, cuenta y saca; descarta marcadores inválidos o con clave que no coincide', () => {
    let d = withBookmark(emptyGuestData(), 'evento', 'cur-feliz-palermo', NOW);
    d = withBookmark(d, 'lugar', 'rosedal', NOW);
    expect(isBookmarked(d, 'evento', 'cur-feliz-palermo')).toBe(true);
    expect(savedCount(d)).toBe(2);
    expect(withBookmark(d, 'lugar', '<script>', NOW)).toBe(d);
    const { data, recovered } = migrate(JSON.parse(JSON.stringify({ ...d, bookmarks: { ...d.bookmarks, 'lugar:otro': { kind: 'lugar', id: 'x', savedAt: 'ayer' } } })));
    expect(recovered).toBe(true);
    expect(Object.keys(data.bookmarks ?? {})).toEqual(['evento:cur-feliz-palermo', 'lugar:rosedal']);
    expect(isBookmarked(withoutBookmark(d, 'lugar', 'rosedal'), 'lugar', 'rosedal')).toBe(false);
  });

  it('Mi finde: lo que viene primero, marca lo que termina pronto y archiva lo vencido', () => {
    let d = emptyGuestData();
    for (const id of ['larga', 'pronto', 'vencida', 'borrada']) d = withBookmark(d, 'evento', id, NOW);
    d = withBookmark(d, 'lugar', 'rosedal', NOW);
    const events = [ev('larga', '2026-12-10', '2026-12-31'), ev('pronto', '2026-12-01', '2026-12-05'), ev('vencida', '2026-11-01', '2026-11-30')];
    const f = miFinde(d, events, [place('rosedal')], '2026-12-04');
    expect(f.proximas.map((e) => e.id)).toEqual(['pronto', 'larga']);
    expect([...f.terminanPronto]).toEqual(['pronto']);
    expect(f.pasadas.map((b) => b.id).sort()).toEqual(['borrada', 'vencida']);
    expect(f.lugares.map((p) => p.id)).toEqual(['rosedal']);
  });
});
