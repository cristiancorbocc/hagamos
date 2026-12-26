import { describe, expect, it } from 'vitest';
import { calendarLinks } from '../components/CalendarSubscribe';
import { weekendFeed } from './calendar';
import { CALENDARIOS, POR_DIA, planesDelDia } from './calendarios';
import type { AgendaEvent } from './importer';

const ev = (id: string, free: boolean | null, start: string, end: string, extra: Partial<AgendaEvent> = {}): AgendaEvent =>
  ({ id, title: `Plan ${id}`, venue: 'Sala', address: 'Calle 1', barrio: 'Palermo', category: 'Teatro', free, start, end, schedule: '20 h', sourceUrl: 'https://fuente', sourceName: 'F', sourceLicense: 'CC', recurring: false, ...extra }) as unknown as AgendaEvent;

describe('calendario para suscribirse: planes gratis del finde', () => {
  const gratis = [ev('a', true, '2026-12-05', '2026-12-06'), ev('c', true, '2026-12-06', '2026-12-06')];
  const ics = weekendFeed(CALENDARIOS.gratis.nombre, [['2026-12-05', gratis], ['2026-12-06', gratis]], 'https://www.chehagamos.com', new Date('2026-12-02T12:00:00Z'));
  it('un evento por día con función, y cada uno lleva a su página', () => {
    expect(ics.match(/BEGIN:VEVENT/g)?.length).toBe(3);
    expect(ics).toContain('UID:a-2026-12-05@chehagamos.com');
    expect(ics).toContain('UID:a-2026-12-06@chehagamos.com');
    expect(ics).toContain('URL:https://www.chehagamos.com/agenda/c');
    expect(ics).toContain('X-WR-CALNAME:Gratis este finde en Buenos Aires');
    expect(ics.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true);
  });
  it('con una sola función va a su hora; lo que no es gratis no lo dice', () => {
    const uno = weekendFeed('X', [['2026-12-05', [ev('d', null, '2026-12-05', '2026-12-05', { schedule: 'Sábado 5 de diciembre, 21 h' })]]], 'https://www.chehagamos.com');
    expect(uno).toContain('DTSTART:20261206T000000Z');
    expect(uno).not.toContain('(gratis)');
  });
  it('chicos y música: pocos por día, una vez por sala y primero lo que tiene fecha propia', () => {
    const hoy = '2026-12-02';
    const muchos = Array.from({ length: 12 }, (_, i) => ev(`m${i}`, null, '2026-12-05', '2026-12-05', { category: 'Música', venue: `Sala ${i}` }));
    expect(planesDelDia(muchos, 'Música', '2026-12-05', hoy)).toHaveLength(POR_DIA);
    const mismaSala = [ev('largo', null, '2026-12-01', '2026-12-30', { category: 'Música' }), ev('unico', null, '2026-12-05', '2026-12-05', { category: 'Música' })];
    expect(planesDelDia(mismaSala, 'Música', '2026-12-05', hoy).map((e) => e.id)).toEqual(['unico']);
    expect(planesDelDia(muchos, 'Infantil', '2026-12-05', hoy)).toEqual([]);
  });
  it('links de suscripción para Google y para iPhone', () => {
    const { google, webcal } = calendarLinks();
    expect(webcal).toBe('webcal://www.chehagamos.com/agenda/gratis-este-finde.ics');
    expect(google).toContain(encodeURIComponent(webcal));
  });
});
