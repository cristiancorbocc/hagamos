// @vitest-environment jsdom
// Test de calidad de /en/day-trips (auditoría PRO-04, 10/12/2026): todas las escapadas, de la más cerca a la más lejos,
// armadas solo con sus datos (tiempo y distancia en auto, para qué sirve, laguna o río, si se llega sin auto, partido y
// provincia) y el link a su ficha en castellano. Nada traducido a mano: si el curador suma una escapada, aparece sola.
import { render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { App } from '../App';
import { ALL_MISSIONS } from '../content/catalog';
import { otherLanguagePath } from '../i18n/langSwitch';
import { EnDayTripsPage } from '../pages/EnDayTripsPage';
import { RouterProvider, matchRoute } from '../router';
import { MAX_TITLE, llmsTxt, seoPages, sitemapXml } from '../seo/meta';
import { memoryStore } from '../test/fixtures';
import { EN_DAY_TRIPS_PATH, dayTrips, dayTripsDescription, dayTripsFaq, driveTimeEn, provinceEn, tagsEn, transportEn } from './dayTripsEn';
import { ESCAPADAS, ESCAPADAS_PATH, escapadaPath, lugarDe, provinciaDe, tiempoLabel, type Escapada } from './escapadas';

const base = ESCAPADAS[0]!;
const trip = (o: Partial<Escapada> & Pick<Escapada, 'slug' | 'nombre'>): Escapada => ({ ...base, lugares: undefined, agua: undefined, ...o });

const FIXTURE: Escapada[] = [
  trip({ slug: 'lejos', nombre: 'Ciudad del río', partido: 'Rosario, Santa Fe', minutos: 196, km: 302, duracion: ['finde', 'finde-largo'], agua: 'rio', llegar: 'En auto por la autopista. Sin auto, hay micros de larga distancia desde Retiro.', verified: '2026-12-06' }),
  trip({ slug: 'cerca', nombre: 'Tigre y el Delta', partido: 'Tigre', minutos: 26, km: 32, duracion: ['dia'], agua: 'rio', llegar: 'Sin auto, el tren Mitre llega desde Retiro y hay lanchas colectivas.', lugares: ['tigre', 'kayak-delta'], verified: '2026-12-05' }),
  trip({ slug: 'medio', nombre: 'Pueblo y su laguna', partido: 'Lobos', minutos: 82, km: 103, duracion: ['dia', 'finde'], agua: 'laguna', llegar: 'En auto por la ruta 205.', verified: '2026-12-09' }),
  trip({ slug: 'aldea', nombre: 'Aldea del bosque', partido: 'González Catán, La Matanza', minutos: 40, km: 36, duracion: ['dia'], llegar: 'En tren, el Belgrano Sur.', verified: '2026-12-01' }),
];

/** Palabras que el sitio no puede escribir en castellano en esta página (los nombres propios van aparte, con lang="es"). */
const CASTELLANO = /minutos|\bhoras?\b|Para el|\bFinde\b|\bLaguna\b|\bRío\b|Sin auto|\ben tren\b|\bmicros?\b|\bcolectivos?\b|\blanchas?\b|Con chicos|provincia de/;

afterEach(() => {
  document.body.innerHTML = '';
});

const renderPage = (trips: readonly Escapada[] = FIXTURE) => {
  window.history.replaceState({}, '', EN_DAY_TRIPS_PATH);
  return render(
    <RouterProvider initialPath={EN_DAY_TRIPS_PATH}>
      <EnDayTripsPage trips={trips} />
    </RouterProvider>,
  );
};

describe('/en/day-trips: datos', () => {
  it('tiempo en auto en inglés, con el mismo redondeo que la ficha en castellano', () => {
    expect(driveTimeEn(26)).toBe('25 min');
    expect(driveTimeEn(60)).toBe('1 hour');
    expect(driveTimeEn(94)).toBe('1 h 35 min');
    expect(driveTimeEn(118)).toBe('2 hours');
    for (const e of ESCAPADAS) expect(driveTimeEn(e.minutos).match(/\d+/g), e.slug).toEqual(tiempoLabel(e.minutos).match(/\d+/g));
  });

  it('partido y provincia: la provincia sale del final de `partido`; si no nombra otra, es Buenos Aires', () => {
    expect([provinciaDe({ partido: 'Rosario, Santa Fe' }), lugarDe({ partido: 'Rosario, Santa Fe' })]).toEqual(['Santa Fe', 'Rosario']);
    expect([provinciaDe({ partido: 'González Catán, La Matanza' }), lugarDe({ partido: 'González Catán, La Matanza' })]).toEqual(['Buenos Aires', 'González Catán, La Matanza']);
    expect([provinciaDe({ partido: 'Tigre' }), lugarDe({ partido: 'Tigre' })]).toEqual(['Buenos Aires', 'Tigre']);
    // Una ciudad que se llama como su provincia queda con su nombre.
    expect([provinciaDe({ partido: 'Santa Fe' }), lugarDe({ partido: 'Santa Fe' })]).toEqual(['Santa Fe', 'Santa Fe']);
    expect(provinceEn({ partido: 'Gualeguaychú, Entre Ríos' })).toBe('Entre Ríos Province');
  });

  it('con los datos reales: lo que queda al norte de la provincia de Buenos Aires nombra su provincia', () => {
    for (const e of ESCAPADAS) {
      // Si falla: en `partido` falta la provincia al final ("Rosario, Santa Fe"), y la página diría Buenos Aires.
      if (e.coords[0] > -33.25) expect(provinciaDe(e), e.slug).not.toBe('Buenos Aires');
      expect(lugarDe(e), e.slug).not.toBe('');
    }
  });

  it('por tiempo en auto, de la más cerca a la más lejos, cada una una sola vez y con sus números', () => {
    const d = dayTrips(FIXTURE);
    expect(d.sections.map((s) => [s.label, s.trips.map((e) => e.slug)])).toEqual([
      ['Under an hour', ['cerca', 'aldea']],
      ['1 to 2 hours', ['medio']],
      ['2 to 4 hours', ['lejos']],
    ]);
    expect([d.total, d.dayTrips, d.water, d.noCar]).toEqual([4, 3, 3, 3]);
    expect(d.checked).toBe('2026-12-09');
    expect(transportEn(FIXTURE[1]!)).toEqual(['train', 'boat']);
    expect(transportEn(FIXTURE[0]!)).toEqual(['bus']);
    expect(tagsEn(FIXTURE[2]!)).toEqual(['Day trip', 'Weekend', 'Lake']);
    expect(dayTripsDescription(d)).toBe('4 day trips from Buenos Aires within 4 hours by car, closest first: drive times, lakes and rivers, and 3 you can reach by train, bus or boat.');
  });

  it('con los datos reales: están todas, una sola vez, y cada tramo en su lugar', () => {
    const d = dayTrips();
    const listed = d.sections.flatMap((s) => s.trips.map((e) => e.slug));
    expect(listed.sort()).toEqual(ESCAPADAS.map((e) => e.slug).sort());
    expect(d.total).toBe(ESCAPADAS.length);
    for (const s of d.sections) for (const e of s.trips) {
      const h = Number(driveTimeEn(e.minutos).match(/^(\d+) (h|hours?)\b/)?.[1] ?? 0);
      expect(s.label, e.slug).toBe(h === 0 ? 'Under an hour' : h === 1 ? '1 to 2 hours' : '2 to 4 hours');
    }
    expect(dayTripsDescription(d).length).toBeLessThanOrEqual(160);
  });

  it('preguntas frecuentes armadas con los datos, sin castellano más que los nombres', () => {
    const faq = dayTripsFaq(dayTrips(FIXTURE));
    expect(faq.map((f) => f.q)).toEqual(['What is the closest day trip from Buenos Aires?', 'Which day trips from Buenos Aires can you do without a car?']);
    expect(faq[0]!.a).toBe('Tigre y el Delta (Tigre), about 25 min by car from the Obelisco without traffic. Also under an hour away: Aldea del bosque.');
    expect(faq[1]!.a).toBe('3 of them can also be reached by train, boat or bus: Tigre y el Delta, Aldea del bosque and Ciudad del río. Each page says how to get there; check the route before you go.');
    // Los nombres van aparte, para marcarlos en castellano en la página.
    expect(faq[0]!.parts).toEqual([{ es: 'Tigre y el Delta' }, ' (', { es: 'Tigre' }, '), about 25 min by car from the Obelisco without traffic.', ' Also under an hour away: ', { es: 'Aldea del bosque' }, '.']);
    expect(faq[1]!.parts.filter((p) => typeof p !== 'string')).toEqual([{ es: 'Tigre y el Delta' }, { es: 'Aldea del bosque' }, { es: 'Ciudad del río' }]);
    for (const f of dayTripsFaq(dayTrips())) {
      let text = f.a;
      for (const e of ESCAPADAS) text = text.split(e.nombre).join('').split(lugarDe(e)).join('');
      expect(text, f.q).not.toMatch(CASTELLANO);
    }
  });
});

describe('/en/day-trips: la página', () => {
  it('cada escapada: nombre como en su ficha y link a ella, tiempo y distancia, partido y provincia, y para qué sirve', () => {
    const { container } = renderPage();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Day trips from Buenos Aires');
    expect(
      container.querySelector('.lead'),
    ).toHaveTextContent(/^4 day trips and weekend getaways within 4 hours by car from Buenos Aires, from the closest to the farthest: 3 work as a day trip, 3 have a lake or a river and 3 can also be reached by train, bus or boat\. The closest is Tigre y el Delta, about 25 min by car\.$/);
    const near = screen.getByRole('region', { name: /Under an hour/ });
    const link = within(near).getByRole('link', { name: 'Tigre y el Delta' });
    expect(link).toHaveAttribute('href', escapadaPath('cerca'));
    expect(link).toHaveAttribute('hrefLang', 'es');
    expect(link).toHaveAttribute('lang', 'es');
    const item = link.closest('li')!;
    expect(item.querySelector('.en-trip__meta')).toHaveTextContent('25 min by car · 32 km · Tigre, Buenos Aires Province');
    expect(within(item).getByText('Day trip')).toBeInTheDocument();
    expect(within(item).getByText('River')).toBeInTheDocument();
    expect(within(item).getByText('Also by train or boat')).toBeInTheDocument();
    // Tigre tiene ficha en inglés: se ofrece también.
    expect(within(item).getByRole('link', { name: 'Read our page in English' })).toHaveAttribute('href', '/en/places/tigre');
    const far = screen.getByRole('region', { name: /2 to 4 hours/ });
    expect(far.querySelector('.en-trip__meta')).toHaveTextContent('3 h 15 min by car · 302 km · Rosario, Santa Fe Province');
    expect(within(far).getByText('Also by bus')).toBeInTheDocument();
    expect(within(screen.getByRole('region', { name: /1 to 2 hours/ })).queryByText(/^Also by/)).toBeNull();
    expect(screen.getByText(/the latest check was on December 9, 2026/)).toBeInTheDocument();
  });

  it('sin castellano en lo que escribe el sitio, sin precios, horarios ni “app”', () => {
    const { container } = renderPage(ESCAPADAS);
    const clone = container.cloneNode(true) as HTMLElement;
    // Fuera lo marcado en castellano (nombres, también dentro de las preguntas frecuentes): lo demás es inglés.
    clone.querySelectorAll('[lang="es"]').forEach((n) => n.remove());
    const text = clone.textContent ?? '';
    expect(text).not.toMatch(CASTELLANO);
    expect(text).not.toMatch(/\$|\bpesos\b|\bARS\b|\bUSD\b/i);
    expect(text).not.toMatch(/\b\d{1,2}:\d{2}\b|\b\d{1,2}\s*(am|pm)\b/i);
    expect(text).not.toMatch(/\bapp\b/i);
    expect(text).toMatch(/check the official website before you go/);
  });

  it('con los datos reales: cada escapada una vez, con link a su ficha en castellano', () => {
    renderPage(ESCAPADAS);
    const links = screen.getAllByRole('link').filter((a) => a.getAttribute('href')?.startsWith(`${ESCAPADAS_PATH}/`));
    expect(links.map((a) => a.getAttribute('href')).sort()).toEqual(ESCAPADAS.map((e) => escapadaPath(e.slug)).sort());
    for (const a of links) expect(a).toHaveAttribute('hrefLang', 'es');
  });

  it('sin escapadas: lo dice y ofrece seguir en inglés', () => {
    renderPage([]);
    expect(screen.getByText(/No day trips are listed yet/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'places we recommend' })).toHaveAttribute('href', '/en/places');
  });
});

