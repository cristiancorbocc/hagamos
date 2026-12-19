// @vitest-environment jsdom
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import type { AgendaEvent } from '../events/importer';
import { AgendaPage } from '../pages/AgendaPage';
import { RouterProvider } from '../router';

const ev = (id: string, category: string, barrio: string, free: true | null = null): AgendaEvent => ({
  id,
  title: id,
  description: '',
  category,
  venue: 'Sala',
  address: '',
  barrio,
  lat: null,
  lng: null,
  free,
  start: '2026-11-12',
  end: '2026-11-12',
  schedule: 'Jueves 12, 20 h.',
  sourceUrl: 'https://x',
  sourceName: 'X',
  sourceLicense: 'L',
  fetchedAt: '2026-11-12',
});

const EVENTS = [ev('a', 'Teatro', 'San Nicolás'), ev('b', 'Música', 'Palermo', true), ev('c', 'Cine', 'La Boca')];
const renderAgenda = () =>
  render(
    <RouterProvider initialPath="/agenda">
      <AgendaPage events={EVENTS} now={new Date('2026-11-12T15:00:00Z')} />
    </RouterProvider>,
  );

afterEach(() => window.history.replaceState({}, '', '/'));

describe('barra de filtros de la agenda', () => {
  it('tres grupos, cada uno con su nombre y su tipo de control', () => {
    renderAgenda();
    // 1 · Cuándo (18/12/2026): cinco atajos con cuántos planes hay; los 14 días, en el calendario de "Otro día".
    const when = screen.getByRole('group', { name: '¿Cuándo?' });
    expect(within(when).getByRole('button', { name: /^Todo, \d+ plan(es)?$/ })).toBeInTheDocument();
    expect(within(when).getAllByRole('button')).toHaveLength(5); // Hoy, Mañana, Este finde, Todo y Otro día
    expect(within(when).getByRole('button', { name: /^Otro día/ })).toHaveAttribute('aria-expanded', 'false');
    // 2 · Qué: pestañas que son links (cada categoría tiene su página).
    const cats = screen.getByRole('navigation', { name: 'Categorías' });
    expect(within(cats).getAllByRole('link').map((l) => l.textContent)).toEqual(['Todas', 'Teatro', 'Música en vivo', 'Cine']);
    expect(within(cats).getByRole('link', { name: 'Todas' })).toHaveAttribute('aria-current', 'page');
    // 3 · Dónde y cuánto: un selector y un interruptor.
    fireEvent.click(screen.getByRole('button', { name: /^Filtros/ })); // zona y momento viven en el panel de filtros
    const zona = screen.getByRole('combobox', { name: 'Zona' });
    expect(within(zona).getAllByRole('option').map((o) => o.textContent)).toEqual(['Toda la ciudad', 'Centro · 1', 'Palermo y Chacarita · 1', 'Sur · 1']);
    expect(screen.getByRole('switch', { name: 'Solo gratis' })).not.toBeChecked();
  });

  it('el interruptor y el selector filtran, y “Limpiar filtros” aparece solo si hay algo puesto', async () => {
    const user = userEvent.setup();
    renderAgenda();
    expect(screen.queryByRole('button', { name: 'Limpiar filtros' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('switch', { name: 'Solo gratis' }));
    expect(screen.getByRole('switch', { name: 'Solo gratis' })).toBeChecked();
    expect(screen.getAllByRole('article').filter((a) => a.classList.contains('event-card'))).toHaveLength(1);
    // Con “gratis” puesto, las zonas sin nada gratis no se pueden elegir.
    await user.click(screen.getByRole('button', { name: /^Filtros/ })); // zona y momento viven en el panel de filtros
    expect(within(screen.getByRole('combobox', { name: 'Zona' })).getByRole('option', { name: 'Centro · 0' })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Limpiar filtros' }));
    expect(screen.getAllByRole('article').filter((a) => a.classList.contains('event-card'))).toHaveLength(3);
    await user.selectOptions(screen.getByRole('combobox', { name: 'Zona' }), 'Sur');
    expect(screen.getAllByRole('article').filter((a) => a.classList.contains('event-card'))).toHaveLength(1);
    expect(screen.getByRole('status')).toHaveTextContent('1 actividad');
  });

  it('se maneja con teclado: Tab llega al interruptor y Espacio lo cambia', async () => {
    const user = userEvent.setup();
    renderAgenda();
    const toggle = screen.getByRole('switch', { name: 'Solo gratis' });
    toggle.focus();
    await user.keyboard(' ');
    expect(toggle).toBeChecked();
    // Las flechas de la tira son un atajo de mouse: no entran en el recorrido de Tab.
    for (const arrow of document.querySelectorAll('.rail-arrow')) expect(arrow).toHaveAttribute('tabindex', '-1');
  });
});
