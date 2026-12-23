import { describe, expect, it } from 'vitest';
import { loQueSigue, cuandoFue, descripcionTerminada } from './siguen';
import { archivoDeTerminadas, idsRetirados, traficoPorFicha, RETIRADAS_MAX, terminada, terminadasConPagina, TERMINADAS_DIAS, TERMINADAS_MAX } from './terminadas';
import { addDays, type AgendaEvent } from './importer';

const TODAY = '2026-12-11';
const ev = (id: string, extra: Partial<AgendaEvent> = {}): AgendaEvent => ({
  id,
  title: id,
  description: '',
  category: 'Teatro',
  venue: 'Sala X',
  address: '',
  barrio: 'Palermo',
  lat: null,
  lng: null,
  free: null,
  start: '2026-12-12',
  end: '2026-12-13',
  schedule: 'Sábado y domingo.',
  sourceUrl: 'https://example.org/x',
  sourceName: 'Fuente',
  sourceLicense: 'CC BY 2.5 AR',
  fetchedAt: '2026-12-10',
  ...extra,
});
const vencida = (id: string, end = '2026-12-09', extra: Partial<AgendaEvent> = {}) => ev(id, { start: end, end, ...extra });

describe('"Lo que sigue de este tipo"', () => {
  const comicCon = vencida('tba-vencida', '2026-12-09', { category: 'Teatro', barrio: 'Palermo' });

  it('prefiere el mismo barrio, después la misma zona y al final cualquiera; hasta 4', () => {
    const agenda = [
      ev('lejos', { barrio: 'Mataderos', start: '2026-12-11', end: '2026-12-20' }),
      ev('zona', { barrio: 'Chacarita', start: '2026-12-11', end: '2026-12-20' }),
      ev('barrio-tarde', { barrio: 'Palermo', start: '2026-12-15', end: '2026-12-20' }),
      ev('barrio-temprano', { barrio: 'Palermo', start: '2026-12-12', end: '2026-12-20' }),
      ev('otra-lejos', { barrio: 'Lugano', start: '2026-12-11', end: '2026-12-20' }),
    ];
    expect(loQueSigue(comicCon, agenda, TODAY).map((x) => x.id)).toEqual(['barrio-temprano', 'barrio-tarde', 'zona', 'lejos']);
    expect(loQueSigue(comicCon, agenda, TODAY, 2)).toHaveLength(2);
  });

  it('solo el mismo tipo: una actividad de otra categoría no entra', () => {
    const agenda = [ev('musica', { category: 'Música', barrio: 'Palermo' }), ev('teatro', { barrio: 'Palermo' })];
    expect(loQueSigue(comicCon, agenda, TODAY).map((x) => x.id)).toEqual(['teatro']);
  });

  it('nunca algo vencido ni la misma ficha ni algo fuera de la ventana de 90 días', () => {
    const agenda = [
      vencida('otra-vencida', '2026-12-10', { barrio: 'Palermo' }),
      comicCon,
      ev('en-un-ano', { start: '2027-12-12', end: '2027-12-13', barrio: 'Palermo' }),
      ev('vigente', { barrio: 'Palermo' }),
    ];
    expect(loQueSigue(comicCon, agenda, TODAY).map((x) => x.id)).toEqual(['vigente']);
  });

  it('sin similares devuelve vacío', () => {
    expect(loQueSigue(comicCon, [], TODAY)).toEqual([]);
  });
});

describe('fichas terminadas', () => {
  it('terminada: fin anterior a hoy; lo en cartelera (fin del listado) no cuenta', () => {
    expect(terminada(vencida('a'), TODAY)).toBe(true);
    expect(terminada(ev('b'), TODAY)).toBe(false);
    expect(terminada(vencida('c', '2026-12-09', { recurring: true }), TODAY)).toBe(false);
  });

  it('se publican las de los últimos 45 días, válidas y sin repetir una vigente', () => {
    const viejo = vencida('viejo', addDays(TODAY, -TERMINADAS_DIAS - 1));
    const limite = vencida('limite', addDays(TODAY, -TERMINADAS_DIAS));
    const roto = { id: 'roto' };
    const lista = terminadasConPagina([viejo, limite, roto, vencida('reciente'), vencida('volvio')], TODAY, [ev('volvio')]);
    expect(lista.map((x) => x.id)).toEqual(['reciente', 'limite']);
  });

  it('el archivo de mañana suma lo que terminó hoy, sin repetidos, con tope', () => {
    const previas = [vencida('a', '2026-12-05'), vencida('b', '2026-12-08')];
    const hoy = [vencida('b', '2026-12-08'), vencida('c', '2026-12-10'), ev('sigue-vigente')];
    expect(archivoDeTerminadas(previas, hoy, TODAY).map((x) => x.id)).toEqual(['c', 'b', 'a']);
    const muchas = Array.from({ length: TERMINADAS_MAX + 15 }, (_, i) => vencida(`t-${String(i).padStart(3, '0')}`));
    expect(archivoDeTerminadas([], muchas, TODAY)).toHaveLength(TERMINADAS_MAX);
  });
});

