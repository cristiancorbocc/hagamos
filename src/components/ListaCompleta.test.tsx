import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { AgendaEvent } from '../events/importer';
import { RouterProvider } from '../router';
import { ListaCompleta } from './ListaCompleta';

const ev = (id: string, o: Partial<AgendaEvent> = {}): AgendaEvent => ({
  id, title: `Plan ${id}`, description: '', category: 'Teatro', venue: 'Sala X', address: '', barrio: 'Palermo', lat: null, lng: null, free: null,
  start: '2026-12-27', end: '2026-12-27', schedule: 'Domingo 27 de diciembre, 20 h.', sourceUrl: 'https://x.com', sourceName: 'X', sourceLicense: 'x', fetchedAt: '2026-12-26', ...o,
});

// Dueño, 26/12/2026: /agenda/este-finde anunciaba 332 planes y su HTML traía 47.
describe('Lista completa de una página de la agenda', () => {
  const planes = [ev('a', { free: true }), ev('b', { category: 'Música', pago: true }), ev('c', { start: '2027-01-05', end: '2027-01-05', schedule: 'Martes 5 de enero, 21 h.' })];
  it('trae todos los planes con su link, su hora y su costo, sin precios', () => {
    const html = renderToStaticMarkup(<RouterProvider initialPath="/agenda/este-finde"><ListaCompleta events={[...planes, ...['d', 'e', 'f'].map((id) => ev(id))]} today="2026-12-26" desde="2026-12-26" por="categoria" titulo="La lista completa" /></RouterProvider>);
    for (const e of planes) expect(html).toContain(`/agenda/${e.id}`);
    expect(html).toContain('27 dic · 20 h · Sala X');
    expect(html).toContain('Gratis');
    expect(html).toContain('Con entrada');
    expect(html).not.toMatch(/\$|<img/);
  });
  it('en una categoría va por mes', () => {
    const html = renderToStaticMarkup(<RouterProvider initialPath="/agenda/este-finde"><ListaCompleta events={planes} today="2026-12-26" desde="2026-12-26" por="mes" titulo="Todo" /></RouterProvider>);
    expect(html).toContain('Diciembre de 2026 (2)');
    expect(html).toContain('Enero de 2027 (1)');
  });
});
