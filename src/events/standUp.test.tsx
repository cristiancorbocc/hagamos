// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { AgendaPage } from '../pages/AgendaPage';
import { RouterProvider, matchRoute } from '../router';
import { seoPages } from '../seo/meta';
import type { AgendaEvent } from './importer';
import { landingFromPath } from './landings';
import { cuantosLugares, landingSummary } from './landingSummary';
import { MINIMO_STAND_UP, STAND_UP_PATH, esStandUp } from './standUp';

// Viernes 25/12/2026.
const HOY = '2026-12-25';
const NOW = new Date(`${HOY}T15:00:00Z`);
const ev = (id: string, start: string, extra: Partial<AgendaEvent> = {}): AgendaEvent =>
  ({ id, title: `Show ${id}: stand up`, venue: 'Taburete', barrio: 'Palermo', address: '', description: '', category: 'Teatro', free: null, lat: null, lng: null, start, end: start, schedule: '21 h.', sourceUrl: 'https://x', sourceName: 'F', sourceLicense: 'CC', fetchedAt: HOY, ...extra });
const shows = [
  ev('a', HOY),
  ev('b', '2026-12-26', { venue: 'The Cavern Club (Paseo La Plaza)', barrio: 'San Nicolás' }),
  ev('c', '2026-12-27', { venue: 'Terraza Teatro Bar (Paseo La Plaza)', barrio: 'San Nicolás' }),
];
const otros = [ev('Hamlet', HOY, { title: 'Hamlet' }), ev('Muestra', HOY, { title: 'Humor gráfico', category: 'Exposición', description: 'Con charlas y stand up.' })];

afterEach(() => window.history.replaceState({}, '', '/'));

describe('/agenda/stand-up', () => {
  it('toma lo que el título nombra como stand-up; por la descripción, solo si es teatro', () => {
    expect(shows.every(esStandUp)).toBe(true);
    expect(otros.some(esStandUp)).toBe(false);
    expect(esStandUp({ title: 'Mala praxis', description: 'Noche de stand-up.', category: 'Teatro' })).toBe(true);
    expect(esStandUp({ title: 'Charla: Standard Uppsala', description: '', category: 'Teatro' })).toBe(false);
  });

  it('muestra solo los shows, todos a la vista, y abre también desde /stand-up', () => {
    expect(matchRoute('/stand-up')).toEqual({ name: 'landing', path: '/stand-up' });
    window.history.replaceState({}, '', STAND_UP_PATH);
    render(<RouterProvider><AgendaPage events={[...shows, ...otros]} now={NOW} landing={landingFromPath('/stand-up', HOY)!} /></RouterProvider>);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Stand-up en Buenos Aires');
    expect(screen.getAllByRole('article').filter((a) => a.classList.contains('event-card'))).toHaveLength(3);
    expect(screen.queryByText('Hamlet')).toBeNull();
  });

  it('la respuesta cuenta shows, lugares (los salones de Paseo La Plaza son uno), hoy y el finde', () => {
    expect(cuantosLugares(shows)).toBe(2);
    const s = landingSummary(landingFromPath(STAND_UP_PATH)!, [...shows, ...otros], HOY)!;
    expect(s.text).toContain('3 shows de stand-up');
    expect(s.text).toContain('en 2 lugares: 1 hoy y 2 este fin de semana, sobre todo en Paseo La Plaza y Taburete');
    expect(s.faq.find((f) => f.q.includes('gratis'))!.a).toMatch(/ninguno/);
    expect(landingSummary(landingFromPath(STAND_UP_PATH)!, otros, HOY)).toBeNull();
  });

  it('con pocos shows no se ofrece a los buscadores; con suficientes, sí', () => {
    const pagina = (l: AgendaEvent[]) => seoPages([], l, HOY).find((p) => p.path === STAND_UP_PATH)!;
    expect(pagina([...shows, ...otros])).toMatchObject({ noindex: true, listed: false });
    const llena = pagina(Array.from({ length: MINIMO_STAND_UP }, (_, i) => ev(`n${i}`, '2026-12-28')));
    expect(llena.listed).toBe(true);
    expect(llena.noindex).toBeUndefined();
  });
});
