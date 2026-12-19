// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { looseAll } from '../test/ld';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import type { AgendaEvent } from '../events/importer';
import { barrioOf, barrioSlug, zoneOfBarrio } from '../events/zones';
import { AgendaPage } from '../pages/AgendaPage';
import { PAGE_SIZE, PhotoCreditsPage, PlacesPage, shareBudget } from '../pages/PlacesPage';
import { abiertoAhora, PASEO_CALLEJERO } from './horarios';
import { RouterProvider, matchRoute } from '../router';
import { seoPages } from '../seo/meta';
import { ESCAPADAS_COUNT, PLACES_COUNT } from './count';
import { ESCAPADAS } from '../escapadas/escapadas';
import { ESCAPADAS_AVION } from '../escapadas/avion';
import { PLACES, PLACE_GROUPS, PLACE_ZONES, filterFromQuery, groupOf, inGroup, matchesFilter, placeMapUrl, placesIn } from './places';

it('el contador de la portada sabe cuántos lugares hay', () => expect(PLACES_COUNT).toBe(PLACES.length));
it('y cuántas escapadas (en auto y en avión)', () => expect(ESCAPADAS_COUNT).toBe(ESCAPADAS.length + ESCAPADAS_AVION.length));

const ev = (id: string, barrio: string, venue = 'Sala'): AgendaEvent => ({
  id,
  title: id,
  description: '',
  category: 'Teatro',
  venue,
  address: '',
  barrio,
  lat: null,
  lng: null,
  free: null,
  start: '2026-11-12',
  end: '2026-11-12',
  schedule: 'Jueves 12, 20 h.',
  sourceUrl: 'https://x',
  sourceName: 'X',
  sourceLicense: 'L',
  fetchedAt: '2026-11-12',
});

afterEach(() => window.history.replaceState({}, '', '/'));

describe('lugares recomendados: datos', () => {
  it('hay lugares en todas las zonas, incluidas las que casi no tienen agenda', () => {
    for (const z of PLACE_ZONES) expect(placesIn({ zone: z }).length).toBeGreaterThanOrEqual(4);
    expect(PLACES.length).toBeGreaterThanOrEqual(40);
  });

  it('ids únicos, barrios de la ciudad bien ubicados y sin horarios ni precios en el texto', () => {
    expect(new Set(PLACES.map((p) => p.id)).size).toBe(PLACES.length);
    for (const p of PLACES) {
      if (p.zone !== 'Escapadas') expect(zoneOfBarrio(p.barrio)).toBe(p.zone);
      expect(p.why).not.toMatch(/\$|\d{1,2}(:\d{2})?\s*(h|hs|horas)\b|pesos/i);
      expect(placeMapUrl(p)).toMatch(/^https:\/\/www\.google\.com\/maps\/search\/\?api=1&query=/);
    }
  });

  it('“gratis” solo en espacios públicos abiertos', () => {
    for (const p of PLACES.filter((x) => x.free)) expect(['Parque', 'Paseo', 'Feria y mercado']).toContain(p.kind);
  });

  it('busca por barrio sin importar tildes', () => {
    expect(placesIn({ barrio: 'san telmo' }).map((p) => p.id)).toEqual(expect.arrayContaining(['feria-san-telmo', 'mercado-san-telmo']));
    expect(placesIn({ barrio: 'Barracas' })[0]?.id).toBe('pasaje-lanin');
  });
});

describe('barrios en la agenda', () => {
  it('barrio legible de cada actividad; “CABA” no cuenta como barrio', () => {
    expect(barrioOf({ barrio: 'San Telmo', venue: '' })).toBe('San Telmo');
    expect(barrioOf({ barrio: '', venue: 'Usina del Arte' })).toBe('La Boca');
    expect(barrioOf({ barrio: 'CABA', venue: 'Sala' })).toBe('');
    expect(barrioSlug('San Nicolás')).toBe('san-nicolas');
  });

  const EVENTS = [ev('a', 'San Nicolás'), ev('b', 'San Nicolás'), ev('c', 'Balvanera'), ev('d', 'San Telmo')];
  const renderAgenda = (url = '/agenda') => {
    window.history.replaceState({}, '', url);
    return render(
      <RouterProvider>
        <AgendaPage events={EVENTS} now={new Date('2026-11-12T15:00:00Z')} />
      </RouterProvider>,
    );
  };

  it('el selector agrupa por zona y deja elegir un barrio', async () => {
    const user = userEvent.setup();
    renderAgenda();
    await user.click(screen.getByRole('button', { name: /^Filtros/ })); // zona y barrio viven en el panel de filtros
    const where = screen.getByRole('combobox', { name: 'Zona' });
    const centro = within(where).getByRole('group', { name: 'Zona Centro' });
    expect(within(centro).getAllByRole('option').map((o) => o.textContent)).toEqual(['Centro · 3', 'San Nicolás · 2', 'Balvanera · 1']);
    // Una zona con un solo barrio no repite el barrio.
    expect(within(within(where).getByRole('group', { name: 'Zona Sur' })).getAllByRole('option').map((o) => o.textContent)).toEqual(['Sur · 1']);
    await user.selectOptions(where, 'b:Balvanera');
    expect(screen.getAllByRole('article', { name: /^[abcd]$/ })).toHaveLength(1);
    expect(window.location.search).toContain('barrio=balvanera');
  });

  it('abre en el barrio del link y recomienda lugares de ahí', () => {
    renderAgenda('/agenda?cuando=todo&barrio=san-nicolas');
    fireEvent.click(screen.getByRole('button', { name: /^Filtros/ })); // zona y barrio viven en el panel de filtros
    expect(screen.getByRole('combobox', { name: 'Zona' })).toHaveValue('b:San Nicolás');
    expect(screen.getAllByRole('article', { name: /^[abcd]$/ })).toHaveLength(2);
    const nearby = screen.getByRole('region', { name: 'Lugares para ir en San Nicolás' });
    expect(within(nearby).getAllByRole('article')).toHaveLength(3);
    expect(within(nearby).getByRole('heading', { name: 'Teatro Colón' })).toBeInTheDocument();
  });

  it('sin zona elegida no muestra lugares en la agenda', () => {
    renderAgenda('/agenda?cuando=todo');
    expect(screen.queryByRole('region', { name: /Lugares para ir/ })).not.toBeInTheDocument();
  });
});

