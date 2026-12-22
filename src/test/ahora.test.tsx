// @vitest-environment jsdom
// Pruebas de la tanda “Ahora” del roadmap: zonas, orden y filtro inicial de la agenda, página propia por
// actividad, vista previa para redes y personalización en el dispositivo.
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { affinityBonus, personalizationFrom } from '../domain/personalization';
import { recommend } from '../domain/recommender';
import { agendaPath, defaultFilter, eventWhatsappUrl, nextDate, sortByNext } from '../events/agenda';
import type { AgendaEvent } from '../events/importer';
import { barrioForVenue, zoneOf } from '../events/zones';
import { AgendaPage } from '../pages/AgendaPage';
import { EventDetailPage } from '../pages/EventDetailPage';
import { RouterProvider, matchRoute } from '../router';
import { headTags, seoPages } from '../seo/meta';
import { makeMission, makePrefs } from './fixtures';

const ev = (id: string, extra: Partial<AgendaEvent> = {}): AgendaEvent => ({
  id,
  title: id,
  description: '',
  category: 'Teatro',
  venue: 'Teatro Regio',
  address: '',
  barrio: '',
  lat: null,
  lng: null,
  free: null,
  start: '2026-11-14',
  end: '2026-11-14',
  schedule: 'Sábado 14, 20 h.',
  sourceUrl: 'https://complejoteatral.gob.ar/x',
  sourceName: 'Complejo Teatral de Buenos Aires',
  sourceLicense: 'CC BY 2.5 AR',
  fetchedAt: '2026-11-11',
  ...extra,
});

// Miércoles 11/11/2026.
const TODAY = '2026-11-11';
const NOW = new Date('2026-11-11T15:00:00Z');

describe('zonas', () => {
  it('salas conocidas → barrio → zona', () => {
    expect(barrioForVenue('Sala Martín Coronado / Teatro San Martín')).toBe('San Nicolás');
    expect(barrioForVenue('Teatro Regio')).toBe('Chacarita');
    expect(barrioForVenue('Cine Teatro El Plata')).toBe('Mataderos');
    expect(barrioForVenue('Sala desconocida')).toBe('');
    expect(zoneOf({ barrio: '', venue: 'Teatro Presidente Alvear' })).toBe('Centro');
    expect(zoneOf({ barrio: 'La Boca', venue: '' })).toBe('Sur');
    expect(zoneOf({ barrio: 'Palermo', venue: '' })).toBe('Palermo y Chacarita');
    expect(zoneOf({ barrio: '', venue: 'Sala X' })).toBeNull();
  });
});

