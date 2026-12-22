// Último paso de agenda-diaria.yml (scripts/lib/resumen-fuentes.mjs). Nació de las corridas del 09 y 10/12/2026: todo
// publicado y la corrida en rojo porque Palacio Libertad y el Complejo Teatral le respondían 403 al robot de GitHub.
// Usa solo datos armados acá (nada del catálogo real): este archivo corre en `npm run test:agenda`, o sea, antes de publicar.
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { RECHAZO_AL_ROBOT, resumirFuentes as resumir } from '../../scripts/lib/resumen-fuentes.mjs';

type Fuente = { id: string; name: string; ok: boolean; stale?: boolean; error?: string };
type Resumen = { lineas: string[]; rojo: boolean };
const resumirFuentes = (fuentes: Fuente[], catalogo?: unknown): Resumen => resumir(fuentes, catalogo);

const tba: Fuente = { id: 'tba', name: 'Turismo BA', ok: true, stale: false };
const caida = (id: string, name: string, error: string): Fuente => ({ id, name, ok: false, stale: false, error });
const ct403 = caida('ct', 'Complejo Teatral de Buenos Aires', 'respondió 403');
const pl403 = caida('pl', 'Palacio Libertad', 'respondió 403');

const anotadas = [
  { id: 'turismo-ba-semana', importador: 'tba', estado: 'ok' },
  { id: 'complejo-teatral', importador: 'ct', estado: 'bloquea' },
  { id: 'palacio-libertad', importador: 'pl', estado: 'bloquea' },
  { id: 'sala-lugones', estado: 'ok' },
];

