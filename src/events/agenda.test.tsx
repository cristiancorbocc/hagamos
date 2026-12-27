// @vitest-environment jsdom
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { AgendaPage } from '../pages/AgendaPage';
import { RouterProvider } from '../router';
import { calendarDays, filterEvents, nextDayWithEvents, filterRange, formatDates, formatDayList, mapsUrl, parseWhen, proximasFunciones, whenQuery, whenRange } from './agenda';
import type { AgendaEvent } from './importer';

const base: Omit<AgendaEvent, 'id' | 'title' | 'start' | 'end'> = {
  description: '',
  category: 'Música',
  venue: 'Usina del Arte',
  address: 'Av. Caffarena 1',
  barrio: 'La Boca',
  lat: null,
  lng: null,
  free: null,
  schedule: 'Según la fuente',
  sourceUrl: 'https://turismo.buenosaires.gob.ar/es/article/x',
  sourceName: 'Turismo BA',
  sourceLicense: 'CC BY 2.5 AR',
  fetchedAt: '2026-11-09',
};
const ev = (id: string, start: string, end = start, extra: Partial<AgendaEvent> = {}): AgendaEvent => ({
  ...base,
  id,
  title: id,
  start,
  end,
  ...extra,
});

// Martes 10/11/2026.
const TODAY = '2026-11-10';
const EVENTS = [
  ev('hoy', '2026-11-10'),
  ev('sabado-gratis', '2026-11-14', '2026-11-14', { free: true }),
  ev('jueves', '2026-11-12'),
  ev('mes', '2026-12-05'),
  ev('puntual', '2026-11-11', '2026-11-13', { days: ['2026-11-11', '2026-11-13'] }),
];

describe('filtros de la agenda', () => {
  it('rangos: hoy, finde (sábado y domingo), 7 días, 90 días', () => {
    expect(filterRange('today', TODAY)).toEqual([TODAY, TODAY]);
    expect(filterRange('weekend', TODAY)).toEqual(['2026-11-14', '2026-11-15']);
    expect(filterRange('weekend', '2026-11-15')).toEqual(['2026-11-15', '2026-11-15']); // domingo
    expect(filterRange('week', TODAY)).toEqual([TODAY, '2026-11-16']);
    expect(filterRange('all', TODAY)).toEqual([TODAY, '2027-02-08']);
  });

  it('respeta días puntuales (no muestra el día del medio)', () => {
    expect(filterEvents(EVENTS, 'today', '2026-11-12').map((e) => e.id)).toEqual(['jueves']);
  });

  it('solo gratis = solo los marcados gratis por la fuente', () => {
    expect(filterEvents(EVENTS, 'all', TODAY, true).map((e) => e.id)).toEqual(['sabado-gratis']);
  });

  it('formato de fechas', () => {
    expect(formatDates(ev('a', '2026-10-31'))).toMatch(/sáb.*31.*oct/);
    expect(formatDates(ev('b', '2026-10-30', '2026-11-01'))).toMatch(/^Del vie.*30.*al dom.*1/);
    expect(formatDates(ev('c', '2026-10-28', '2026-10-29', { days: ['2026-10-28', '2026-10-29'] }))).toMatch(/ y /);
  });

  it('fechas cortas y sin días pasados (dueño, 07/12/2026)', () => {
    const lunes = ['2026-12-07', '2026-12-14', '2026-12-21', '2026-12-28'];
    expect(formatDayList(lunes, '2026-12-07')).toBe('Todos los lunes de diciembre');
    expect(formatDayList(['2026-12-14', '2026-12-21', '2026-12-28'], '2026-12-01')).toMatch(/^Todos los lunes hasta el lun.*28 dic/);
    expect(formatDayList([...lunes, '2027-01-04'], '2026-12-07')).toMatch(/^Todos los lunes hasta el lun.*4 ene/);
    const seguidos = ['2026-12-05', '2026-12-06', '2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10'];
    expect(formatDayList(seguidos, '2026-12-07')).toMatch(/^Hasta el jue.*10 dic$/);
    expect(formatDayList(seguidos, '2026-12-01')).toMatch(/^Del sáb.*5 dic al jue.*10 dic$/);
    expect(formatDayList(['2026-12-05', '2026-12-12', '2026-12-13'], '2026-12-07')).toMatch(/^sáb.*12 dic y dom.*13 dic$/);
    expect(formatDayList(['2026-12-08', '2026-12-12', '2026-12-13', '2026-12-20'], '2026-12-07')).toMatch(/y 2 fechas más$/);
    expect(formatDayList(['2026-12-01', '2026-12-03'], '2026-12-07')).toMatch(/jue.*3 dic/);
  });

  it('mapas: coordenadas si hay, si no dirección en CABA', () => {
    expect(mapsUrl({ lat: -34.6, lng: -58.3, address: 'x', venue: 'y' })).toContain('-34.6%2C-58.3');
    expect(decodeURIComponent(mapsUrl({ lat: null, lng: null, address: 'Av. Caffarena 1', venue: 'Usina' }))).toContain(
      'Usina Av. Caffarena 1, Ciudad de Buenos Aires',
    );
  });
});

