import { describe, expect, it } from 'vitest';
import { costoDe } from './costo';
import { costoFrase } from './costoFrase';
import { dedupeEvents, validateEvent, type AgendaEvent } from './importer';
import { finDeFuncion } from './jsonld';
import { conFunciones, funcionesDeObra, horarioDeFunciones, obrasAPedir, reusarFunciones, SIN_HORA_PUBLICADA } from './teatrina';
import { startDateTime, timeOn } from './times';

const HOY = '2026-12-26';
const plan = (o: Partial<AgendaEvent> = {}): AgendaEvent => ({
  id: 'teatrina-x', title: 'Baraka', description: '', category: 'Teatro', venue: 'Sala X', address: '', barrio: 'Palermo', lat: null, lng: null, free: null,
  start: '2027-01-08', end: '2027-01-08', schedule: 'Próxima función: vie 08/01. Más fechas y horarios en Teatrina.', sourceUrl: 'https://teatrina.com/obras/baraka',
  sourceName: 'Teatrina', sourceLicense: 'Datos de hecho', fetchedAt: HOY, ...o,
});
const ficha = (funciones: string[], extra: Record<string, unknown> = {}, sala = 'sala-x') =>
  funciones.map((startDate) => `<script type="application/ld+json">${JSON.stringify({ '@type': 'TheaterEvent', name: 'Baraka', startDate, location: { url: `https://teatrina.com/salas/${sala}` }, ...extra })}</script>`).join('');
const horas = (e: AgendaEvent, d: string) => {
  const i = timeOn(e, d);
  return i?.kind === 'times' ? i.times : null;
};

describe('la hora de cada función de Teatrina (dueño, 26/12/2026)', () => {
  it('una función: día y hora', () => {
    const e = conFunciones(plan(), funcionesDeObra(ficha(['2027-01-08T20:30:00-03:00']), 'sala-x', HOY));
    expect(e.schedule).toBe('vie 08/01, 20:30 h. Confirmá en Teatrina.');
    expect(startDateTime(e)).toBe('2027-01-08T20:30:00-03:00');
    expect(validateEvent(e)).toEqual([]);
  });
  it('la misma hora cada semana: por día, con todas las fechas', () => {
    const e = conFunciones(plan(), funcionesDeObra(ficha(['2027-01-08T20:30:00-03:00', '2027-01-09T20:00:00-03:00', '2027-01-09T22:00:00-03:00', '2027-01-15T20:30:00-03:00']), 'sala-x', HOY));
    expect(e.days).toEqual(['2027-01-08', '2027-01-09', '2027-01-15']);
    expect(e.schedule).toBe('Viernes, 20:30 h. Sábados, 20:00 y 22:00 h. Confirmá en Teatrina.');
    expect(horas(e, '2027-01-15')).toEqual(['20:30']);
    expect(horas(e, '2027-01-09')).toEqual(['20:00', '22:00']);
  });
  it('si la hora cambia de una semana a otra, fecha por fecha, y cada día encuentra la suya', () => {
    const e = conFunciones(plan(), funcionesDeObra(ficha(['2027-01-09T20:00:00-03:00', '2027-01-10T19:00:00-03:00', '2027-01-16T22:00:00-03:00']), 'sala-x', HOY));
    expect(e.schedule).toContain('Sábado 9 de enero, 20:00 h. Domingo 10 de enero, 19:00 h. Sábado 16 de enero, 22:00 h.');
    expect(e.days!.map((d) => horas(e, d))).toEqual([['20:00'], ['19:00'], ['22:00']]);
  });
  it('no toma otra sala, lo que ya pasó, lo cancelado ni lo que no tiene hora', () => {
    expect(funcionesDeObra(ficha(['2027-01-08T20:30:00-03:00'], {}, 'otra'), 'sala-x', HOY).porDia.size).toBe(0);
    expect(funcionesDeObra(ficha(['2026-12-20T20:30:00-03:00', '2027-01-08']), 'sala-x', HOY).porDia.size).toBe(0);
    expect(funcionesDeObra(ficha(['2027-01-08T20:30:00-03:00'], { eventStatus: 'https://schema.org/EventCancelled' }), 'sala-x', HOY).porDia.size).toBe(0);
    expect(conFunciones(plan(), funcionesDeObra('', 'sala-x', HOY)).schedule).toContain('Próxima función');
  });
  it('la trasnoche va con su fecha exacta', () => {
    expect(horarioDeFunciones(new Map([['2027-01-09', ['00:30']], ['2027-01-16', ['00:30']]]))).toEqual({ dias: ['2027-01-09'], schedule: 'sáb 09/01, 00:30 h.' });
  });
  it('lo leído hace poco se reusa; lo viejo o con otra próxima función se vuelve a pedir', () => {
    const guardado = plan({ schedule: 'Viernes, 20:30 h. Confirmá en Teatrina.', days: ['2026-12-25', '2027-01-08', '2027-01-15'], start: '2026-12-25', end: '2027-01-15' });
    const leidas = (leida: string) => ({ [guardado.sourceUrl]: { leida, resultado: 'ok' } });
    expect(reusarFunciones(plan(), guardado, leidas('2026-12-24'), HOY)).toMatchObject({ start: '2027-01-08', days: ['2027-01-08', '2027-01-15'] });
    expect(reusarFunciones(plan(), guardado, leidas('2026-12-10'), HOY)).toBeNull();
    expect(reusarFunciones(plan({ start: '2027-01-02' }), guardado, leidas('2026-12-24'), HOY)).toBeNull();
    expect(reusarFunciones(plan(), plan(), leidas('2026-12-24'), HOY)).toBeNull();
  });
  it('pide primero lo más cercano y no insiste con una ficha sin hora', () => {
    const a = plan({ id: 'a', sourceUrl: 'https://x/a', start: '2027-01-20' });
    const b = plan({ id: 'b', sourceUrl: 'https://x/b', start: '2026-12-27' });
    const c = plan({ id: 'c', sourceUrl: 'https://x/c' });
    expect(obrasAPedir([a, b, c], { 'https://x/c': { leida: HOY, resultado: SIN_HORA_PUBLICADA } }, HOY).map((e) => e.id)).toEqual(['b', 'a']);
  });
});

describe('funciones que cruzan la medianoche', () => {
  it('de 23 a 2 es una sola noche; un festival de dos días sigue siendo de dos', () => {
    expect(finDeFuncion('2026-12-26T23:00:00-03:00', '2026-12-27T02:00:00-03:00')).toBe('2026-12-26');
    expect(finDeFuncion('2027-01-09T23:59:00', '2027-01-10T06:00:00')).toBe('2027-01-09');
    expect(finDeFuncion('2027-01-09T10:00:00-03:00', '2027-01-10T20:00:00-03:00')).toBe('2027-01-10');
    expect(finDeFuncion('2027-01-09', '2027-01-10')).toBe('2027-01-10');
  });
});

describe('repetidos entre fuentes', () => {
  const uno = { start: '2026-12-26', end: '2026-12-26', venue: 'Café Berlín' };
  const a = plan({ ...uno, id: 'livepass-1', title: 'Cosmic Funk en Cafe Berlin', sourceName: 'Livepass', schedule: 'sáb 26/12, 23:00 h. Entradas en Livepass.' });
  const b = plan({ ...uno, id: 'teatrina-1', title: 'Cosmic Funk: tributo a Jamiroquai', schedule: 'sáb 26/12, 23:00 h. Confirmá en Teatrina.' });
  it('misma sala, día y hora con una palabra propia en común: uno solo, y gana la curada', () => {
    expect(dedupeEvents([a, b])).toHaveLength(1);
    expect(dedupeEvents([a, b, plan({ ...uno, id: 'cur-1', title: 'Noche Cosmic Funk', sourceName: 'Café Berlín', schedule: 'Sábado 26 de diciembre, 23 h.' })])[0]!.id).toBe('cur-1');
  });
  it('otra hora, otra sala, la misma fuente o solo palabras comunes: son dos planes', () => {
    expect(dedupeEvents([a, { ...b, schedule: 'sáb 26/12, 20:00 h.' }])).toHaveLength(2);
    expect(dedupeEvents([a, { ...b, venue: 'Niceto Club' }])).toHaveLength(2);
    expect(dedupeEvents([a, { ...b, sourceName: 'Livepass' }])).toHaveLength(2);
    expect(dedupeEvents([{ ...a, title: 'Tributo de fin de año' }, { ...b, title: 'Fiesta y tributo' }])).toHaveLength(2);
  });
});

describe('cartel de costo', () => {
  it('cuatro casos y nunca un monto', () => {
    expect(costoDe({ free: true, ticketUrl: 'https://x' })).toBe('gratis');
    expect(costoDe({ free: null, ticketUrl: 'https://x', description: 'Stand up a la gorra.' })).toBe('gorra');
    expect(costoDe({ free: null, pago: true })).toBe('entrada');
    expect(costoDe({ free: null })).toBe('sin-confirmar');
    for (const e of [{ free: true as const }, { free: null, gorra: true as const }, { free: null, pago: true as const }, { free: null }]) expect(costoFrase(e)).not.toMatch(/\$|\d/);
  });
});
