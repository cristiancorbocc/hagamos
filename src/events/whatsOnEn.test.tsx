// @vitest-environment jsdom
// Test de calidad de /en/whats-on (auditoría PRO-04, 10/12/2026): solo la agenda de la semana, el título tal como lo
// publica la fuente, categoría y barrio traducidos, fecha en inglés y link a una ficha que existe. Nada inventado: sin
// precios ni horarios, y “Free” solo si la fuente dice que es gratis.
import { render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { App } from '../App';
import { ALL_MISSIONS } from '../content/catalog';
import { EnWhatsOnPage } from '../pages/EnWhatsOnPage';
import { RouterProvider } from '../router';
import { llmsTxt, seoPages, sitemapXml } from '../seo/meta';
import { memoryStore } from '../test/fixtures';
import { otherLanguagePath } from '../i18n/langSwitch';
import { AGENDA_EVENTS, agendaPath, displayTitle, occursBetween, vigente } from './agenda';
import { CATEGORIES, addDays, type AgendaEvent } from './importer';
import { CATEGORY_EN, EN_WHATS_ON_PATH, barrioEn, datesEn, dayEn, whatsOnDescription, whatsOnWeek } from './whatsOnEn';

const TODAY = '2026-12-10'; // jueves
const NOW = new Date('2026-12-10T15:00:00-03:00');

const ev = (o: Partial<AgendaEvent> & Pick<AgendaEvent, 'id' | 'title'>): AgendaEvent => ({
  description: '',
  category: 'Música',
  venue: 'Usina del Arte · Sala Sinfónica',
  address: 'Agustín R. Caffarena 1',
  barrio: 'La Boca',
  lat: null,
  lng: null,
  free: null,
  start: TODAY,
  end: TODAY,
  schedule: 'Jueves 20 h. Entradas $5000',
  sourceUrl: 'https://example.org/fuente',
  sourceName: 'Fuente de prueba',
  sourceLicense: 'CC BY 2.5 AR',
  fetchedAt: TODAY,
  ...o,
});

const FIXTURE: AgendaEvent[] = [
  ev({ id: 'hoy-gratis', title: 'CONCIERTO DE NAVIDAD EN LA USINA', free: true }),
  ev({ id: 'finde-teatro', title: 'La obra del finde', category: 'Teatro', venue: 'Teatro San Martín', barrio: 'San Nicolás', start: '2026-12-12', end: '2026-12-13', days: ['2026-12-12', '2026-12-13'] }),
  ev({ id: 'muestra-larga', title: 'Muestra de fotos', category: 'Exposición', barrio: 'CABA', venue: '', start: '2026-11-01', end: '2027-01-31' }),
  ev({ id: 'cartelera', title: 'Comedia de los jueves', category: 'Teatro', recurring: true, weekdays: [4, 5, 6, 0], start: '2026-11-01', end: '2027-02-28' }),
  ev({ id: 'semana-que-viene', title: 'Fuera de la semana', start: '2026-12-17', end: '2026-12-17' }),
  ev({ id: 'ya-paso', title: 'Ya terminó', start: '2026-12-01', end: '2026-12-09' }),
];

afterEach(() => {
  document.body.innerHTML = '';
});

const renderPage = (events: readonly AgendaEvent[] = FIXTURE) => {
  window.history.replaceState({}, '', EN_WHATS_ON_PATH);
  return render(
    <RouterProvider initialPath={EN_WHATS_ON_PATH}>
      <EnWhatsOnPage events={events} now={NOW} />
    </RouterProvider>,
  );
};

describe('/en/whats-on: datos', () => {
  it('solo la semana (hoy y 6 días más), con página propia; ni lo que terminó ni lo de la semana que viene', () => {
    const week = whatsOnWeek(FIXTURE, TODAY);
    const ids = week.sections.flatMap((s) => s.events.map((e) => e.id));
    expect(ids.sort()).toEqual(['cartelera', 'finde-teatro', 'hoy-gratis', 'muestra-larga']);
    expect(week.from).toBe(TODAY);
    expect(week.to).toBe('2026-12-16');
    expect(week.total).toBe(4);
    expect(week.free).toBe(1);
  });

  it('cada categoría tiene nombre en inglés y ninguno queda en castellano', () => {
    for (const c of CATEGORIES) {
      expect(CATEGORY_EN[c], c).toMatch(/^[A-Z][a-z ]+$/);
      expect(CATEGORY_EN[c].toLowerCase(), c).not.toBe(c.toLowerCase());
    }
  });

  it('barrio: los nombres propios quedan; lo genérico se traduce', () => {
    expect(barrioEn('Palermo')).toBe('Palermo');
    expect(barrioEn('San Nicolás')).toBe('San Nicolás');
    expect(barrioEn('CABA')).toBe('Buenos Aires');
    expect(barrioEn('')).toBe('Buenos Aires');
  });

  it('fechas en inglés, como la ficha en castellano y sin hora', () => {
    expect(dayEn('2026-12-12')).toBe('Sat, Dec 12');
    expect(datesEn({ start: TODAY, end: TODAY }, TODAY)).toBe('Thu, Dec 10');
    expect(datesEn({ start: '2026-11-01', end: '2027-01-31' }, TODAY)).toBe('Until Sun, Jan 31');
    expect(datesEn({ start: '2026-12-11', end: '2026-12-13' }, TODAY)).toBe('Fri, Dec 11 to Sun, Dec 13');
    expect(datesEn({ start: '2026-12-12', end: '2026-12-13', days: ['2026-12-12', '2026-12-13'] }, TODAY)).toBe('Sat, Dec 12 and Sun, Dec 13');
    expect(datesEn({ start: '2026-12-14', end: '2027-01-04', days: ['2026-12-14', '2026-12-21', '2026-12-28', '2027-01-04'] }, TODAY)).toBe('Every Monday until Mon, Jan 4');
    expect(datesEn({ start: '2026-12-11', end: '2026-12-30', days: ['2026-12-11', '2026-12-19', '2026-12-30'] }, TODAY)).toBe('Fri, Dec 11, Sat, Dec 19 and 1 more date');
    expect(datesEn({ start: '2026-11-01', end: '2027-02-28', recurring: true, weekdays: [4, 5, 6, 0] }, TODAY)).toBe('On now · Thu, Fri, Sat and Sun');
    expect(datesEn({ start: '2026-11-01', end: '2027-02-28', recurring: true }, TODAY)).toBe('On now');
  });
});

describe('/en/whats-on: la página', () => {
  it('título tal como lo publica la fuente, link a su ficha, categoría y barrio en inglés, y Free solo si es gratis', () => {
    renderPage();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('What’s on in Buenos Aires this week');
    // La bajada dice solo lo que hay: cuántas, de qué y cuántas gratis.
    expect(screen.getByText(/^4 things to do from Thu, Dec 10 to Wed, Dec 16: live music, theater and comedy, and exhibitions, .+ 1 of them is free, according to their sources\.$/)).toBeInTheDocument();
    expect(whatsOnDescription(whatsOnWeek(FIXTURE, TODAY))).toBe('4 things to do in Buenos Aires from Thu, Dec 10 to Wed, Dec 16: live music, theater and comedy, and exhibitions, updated every day.');
    const music = screen.getByRole('region', { name: /Live music/ });
    const link = within(music).getByRole('link', { name: displayTitle('CONCIERTO DE NAVIDAD EN LA USINA') });
    expect(link).toHaveAttribute('href', agendaPath('hoy-gratis'));
    expect(link).toHaveAttribute('hrefLang', 'es');
    expect(within(music).getByText('Free')).toBeInTheDocument();
    const theater = screen.getByRole('region', { name: /Theater and comedy/ });
    expect(within(theater).getAllByRole('listitem')).toHaveLength(2);
    expect(within(theater).queryByText('Free')).toBeNull();
    expect(within(theater).getByText(/San Nicolás/)).toBeInTheDocument();
    const exhibitions = screen.getByRole('region', { name: /Exhibitions/ });
    expect(within(exhibitions).getByText('Buenos Aires')).toBeInTheDocument();
    expect(screen.queryByText(/Fuera de la semana|Ya terminó/)).toBeNull();
  });

  it('sin precios ni horarios ni nombres de categoría en castellano en lo que escribe el sitio', () => {
    const { container } = renderPage();
    // Lo que escribe el sitio: todo menos los títulos y lugares que vienen de la fuente (lang="es").
    const clone = container.cloneNode(true) as HTMLElement;
    clone.querySelectorAll('[lang="es"]').forEach((n) => n.remove());
    const text = clone.textContent ?? '';
    expect(text).not.toMatch(/\$|\bpesos\b|\bARS\b|\bUSD\b|entradas?/i);
    expect(text).not.toMatch(/\b\d{1,2}(:\d{2})?\s*(h|hs|am|pm)\b|\b\d{1,2}:\d{2}\b/i);
    expect(text).not.toMatch(/\b(Teatro|Música|Exposición|Gratis|Hasta el|sáb|dom|dic)\b/);
    expect(text).not.toMatch(/\bapp\b/i);
    expect(text).toMatch(/check the source before you go/);
  });

  it('semana vacía: lo dice y ofrece seguir en inglés', () => {
    renderPage([]);
    expect(screen.getByText(/Nothing is listed for this week yet/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'places we recommend' })).toHaveAttribute('href', '/en/places');
  });
});