describe('página Agenda', () => {
  const renderAgenda = (events: AgendaEvent[]) =>
    render(
      <RouterProvider initialPath="/agenda">
        <AgendaPage events={events} now={new Date('2026-11-10T15:00:00Z')} />
      </RouterProvider>,
    );

  it('sin actividades: explica por qué y ofrece una salida', () => {
    renderAgenda([]);
    expect(screen.getByText(/todavía no publicaron actividades vigentes/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Buscar un plan' })).toBeInTheDocument();
    expect(screen.getByText(/CC BY 2.5 AR/)).toBeInTheDocument();
  });

  it('lista, filtra y cita la fuente', async () => {
    const user = userEvent.setup();
    renderAgenda(EVENTS);
    // Arranca en “Hoy” porque hay una función hoy.
    expect(screen.getByRole('button', { name: /^Hoy, \d+ plan(es)?$/ })).toHaveAttribute('aria-pressed', 'true');
    // Los días sueltos van en el calendario, que se abre con "Otro día" (18/12/2026).
    expect(screen.queryByRole('button', { name: /^Hoy, [a-zé]+ \d/ })).toBeNull();
    await user.click(screen.getByRole('button', { name: /^Todo, \d+ planes$/ }));
    // Separada por categorías: hasta 4 por sección y “Ver las N” lleva a la página de la categoría.
    expect(screen.getByRole('heading', { level: 2, name: /Música en vivo/ })).toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(4);
    expect(screen.getByRole('link', { name: /Ver las 5/ })).toHaveAttribute('href', '/agenda/categoria/musica');
    await user.click(screen.getByRole('button', { name: /^Este finde, \d+ plan(es)?$/ }));
    const cards = screen.getAllByRole('article');
    expect(cards).toHaveLength(1);
    expect(within(cards[0]!).getByText('Gratis')).toBeInTheDocument();
    // Tarjeta compacta (07/12/2026): la fuente vive en la ficha; en la tarjeta, mandar y guardar con íconos.
    expect(within(cards[0]!).queryByRole('link', { name: /fuente/i })).toBeNull();
    expect(within(cards[0]!).getByRole('link', { name: /Mandar por WhatsApp/ })).toHaveAttribute('href', expect.stringContaining('https://wa.me/'));
    await user.click(screen.getByRole('button', { name: /^Hoy, \d+ plan(es)?$/ }));
    // Hoy no hay nada gratis: el filtro avisa (0) y no deja llegar a una lista vacía.
    expect(screen.getByRole('switch', { name: 'Solo gratis' })).toBeDisabled();
  });
});

describe('agenda con varias fuentes', () => {
  it('muestra entradas, fuente por actividad y filtro por tipo', async () => {
    const user = userEvent.setup();
    const events = [
      ev('obra', '2026-11-12', '2026-11-12', { category: 'Teatro', ticketUrl: 'https://www.ticketek.com.ar/obra', sourceName: 'Complejo Teatral de Buenos Aires' }),
      ev('recital', '2026-11-13', '2026-11-13', { category: 'Música', sourceName: 'Turismo BA' }),
    ];
    render(
      <RouterProvider initialPath="/agenda">
        <AgendaPage events={events} now={new Date('2026-11-10T15:00:00Z')} />
      </RouterProvider>,
    );
    // Las entradas están en la ficha; la tarjeta lo avisa con la etiqueta “Con entrada”.
    expect(screen.getByText('Con entrada')).toBeInTheDocument();
    expect(screen.getByText(/^Fuentes \(\d+\)$/)).toBeInTheDocument();
    expect(screen.getByText(/Complejo Teatral de Buenos Aires.*\.$/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^Todo, \d+ planes$/ }));
    const cats = screen.getByRole('navigation', { name: 'Categorías' });
    expect(within(cats).getByRole('link', { name: 'Música en vivo' })).toHaveAttribute('href', '/agenda/categoria/musica');
    expect(screen.getByRole('heading', { level: 2, name: /Teatro/ })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: /Música en vivo/ })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'recital' })).toBeInTheDocument();
  });
});