describe('textos de la ficha terminada', () => {
  it('cuándo fue, en pasado, y descripción de buscador de hasta 160 con "ya terminó"', () => {
    expect(cuandoFue(vencida('x', '2026-12-09'))).toBe('Fue el miércoles 9 de diciembre de 2026');
    expect(cuandoFue({ start: '2026-12-05', end: '2026-12-06' })).toBe('Fue del sábado 5 de diciembre al domingo 6 de diciembre de 2026');
    const d = descripcionTerminada(vencida('x', '2026-12-09', { title: 'Obra con un nombre muy largo '.repeat(6) }));
    expect(d).toMatch(/^Ya terminó/);
    expect(d.length).toBeLessThanOrEqual(160);
  });
});

describe('tope de fichas terminadas: primero lo que Google ya muestra (orquestador, 15/12/2026)', () => {
  it('una ficha con impresiones no la saca una tanda más nueva que llena el tope', () => {
    const polo = vencida('tba-polo', '2026-12-05');
    const nuevas = Array.from({ length: TERMINADAS_MAX }, (_, i) => vencida(`nueva-${String(i).padStart(2, '0')}`, '2026-12-10'));
    const imp = traficoPorFicha({ searchConsole: { pages: [{ page: 'https://www.chehagamos.com/agenda/tba-polo', impressions: 1435 }] } });
    const archivo = archivoDeTerminadas([polo], nuevas, TODAY, [], imp);
    expect(archivo).toHaveLength(TERMINADAS_MAX);
    expect(archivo[0]?.id).toBe('tba-polo');
    // Sin datos de Google sigue la regla de siempre: las más nuevas.
    expect(archivoDeTerminadas([polo], nuevas, TODAY).map((e) => e.id)).not.toContain('tba-polo');
  });

  it('lee solo fichas de agenda con impresiones y tolera un latest.json raro', () => {
    const imp = traficoPorFicha({ searchConsole: { pages: [
      { page: 'https://www.chehagamos.com/agenda/tba-x', impressions: 10 },
      { page: 'https://www.chehagamos.com/lugares/y', impressions: 50 },
      { page: 'https://www.chehagamos.com/agenda/tba-z', impressions: 0 },
    ] } });
    expect([...imp]).toEqual([['tba-x', { visitas: 0, impresiones: 10 }]]);
    expect(traficoPorFicha(null).size).toBe(0);
    expect(traficoPorFicha({ searchConsole: { pages: 'x' } }).size).toBe(0);
  });
});

describe('fichas con gente y fichas que salen (orquestador, 23/12/2026)', () => {
  it('con el tope lleno, una con clics o sesiones le gana a las nuevas y a las que solo tienen impresiones', () => {
    const corporum = vencida('cur-corporum', '2026-12-05');
    const nuevas = Array.from({ length: TERMINADAS_MAX }, (_, i) => vencida(`nueva-${String(i).padStart(2, '0')}`, '2026-12-10'));
    const trafico = traficoPorFicha({
      searchConsole: { pages: nuevas.map((e) => ({ page: `https://www.chehagamos.com/agenda/${e.id}`, clicks: 0, impressions: 500 })) },
      landings: [{ landingPage: '/agenda/cur-corporum', sessions: 6 }],
    });
    const archivo = archivoDeTerminadas([corporum], nuevas, TODAY, [], trafico);
    expect(archivo).toHaveLength(TERMINADAS_MAX);
    expect(archivo[0]?.id).toBe('cur-corporum');
  });

  it('recuerda lo que se quedó sin página; lo que la tiene sale de la lista; con tope', () => {
    expect(idsRetirados(['a', 'vuelve', 7], ['b', 'a', 'con-pagina', '../x'], [{ id: 'vuelve' }, { id: 'con-pagina' }])).toEqual(['a', 'b']);
    const muchas = Array.from({ length: RETIRADAS_MAX + 2 }, (_, i) => `t-${i}`);
    const lista = idsRetirados(muchas, [], []);
    expect(lista).toHaveLength(RETIRADAS_MAX);
    expect(lista[0]).toBe('t-2');
  });
});
