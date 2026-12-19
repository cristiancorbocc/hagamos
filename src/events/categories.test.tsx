// @vitest-environment jsdom
import { render, screen, within } from '@testing-library/react';
import { looseAll } from '../test/ld';
import { describe, expect, it } from 'vitest';
import { matchRoute, RouterProvider } from '../router';
import { AgendaPage } from '../pages/AgendaPage';
import { seoPages } from '../seo/meta';
import { CATEGORY_INFO, categoryFromSlug, categoryPath, groupByCategory, presentCategories } from './categories';
import { CATEGORIES, type AgendaEvent } from './importer';

const ev = (id: string, category: AgendaEvent['category'], start = '2026-11-14'): AgendaEvent => ({
  id,
  title: id,
  description: '',
  category,
  venue: 'Teatro Regio',
  address: '',
  barrio: '',
  lat: null,
  lng: null,
  free: null,
  start,
  end: start,
  schedule: 'Sábado 14, 20 h.',
  sourceUrl: 'https://complejoteatral.gob.ar/x',
  sourceName: 'Complejo Teatral de Buenos Aires',
  sourceLicense: 'CC BY 2.5 AR',
  fetchedAt: '2026-11-12',
});

const NOW = new Date('2026-11-12T15:00:00Z');

describe('categorías', () => {
  it('cada categoría tiene una dirección única y reversible', () => {
    const slugs = CATEGORIES.map((c) => CATEGORY_INFO[c].slug);
    expect(new Set(slugs).size).toBe(CATEGORIES.length);
    for (const c of CATEGORIES) expect(categoryFromSlug(CATEGORY_INFO[c].slug)).toBe(c);
    expect(categoryFromSlug('cualquiera')).toBeNull();
    expect(categoryPath('Música')).toBe('/agenda/categoria/musica');
  });

  it('ruta /agenda/categoria/:slug sin chocar con la página de actividad', () => {
    expect(matchRoute('/agenda/categoria/teatro')).toEqual({ name: 'category', slug: 'teatro' });
    expect(matchRoute('/agenda/ct-abc')).toEqual({ name: 'event', id: 'ct-abc' });
  });

  it('agrupa en el orden fijo y respeta el orden interno', () => {
    const groups = groupByCategory([ev('b', 'Cine'), ev('a', 'Teatro'), ev('c', 'Teatro'), ev('z', 'Otros')]);
    expect(groups.map((g) => [g.category, g.events.map((e) => e.id)])).toEqual([
      ['Teatro', ['a', 'c']],
      ['Cine', ['b']],
      ['Otros', ['z']],
    ]);
    expect(presentCategories([ev('x', 'Feria')])).toEqual(['Feria']);
  });
});

describe('página de una categoría', () => {
  const events = [ev('obra-1', 'Teatro'), ev('obra-2', 'Teatro'), ev('peli', 'Cine')];

  it('muestra solo esa categoría, con título propio y la categoría marcada', () => {
    render(
      <RouterProvider initialPath="/agenda/categoria/teatro">
        <AgendaPage events={events} now={NOW} fixedCategory="Teatro" />
      </RouterProvider>,
    );
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Teatro en Buenos Aires');
    expect(screen.getAllByRole('article')).toHaveLength(2);
    const nav = screen.getByRole('navigation', { name: 'Categorías' });
    expect(within(nav).getByRole('link', { name: 'Teatro' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: '← Toda la agenda' })).toHaveAttribute('href', '/agenda');
  });

  it('la agenda general queda separada en secciones por categoría', () => {
    render(
      <RouterProvider initialPath="/agenda">
        <AgendaPage events={events} now={NOW} />
      </RouterProvider>,
    );
    const sections = screen.getAllByRole('region');
    expect(sections.map((s) => s.getAttribute('aria-labelledby'))).toEqual(['cat-teatro', 'cat-cine']);
    expect(within(sections[0]!).getAllByRole('article')).toHaveLength(2);
  });

  it('SEO: una página pre-renderizada por categoría con sus eventos', () => {
    const pages = seoPages([], events);
    const teatro = pages.find((p) => p.path === '/agenda/categoria/teatro')!;
    expect(teatro.file).toBe('agenda/categoria/teatro.html');
    expect(teatro.title).toMatch(/^Teatro en Buenos Aires · Agenda/);
    expect(looseAll(teatro.jsonLd).map((ld) => ld['@type'])).toEqual(['Event', 'Event', 'BreadcrumbList', 'CollectionPage']);
    expect(pages.find((p) => p.path === '/agenda/categoria/ferias')).toBeUndefined();
  });
});
