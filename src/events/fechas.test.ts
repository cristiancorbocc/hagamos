import { afterEach, describe, expect, it, vi } from 'vitest';
import type { AgendaEvent } from './importer';
import { copiaVisible } from '../../functions/_middleware';
import { FECHAS, findesPasados, MINIMO_ACTIVIDADES, cuandoDe, cuentaRegresiva, findesListados, estadoFecha, fechaChip, fechaConDia, fechaLanding, fechasCercanas, fechasQueSiguen, proximaFecha } from './fechas';
import { filterEvents } from './agenda';
import { landingFromPath } from './landings';
import { fechaSummary } from './fechaSummary';
import { matchRoute } from '../router';
import { headTags, llmsTxt, seoPages } from '../seo/meta';

// Feriados inamovibles (día y mes fijos) del calendario oficial: argentina.gob.ar/feriados.
const FIJAS: Record<string, string> = {
  'feriado-8-de-diciembre': '12-08',
  nochebuena: '12-24',
  navidad: '12-25',
  'fin-de-ano': '12-31',
  'ano-nuevo': '01-01',
  'dia-de-reyes': '01-06',
  'feriado-24-de-marzo': '03-24',
  'feriado-2-de-abril': '04-02',
  'san-valentin': '02-14',
  'feriado-1-de-mayo': '05-01',
  'feriado-25-de-mayo': '05-25',
  'feriado-9-de-julio': '07-09',
};

// Fechas que cambian de día cada año (Pascua): cada fecha tiene que estar en el calendario oficial de feriados.
const MOVILES: Record<string, string[]> = { carnaval: ['2027-02-08', '2027-02-09', '2028-02-28', '2028-02-29'], 'semana-santa': ['2027-03-26', '2028-04-14'] };

const ev = (id: string, start: string, end = start, free = true): AgendaEvent =>
  ({
    id,
    title: `Actividad ${id}`,
    description: 'Descripción de prueba con detalle suficiente.',
    category: 'Teatro',
    venue: `Sala ${id}`,
    address: 'Corrientes 1530',
    barrio: 'San Nicolás',
    lat: -34.6,
    lng: -58.38,
    free,
    start,
    end,
    schedule: 'A las 20 h.',
    sourceUrl: 'https://www.buenosaires.gob.ar/',
    sourceName: 'Gobierno de la Ciudad de Buenos Aires',
    sourceLicense: 'Verificado',
    fetchedAt: '2026-12-01',
  }) as AgendaEvent;