describe('calendario: elegir el día', () => {
  afterEach(() => window.history.replaceState({}, '', '/'));

  it('un día puntual es un rango de un solo día', () => {
    expect(whenRange('2026-11-14', TODAY)).toEqual(['2026-11-14', '2026-11-14']);
    expect(filterEvents(EVENTS, '2026-11-13', TODAY).map((e) => e.id)).toEqual(['puntual']);
  });

  it('la tira muestra 14 días desde hoy con cuántas actividades hay', () => {
    const days = calendarDays(EVENTS, TODAY);
    expect(days).toHaveLength(14);
    expect(days[0]).toMatchObject({ iso: TODAY, weekday: 'mar', day: '10', count: 1 });
    expect(days.every((d) => d.free <= d.count)).toBe(true);
    expect(days.find((d) => d.iso === '2026-11-12')?.count).toBe(1); // “puntual” no tiene función el 12
    expect(days.find((d) => d.iso === '2026-11-15')?.count).toBe(0);
  });

  it('links compartibles: ?fecha= y ?cuando=, ida y vuelta, sin fechas fuera de rango', () => {
    expect(parseWhen('?fecha=2026-11-20', TODAY)).toBe('2026-11-20');
    expect(parseWhen('?cuando=finde', TODAY)).toBe('weekend');
    expect(parseWhen('?fecha=2026-11-01', TODAY)).toBeNull(); // pasado
    expect(parseWhen('?fecha=2027-06-01', TODAY)).toBeNull(); // más de 90 días
    expect(parseWhen('?fecha=cualquiera', TODAY)).toBeNull();
    expect(parseWhen('', TODAY)).toBeNull();
    for (const w of ['today', 'weekend', 'week', 'all', '2026-11-20']) expect(parseWhen(`?${whenQuery(w)}`, TODAY)).toBe(w);
  });

  const renderAt = (url: string) => {
    window.history.replaceState({}, '', url);
    return render(
      <RouterProvider>
        <AgendaPage events={EVENTS} now={new Date('2026-11-10T15:00:00Z')} />
      </RouterProvider>,
    );
  };

  it('tocar un día filtra, lo anuncia y lo deja en la dirección', async () => {
    const user = userEvent.setup();
    renderAt('/agenda');
    expect(window.location.search).toBe(''); // sin tocar nada, la dirección queda limpia
    await user.click(screen.getByRole('button', { name: /^Otro día/ }));
    await user.click(screen.getByRole('button', { name: /sábado 14 de noviembre: 1 actividad/ }));
    // El atajo dice qué día quedó elegido.
    expect(screen.getByRole('button', { name: /^sáb.*, 1 plan$/ })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getAllByRole('article')).toHaveLength(1);
    expect(screen.getByRole('status')).toHaveTextContent('1 actividad · sábado 14 de noviembre');
    expect(window.location.search).toBe('?fecha=2026-11-14');
    await user.click(screen.getByRole('button', { name: /domingo 15 de noviembre: 0 actividades/ }));
    expect(screen.getByText(/No hay actividades para el domingo 15 de noviembre./)).toBeInTheDocument();
  });

  it('abre en el día del link y “Otra fecha” permite ir más lejos', async () => {
    const user = userEvent.setup();
    renderAt('/agenda?fecha=2026-11-12');
    expect(screen.getByRole('button', { name: /jueves 12 de noviembre/ })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getAllByRole('article')).toHaveLength(1);
    const input = screen.getByLabelText('Elegir otra fecha');
    expect(input).toHaveAttribute('min', TODAY);
    expect(input).toHaveAttribute('max', '2027-02-08');
    await user.type(input, '2026-12-05');
    expect(screen.getByRole('status')).toHaveTextContent('1 actividad · sábado 5 de diciembre');
    expect(window.location.search).toBe('?fecha=2026-12-05');
  });

  it('al cambiar de categoría se conserva el día elegido', async () => {
    const user = userEvent.setup();
    renderAt('/agenda?cuando=todo');
    const more = screen.getByRole('link', { name: /Ver las 5/ });
    expect(more).toHaveAttribute('href', '/agenda/categoria/musica');
    await user.click(more);
    expect(window.location.pathname + window.location.search).toBe('/agenda/categoria/musica?cuando=todo');
  });
});

describe('próximo día con actividades', () => {
  it('ofrece el primer día posterior al rango que tenga actividades y respeta el filtro', () => {
    const events = [ev('a', '2026-12-10'), ev('b', '2026-12-10', '2026-12-10', { free: true }), ev('c', '2026-12-12')];
    expect(nextDayWithEvents(events, 'today', '2026-12-04')).toEqual({ iso: '2026-12-10', count: 2 });
    expect(nextDayWithEvents(events, '2026-12-10', '2026-12-04')).toEqual({ iso: '2026-12-12', count: 1 });
    expect(nextDayWithEvents(events, 'today', '2026-12-04', (e) => e.free === true)).toEqual({ iso: '2026-12-10', count: 1 });
    expect(nextDayWithEvents(events, '2026-12-12', '2026-12-04')).toBeNull();
  });
});

