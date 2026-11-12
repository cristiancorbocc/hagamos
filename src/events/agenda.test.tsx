import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { AgendaPage } from '../pages/AgendaPage';
import { RouterProvider } from '../router';
import { filterEvents, filterRange, formatDates, mapsUrl } from './agenda';
import type { AgendaEvent } from './importer';

const base: Omit<AgendaEvent, 'id' | 'title' | 'start' | 'end'> = {
  description: '',
  category: 'Música',
  venue: 'Usina del Arte',
  address: 'Av. Caffarena 1',
  barrio: 'La Boca',
  lat: null,
  lng: null,
  free: null,
  schedule: 'Según la fuente',
  sourceUrl: 'https://turismo.buenosaires.gob.ar/es/article/x',
  sourceName: 'Turismo BA',
  sourceLicense: 'CC BY 2.5 AR',
  fetchedAt: '2026-11-09',
};
const ev = (id: string, start: string, end = start, extra: Partial<AgendaEvent> = {}): AgendaEvent => ({
  ...base,
  id,
  title: id,
  start,
  end,
  ...extra,
});

// Martes 10/11/2026.
const TODAY = '2026-11-10';
const EVENTS = [
  ev('hoy', '2026-11-10'),
  ev('sabado-gratis', '2026-11-14', '2026-11-14', { free: true }),
  ev('jueves', '2026-11-12'),
  ev('mes', '2026-12-05'),
  ev('puntual', '2026-11-11', '2026-11-13', { days: ['2026-11-11', '2026-11-13'] }),
];

describe('filtros de la agenda', () => {
  it('rangos: hoy, finde (sábado y domingo), 7 días, 90 días', () => {
    expect(filterRange('today', TODAY)).toEqual([TODAY, TODAY]);
    expect(filterRange('weekend', TODAY)).toEqual(['2026-11-14', '2026-11-15']);
    expect(filterRange('weekend', '2026-11-15')).toEqual(['2026-11-15', '2026-11-15']); // domingo
    expect(filterRange('week', TODAY)).toEqual([TODAY, '2026-11-16']);
    expect(filterRange('all', TODAY)).toEqual([TODAY, '2027-02-08']);
  });

  it('respeta días puntuales (no muestra el día del medio)', () => {
    expect(filterEvents(EVENTS, 'today', '2026-11-12').map((e) => e.id)).toEqual(['jueves']);
  });

  it('solo gratis = solo los marcados gratis por la fuente', () => {
    expect(filterEvents(EVENTS, 'all', TODAY, true).map((e) => e.id)).toEqual(['sabado-gratis']);
  });

  it('formato de fechas', () => {
    expect(formatDates(ev('a', '2026-10-31'))).toMatch(/sáb.*31.*oct/);
    expect(formatDates(ev('b', '2026-10-30', '2026-11-01'))).toMatch(/^Del vie.*30.*al dom.*1/);
    expect(formatDates(ev('c', '2026-10-28', '2026-10-29', { days: ['2026-10-28', '2026-10-29'] }))).toMatch(/ y /);
  });

  it('mapas: coordenadas si hay, si no dirección en CABA', () => {
    expect(mapsUrl({ lat: -34.6, lng: -58.3, address: 'x', venue: 'y' })).toContain('-34.6%2C-58.3');
    expect(decodeURIComponent(mapsUrl({ lat: null, lng: null, address: 'Av. Caffarena 1', venue: 'Usina' }))).toContain(
      'Usina Av. Caffarena 1, Ciudad de Buenos Aires',
    );
  });
});

describe('página Agenda', () => {
  const renderAgenda = (events: AgendaEvent[]) =>
    render(
      <RouterProvider initialPath="/agenda">
        <AgendaPage events={events} now={new Date('2026-11-10T15:00:00Z')} />
      </RouterProvider>,
    );

  it('sin actividades: explica por qué y ofrece una salida', () => {
    renderAgenda([]);
    expect(screen.getByText(/todavía no publicaron actividades vigentes/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Buscar un plan' })).toBeInTheDocument();
    expect(screen.getByText(/CC BY 2.5 AR/)).toBeInTheDocument();
  });

  it('lista, filtra y cita la fuente', async () => {
    const user = userEvent.setup();
    renderAgenda(EVENTS);
    // Arranca en “Hoy” porque hay una función hoy.
    expect(screen.getByRole('button', { name: 'Hoy' })).toHaveAttribute('aria-pressed', 'true');
    await user.click(screen.getByRole('button', { name: 'Todo' }));
    // Separada por categorías: hasta 4 por sección y “Ver las N” lleva a la página de la categoría.
    expect(screen.getByRole('heading', { level: 2, name: /Música en vivo/ })).toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(4);
    expect(screen.getByRole('link', { name: /Ver las 5/ })).toHaveAttribute('href', '/agenda/categoria/musica');
    await user.click(screen.getByRole('button', { name: 'Este finde' }));
    const cards = screen.getAllByRole('article');
    expect(cards).toHaveLength(1);
    expect(within(cards[0]!).getByText('Gratis')).toBeInTheDocument();
    expect(within(cards[0]!).getByRole('link', { name: /Ver en la fuente/ })).toHaveAttribute(
      'href',
      'https://turismo.buenosaires.gob.ar/es/article/x',
    );
    await user.click(screen.getByRole('button', { name: 'Hoy' }));
    await user.click(screen.getByRole('button', { name: 'Solo gratis' }));
    expect(screen.getByText(/No hay actividades para hoy con esos filtros/)).toBeInTheDocument();
  });
});

describe('agenda con varias fuentes', () => {
  it('muestra entradas, fuente por actividad y filtro por tipo', async () => {
    const user = userEvent.setup();
    const events = [
      ev('obra', '2026-11-12', '2026-11-12', { category: 'Teatro', ticketUrl: 'https://www.ticketek.com.ar/obra', sourceName: 'Complejo Teatral de Buenos Aires' }),
      ev('recital', '2026-11-13', '2026-11-13', { category: 'Música', sourceName: 'Turismo BA' }),
    ];
    render(
      <RouterProvider initialPath="/agenda">
        <AgendaPage events={events} now={new Date('2026-11-10T15:00:00Z')} />
      </RouterProvider>,
    );
    expect(screen.getByRole('link', { name: /^Entradas/ })).toHaveAttribute('href', 'https://www.ticketek.com.ar/obra');
    expect(screen.getByText(/Fuentes: .*Complejo Teatral de Buenos Aires/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Todo' }));
    const cats = screen.getByRole('navigation', { name: 'Categorías' });
    expect(within(cats).getByRole('link', { name: 'Música en vivo' })).toHaveAttribute('href', '/agenda/categoria/musica');
    expect(screen.getByRole('heading', { level: 2, name: /Teatro/ })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: /Música en vivo/ })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'recital' })).toBeInTheDocument();
  });
});