describe('páginas por fecha especial', () => {
  it('la tabla no inventa fechas: cada una cae en su día y mes, en orden y con ruta única', () => {
    expect(new Set(FECHAS.map((f) => f.slug)).size).toBe(FECHAS.length);
    for (const f of FECHAS.filter((x) => !x.finde && MOVILES[x.slug])) expect(f.dates).toEqual(MOVILES[f.slug]);
    for (const f of FECHAS.filter((x) => !x.finde && !MOVILES[x.slug])) {
      expect(FIJAS[f.slug], f.slug).toBeDefined();
      for (const d of f.dates) expect(d.slice(5), `${f.slug} ${d}`).toBe(FIJAS[f.slug]);
      expect([...f.dates].sort()).toEqual(f.dates);
    }
  });

  it('cada ruta muestra la próxima fecha y el texto del botón es corto', () => {
    const f = FECHAS.find((x) => x.slug === 'feriado-8-de-diciembre')!;
    expect(proximaFecha(f, '2026-12-04')).toBe('2026-12-08');
    expect(proximaFecha(f, '2026-12-09')).toBe('2027-12-08');
    expect(fechaChip(f)).toBe('8 de diciembre');
    const l = fechaLanding(f, '2026-12-04')!;
    expect(l.title).toBe('Qué hacer el 8 de diciembre en Buenos Aires');
    expect(l.when).toBe('2026-12-08');
    expect(landingFromPath('/agenda/navidad', '2026-12-04')?.title).toBe('Qué hacer en Navidad en Buenos Aires: viernes 25 de diciembre');
    expect(matchRoute('/agenda/feriado-8-de-diciembre')).toEqual({ name: 'landing', path: '/agenda/feriado-8-de-diciembre' });
    expect(fechasCercanas('2026-12-04', 14).map((x) => x.fecha.slug)).toEqual(['feriado-8-de-diciembre']);
  });

  it('respuesta directa con feriado, cantidad y gratis; FAQ con la pregunta de la fecha', () => {
    const l = fechaLanding(FECHAS[0]!, '2026-12-04')!;
    const events = [ev('a', '2026-12-08'), ev('b', '2026-12-01', '2026-12-31', false), ev('c', '2026-12-09')];
    const s = fechaSummary(l, events, '2026-12-04')!;
    // Sin repetir el día (09/12/2026): "El 8 de diciembre de 2026 (martes)", no "(martes 8 de diciembre de 2026)".
    expect(s.text).toMatch(/^El 8 de diciembre de 2026 \(martes\) es feriado nacional por Día de la Inmaculada Concepción de María\. Ese día hay 2 actividades/);
    expect(s.text).toContain('1 es gratis');
    expect(s.description).toBe('El 8 de diciembre (martes) en Buenos Aires: 2 actividades con fecha ese día, entre ellas 2 de teatro; 1 es gratis.');
    expect(s.faq[0]!.q).toBe('¿Qué hacer el 8 de diciembre en Buenos Aires?');
    expect(s.faq.at(-1)!.a).toMatch(/^Sí: es feriado nacional/);
    expect(s.text).not.toMatch(/undefined|NaN/);
  });

  it('SEO: se indexa solo cerca de la fecha y con agenda suficiente', () => {
    const muchas = Array.from({ length: MINIMO_ACTIVIDADES }, (_, i) => ev(`x${i}`, '2026-12-08'));
    const cerca = seoPages([], muchas, '2026-12-04').find((p) => p.path === '/agenda/feriado-8-de-diciembre')!;
    expect(cerca.listed).toBe(true);
    expect(cerca.noindex).toBeFalsy();
    expect(cerca.title).toMatch(/^Qué hacer el 8 de diciembre de 2026 en Buenos Aires/);
    const pocas = seoPages([], muchas.slice(1), '2026-12-04').find((p) => p.path === '/agenda/feriado-8-de-diciembre')!;
    expect(pocas.noindex).toBe(true);
    const lejos = seoPages([], muchas, '2026-12-04').find((p) => p.path === '/agenda/feriado-2-de-abril')!;
    expect(lejos.listed).toBe(false);
  });
});