describe('página de lugares', () => {
  it('ruta, filtro por zona en la dirección y cómo llegar', async () => {
    expect(matchRoute('/lugares')).toEqual({ name: 'places' });
    const user = userEvent.setup();
    window.history.replaceState({}, '', '/lugares');
    render(
      <RouterProvider>
        <PlacesPage />
      </RouterProvider>,
    );
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Lugares para ir en Buenos Aires');
    // Deuda §8 (TBT en el celular): arranca con 24 tarjetas, de todas las zonas, y el resto con "Mostrar más".
    expect(screen.getAllByRole('article')).toHaveLength(PAGE_SIZE);
    for (const z of ['Centro', 'Zona Norte', 'Zona Sur', 'Zona Oeste']) expect(screen.getByRole('heading', { level: 2, name: new RegExp(z) })).toBeInTheDocument();
    expect(screen.getByText(`Viendo ${PAGE_SIZE} de ${PLACES.length}`)).toBeInTheDocument();
    // Las 267 fichas siguen enlazadas desde /lugares (índice liviano, sin fotos).
    for (const p of PLACES) expect(document.querySelector(`.all-places a[href="/lugares/${p.id}"]`)).not.toBeNull();
    await user.click(screen.getByRole('button', { name: 'Mostrar más lugares' }));
    expect(screen.getAllByRole('article')).toHaveLength(PAGE_SIZE * 2);
    await user.click(screen.getByRole('button', { name: /^Filtros/ })); // zona y barrio viven en el panel de filtros
    await user.click(screen.getByRole('button', { name: 'Zona Oeste' }));
    const oeste = placesIn({ zone: 'Oeste' }).length;
    expect(screen.getAllByRole('article')).toHaveLength(Math.min(oeste, PAGE_SIZE));
    while (screen.queryByRole('button', { name: 'Mostrar más lugares' })) await user.click(screen.getByRole('button', { name: 'Mostrar más lugares' }));
    expect(screen.getAllByRole('article')).toHaveLength(oeste);
    expect(window.location.search).toBe('?zona=oeste');
    const card = screen.getByRole('article', { name: 'Feria de Mataderos' });
    expect(within(card).getByRole('link', { name: /Cómo llegar/ })).toHaveAttribute('target', '_blank');
  });

  it('filtro por tipo: combina con la zona, queda en la dirección y abre desde un link', async () => {
    const user = userEvent.setup();
    window.history.replaceState({}, '', '/lugares');
    render(
      <RouterProvider>
        <PlacesPage />
      </RouterProvider>,
    );
    const tipos = screen.getByRole('group', { name: 'Qué buscás' });
    await user.click(within(tipos).getByRole('button', { name: 'Comer y beber' }));
    const comer = PLACES.filter((p) => inGroup(p, 'comer'));
    expect(screen.getAllByRole('article')).toHaveLength(Math.min(comer.length, PAGE_SIZE));
    expect(screen.getByRole('status')).toHaveTextContent(`${comer.length} lugares`);
    await user.click(screen.getByRole('button', { name: /^Filtros/ })); // zona y barrio viven en el panel de filtros
    await user.click(screen.getByRole('button', { name: 'Zona Sur' }));
    expect(screen.getAllByRole('article')).toHaveLength(Math.min(PAGE_SIZE, comer.filter((p) => p.zone === 'Sur').length));
    expect(window.location.search).toBe('?zona=sur&tipo=comer');
    await user.click(within(tipos).getByRole('button', { name: 'Gratis' }));
    for (const a of screen.queryAllByRole('article')) expect(PLACES.find((p) => p.name === a.getAttribute('aria-label') || a.textContent?.includes(p.name))?.free).toBe(true);
    expect(filterFromQuery('?tipo=noche')).toBe('noche');
    expect(filterFromQuery('?tipo=<script>')).toBe('all');
  });

  it('los créditos de fotos viven en /creditos-fotos, no al pie de /lugares', () => {
    expect(matchRoute('/creditos-fotos')).toEqual({ name: 'creditos' });
    const { unmount } = render(
      <RouterProvider>
        <PlacesPage />
      </RouterProvider>,
    );
    expect(document.getElementById('creditos-fotos')).toBeNull();
    unmount();
    render(
      <RouterProvider>
        <PhotoCreditsPage />
      </RouterProvider>,
    );
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Créditos de las fotos');
    expect(document.getElementById('creditos-fotos')).not.toBeNull();
  });

  it('reparte las primeras tarjetas entre las zonas', () => {
    expect(shareBudget([100, 100, 100, 100, 100, 100], 24)).toEqual([4, 4, 4, 4, 4, 4]);
    expect(shareBudget([2, 100, 100], 24)).toEqual([2, 11, 11]);
    expect(shareBudget([3, 4], 24)).toEqual([3, 4]);
  });

  it('"Abierto ahora": solo horarios confirmados y calles, con aviso', async () => {
    const user = userEvent.setup();
    window.history.replaceState({}, '', '/lugares');
    // Martes 15/12/2026, 15 h en Buenos Aires.
    const at = new Date('2026-12-15T18:00:00Z');
    render(
      <RouterProvider>
        <PlacesPage now={at} />
      </RouterProvider>,
    );
    await user.click(screen.getByRole('switch', { name: 'Abierto ahora' }));
    expect(window.location.search).toBe('?abierto=1');
    const names = screen.getAllByRole('article').map((a) => a.textContent ?? '');
    expect(names.length).toBeGreaterThan(0);
    // Solo calles o lugares que según su fuente están abiertos a esa hora (el MALBA cierra los martes).
    for (const n of names) expect(PLACES.some((p) => (PASEO_CALLEJERO.includes(p.id) || abiertoAhora(p.id, at) === true) && n.includes(p.name))).toBe(true);
    expect(names.some((n) => n.includes('MALBA'))).toBe(false);
    expect(names.some((n) => n.includes('Jardín Japonés'))).toBe(true);
    expect(screen.getByText(/horario confirmado en su fuente oficial/)).toBeInTheDocument();
  });

  it('cada grupo tiene lugares y todo lugar cae en un grupo', () => {
    for (const g of PLACE_GROUPS) expect(PLACES.filter((p) => matchesFilter(p, g.id)).length, g.id).toBeGreaterThanOrEqual(10);
    for (const p of PLACES) expect(PLACE_GROUPS.map((g) => g.id), p.id).toContain(groupOf(p.kind));
  });

  it('SEO: página propia con lista de atracciones y migas', () => {
    const page = seoPages([], [])!.find((p) => p.path === '/lugares')!;
    expect(page.file).toBe('lugares.html');
    expect(page.description.length).toBeLessThanOrEqual(160);
    expect(looseAll(page.jsonLd).map((ld) => ld['@type'])).toEqual(['ItemList', 'FAQPage', 'BreadcrumbList', 'CollectionPage']);
    expect(looseAll(page.jsonLd)[0]!.numberOfItems).toBe(PLACES.length);
  });
});

