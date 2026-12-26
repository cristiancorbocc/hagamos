// @vitest-environment jsdom
import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AGENDA_EVENTS } from '../events/agenda';
import { agendaDeLugar } from '../events/agendaDeLugar';
import { lugarDeSala } from '../events/lugarDeSala';
import { PLACES } from '../places/places';
import { RouterProvider } from '../router';
import { PlaceOrBarrio } from './PlaceDetailPages';

const conAgenda = PLACES.map((p) => ({ p, n: agendaDeLugar(p.id).list.length })).sort((a, b) => b.n - a.n);
const ficha = (id: string) => render(<RouterProvider><PlaceOrBarrio id={id} /></RouterProvider>);

describe('la agenda propia en la ficha de una sala', () => {
  it('lista lo suyo, y lo del barrio no lo repite', () => {
    const { p, n } = conAgenda[0]!;
    if (n === 0) return; // agenda vacía: no hay qué mostrar
    ficha(p.id);
    const propia = screen.getByRole('region', { name: `Lo que viene en ${p.name}` });
    const suyos = new Set(agendaDeLugar(p.id).list.map((e) => `/agenda/${e.id}`));
    const links = within(propia).getAllByRole('link', { hidden: true }).map((a) => a.getAttribute('href')!);
    expect(links).toHaveLength(n);
    expect(links.every((h) => suyos.has(h))).toBe(true);
    const barrio = document.querySelector('[aria-labelledby="agenda-cerca"]');
    expect([...(barrio?.querySelectorAll('a') ?? [])].some((a) => suyos.has(a.getAttribute('href')!))).toBe(false);
  });

  it('cada actividad va a una sola ficha y sin actividades no hay bloque', () => {
    const total = conAgenda.reduce((s, x) => s + x.n, 0);
    expect(total).toBeLessThanOrEqual(AGENDA_EVENTS.filter((e) => lugarDeSala(e.venue)).length);
    const sin = conAgenda.at(-1)!;
    expect(sin.n).toBe(0);
    ficha(sin.p.id);
    expect(screen.queryByText(`Lo que viene en ${sin.p.name}`)).toBeNull();
  });
});