// SEO-01 (09/12/2026): la página del 8/12 trajo 73 sesiones de Google en un día y después quedó en noindex, nofollow.
describe('fechas que pasan y fechas que vienen', () => {
  afterEach(() => vi.useRealTimers());
  const ocho = FECHAS.find((f) => f.slug === 'feriado-8-de-diciembre')!;
  const marzo = FECHAS.find((f) => f.slug === 'feriado-24-de-marzo')!;
  // Muestras de corrido toda la temporada: cuentan los días comunes, no las noches ni feriados de fin de año.
  const semana = Array.from({ length: MINIMO_ACTIVIDADES }, (_, i) => ev(`s${i}`, '2026-12-01', '2027-01-31'));

  it('estados: cercana desde 45 días antes, pasada cuando ya tocó, lejana si nunca tocó', () => {
    expect(estadoFecha(ocho, '2026-12-08')).toBe('cercana');
    expect(estadoFecha(ocho, '2026-12-09')).toBe('pasada');
    expect(estadoFecha(marzo, '2026-12-09')).toBe('lejana');
    expect(estadoFecha(marzo, '2027-02-07')).toBe('cercana');
    // El 09/12 entran las cinco de fin de año, Reyes incluido.
    expect(fechasCercanas('2026-12-09').map((x) => x.fecha.slug)).toEqual(['nochebuena', 'navidad', 'fin-de-ano', 'ano-nuevo', 'dia-de-reyes']);
    expect(fechaConDia(FECHAS.find((f) => f.slug === 'fin-de-ano')!, '2026-12-31')).toBe('31 de diciembre (jueves)');
    expect(landingFromPath('/agenda/dia-de-reyes', '2026-12-09')?.title).toBe('Qué hacer el Día de Reyes en Buenos Aires: miércoles 6 de enero');
  });

  it('la del 8/12 que ya pasó: título sin año, deriva a Navidad y Año Nuevo y muestra la semana', () => {
    const l = landingFromPath('/agenda/feriado-8-de-diciembre', '2026-12-09')!;
    expect(l.title).toBe('8 de diciembre en Buenos Aires: qué se hizo y qué viene');
    expect(l.pasada).toBe('2026-12-08');
    expect(l.when).toBe('week');
    expect(fechasQueSiguen('2026-12-09', 'feriado-8-de-diciembre').map((x) => x.fecha.slug)).toEqual(['nochebuena', 'navidad', 'fin-de-ano', 'ano-nuevo', 'dia-de-reyes']);
    // Sin fechas cerca, igual deriva a las próximas.
    expect(fechasQueSiguen('2027-01-07', 'dia-de-reyes', 2).map((x) => x.fecha.slug)).toEqual(['carnaval', 'san-valentin']);
    const s = fechaSummary(l, semana, '2026-12-09')!;
    expect(s.text).toMatch(/^El 8 de diciembre de 2026 ya pasó\. La próxima vez es el miércoles 8 de diciembre de 2027 \(feriado nacional\)\. Lo que sigue en Buenos Aires: Nochebuena \(jueves 24 de diciembre\), Navidad \(viernes 25 de diciembre\) y 31 de diciembre \(jueves\)\./);
    expect(s.description!.length).toBeLessThanOrEqual(160);
    expect(s.faq[0]!.q).toBe('¿Qué día cae el 8 de diciembre de 2027?');
    // Lo que sigue: la semana, lo gratis y el mes en curso, con su página.
    expect(s.faq.find((f) => f.q === '¿Qué hacer ahora en Buenos Aires?')!.a).toContain('en /agenda/diciembre-2026.');
  });

  it('SEO: la pasada sigue indexada, la lejana no pero sus links cuentan, y las de fin de año solo con planes confirmados', () => {
    const pages = seoPages([], semana, '2026-12-09');
    const p8 = pages.find((p) => p.path === '/agenda/feriado-8-de-diciembre')!;
    expect(p8.listed).toBe(true);
    expect(p8.noindex).toBeFalsy();
    expect(p8.title).toMatch(/^8 de diciembre en Buenos Aires: qué se hizo/);
    expect(JSON.stringify(p8.jsonLd)).toContain('https://www.chehagamos.com/agenda/navidad');
    const p24 = pages.find((p) => p.path === '/agenda/feriado-24-de-marzo')!;
    expect(p24.noindex).toBe(true);
    expect(headTags(p24)).toContain('<meta name="robots" content="noindex, follow" />');
    // Reyes no es estricta: las muestras de corrido cuentan.
    expect(pages.find((p) => p.path === '/agenda/dia-de-reyes')!.listed).toBe(true);
    // Navidad: muestras de corrido sin confirmar no alcanzan (antes la página decía "31 actividades")…
    expect(pages.find((p) => p.path === '/agenda/navidad')!.noindex).toBe(true);
    // …con la función del 25 confirmada por su fuente, sí.
    const confirmadas = semana.map((e) => ({ ...e, abre: ['2026-12-25'] }));
    const navidad = seoPages([], confirmadas, '2026-12-09').find((p) => p.path === '/agenda/navidad')!;
    expect(navidad.listed).toBe(true);
    expect(navidad.description).toMatch(/^Navidad \(viernes 25 de diciembre\) en Buenos Aires: 8 planes con función confirmada por su fuente/);
    expect(navidad.description.length).toBeLessThanOrEqual(160);
  });

  it('llms.txt lista las fechas que se indexan', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-12-09T15:00:00Z'));
    const confirmadas = semana.map((e) => ({ ...e, abre: ['2026-12-24', '2026-12-25'] }));
    const txt = llmsTxt([], confirmadas);
    expect(txt).toContain('https://www.chehagamos.com/agenda/diciembre-2026');
    expect(txt).toContain('## Fechas que vienen');
    expect(txt).toContain('(https://www.chehagamos.com/agenda/navidad): 8 planes con función confirmada ese día (feriado nacional).');
    expect(txt).toContain('(https://www.chehagamos.com/agenda/dia-de-reyes): 8 actividades ese día.');
    expect(txt).not.toContain('/agenda/fin-de-ano)'); // sin planes confirmados el 31: no se indexa ni se lista
  });
});

