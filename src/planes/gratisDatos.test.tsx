// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AGENDA_EVENTS } from '../events/agenda';
import type { AgendaEvent } from '../events/importer';
import { PLACES } from '../places/places';
import { openDataFiles } from '../seo/openData';
import { PlanesPage } from '../pages/PlanesPage';
import { RouterProvider } from '../router';
import { gratisDatos, gratisResumen } from './gratisDatos';

const ev = (over: Partial<AgendaEvent>): AgendaEvent =>
  ({ id: 'x', title: 'X', category: 'Música', start: '2026-12-26', end: '2026-12-26', schedule: '20 h', venue: '', address: '', barrio: 'Palermo', free: true, lat: null, lng: null, description: '', sourceUrl: 'https://x.com', sourceName: 'x', sourceLicense: 'x', fetchedAt: '2026-12-20', ...over }) as AgendaEvent;

describe('planes gratis por barrio y por finde', () => {
  const lista = [
    ev({ id: 'a' }),
    ev({ id: 'b', free: null }),
    ev({ id: 'c', barrio: '' }),
    ev({ id: 'd', start: '2027-02-10', end: '2027-02-10' }),
    ev({ id: 'e', start: '2026-12-22', end: '2027-01-20', weekdays: [6] }),
  ];
  // Martes 22/12: el finde es 26 y 27.
  const d = gratisDatos(lista, '2026-12-22');
  const enGuia = PLACES.filter((p) => p.barrio === 'Palermo' && p.free === true).length;

  it('cuenta solo lo que la fuente da como gratis, dentro de los 30 días, y separa lo que no dice barrio', () => {
    expect(d.actividades).toBe(3);
    expect(d.sinBarrio).toBe(1);
    expect(d.barrios.find((b) => b.barrio === 'Palermo')).toEqual({ barrio: 'Palermo', lugares: enGuia, actividades: 2, total: enGuia + 2 });
    expect(d.barrios.reduce((n, b) => n + b.total, 0) + d.sinBarrio).toBe(d.lugares + d.actividades);
  });

  it('findes: sábado y domingo, y lo que se repite cuenta en cada uno', () => {
    expect(d.findes[0]).toEqual({ desde: '2026-12-26', hasta: '2026-12-27', gratis: 3, todas: 4 });
    expect(d.findes[1]).toMatchObject({ desde: '2027-01-02', hasta: '2027-01-03', gratis: 1 });
    // Un domingo: este finde es hoy; el siguiente, entero.
    const domingo = gratisDatos(lista, '2026-12-27').findes;
    expect(domingo[0]).toMatchObject({ desde: '2026-12-27', hasta: '2026-12-27' });
    expect(domingo[1]).toMatchObject({ desde: '2027-01-02', hasta: '2027-01-03' });
  });

  it('la página muestra las tablas y los datos abiertos dicen lo mismo', () => {
    window.history.replaceState({}, '', '/planes/gratis-por-barrio');
    render(<RouterProvider><PlanesPage slug="gratis-por-barrio" /></RouterProvider>);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Planes gratis en Buenos Aires, barrio por barrio');
    expect(screen.getAllByRole('table')).toHaveLength(2);
    const api = openDataFiles([], AGENDA_EVENTS, '2026-12-22')['/api/gratis.json'] as { summary: string; items: unknown[] };
    const real = gratisDatos(AGENDA_EVENTS, '2026-12-22');
    expect(api.summary).toBe(gratisResumen(real));
    expect(api.items).toHaveLength(real.barrios.length);
  });
});