describe('resumen de fuentes del robot de la agenda', () => {
  it('con todo leído no escribe nada y no falla', () => {
    expect(resumirFuentes([tba], anotadas)).toEqual({ lineas: [], rojo: false });
  });

  it('la corrida del 10/12/2026: dos fuentes que rechazan al robot y ya anotadas son aviso, no rojo', () => {
    const { lineas, rojo } = resumirFuentes([tba, ct403, pl403], anotadas);
    expect(rojo).toBe(false);
    expect(lineas).toHaveLength(2);
    expect(lineas[0]).toMatch(/^::warning::Complejo Teatral de Buenos Aires: respondió 403\./);
    expect(lineas[1]).toMatch(/^::warning::Palacio Libertad: respondió 403\./);
    expect(lineas.join('\n')).toContain('complejo-teatral');
    expect(lineas.join('\n')).toContain('palacio-libertad');
  });

  it('la misma corrida sin anotar sigue en rojo y dice cómo anotarla (la primera vez es la alarma)', () => {
    const { lineas, rojo } = resumirFuentes([tba, ct403, pl403], []);
    expect(rojo).toBe(true);
    expect(lineas).toHaveLength(2);
    for (const l of lineas) {
      expect(l).toMatch(/^::error::/);
      expect(l).toContain('"bloquea"');
      expect(l).toContain('"importador"');
    }
    expect(lineas[1]).toContain('"importador": "pl"');
  });

  it('401 y 429 también son un rechazo, no una caída', () => {
    for (const status of [401, 429]) {
      const { rojo, lineas } = resumirFuentes([caida('pl', 'Palacio Libertad', `respondió ${status}`)], anotadas);
      expect(rojo).toBe(false);
      expect(lineas[0]).toMatch(/^::warning::/);
    }
  });

  it('un robots.txt que prohíbe es un rechazo: aviso si está anotada, rojo si no', () => {
    const prohibe = caida('pl', 'Palacio Libertad', 'robots.txt no deja leerla');
    expect(resumirFuentes([prohibe], anotadas)).toMatchObject({ rojo: false });
    expect(resumirFuentes([prohibe], []).rojo).toBe(true);
  });

  it('un robots.txt que no contestó no es un rechazo: rojo aunque esté anotada', () => {
    expect(resumirFuentes([caida('pl', 'Palacio Libertad', 'robots.txt no se pudo leer (respondió 503)')], anotadas).rojo).toBe(true);
  });

  it('lo anotado como "bloquea" solo cubre rechazos: una caída, un 404, un 500 o un tiempo agotado siguen en rojo', () => {
    for (const error of ['respondió 404', 'respondió 500', 'respondió 503', 'The operation was aborted due to timeout', 'fetch failed']) {
      const { rojo, lineas } = resumirFuentes([caida('ct', 'Complejo Teatral de Buenos Aires', error)], anotadas);
      expect(rojo, error).toBe(true);
      expect(lineas[0], error).toBe(`::error::Complejo Teatral de Buenos Aires: ${error}`);
    }
  });

  it('una fuente que figura "ok" en el catálogo y rechaza al robot es rojo: la contradicción se ve', () => {
    const { rojo } = resumirFuentes([caida('tba', 'Turismo BA', 'respondió 403')], anotadas);
    expect(rojo).toBe(true);
  });

  it('un error nuevo en otra fuente no se esconde detrás de las anotadas', () => {
    const { lineas, rojo } = resumirFuentes([caida('tba', 'Turismo BA', 'respondió 502'), ct403, pl403], anotadas);
    expect(rojo).toBe(true);
    expect(lineas.filter((l) => l.startsWith('::error::'))).toEqual(['::error::Turismo BA: respondió 502']);
    expect(lineas.filter((l) => l.startsWith('::warning::'))).toHaveLength(2);
  });

  it('una fuente anotada que vuelve a leerse avisa para pasarla a "ok" y no falla', () => {
    const ctLeida: Fuente = { id: 'ct', name: 'Complejo Teatral de Buenos Aires', ok: true, stale: false };
    const { lineas, rojo } = resumirFuentes([tba, ctLeida, pl403], anotadas);
    expect(rojo).toBe(false);
    expect(lineas[0]).toBe('::notice::Complejo Teatral de Buenos Aires volvió a leerse: pasá "complejo-teatral" a estado "ok" en content/fuentes-curaduria.json.');
    expect(lineas[1]).toMatch(/^::warning::Palacio Libertad/);
  });

  it('una fuente que no publicó su semana se informa como aviso, sin rojo (igual que antes)', () => {
    const { lineas, rojo } = resumirFuentes([{ ...tba, stale: true }], anotadas);
    expect(rojo).toBe(false);
    expect(lineas).toEqual(['::notice::Turismo BA no publicó la semana actual; no se sumaron actividades nuevas de esa fuente.']);
  });

  it('sin catálogo (archivo roto o ausente) nada figura como anotado: lo que no se lee queda en rojo', () => {
    for (const catalogo of [undefined, null, {}, 'roto']) {
      expect(resumirFuentes([ct403], catalogo).rojo).toBe(true);
    }
  });

  it('cada mensaje va en una sola línea: un salto cortaría el comando de GitHub Actions', () => {
    const { lineas } = resumirFuentes([caida('ct', 'Complejo Teatral de Buenos Aires', 'falló\nla conexión\r\ncon el servidor')], anotadas);
    expect(lineas).toEqual(['::error::Complejo Teatral de Buenos Aires: falló la conexión con el servidor']);
  });

  it('una fuente sin texto de error igual se informa', () => {
    const { lineas, rojo } = resumirFuentes([{ id: 'x', name: 'Fuente X', ok: false }], anotadas);
    expect(rojo).toBe(true);
    expect(lineas).toEqual(['::error::Fuente X: sin detalle']);
  });

  it('solo rechaza el texto exacto que arma el importador: "respondió 403"', () => {
    expect(RECHAZO_AL_ROBOT.test('respondió 403')).toBe(true);
    expect(RECHAZO_AL_ROBOT.test('respondió 4030')).toBe(false);
    expect(RECHAZO_AL_ROBOT.test('Nominatim respondió 403')).toBe(false);
    expect(RECHAZO_AL_ROBOT.test('respondió 404')).toBe(false);
  });

  it('la corrida del 19/12/2026: el 403 con la cola del plan B (navegador propio, Firecrawl) sigue siendo un rechazo', () => {
    for (const cola of [
      'y el navegador propio ya no pudo leerla',
      'y el navegador propio tampoco pudo (timeout)',
      'y esa fuente ya se leyó hoy por Firecrawl',
    ]) {
      expect(RECHAZO_AL_ROBOT.test(`respondió 403 ${cola}`)).toBe(true);
    }
    const pl = caida('pl', 'Palacio Libertad', 'respondió 403 y el navegador propio ya no pudo leerla');
    const anotada = resumirFuentes([pl], anotadas);
    expect(anotada.rojo).toBe(false);
    expect(anotada.lineas[0]).toMatch(/^::warning::Palacio Libertad: respondió 403 y el navegador propio/);
    // Sin anotar, la primera vez sigue siendo la alarma.
    expect(resumirFuentes([pl], []).rojo).toBe(true);
    // Un 404 o un 500 con cola no se disfrazan de rechazo.
    expect(RECHAZO_AL_ROBOT.test('respondió 404 y el navegador propio tampoco pudo')).toBe(false);
    expect(RECHAZO_AL_ROBOT.test('respondió 4030 y algo')).toBe(false);
  });
});