describe('cuentaRegresiva (portada, #22)', () => {
  it('cuenta los días hasta la próxima fecha de fin de año', () => {
    const c = cuentaRegresiva('2026-12-11');
    expect(c?.fecha.slug).toBe('nochebuena');
    expect(c?.dias).toBe(13);
    expect(c?.texto).toBe('Faltan 13 días para Nochebuena');
  });
  it('el día mismo dice "Hoy es" y al día siguiente apunta a la que sigue', () => {
    expect(cuentaRegresiva('2026-12-24')?.texto).toBe('Hoy es Nochebuena');
    expect(cuentaRegresiva('2026-12-25')?.texto).toBe('Hoy es Navidad');
    expect(cuentaRegresiva('2026-12-26')?.texto).toBe('Faltan 5 días para el 31 de diciembre');
    expect(cuentaRegresiva('2026-12-30')?.texto).toBe('Falta 1 día para el 31 de diciembre');
    expect(cuentaRegresiva('2027-01-01')?.texto).toBe('Hoy es Año Nuevo');
  });
  it('después del 1/1 y con la fecha lejos no muestra nada', () => {
    expect(cuentaRegresiva('2027-01-02')).toBeNull();
    expect(cuentaRegresiva('2026-11-01')).toBeNull();
  });
});

