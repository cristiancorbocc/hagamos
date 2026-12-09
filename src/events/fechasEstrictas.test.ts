// Noches y feriados de fin de año (dueño, 09/12/2026; SEO-01): Nochebuena, Navidad, el 31 y Año Nuevo no se adivinan.
// Antes, /agenda/navidad decía "ese día hay 31 actividades" contando museos y muestras que cierran el 25.
import { describe, expect, it } from 'vitest';
import { diaPermitido, filterEvents, nextDate, occursBetween, proximasFunciones } from './agenda';
import { DIAS_ESTRICTOS } from './fechas';
import { validateEvent, type AgendaEvent } from './importer';

const ev = (over: Partial<AgendaEvent> = {}): AgendaEvent => ({
  id: 'cur-muestra',
  title: 'Muestra',
  description: 'Una muestra de prueba.',
  category: 'Exposición',
  venue: 'Museo',
  address: 'Av. Siempreviva 742',
  barrio: 'Recoleta',
  lat: null,
  lng: null,
  free: null,
  start: '2026-12-01',
  end: '2027-01-31',
  schedule: 'Martes a domingos de 11 a 20.',
  sourceUrl: 'https://example.com/muestra',
  sourceName: 'Museo',
  sourceLicense: 'Verificado por Che, hagamos en la fuente oficial',
  fetchedAt: '2026-12-09',
  ...over,
});

describe('fechas estrictas de fin de año', () => {
  it('son Nochebuena, Navidad, el 31 y Año Nuevo (no Reyes ni el 8/12)', () => {
    for (const d of ['2026-12-24', '2026-12-25', '2026-12-31', '2027-01-01']) expect(DIAS_ESTRICTOS.has(d), d).toBe(true);
    for (const d of ['2026-12-08', '2027-01-06', '2026-12-26']) expect(DIAS_ESTRICTOS.has(d), d).toBe(false);
  });

  it('lo que va de corrido no cuenta ese día si la fuente no lo confirma; el resto de la temporada sigue igual', () => {
    const muestra = ev();
    expect(occursBetween(muestra, '2026-12-25', '2026-12-25')).toBe(false);
    expect(occursBetween(muestra, '2026-12-24', '2026-12-24')).toBe(false);
    expect(occursBetween(muestra, '2026-12-26', '2026-12-26')).toBe(true);
    expect(occursBetween(muestra, '2026-12-24', '2026-12-26')).toBe(true); // el 26 sí
    expect(occursBetween(muestra, '2026-12-09', '2026-12-09')).toBe(true);
    expect(filterEvents([muestra], '2026-12-25', '2026-12-09')).toHaveLength(0);
  });

  it('cuenta si la fuente lo confirma: abre, días puntuales o un plan de ese solo día', () => {
    expect(occursBetween(ev({ abre: ['2026-12-25'] }), '2026-12-25', '2026-12-25')).toBe(true);
    expect(occursBetween(ev({ days: ['2026-12-24', '2026-12-26'], start: '2026-12-24', end: '2026-12-26' }), '2026-12-24', '2026-12-24')).toBe(true);
    expect(occursBetween(ev({ start: '2026-12-31', end: '2026-12-31' }), '2026-12-31', '2026-12-31')).toBe(true);
    // Un show de todas las noches con Nochebuena confirmada: el 24 sí, el 25 no.
    const show = ev({ category: 'Música', abre: ['2026-12-24'] });
    expect(diaPermitido(show, '2026-12-24')).toBe(true);
    expect(diaPermitido(show, '2026-12-25')).toBe(false);
  });

  it('los días que la fuente da cerrados no aparecen nunca, aunque no sean fechas especiales', () => {
    const cerrada = ev({ cierra: ['2026-12-26', '2027-01-06'] });
    expect(occursBetween(cerrada, '2026-12-26', '2026-12-26')).toBe(false);
    expect(occursBetween(cerrada, '2027-01-06', '2027-01-06')).toBe(false);
    expect(occursBetween(cerrada, '2026-12-26', '2026-12-27')).toBe(true);
  });

  it('la próxima función y la lista de funciones saltean lo que no se confirma', () => {
    // Jueves 24 y 31: Nochebuena y Fin de año. Un show de los jueves sin confirmar salta al 7/1.
    const jueves = ev({ weekdays: [4], start: '2026-12-17', end: '2027-01-14' });
    expect(nextDate(jueves, '2026-12-18')).toBe('2027-01-07');
    expect(proximasFunciones(jueves, '2026-12-17')).toEqual(['2026-12-17', '2027-01-07', '2027-01-14']);
    // Una ficha que solo quedaba por Nochebuena, sin confirmar, ya no tiene funciones por delante.
    const ultima = ev({ start: '2026-12-03', end: '2026-12-24' });
    expect(occursBetween(ultima, '2026-12-24', ultima.end)).toBe(false);
  });

  it('valida abre, cierra y fuenteFechas', () => {
    expect(validateEvent(ev({ abre: ['2026-12-24'], cierra: ['2026-12-25'], fuenteFechas: 'https://example.com/horarios' }))).toEqual([]);
    expect(validateEvent(ev({ abre: ['24/12'] }))).toContain('abre inválido (días AAAA-MM-DD entre start y end)');
    expect(validateEvent(ev({ cierra: ['2027-03-01'] }))).toContain('cierra inválido (días AAAA-MM-DD entre start y end)');
    expect(validateEvent(ev({ abre: ['2026-12-25'], cierra: ['2026-12-25'] }))).toContain('un día no puede estar en abre y en cierra');
    expect(validateEvent(ev({ fuenteFechas: 'ftp://x' }))).toContain('fuenteFechas debe ser http(s)');
  });
});
