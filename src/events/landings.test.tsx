// @vitest-environment jsdom
import { fireEvent, render, screen, within } from '@testing-library/react';
import { looseAll } from '../test/ld';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { AgendaPage } from '../pages/AgendaPage';
import { RouterProvider, matchRoute } from '../router';
import { seoPages } from '../seo/meta';
import type { AgendaEvent } from './importer';
import { LANDINGS, landingFromPath, matchesSearch, zoneFromSlug, zonePath } from './landings';

const ev = (id: string, start: string, extra: Partial<AgendaEvent> = {}): AgendaEvent => ({
  id: id.toLowerCase().replace(/\s+/g, '-'),
  title: id,
  description: '',
  category: 'Teatro',
  venue: 'Teatro Regio',
  address: '',
  barrio: 'Chacarita',
  lat: null,
  lng: null,
  free: null,
  start,
  end: start,
  schedule: 'Sábado 14, 20 h.',
  sourceUrl: 'https://x',
  sourceName: 'X',
  sourceLicense: 'CC BY 2.5 AR',
  fetchedAt: '2026-11-12',
  ...extra,
});

// Jueves 12/11/2026.
const NOW = new Date('2026-11-12T15:00:00Z');
const EVENTS = [
  ev('Esperando a Godot', '2026-11-14'),
  ev('Recital gratis', '2026-11-12', { category: 'Música', free: true, venue: 'Usina del Arte', barrio: 'La Boca', schedule: 'Jueves 12, 21:30 h.' }),
  ev('Muestra de diciembre', '2026-12-05', { category: 'Exposición', venue: 'Centro Cultural Recoleta', barrio: 'Recoleta', schedule: 'Todos los días, de 10 a 18 h.' }),
  ev('Obra con entrada', '2026-11-12', { ticketUrl: 'https://entradas.example/obra', schedule: 'Jueves, 20 h.' }),
];

const renderAt = (url: string, props: Parameters<typeof AgendaPage>[0] = {}) => {
  window.history.replaceState({}, '', url);
  return render(
    <RouterProvider>
      <AgendaPage events={EVENTS} now={NOW} {...props} />
    </RouterProvider>,
  );
};

afterEach(() => window.history.replaceState({}, '', '/'));

describe('páginas temáticas de la agenda', () => {
  it('rutas propias que no chocan con la página de una actividad', () => {
    expect(matchRoute('/agenda/hoy')).toEqual({ name: 'landing', path: '/agenda/hoy' });
    expect(matchRoute('/agenda/gratis')).toEqual({ name: 'landing', path: '/agenda/gratis' });
    expect(matchRoute('/agenda/zona/sur')).toEqual({ name: 'landing', path: '/agenda/zona/sur' });
    expect(matchRoute('/agenda/tba-abc')).toEqual({ name: 'event', id: 'tba-abc' });
    expect(zoneFromSlug('palermo-y-chacarita')).toBe('Palermo y Chacarita');
    expect(zonePath('Centro')).toBe('/agenda/zona/centro');
    expect(landingFromPath('/agenda/otra')).toBeNull();
    expect(new Set(LANDINGS.map((l) => l.path)).size).toBe(LANDINGS.length);
  });

  it('/agenda/gratis abre con el filtro puesto, a la vista y quitable', async () => {
    const user = userEvent.setup();
    renderAt('/agenda/gratis', { landing: landingFromPath('/agenda/gratis')! });
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Qué hacer gratis en Buenos Aires');
    expect(screen.getAllByRole('article').filter((a) => a.classList.contains('event-card'))).toHaveLength(1);
    expect(screen.getByRole('switch', { name: 'Solo gratis' })).toBeChecked();
    await user.click(screen.getByRole('switch', { name: 'Solo gratis' }));
    expect(screen.getAllByRole('article').filter((a) => a.classList.contains('event-card'))).toHaveLength(4);
  });

  it('/agenda/zona/sur muestra solo esa zona y /agenda/hoy solo lo de hoy', () => {
    const { unmount } = renderAt('/agenda/zona/sur', { landing: landingFromPath('/agenda/zona/sur')! });
    expect(screen.getAllByRole('article').filter((a) => a.classList.contains('event-card'))).toHaveLength(1);
    expect(screen.getByRole('heading', { name: 'Recital gratis' })).toBeInTheDocument();
    unmount();
    renderAt('/agenda/hoy', { landing: landingFromPath('/agenda/hoy')! });
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Qué hacer hoy en Buenos Aires');
    expect(screen.getAllByRole('article').filter((a) => a.classList.contains('event-card'))).toHaveLength(2);
  });

  it.each([
    ['2026-12-31', 'Hoy es 31 de diciembre: qué abre, fuegos y cómo volver', '/agenda/fin-de-ano'],
    ['2027-01-01', 'Hoy es Año Nuevo: qué abre y qué planes hay', '/agenda/ano-nuevo'],
  ])('/agenda/hoy el %s lleva a la página de la fecha, aunque no haya planes (M-2812)', async (day, texto, href) => {
    renderAt('/agenda/hoy', { landing: landingFromPath('/agenda/hoy')!, now: new Date(`${day}T15:00:00Z`) });
    expect(await screen.findByRole('link', { name: new RegExp(texto) })).toHaveAttribute('href', href);
  });

  it('/agenda/hoy un día común no muestra el acceso a una fecha', async () => {
    renderAt('/agenda/hoy', { landing: landingFromPath('/agenda/hoy')! });
    // El resumen se baja aparte: se espera a que esté antes de afirmar que no hay acceso.
    await screen.findByRole('heading', { name: 'Preguntas frecuentes' });
    expect(screen.queryByRole('link', { name: /^Hoy es / })).toBeNull();
  });

  it('SEO: cada página temática se pre-renderiza con sus eventos, migas y descripción corta', () => {
    const pages = seoPages([], EVENTS, '2026-11-12');
    for (const l of LANDINGS) {
      const p = pages.find((x) => x.path === l.path)!;
      expect(p.file).toBe(l.file);
      expect(p.description.length).toBeLessThanOrEqual(160);
      expect(looseAll(p.jsonLd).at(-1)!['@type']).toBe('BreadcrumbList');
    }
    const free = pages.find((p) => p.path === '/agenda/gratis')!;
    expect(looseAll(free.jsonLd).filter((ld) => ld['@type'] === 'Event')).toHaveLength(1);
    const titles = pages.map((p) => p.title);
    expect(new Set(titles).size).toBe(titles.length);
  });

  it('datos estructurados: la fecha lleva hora cuando hay una sola función', () => {
    const pages = seoPages([], EVENTS, '2026-11-12');
    const godot = pages.find((p) => p.path === '/agenda/esperando-a-godot')!;
    expect(looseAll(godot.jsonLd)[0]!.startDate).toBe('2026-11-14T20:00:00-03:00');
    const muestra = pages.find((p) => p.path === '/agenda/muestra-de-diciembre')!;
    expect(looseAll(muestra.jsonLd)[0]!.startDate).toBe('2026-12-05');
  });
});

