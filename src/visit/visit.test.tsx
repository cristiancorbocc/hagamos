// @vitest-environment jsdom
import { render, screen, within } from '@testing-library/react';
import { looseAll } from '../test/ld';
import { describe, expect, it } from 'vitest';
import type { AgendaEvent } from '../events/importer';
import { VisitPage } from '../pages/VisitPage';
import { RouterProvider, matchRoute } from '../router';
import { seoPages } from '../seo/meta';
import { GLOSSARY, VISIT_FAQ, zoneSummaries } from './visit';

const ev = (id: string, barrio: string, category: string, start = '2026-11-14'): AgendaEvent => ({
  id,
  title: id,
  description: '',
  category,
  venue: 'Sala',
  address: '',
  barrio,
  lat: null,
  lng: null,
  free: null,
  start,
  end: start,
  schedule: 'Sábado 14, 20 h.',
  sourceUrl: 'https://x',
  sourceName: 'X',
  sourceLicense: 'L',
  fetchedAt: '2026-11-12',
});

const TODAY = '2026-11-12';
const EVENTS = [
  ev('a', 'San Nicolás', 'Teatro'),
  ev('b', 'Monserrat', 'Teatro'),
  ev('c', 'Retiro', 'Música'),
  ev('d', 'Palermo', 'Cine'),
  ev('vieja', 'La Boca', 'Teatro', '2026-11-01'),
];

describe('de visita en Buenos Aires', () => {
  it('resume cada zona con la agenda vigente: cuánto hay y de qué', () => {
    const zones = zoneSummaries(EVENTS, TODAY);
    expect(zones.map((z) => [z.zone, z.count, z.mostly])).toEqual([
      ['Centro', 3, 'teatro y música'],
      ['Palermo y Chacarita', 1, 'cine'],
    ]);
    expect(zones[0]!.path).toBe('/agenda/zona/centro');
    // Sur solo tenía una actividad que ya pasó: no se lista.
    expect(zones.some((z) => z.zone === 'Sur')).toBe(false);
  });

  it('la página guía a quien no conoce la ciudad', () => {
    expect(matchRoute('/de-visita')).toEqual({ name: 'visit' });
    render(
      <RouterProvider initialPath="/de-visita">
        <VisitPage events={EVENTS} now={new Date('2026-11-12T15:00:00Z')} />
      </RouterProvider>,
    );
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('De visita en Buenos Aires');
    const when = screen.getByRole('navigation', { name: '¿Cuándo querés salir?' });
    expect(within(when).getByRole('link', { name: 'Qué hay hoy' })).toHaveAttribute('href', '/agenda/hoy');
    expect(within(when).getByRole('link', { name: 'Gratis' })).toHaveAttribute('href', '/agenda/gratis');
    expect(screen.getByRole('link', { name: /Centro/ })).toHaveAttribute('href', '/agenda/zona/centro');
    expect(screen.getByText(/3 actividades/)).toBeInTheDocument();
    expect(screen.getByText('A la gorra')).toBeInTheDocument();
    expect(screen.getByText(/Emergencias/)).toHaveTextContent('911');
    expect(screen.getByRole('link', { name: /sitio oficial de SUBE/ })).toHaveAttribute('rel', 'noopener noreferrer');
    for (const f of VISIT_FAQ) expect(screen.getByText(f.question)).toBeInTheDocument();
  });

  it('sin agenda no rompe: muestra lo que no depende de ella', () => {
    render(
      <RouterProvider initialPath="/de-visita">
        <VisitPage events={[]} now={new Date('2026-11-12T15:00:00Z')} />
      </RouterProvider>,
    );
    expect(screen.queryByRole('heading', { name: 'La ciudad por zonas' })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Para moverte' })).toBeInTheDocument();
  });

  it('SEO: página propia con preguntas y migas; glosario sin repetidos', () => {
    const page = seoPages([], EVENTS, TODAY).find((p) => p.path === '/de-visita')!;
    expect(page.file).toBe('de-visita.html');
    expect(page.description.length).toBeLessThanOrEqual(160);
    expect(looseAll(page.jsonLd).map((ld) => ld['@type'])).toEqual(['FAQPage', 'BreadcrumbList', 'CollectionPage']);
    expect((looseAll(page.jsonLd)[0]!.mainEntity as unknown[]).length).toBe(VISIT_FAQ.length);
    expect(new Set(GLOSSARY.map((g) => g.term)).size).toBe(GLOSSARY.length);
    expect(seoPages([], [], TODAY).some((p) => p.path === '/de-visita')).toBe(false);
  });
});
