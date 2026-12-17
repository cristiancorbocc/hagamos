// @vitest-environment jsdom
import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { landingFromPath } from '../events/landings';
import type { AgendaEvent } from '../events/importer';
import { RouterProvider } from '../router';
import { AgendaPage } from './AgendaPage';
import { FichaTerminada } from './FichaTerminada';

const ev = (id: string, extra: Partial<AgendaEvent> = {}): AgendaEvent => ({
  id,
  title: id,
  description: '',
  category: 'Teatro',
  venue: 'Sala X',
  address: '',
  barrio: 'Palermo',
  lat: null,
  lng: null,
  free: null,
  start: '2026-12-20',
  end: '2026-12-21',
  schedule: 'Sábado y domingo.',
  sourceUrl: 'https://example.org/x',
  sourceName: 'Fuente',
  sourceLicense: 'CC BY 2.5 AR',
  fetchedAt: '2026-12-16',
  ...extra,
});

describe('fecha especial que ya pasó (17/12/2026)', () => {
  it('muestra "Ya pasó. Lo que viene:" con las próximas fechas y el link a este finde', async () => {
    const today = '2026-12-17';
    const landing = landingFromPath('/agenda/feriado-8-de-diciembre', today)!;
    expect(landing.pasada).toBe('2026-12-08');
    expect(landing.title).not.toMatch(/^Qué hacer/);
    render(
      <RouterProvider initialPath="/agenda/feriado-8-de-diciembre">
        <AgendaPage events={[ev('a'), ev('b')]} now={new Date('2026-12-17T15:00:00Z')} landing={landing} />
      </RouterProvider>,
    );
    const nota = screen.getByRole('note');
    expect(nota).toHaveTextContent('Ya pasó. Lo que viene:');
    expect(await screen.findByRole('link', { name: /^Navidad/ })).toHaveAttribute('href', '/agenda/navidad');
    expect(screen.getByRole('link', { name: 'Planes para este finde' })).toHaveAttribute('href', '/agenda/este-finde');
  });
});

describe('ficha de un evento terminado (17/12/2026)', () => {
  it('arriba, antes del título, 3 planes vigentes de la misma categoría con link y foto', () => {
    const today = '2026-12-17';
    const fin = ev('tba-fin', { start: '2026-12-05', end: '2026-12-06' });
    const vig = ['v1', 'v2', 'v3', 'v4'].map((id) => ev(id));
    const otra = ev('otra', { category: 'Música' });
    const { container } = render(
      <RouterProvider initialPath="/agenda/tba-fin">
        <FichaTerminada event={fin} agenda={[...vig, otra]} today={today} />
      </RouterProvider>,
    );
    const sec = container.querySelector('.ficha-vigentes') as HTMLElement;
    expect(sec).not.toBeNull();
    expect(within(sec).getAllByRole('heading', { level: 3 })).toHaveLength(3);
    expect(within(sec).queryByText('otra')).toBeNull();
    expect(within(sec).getByRole('link', { name: /Más de teatro/i })).toBeInTheDocument();
    expect(sec.querySelectorAll('img').length).toBeGreaterThan(0);
    // Va antes del título de la ficha.
    const h1 = container.querySelector('h1')!;
    expect(sec.compareDocumentPosition(h1) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});
