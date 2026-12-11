import { afterEach, describe, expect, it, vi } from 'vitest';
import type { AgendaEvent } from './importer';
import { FECHAS, MINIMO_ACTIVIDADES, estadoFecha, cuentaRegresiva, fechaChip, fechaConDia, fechaLanding, fechasCercanas, fechasQueSiguen, proximaFecha } from './fechas';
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
};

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
    for (const f of FECHAS) {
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
    expect(l.title).toBe('Qué hacer el 8 de diciembre en Buenos Aires');
    expect(l.pasada).toBe('2026-12-08');
    expect(l.when).toBe('week');
    expect(fechasQueSiguen('2026-12-09', 'feriado-8-de-diciembre').map((x) => x.fecha.slug)).toEqual(['nochebuena', 'navidad', 'fin-de-ano', 'ano-nuevo', 'dia-de-reyes']);
    // Sin fechas cerca, igual deriva a las próximas.
    expect(fechasQueSiguen('2027-01-07', 'dia-de-reyes', 2).map((x) => x.fecha.slug)).toEqual(['feriado-24-de-marzo', 'feriado-2-de-abril']);
    const s = fechaSummary(l, semana, '2026-12-09')!;
    expect(s.text).toMatch(/^El 8 de diciembre de 2026 ya pasó\. La próxima vez es el miércoles 8 de diciembre de 2027 \(feriado nacional\)\. Lo que sigue en Buenos Aires: Nochebuena \(jueves 24 de diciembre\), Navidad \(viernes 25 de diciembre\) y 31 de diciembre \(jueves\)\./);
    expect(s.description!.length).toBeLessThanOrEqual(160);
    expect(s.faq[0]!.q).toBe('¿Qué día cae el 8 de diciembre de 2027?');
  });

  it('SEO: la pasada sigue indexada, la lejana no pero sus links cuentan, y las de fin de año solo con planes confirmados', () => {
    const pages = seoPages([], semana, '2026-12-09');
    const p8 = pages.find((p) => p.path === '/agenda/feriado-8-de-diciembre')!;
    expect(p8.listed).toBe(true);
    expect(p8.noindex).toBeFalsy();
    expect(p8.title).toMatch(/^Qué hacer el 8 de diciembre en Buenos Aires/);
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
    expect(txt).toContain('## Fechas especiales en Buenos Aires');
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