describe('Bajo techo (propuesta #16)', () => {
  it('deja solo lugares cubiertos y ningún paseo, parque ni escapada', async () => {
    // La lista se ve en pantalla: con el chip puesto no aparecen parques ni escapadas y sí museos.
    render(
      <RouterProvider>
        <PlacesPage />
      </RouterProvider>,
    );
    const antes = Number(/\d+/.exec(screen.getByRole('status').textContent ?? '')?.[0]);
    await userEvent.click(screen.getByRole('button', { name: 'Bajo techo' }));
    await waitFor(() => expect(Number(/\d+/.exec(screen.getByRole('status').textContent ?? '')?.[0])).toBeLessThan(antes));
    const despues = Number(/\d+/.exec(screen.getByRole('status').textContent ?? '')?.[0]);
    expect(despues).toBeGreaterThan(50);
    expect(despues).toBe(PLACES.filter((p) => p.zone !== 'Escapadas' && !['Parque', 'Paseo', 'Feria y mercado', 'Terraza', 'Mirador', 'Experiencia', 'Parque temático', 'Juegos', 'Deporte y aventura', 'Clases'].includes(p.kind) && !(p.kind === 'Clases')).length);
  });

  it('el chip queda marcado', async () => {
        render(
      <RouterProvider>
        <PlacesPage />
      </RouterProvider>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Bajo techo' }));
    expect(screen.getByRole('button', { name: 'Bajo techo' })).toHaveAttribute('aria-pressed', 'true');
  });
});