describe('orden y filtro inicial de la agenda', () => {
  const recurring = ev('rec', { start: TODAY, end: '2026-11-17', recurring: true, weekdays: [4, 5, 6, 0] });

  it('próxima función: recurrentes saltan al próximo día con función', () => {
    expect(nextDate(recurring, TODAY)).toBe('2026-11-12'); // jueves
    expect(nextDate(ev('d', { days: ['2026-11-10', '2026-11-20'], start: '2026-11-10', end: '2026-11-20' }), TODAY)).toBe('2026-11-20');
    expect(nextDate(ev('r', { start: '2026-11-01', end: '2026-11-30' }), TODAY)).toBe(TODAY);
  });

  it('ordena por lo que viene primero', () => {
    const list = sortByNext([ev('sabado'), recurring, ev('hoy', { start: TODAY, end: TODAY })], TODAY);
    expect(list.map((e) => e.id)).toEqual(['hoy', 'rec', 'sabado']);
  });

  it('arranca en “Hoy” si hay algo hoy; si no, “Este finde”; si no, “Todo”', () => {
    expect(defaultFilter([ev('hoy', { start: TODAY, end: TODAY })], TODAY)).toBe('today');
    expect(defaultFilter([ev('sabado')], TODAY)).toBe('weekend');
    expect(defaultFilter([ev('mes', { start: '2026-12-05', end: '2026-12-05' })], TODAY)).toBe('all');
  });

  it('la página filtra por zona y ofrece salir de un filtro vacío', async () => {
    const user = userEvent.setup();
    render(
      <RouterProvider initialPath="/agenda">
        <AgendaPage
          events={[ev('regio', { venue: 'Teatro Regio' }), ev('plata', { venue: 'Cine Teatro El Plata', category: 'Cine' })]}
          now={NOW}
        />
      </RouterProvider>,
    );
    expect(screen.getByRole('button', { name: /^Este finde, \d+ plan(es)?$/ })).toHaveAttribute('aria-pressed', 'true');
    await user.click(screen.getByRole('button', { name: /^Filtros/ })); // zona y momento viven en el panel de filtros
    await user.selectOptions(screen.getByRole('combobox', { name: 'Zona' }), 'Oeste');
    expect(screen.getAllByRole('article').filter((a) => a.classList.contains('event-card'))).toHaveLength(1);
    expect(screen.getByRole('link', { name: 'plata' })).toHaveAttribute('href', '/agenda/plata');
    // El filtro puesto queda a la vista y se quita de un toque; lo que dejaría la lista vacía se deshabilita.
    expect(screen.getByRole('switch', { name: 'Solo gratis' })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Limpiar filtros' }));
    expect(screen.getByRole('combobox', { name: 'Zona' })).toHaveValue('all');
    expect(screen.getAllByRole('article').filter((a) => a.classList.contains('event-card'))).toHaveLength(2);
  });
});

describe('página propia por actividad', () => {
  it('ruta /agenda/:id', () => {
    expect(matchRoute('/agenda/ct-abc')).toEqual({ name: 'event', id: 'ct-abc' });
    expect(agendaPath('ct-abc')).toBe('/agenda/ct-abc');
  });

  it('muestra datos, acciones completas y la fuente', () => {
    render(
      <RouterProvider initialPath="/agenda/x">
        <EventDetailPage id="x" events={[ev('x', { title: 'ESPERANDO A GODOT', ticketUrl: 'https://www.ticketek.com.ar/x' })]} now={NOW} />
      </RouterProvider>,
    );
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Esperando a Godot');
    expect(screen.getByText('Días y horarios')).toBeInTheDocument();
    expect(screen.getAllByText(/Teatro Regio/).length).toBeGreaterThan(0);
    expect(screen.getByText(/es una propuesta de teatro en Teatro Regio/)).toBeInTheDocument();
    for (const name of [/^Entradas/, /^Mandar al grupo por WhatsApp/, /^Cómo llegar/, /^Ver fuente oficial/, /^Agendar en el celular/, /^Agendar en Google Calendar/]) {
      expect(screen.getByRole('link', { name })).toBeInTheDocument();
    }
    // UX-09: dos principales, dos secundarias y el resto en “Más” (Mi lista necesita AppState: lo mira qa:flujos).
    const caja = document.querySelector('.event-actions')!;
    expect([...caja.children].map((x) => x.textContent!.trim().replace(/:.*$/s, '').replace(/\s+/g, ' '))).toEqual(['Entradas', 'Mandar al grupo por WhatsApp', 'Cómo llegar', 'Más']);
    expect(caja.querySelectorAll('.btn--primary')).toHaveLength(2);
    expect(caja.querySelector('.acciones-mas')).not.toHaveAttribute('open');
    expect(screen.getByRole('link', { name: '← Volver' })).toHaveAttribute('href', '/agenda');
  });

  it('plan curado sin re-verificar hace más de 14 días: se ve igual, pidiendo confirmar (dueño, 06/12)', () => {
    const viejo = ev('cur-viejo', { title: 'Muestra larga', start: '2026-10-01', end: '2027-03-01', fetchedAt: '2026-10-20' });
    render(
      <RouterProvider initialPath="/agenda/cur-viejo">
        <EventDetailPage id="cur-viejo" events={[viejo]} now={NOW} />
      </RouterProvider>,
    );
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Muestra larga');
    expect(screen.getByText(/Lo verificamos el 20\/10: confirmalo en la fuente/)).toBeInTheDocument();
  });

  it('la tarjeta de la agenda también lo avisa', () => {
    render(
      <RouterProvider initialPath="/agenda">
        <AgendaPage events={[ev('cur-viejo', { start: '2026-10-01', end: '2027-03-01', fetchedAt: '2026-10-20' }), ev('cur-nuevo')]} now={NOW} />
      </RouterProvider>,
    );
    expect(screen.getAllByText('Confirmá fecha y horario en la fuente antes de ir.')).toHaveLength(1);
  });

  it('actividad terminada o inexistente: lo dice y ofrece la agenda (en su propio trozo de JS)', async () => {
    render(
      <RouterProvider initialPath="/agenda/vieja">
        <EventDetailPage id="vieja" events={[ev('vieja', { start: '2026-11-01', end: '2026-11-02' })]} now={NOW} />
      </RouterProvider>,
    );
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('Esta actividad ya no está en la agenda');
    expect(screen.getByRole('link', { name: 'Ver la agenda' })).toBeInTheDocument();
  });

  it('WhatsApp comparte el link de la app (trae gente), no el de la fuente', () => {
    const text = decodeURIComponent(eventWhatsappUrl(ev('ct-abc')).split('text=')[1]!);
    expect(text).toContain('https://www.chehagamos.com/agenda/ct-abc');
    expect(text).not.toContain('complejoteatral');
  });

  it('SEO: una página pre-renderizada por actividad con su Event', () => {
    const page = seoPages([], [ev('ct-abc', { title: 'LA OBRA' })]).find((p) => p.path === '/agenda/ct-abc')!;
    expect(page.file).toBe('agenda/ct-abc.html');
    expect(page.title).toBe('La Obra en Teatro Regio: fechas y horarios · Che, hagamos');
    expect(JSON.stringify(page.jsonLd)).toContain('"url":"https://www.chehagamos.com/agenda/ct-abc"');
  });
});

describe('vista previa para WhatsApp y redes', () => {
  it('todas las páginas declaran la imagen og.png de 1200×630 y tarjeta grande', () => {
    const head = headTags(seoPages([])[0]!, false);
    expect(head).toContain('<meta property="og:image" content="https://www.chehagamos.com/og.png" />');
    expect(head).toContain('og:image:width" content="1200"');
    expect(head).toContain('twitter:card" content="summary_large_image"');
  });
});

describe('personalización en el dispositivo', () => {
  const juego = makeMission({ id: 'juego', styles: ['play'] });
  const arte = makeMission({ id: 'arte', styles: ['creative'] });
  const calma = makeMission({ id: 'calma', styles: ['calm'] });
  const catalog = [juego, arte, calma];

  it('“¡Un golazo!” suma afinidad a sus estilos; “Ni ahí” resta y se evita', () => {
    const p = personalizationFrom(
      [
        { id: 'juego', feedback: 'liked' },
        { id: 'calma', feedback: 'not-for-us' },
        { id: 'arte' },
      ],
      catalog,
    );
    expect(p.affinity).toEqual({ play: 1, calm: -1 });
    expect(p.disliked).toEqual(['calma']);
    expect(affinityBonus(juego, p.affinity)).toBe(1);
    expect(affinityBonus(makeMission({ styles: ['play', 'creative', 'calm'] }), { play: 5 })).toBe(2); // acotado
  });

  it('lo que no gustó no aparece si hay alternativas, y nunca deja la tanda vacía', () => {
    const personalization = { affinity: {}, disliked: ['calma'] };
    const ids = (r: ReturnType<typeof recommend>) => r.missions.map((m) => m.id).sort();
    expect(ids(recommend(catalog, makePrefs(), { personalization }))).toEqual(['arte', 'juego']);
    expect(ids(recommend([calma], makePrefs(), { personalization }))).toEqual(['calma']);
  });

  it('la afinidad reordena dentro de lo válido', () => {
    const order = (affinity: Record<string, number>) =>
      recommend([juego, arte], makePrefs({ seed: 'fija' }), { personalization: { affinity, disliked: [] } }).missions.map((m) => m.id);
    expect(order({ creative: 2 })[0]).toBe('arte');
    expect(order({ play: 2 })[0]).toBe('juego');
  });
});

describe('portada', () => {
  it('los destacados de la ciudad llevan a la página de cada actividad', async () => {
    const { App } = await import('../App');
    const { memoryStore } = await import('./fixtures');
    window.history.replaceState({}, '', '/');
    render(<App catalog={[makeMission()]} includesDrafts={false} localStore={memoryStore()} sessionStore={memoryStore()} />);
    const section = screen.queryByRole('region', { name: 'Esta semana en la ciudad' });
    if (section) {
      for (const link of within(section).getAllByRole('link').filter((a) => a.classList.contains('city-item'))) {
        expect(link.getAttribute('href')).toMatch(/^\/agenda\/[a-z0-9]+(-[a-z0-9]+)+$/);
      }
    }
  });
});