// #23 (11/12/2026): una página por finde de enero de 2027, indexable solo con MINIMO_ACTIVIDADES planes confirmados.
describe('fábrica de findes', () => {
  const findes = FECHAS.filter((f) => f.finde);
  const hoy = '2026-12-11';

  it('uno por semana hasta fin de 2028, cada uno el sábado y domingo de su finde, con rutas únicas', () => {
    expect(new Set(findes.map((f) => f.slug)).size).toBe(findes.length);
    expect(findes.at(-1)!.dates[0]!.slice(0, 7)).toBe('2028-12');
    expect(findes.map((f) => f.slug)).toContain('finde-31-de-julio-y-1-de-agosto');
    expect(findes.slice(0, 9).map((f) => f.slug)).toEqual([
      'finde-2-y-3-de-enero', 'finde-9-y-10-de-enero', 'finde-16-y-17-de-enero', 'finde-23-y-24-de-enero', 'finde-30-y-31-de-enero',
      'finde-6-y-7-de-febrero', 'finde-13-y-14-de-febrero', 'finde-20-y-21-de-febrero', 'finde-27-y-28-de-febrero',
    ]);
    for (const f of findes) {
      expect(new Date(`${f.dates[0]}T12:00:00Z`).getUTCDay(), f.slug).toBe(6);
      expect(matchRoute(`/agenda/${f.slug}`)).toEqual({ name: 'landing', path: `/agenda/${f.slug}` });
    }
    expect(cuandoDe(findes[0]!, '2027-01-02')).toBe('2027-01-02..2027-01-03');
    expect(fechaChip(findes[0]!)).toBe('Finde del 2 y 3 de enero');
  });

  it('título y meta con las fechas exactas', () => {
    const l = landingFromPath('/agenda/finde-2-y-3-de-enero', hoy)!;
    expect(l.title).toBe('Qué hacer el finde del 2 y 3 de enero en Buenos Aires');
    expect(l.seoTitle).toBe('Qué hacer el finde del 2 y 3 de enero de 2027 en Buenos Aires');
    expect(l.when).toBe('2027-01-02..2027-01-03');
    const muchas = Array.from({ length: MINIMO_ACTIVIDADES }, (_, i) => ev(`j${i}`, '2027-01-02'));
    const p = seoPages([], muchas, hoy).find((x) => x.path === '/agenda/finde-2-y-3-de-enero')!;
    expect(p.title).toMatch(/^Qué hacer el finde del 2 y 3 de enero de 2027 en Buenos Aires/);
    expect(p.description).toMatch(/el finde del 2 y 3 de enero de 2027/i);
    expect(p.description).not.toMatch(/\$|\bapp\b/i);
  });

  it('con 8 planes de sábado y domingo se indexa y entra al sitemap; con 7, noindex y fuera', () => {
    const planes = [...Array.from({ length: 4 }, (_, i) => ev(`s${i}`, '2027-01-02')), ...Array.from({ length: 4 }, (_, i) => ev(`d${i}`, '2027-01-03'))];
    const ok = seoPages([], planes, hoy).find((x) => x.path === '/agenda/finde-2-y-3-de-enero')!;
    expect(ok.listed).toBe(true);
    expect(ok.noindex).toBeFalsy();
    const flaco = seoPages([], planes.slice(1), hoy).find((x) => x.path === '/agenda/finde-2-y-3-de-enero')!;
    expect(flaco.listed).toBe(false);
    expect(flaco.noindex).toBe(true);
    expect(headTags(flaco)).toContain('<meta name="robots" content="noindex, follow" />');
  });

  it('planes de otro día no cuentan, y un finde lejano no se indexa aunque tenga planes', () => {
    const otroDia = Array.from({ length: 10 }, (_, i) => ev(`o${i}`, '2027-01-04'));
    expect(seoPages([], otroDia, hoy).find((x) => x.path === '/agenda/finde-2-y-3-de-enero')!.noindex).toBe(true);
    const lejos = Array.from({ length: 10 }, (_, i) => ev(`l${i}`, '2027-01-30'));
    expect(seoPages([], lejos, hoy).find((x) => x.path === '/agenda/finde-30-y-31-de-enero')).toBeUndefined();
  });

  // 22/12/2026: el domingo la página ya no existía (404) y cada finde pasado perdía lo ganado en Google.
  it('el domingo sigue viva y desde el lunes redirige a este finde', () => {
    const ruta = '/agenda/finde-2-y-3-de-enero';
    expect(landingFromPath(ruta, '2027-01-03')?.title).toBe('Qué hacer el finde del 2 y 3 de enero en Buenos Aires');
    expect(findesPasados('2027-01-03')).toEqual([]);
    expect(findesPasados('2027-01-04')).toEqual(['finde-2-y-3-de-enero']);
    expect(copiaVisible(`https://www.chehagamos.com${ruta}`, { 'finde-2-y-3-de-enero': 'este-finde' })).toBe('https://www.chehagamos.com/agenda/este-finde');
  });

  it('Carnaval: el título de buscador dice los dos feriados (8 y 9) y el martes vuelve al de siempre', () => {
    const lunes = landingFromPath('/agenda/carnaval', '2027-01-20');
    expect(lunes?.seoTitle).toBe('Qué hacer en Carnaval 2027 en Buenos Aires: feriados 8 y 9 de febrero');
    expect(landingFromPath('/agenda/carnaval', '2027-02-09')?.seoTitle).not.toContain('8 y 9');
  });

  it('las fechas anuales nunca se quedan sin próxima: ninguna da 404 al día siguiente', () => {
    for (const f of FECHAS.filter((x) => !x.finde)) expect(landingFromPath(`/agenda/${f.slug}`, '2027-12-01'), f.slug).not.toBeNull();
    expect(landingFromPath('/agenda/carnaval', '2027-02-09')?.title).toContain('martes 9 de febrero');
  });

  it('solo se enlazan (y salen en llms.txt) los que tienen planes de sobra', () => {
    const muchas = Array.from({ length: MINIMO_ACTIVIDADES }, (_, i) => ev(`j${i}`, '2027-01-09'));
    const cuenta = (cuando: string) => muchas.filter((e) => filterEvents([e], cuando, hoy).length > 0).length;
    expect(findesListados(hoy, cuenta).map((x) => x.fecha.slug)).toEqual(['finde-9-y-10-de-enero']);
    expect(findesListados(hoy, () => 0)).toEqual([]);
    expect(fechasCercanas(hoy).some((x) => x.fecha.finde)).toBe(false);
    expect(fechasQueSiguen(hoy).some((x) => x.fecha.finde)).toBe(false);
  });

  it('la respuesta directa cuenta solo lo confirmado para sábado y domingo', () => {
    const l = landingFromPath('/agenda/finde-9-y-10-de-enero', hoy)!;
    const planes = [ev('a', '2027-01-09'), ev('b', '2027-01-10', '2027-01-10', false), ev('c', '2027-01-11')];
    const s = fechaSummary(l, planes, hoy)!;
    expect(s.text).toMatch(/^El finde del 9 y 10 de enero de 2027 \(sábado 9 y domingo 10\) trae 2 planes con función confirmada por su fuente/);
    expect(s.text).not.toMatch(/undefined|NaN|\$/);
    expect(fechaSummary(l, [], hoy)).toBeNull();
  });
});
