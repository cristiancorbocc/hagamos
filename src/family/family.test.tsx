// @vitest-environment jsdom
import { render, screen, within } from '@testing-library/react';
import { looseAll } from '../test/ld';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { App } from '../App';
import { ALL_MISSIONS } from '../content/catalog';
import { agesLabel } from '../domain/labels';
import { validateMission } from '../domain/schema';
import { sanitizePreferences } from '../storage/guestStorage';
import type { AgendaEvent } from '../events/importer';
import { RouterProvider, matchRoute } from '../router';
import { seoPages } from '../seo/meta';
import { AppStateProvider } from '../state/AppState';
import { makeMission, memoryStore } from '../test/fixtures';
import { FamilyPage } from '../pages/FamilyPage';
import { ssrComponents } from '../ssrComponents';

// La página va diferida en el navegador (09/12/2026); como en el pre-render, se registra ya cargada.
ssrComponents.Family = FamilyPage;
import { AGE_INFO, FAMILY_FAQ, ageFromSlug, agePath, familyPlans } from './family';

const FAMILY = [
  makeMission({ id: 'bebe', title: 'Plan bebé', audience: ['family'], ages: ['baby'], safetyNotes: ['Con un adulto.'] }),
  makeMission({ id: 'chiquitos', title: 'Plan chiquitos', audience: ['family'], ages: ['toddler', 'preschool'], safetyNotes: ['Con un adulto.'] }),
  makeMission({ id: 'grandes', title: 'Plan grandes', audience: ['family'], ages: ['kid'], safetyNotes: ['Con un adulto.'] }),
  makeMission({ id: 'pareja', title: 'Plan pareja' }),
];

function setup(path: string) {
  window.history.replaceState({}, '', path);
  const user = userEvent.setup();
  render(<App catalog={FAMILY} includesDrafts={false} localStore={memoryStore()} sessionStore={memoryStore()} />);
  return user;
}

describe('familia: datos', () => {
  it('edades legibles', () => {
    expect(agesLabel(['baby'])).toBe('0 a 1 año');
    expect(agesLabel(['baby', 'toddler'])).toBe('0 a 3 años');
    expect(agesLabel(['toddler', 'preschool'])).toBe('1 a 6 años');
    expect(agesLabel(['preschool', 'kid'])).toBe('Desde 3 años');
    expect(agesLabel(['toddler', 'preschool', 'kid'])).toBe('Desde 1 año');
    expect(agesLabel(['kid'])).toBe('6 años o más');
    expect(agesLabel(['baby', 'toddler', 'preschool', 'kid'])).toBe('Todas las edades');
    expect(agesLabel(['baby', 'kid'])).toBe('0 a 1 año y 6 años o más');
  });

  it('schema: familia exige edades y nota de seguridad; el resto no acepta edades', () => {
    const ok = FAMILY[0]!;
    expect(validateMission(ok)).toEqual([]);
    expect(validateMission({ ...ok, ages: undefined })).toContain('un plan para familia requiere ages');
    expect(validateMission({ ...ok, ages: ['teen'] })).toContain('ages contiene valor inválido');
    expect(validateMission({ ...ok, safetyNotes: [] })).toContain('un plan para familia requiere al menos una nota de seguridad');
    expect(validateMission({ ...FAMILY[3]!, ages: ['kid'] })).toContain('ages solo aplica a planes para familia');
  });

  it('rutas y slugs por edad', () => {
    expect(matchRoute('/familia')).toEqual({ name: 'family' });
    expect(matchRoute('/familia/bebes')).toEqual({ name: 'family', slug: 'bebes' });
    for (const age of ['baby', 'toddler', 'preschool', 'kid'] as const) expect(ageFromSlug(AGE_INFO[age].slug)).toBe(age);
    expect(ageFromSlug('adolescentes')).toBeNull();
    expect(agePath('kid')).toBe('/familia/6-o-mas');
    expect(familyPlans(FAMILY, 'preschool').map((m) => m.id)).toEqual(['chiquitos']);
  });

  it('preferencias guardadas antes de “En familia” siguen valiendo (sin edad = todas)', () => {
    const old = { audience: 'couple', duration: 'any', budget: 'flexible', setting: 'either', energy: 'any', environment: 'both' };
    expect(sanitizePreferences(old)).toEqual({ ...old, ages: 'any' });
    expect(sanitizePreferences({ ...old, audience: 'family', ages: 'kid' })?.ages).toBe('kid');
    expect(sanitizePreferences({ ...old, ages: 'teen' })).toBeUndefined();
  });

  it('SEO: /familia y una página por edad con lista de planes y preguntas', () => {
    const pages = seoPages(ALL_MISSIONS, []);
    const main = pages.find((p) => p.path === '/familia')!;
    expect(main.title).toMatch(/^Qué hacer con chicos en Buenos Aires/);
    expect(main.description.length).toBeLessThanOrEqual(160);
    expect(looseAll(main.jsonLd).map((ld) => ld['@type'])).toEqual(['ItemList', 'FAQPage', 'BreadcrumbList', 'CollectionPage']);
    expect((looseAll(main.jsonLd)[1]!.mainEntity as unknown[]).length).toBe(FAMILY_FAQ.length);
    for (const slug of ['bebes', '1-a-3', '3-a-6', '6-o-mas']) {
      const p = pages.find((x) => x.path === `/familia/${slug}`)!;
      expect(p.file).toBe(`familia/${slug}.html`);
      expect(p.description.length).toBeLessThanOrEqual(160);
      expect(looseAll(p.jsonLd)[0]!.numberOfItems as number).toBeGreaterThanOrEqual(3);
    }
    expect(seoPages([FAMILY[3]!], []).some((p) => p.path.startsWith('/familia'))).toBe(false);
  });
});