describe('/en/whats-on: con la agenda real', () => {
  it('todo lo que lista es de esta semana y tiene ficha', () => {
    // Fecha fija: con la real, el test dependía del día en que corría (CUR-08).
    const today = '2026-12-12';
    const week = whatsOnWeek(AGENDA_EVENTS, today);
    for (const e of week.sections.flatMap((s) => s.events)) {
      expect(occursBetween(e, today, addDays(today, 6)), e.id).toBe(true);
      expect(vigente(e, today), e.id).toBe(true);
      expect(datesEn(e, today), e.id).not.toMatch(/[áéíóúñ]|\b(dic|ene|sáb|dom|lun|mar|mié|jue|vie)\b/);
    }
  });
});

describe('/en/whats-on: marco, SEO e idioma', () => {
  it('en el menú en inglés, con el botón ES a la agenda en castellano', async () => {
    window.history.replaceState({}, '', EN_WHATS_ON_PATH);
    render(<App catalog={[...ALL_MISSIONS]} includesDrafts={false} localStore={memoryStore()} sessionStore={memoryStore()} />);
    // Margen de 5 s: con la PC cargada la página perezosa tardaba 1,3 s y el test fallaba sin error real (11/12/2026).
    expect(await screen.findByRole('heading', { level: 1 }, { timeout: 5000 })).toHaveTextContent('What’s on in Buenos Aires this week');
    const nav = screen.getByRole('navigation', { name: 'Main' });
    expect(within(nav).getByRole('link', { name: 'What’s on' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'ES, ver en español' })).toHaveAttribute('href', '/agenda');
    expect(otherLanguagePath('/agenda')).toBe(EN_WHATS_ON_PATH);
    expect(otherLanguagePath('/agenda/este-finde')).toBe(EN_WHATS_ON_PATH);
  });

  it('en el sitemap, en llms.txt y con hreflang recíproco con /agenda', () => {
    const pages = seoPages([], AGENDA_EVENTS, '2026-12-10');
    const p = pages.find((x) => x.path === EN_WHATS_ON_PATH)!;
    expect(p.file).toBe('en/whats-on.html');
    expect(p.lang).toBe('en');
    expect(p.alternates).toEqual({ 'es-AR': '/agenda', es: '/agenda', en: EN_WHATS_ON_PATH, 'x-default': EN_WHATS_ON_PATH });
    expect(pages.find((x) => x.path === '/agenda')!.alternates?.en).toBe(EN_WHATS_ON_PATH);
    expect(p.description.length).toBeLessThanOrEqual(160);
    expect(sitemapXml(pages, '2026-12-10')).toContain('/en/whats-on</loc>');
    const inEnglish = llmsTxt([], AGENDA_EVENTS).split('## In English')[1]!.split('\n## ')[0]!;
    expect(inEnglish).toContain('/en/whats-on');
  });
});