describe('búsqueda y tarjetas', () => {
  it('busca sin tildes ni mayúsculas, por título, sala o barrio', () => {
    const e = EVENTS[2]!;
    expect(matchesSearch(e, 'RECOLETA')).toBe(true);
    expect(matchesSearch(e, 'exposicion diciembre')).toBe(true);
    expect(matchesSearch(e, 'godot')).toBe(false);
    expect(matchesSearch(e, '   ')).toBe(true);
  });

  it('buscar mira los 90 días, lo anuncia y queda en la dirección', async () => {
    const user = userEvent.setup();
    renderAt('/agenda');
    expect(screen.getAllByRole('article').filter((a) => a.classList.contains('event-card'))).toHaveLength(2); // arranca en Hoy
    await user.click(screen.getByRole('button', { name: 'Buscar en la agenda' }));
    await user.type(screen.getByRole('searchbox'), 'recoleta');
    expect(screen.getAllByRole('article').filter((a) => a.classList.contains('event-card'))).toHaveLength(1);
    expect(screen.getByRole('status')).toHaveTextContent('1 actividad · próximos 90 días');
    expect(window.location.search).toContain('q=recoleta');
    await user.clear(screen.getByRole('searchbox'));
    await user.type(screen.getByRole('searchbox'), 'zzzz');
    expect(screen.getByText(/No encontramos “zzzz” en la agenda/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Ver todo' }));
    expect(screen.getAllByRole('article').filter((a) => a.classList.contains('event-card'))).toHaveLength(4);
  });

  it('abre con la búsqueda y los filtros del link', () => {
    renderAt('/agenda?cuando=todo&gratis=1&zona=sur');
    expect(screen.getAllByRole('article').filter((a) => a.classList.contains('event-card'))).toHaveLength(1);
    // Los filtros del link quedan puestos y a la vista en la barra.
    expect(screen.getByRole('switch', { name: 'Solo gratis' })).toBeChecked();
    fireEvent.click(screen.getByRole('button', { name: /^Filtros/ })); // zona y momento viven en el panel de filtros
    expect(screen.getByRole('combobox', { name: 'Zona' })).toHaveValue('Sur');
    expect(screen.getByRole('button', { name: 'Limpiar filtros (2)' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(/· Sur · Gratis/);
  });

  it('la tarjeta muestra hora, “Con entrada” y los filtros dicen cuántas quedan', async () => {
    const user = userEvent.setup();
    renderAt('/agenda?cuando=todo');
    const recital = screen.getByRole('article', { name: 'Recital gratis' });
    expect(within(recital).getByText(/21:30 h/)).toBeInTheDocument();
    expect(within(recital).getByText('Gratis')).toBeInTheDocument();
    expect(within(screen.getByRole('article', { name: 'Obra con entrada' })).getByText('Con entrada')).toBeInTheDocument();
    expect(within(screen.getByRole('article', { name: 'Muestra de diciembre' })).getByText(/de 10 a 18 h/)).toBeInTheDocument();
    expect(screen.getByRole('switch', { name: 'Solo gratis' })).toHaveTextContent('Gratis1');
    await user.click(screen.getByRole('button', { name: /^Filtros/ })); // zona y momento viven en el panel de filtros
    const zona = screen.getByRole('combobox', { name: 'Zona' });
    expect(within(zona).getByRole('option', { name: 'Norte · 1' })).toBeEnabled();
    await user.selectOptions(zona, 'Norte');
    // En zona Norte no hay nada gratis: no se puede llegar a una lista vacía.
    expect(screen.getByRole('switch', { name: 'Solo gratis' })).toBeDisabled();
  });
});
