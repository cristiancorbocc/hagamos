import { describe, expect, it } from 'vitest';
import type { AgendaEvent } from './importer';
import { findeShareUrl, mensajeFinde } from './mensajeFinde';

const ev = (id: string, title: string, category: string, free = false): AgendaEvent =>
  ({ id, title, category, free, start: '2026-12-12T20:00:00-03:00', venue: 'Sala', source: 'x', url: 'https://x.test' }) as unknown as AgendaEvent;

describe('mensajeFinde', () => {
  it('link con UTM de WhatsApp', () => {
    const u = new URL(findeShareUrl());
    expect(u.pathname).toBe('/agenda/este-finde');
    expect(u.searchParams.get('utm_source')).toBe('whatsapp');
    expect(u.searchParams.get('utm_campaign')).toBe('finde');
  });
  it('sin planes no hay mensaje', () => {
    expect(mensajeFinde([], '2026-12-11')).toBeNull();
  });
  it('máximo 3 ideas, sin precios ni la palabra app', () => {
    const evs = [1, 2, 3, 4, 5].map((i) => ev(`e${i}`, `Plan ${i}`, i % 2 ? 'teatro' : 'musica', i === 1));
    const m = mensajeFinde(evs, '2026-12-11');
    if (m) {
      expect((m.match(/•/g) ?? []).length).toBeLessThanOrEqual(3);
      expect(m).not.toMatch(/\$|\bapp\b/i);
      expect(m).toContain('utm_source=whatsapp');
    }
  });
});