describe('/en/day-trips: marco, SEO e idioma', () => {
  it('ruta, menú en inglés y botón de idioma a Escapadas', async () => {
    expect(matchRoute(EN_DAY_TRIPS_PATH)).toEqual({ name: 'en-day-trips' });
    window.history.replaceState({}, '', EN_DAY_TRIPS_PATH);
    render(<App catalog={[...ALL_MISSIONS]} includesDrafts={false} localStore={memoryStore()} sessionStore={memoryStore()} />);
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('Day trips from Buenos Aires');
    const nav = screen.getByRole('navigation', { name: 'Main' });
    expect(within(nav).getByRole('link', { name: 'Day trips' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'ES, ver en español' })).toHaveAttribute('href', ESCAPADAS_PATH);
    expect(otherLanguagePath(ESCAPADAS_PATH)).toBe(EN_DAY_TRIPS_PATH);
    expect(otherLanguagePath(escapadaPath('tigre'))).toBe(EN_DAY_TRIPS_PATH);
  });

  it('en el sitemap y en llms.txt, con hreflang recíproco con /escapadas y la provincia de verdad en cada escapada', () => {
    const pages = seoPages([], [], '2026-12-10');
    const p = pages.find((x) => x.path === EN_DAY_TRIPS_PATH)!;
    expect(p.file).toBe('en/day-trips.html');
    expect(p.lang).toBe('en');
    expect(p.alternates).toEqual({ 'es-AR': ESCAPADAS_PATH, es: ESCAPADAS_PATH, en: EN_DAY_TRIPS_PATH, 'x-default': EN_DAY_TRIPS_PATH });
    expect(pages.find((x) => x.path === ESCAPADAS_PATH)!.alternates?.en).toBe(EN_DAY_TRIPS_PATH);
    expect(p.title.length).toBeLessThanOrEqual(MAX_TITLE);
    expect(p.description.length).toBeLessThanOrEqual(160);
    expect(JSON.stringify(p.jsonLd)).toContain('"@type":"FAQPage"');
    expect(sitemapXml(pages, '2026-12-10')).toContain('/en/day-trips</loc>');
    const inEnglish = llmsTxt([], []).split('## In English')[1]!.split('\n## ')[0]!;
    expect(inEnglish).toContain('/en/day-trips');
    // Rosario está en Santa Fe: los datos estructurados ya no dicen "provincia de Buenos Aires".
    const rosario = ESCAPADAS.find((e) => e.partido.endsWith('Santa Fe'));
    if (rosario) expect(JSON.stringify(pages.find((x) => x.path === escapadaPath(rosario.slug))!.jsonLd)).toContain(`"${lugarDe(rosario)}, provincia de Santa Fe"`);
  });
});