describe('familia: recorrido', () => {
  // Desde el 10/12/2026 "En familia" de la portada lleva a Armá tu salida con chicos (PRO-01, app.test.tsx); los
  // resultados de Ideas con la edad para afinar se recorren desde Ideas.
  it('Ideas → En familia → elegir edad → solo planes de esa edad', async () => {
    const user = setup('/ideas');
    await user.click(screen.getByRole('radio', { name: /En familia/ }));
    await user.click(screen.getByRole('button', { name: 'Dale, mostrame' }));
    expect(screen.getAllByRole('article')).toHaveLength(3);
    expect(screen.queryByText('Plan pareja')).not.toBeInTheDocument();
    const ages = screen.getByRole('group', { name: 'Edad de los chicos' });
    await user.click(within(ages).getByRole('button', { name: '0 a 1 año' }));
    expect(screen.getAllByRole('article')).toHaveLength(1);
    expect(screen.getByRole('heading', { name: 'Plan bebé' })).toBeInTheDocument();
    expect(screen.getByText(/En familia · 0 a 1 año/)).toBeInTheDocument();
    // La tarjeta dice para qué edad es.
    expect(within(screen.getByRole('article')).getByText('0 a 1 año')).toBeInTheDocument();
  });

  it('selector: la pregunta de edad aparece solo con “En familia”', async () => {
    const user = setup('/ideas');
    expect(screen.queryByRole('group', { name: '¿Qué edad tienen los chicos?' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('radio', { name: /En familia/ }));
    await user.click(screen.getByRole('radio', { name: '6 años o más' }));
    await user.click(screen.getByRole('button', { name: 'Dale, mostrame' }));
    expect(screen.getAllByRole('article')).toHaveLength(1);
    expect(screen.getByRole('heading', { name: 'Plan grandes' })).toBeInTheDocument();
  });

  it('/familia lista por edad, con preguntas; /familia/:edad muestra todos los de esa edad', async () => {
    const user = setup('/familia');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Qué hacer con chicos en Buenos Aires');
    expect(screen.getAllByRole('region').map((s) => s.getAttribute('aria-labelledby'))).toEqual(
      expect.arrayContaining(['age-bebes', 'age-1-a-3', 'age-3-a-6', 'age-6-o-mas']),
    );
    expect(screen.getByText(FAMILY_FAQ[0]!.question)).toBeInTheDocument();
    await user.click(within(screen.getByRole('navigation', { name: 'Edad de los chicos' })).getByRole('link', { name: '3 a 6 años' }));
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Planes con chicos de 3 a 6 años');
    expect(screen.getAllByRole('article')).toHaveLength(1);
    await user.click(screen.getByRole('button', { name: 'Tirame tres planes' }));
    expect(window.location.pathname).toBe('/ideas');
    expect(screen.getByText(/En familia · 3 a 6 años/)).toBeInTheDocument();
  });

  it('una edad que no existe es una página no encontrada', async () => {
    setup('/familia/adolescentes');
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent(/no existe/i);
  });
});

// Guardián de UX, 24/12/2026: en /familia lo del finde quedaba al final, después de los planes caseros.
describe('familia: este finde para chicos', () => {
  const evento = (id: string, start: string, end: string, extra: Partial<AgendaEvent> = {}): AgendaEvent => ({
    id,
    title: id,
    description: '',
    category: 'Infantil',
    venue: 'Sala',
    address: '',
    barrio: '',
    lat: null,
    lng: null,
    free: null,
    start,
    end,
    schedule: '',
    sourceUrl: 'https://x',
    sourceName: 'X',
    sourceLicense: 'L',
    fetchedAt: '2026-12-24',
    ...extra,
  });
  // Jueves 24/12: el finde es 26 y 27.
  const now = new Date('2026-12-24T15:00:00Z');
  const mostrar = (events: AgendaEvent[], age?: 'kid') =>
    render(
      <RouterProvider initialPath="/familia">
        <AppStateProvider catalog={FAMILY} includesDrafts={false} localStore={memoryStore()} sessionStore={memoryStore()}>
          <FamilyPage events={events} now={now} age={age} />
        </AppStateProvider>
      </RouterProvider>,
    );
  const titulos = (region: string) =>
    within(screen.getByRole('region', { name: region }))
      .getAllByRole('listitem')
      .map((li) => li.querySelector('.city-title')?.textContent);

  it('va antes que los planes por edad: primero lo de un solo día, después la cartelera, sin repetir abajo', () => {
    mostrar(
      [
        evento('Muestra larga', '2026-12-01', '2027-01-20'),
        evento('Títeres del domingo', '2026-12-27', '2026-12-27'),
        evento('Mago del sábado', '2026-12-26', '2026-12-26'),
        evento('Colonia de enero', '2027-01-04', '2027-01-29'),
        evento('Recital', '2026-12-26', '2026-12-26', { category: 'Música' }),
      ],
      'kid',
    );
    expect(titulos('Este finde para chicos')).toEqual(['Mago del sábado', 'Títeres del domingo', 'Muestra larga']);
    expect(titulos('Más para chicos en la ciudad')).toEqual(['Colonia de enero']);
    const orden = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent);
    expect(orden.indexOf('Este finde para chicos')).toBeLessThan(orden.indexOf('Planes para 6 años o más'));
  });

  it('sin nada para el finde, el bloque no aparece y la lista de la ciudad queda como siempre', () => {
    mostrar([evento('Colonia de enero', '2027-01-04', '2027-01-29')]);
    expect(screen.queryByRole('heading', { name: 'Este finde para chicos' })).not.toBeInTheDocument();
    expect(titulos('Para chicos en la ciudad')).toEqual(['Colonia de enero']);
  });
});