describe('proximasFunciones', () => {
  it('lista los próximos días de la semana con función, hasta el final', () => {
    const ev = { ...base, id: 'x', title: 'X', start: '2026-12-01', end: '2026-12-20' } as AgendaEvent;
    expect(proximasFunciones({ ...ev, weekdays: [4, 5] }, '2026-12-07', 3)).toEqual(['2026-12-10', '2026-12-11', '2026-12-17']);
    expect(proximasFunciones({ ...ev, days: ['2026-12-01', '2026-12-09'] }, '2026-12-07')).toEqual(['2026-12-09']);
    expect(proximasFunciones(ev, '2026-12-07')).toEqual([]);
  });
});

describe('ultimosDias', () => {
  it('solo cierres confirmados por la fuente, de hoy a 14 días, lo que se va antes primero', async () => {
    const { ultimosDias, porCerrar, textoCierre } = await import('./agenda');
    const base = EVENTS[0]!;
    const ev = (id: string, start: string, end: string, mas: object = {}) => ({ ...base, id, start, end, cierre: end, days: undefined, recurring: undefined, ...mas });
    const hoy = '2026-11-10';
    const lista = [ev('a', '2026-11-01', '2026-11-15'), ev('b', '2026-11-01', '2026-11-11'), ev('c', '2026-11-10', '2026-11-12'), ev('d', '2026-11-01', '2026-11-25'), ev('e', '2026-11-01', '2026-11-12', { recurring: true }), ev('f', '2026-11-01', '2026-11-24'), ev('g', '2026-11-01', '2026-11-12', { cierre: undefined }), ev('h', '2026-11-01', '2026-11-09')];
    // d: a 15 días. g: sin cierre confirmado. h: cerró ayer.
    expect(ultimosDias(lista, hoy, 9).map((e) => e.id)).toEqual(['b', 'c', 'e', 'a', 'f']);
    expect(ultimosDias(lista, hoy, 4, new Set(['b'])).map((e) => e.id)).toEqual(['c', 'e', 'a', 'f']);
    expect(porCerrar(lista[5]!, hoy)).toBe(true);
    expect(porCerrar(lista[6]!, hoy)).toBe(false);
    expect(textoCierre(lista[1]!, '2026-11-11')).toBe('Cierra hoy');
    // Tres mercados iguales que cierran el mismo día no tapan el resto.
    expect(ultimosDias([...['x', 'y', 'z'].map((id) => ev(id, '2026-11-01', '2026-11-20')), ev('w', '2026-11-01', '2026-11-22')], hoy, 3).map((e) => e.id)).toEqual(['x', 'y', 'w']);
  });
});

describe('Empieza pronto y fecha tipo calendario (07/12/2026)', () => {
  it('con "Hoy", lo que arranca en las próximas 3 horas, por hora; cada tarjeta con su fecha', () => {
    // Martes 10/11/2026, 12:00 en Buenos Aires.
    render(
      <RouterProvider initialPath="/agenda">
        <AgendaPage
          events={[ev('a-las-14', TODAY, TODAY, { schedule: 'Martes, 14 h.' }), ev('a-las-13', TODAY, TODAY, { schedule: 'Martes, 13 h.' }), ev('a-la-noche', TODAY, TODAY, { schedule: 'Martes, 21 h.' })]}
          now={new Date('2026-11-10T15:00:00Z')}
        />
      </RouterProvider>,
    );
    const pronto = screen.getByRole('region', { name: 'Empieza pronto' });
    const links = within(pronto).getAllByRole('link');
    expect(links.map((l) => l.textContent)).toEqual(['En 1 h · 13:00a-las-13Usina del Arte', 'En 2 h · 14:00a-las-14Usina del Arte']);
    expect(document.querySelectorAll('.event-card .cal-block').length).toBe(3);
    expect(document.querySelector('.event-card .cal-block')?.textContent).toBe('HOY10');
  });

  it('sin nada en 3 horas ofrece lo próximo de hoy; sin nada más en el día, no ocupa lugar (27/12/2026)', () => {
    const pagina = (now: string) => (
      <RouterProvider initialPath="/agenda">
        <AgendaPage events={[ev('a-la-noche', TODAY, TODAY, { schedule: 'Martes, 21 h.' })]} now={new Date(now)} />
      </RouterProvider>
    );
    const { unmount } = render(pagina('2026-11-10T15:00:00Z'));
    expect(within(screen.getByRole('region', { name: 'Lo próximo que arranca' })).getByRole('link')).toHaveTextContent('En 9 h');
    unmount();
    render(pagina('2026-11-11T01:00:00Z'));
    expect(screen.queryByRole('region', { name: /Empieza pronto|Lo próximo/ })).toBeNull();
  });
});
