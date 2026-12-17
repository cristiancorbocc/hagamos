// @vitest-environment jsdom
import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { AgendaEvent } from '../events/importer';
import { EventDetailPage } from '../pages/EventDetailPage';
import { FichaTerminada } from '../pages/FichaTerminada';
import { ssrComponents } from '../ssrComponents';
import { RouterProvider } from '../router';
import { eventTerminadoLd, seoPages, sitemapXml, headTags } from '../seo/meta';

// Como el pre-render: la ficha terminada va en su propio trozo de JS y acá ya viene cargada.
ssrComponents.FichaTerminada = FichaTerminada;

const NOW = new Date('2026-12-11T15:00:00Z');
const ev = (id: string, extra: Partial<AgendaEvent> = {}): AgendaEvent => ({
  id,
  title: id,
  description: '',
  category: 'Teatro',
  venue: 'Teatro Regio',
  address: '',
  barrio: 'Palermo',
  lat: null,
  lng: null,
  free: null,
  start: '2026-12-12',
  end: '2026-12-20',
  schedule: 'Sábado 12, 20 h.',
  sourceUrl: 'https://complejoteatral.gob.ar/x',
  sourceName: 'Complejo Teatral de Buenos Aires',
  sourceLicense: 'CC BY 2.5 AR',
  fetchedAt: '2026-12-10',
  ...extra,
});
const terminada = ev('tba-fin', { title: 'Comic Convención', start: '2026-12-05', end: '2026-12-06', ticketUrl: 'https://tickets.example/x', free: null });
const vigentes = [ev('sigue-uno', { title: 'Sigue uno' }), ev('sigue-dos', { title: 'Sigue dos', barrio: 'Mataderos' }), ev('otra-cat', { category: 'Música' }), ev('vencida-en-lista', { start: '2026-12-01', end: '2026-12-02' })];

const pagina = (id: string, extra: { events?: AgendaEvent[]; terminadas?: AgendaEvent[] } = {}) =>
  render(
    <RouterProvider initialPath={`/agenda/${id}`}>
      <EventDetailPage id={id} events={extra.events ?? vigentes} terminadas={extra.terminadas ?? [terminada]} now={NOW} />
    </RouterProvider>,
  );

describe('ficha de una actividad que ya terminó', () => {
  it('dice "Ya terminó" arriba y cuándo fue; sin acciones de ir ni precios', () => {
    pagina('tba-fin');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Comic Convención');
    const aviso = screen.getByRole('note');
    expect(aviso).toHaveTextContent('Ya terminó.');
    expect(aviso).toHaveTextContent('Fue del sábado 5 de diciembre al domingo 6 de diciembre de 2026');
    expect(screen.queryByRole('link', { name: /^Entradas/ })).toBeNull();
    expect(screen.queryByText(/^Precio$/)).toBeNull();
  });

  // 17/12/2026: las vigentes del mismo tipo suben arriba, antes del título ("Planes vigentes parecidos"); abajo queda el resto.
  it('"Planes vigentes parecidos": solo actividades vigentes del mismo tipo, con links a sus fichas', () => {
    pagina('tba-fin');
    const bloque = screen.getByRole('heading', { level: 2, name: 'Planes vigentes parecidos' }).closest('section')!;
    const links = within(bloque).getAllByRole('link').map((a) => a.getAttribute('href'));
    expect(links).toEqual(expect.arrayContaining(['/agenda/sigue-uno', '/agenda/sigue-dos']));
    expect(links.join(' ')).not.toMatch(/otra-cat|vencida-en-lista|tba-fin/);
    // El mismo barrio primero.
    expect(within(bloque).getAllByRole('heading', { level: 3 })[0]).toHaveTextContent('Sigue uno');
  });

  it('sin similares: manda a la categoría y a la agenda, no queda una pantalla vacía', () => {
    pagina('tba-fin', { events: [ev('otra-cat', { category: 'Música' })] });
    expect(screen.getByText(/no hay otra actividad de teatro/i)).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /agenda/i }).length).toBeGreaterThan(0);
  });

  it('un id que no está ni vigente ni en el archivo sigue dando el aviso de siempre', () => {
    pagina('no-existe');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Esta actividad ya no está en la agenda');
  });

  it('una vigente con el mismo id gana: no se muestra como terminada', () => {
    pagina('sigue-uno', { terminadas: [ev('sigue-uno', { start: '2026-12-01', end: '2026-12-02' })] });
    expect(screen.queryByText('Ya terminó.')).toBeNull();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Sigue uno');
  });
});

describe('indexación de la ficha terminada', () => {
  const paginas = seoPages([], vigentes.filter((e) => e.end >= '2026-12-11'), '2026-12-11', [terminada]);
  const p = paginas.find((x) => x.path === '/agenda/tba-fin')!;

  it('la página existe (no da 404), fuera del sitemap y de llms, indexable y con canonical', () => {
    expect(p).toBeDefined();
    expect(p.listed).toBe(false);
    expect(p.noindex).toBeUndefined();
    expect(sitemapXml(paginas, '2026-12-11')).not.toContain('tba-fin');
    expect(sitemapXml(paginas, '2026-12-11')).toContain('/agenda/sigue-uno');
    const head = headTags(p, true);
    expect(head).toContain('index, follow');
    expect(head).toContain('rel="canonical"');
  });

  it('título y descripción lo dicen; el JSON-LD no ofrece entradas', () => {
    expect(p.title).toMatch(/ya terminó/);
    expect(p.description).toMatch(/^Ya terminó/);
    const ld = eventTerminadoLd(terminada) as Record<string, unknown>;
    expect(ld.offers).toBeUndefined();
    expect(ld.endDate).toBe('2026-12-06');
    expect(JSON.stringify(p.jsonLd)).not.toContain('"offers"');
  });

  it('si el mismo id está vigente, no se genera la ficha terminada', () => {
    const otra = seoPages([], [ev('tba-fin')], '2026-12-11', [terminada]).filter((x) => x.path === '/agenda/tba-fin');
    expect(otra).toHaveLength(1);
    expect(otra[0]!.title).not.toMatch(/ya terminó/);
  });
});
