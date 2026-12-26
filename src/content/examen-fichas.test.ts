import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { bajar, comparar, conAMano, contar, elegir, examenMarkdown, leerAMano, porcentaje, sumarSemana, veredicto } from '../../scripts/examen-fichas.mjs';

const HOY = '2026-12-28';
const ficha = (extra = {}) => ({
  id: 'x', title: 'Noche de tango en La Sala', venue: 'La Sala', start: '2027-01-08', end: '2027-01-08',
  schedule: 'Viernes 8 de enero, 21 h.', free: null, ...extra,
});
const pagina = (...eventos: object[]) =>
  `<script type="application/ld+json">${JSON.stringify(eventos.map((e) => ({ '@type': 'Event', name: 'Noche de tango', startDate: '2027-01-08T21:00:00-03:00', ...e })))}</script>`;

describe('examen de fichas: sorteo', () => {
  const agenda = Array.from({ length: 80 }, (_, i) => ({
    id: `e${String(i).padStart(2, '0')}`, sourceName: i < 40 ? 'Grande' : `F${i % 6}`, sourceUrl: 'https://a.test/x',
    start: i % 2 ? '2027-01-02' : '2027-03-02', end: i % 2 ? '2027-01-02' : '2027-03-02',
  }));
  const otros = (n: number) => Array.from({ length: n }, (_, i) => ({ id: `p${i}`, url: 'https://b.test/' }));
  const datos = { agenda, lugares: otros(20), escapadas: otros(10) };
  const ids = (l: { id: string }[]) => l.map((i) => i.id);

  it('es reproducible y no depende del orden de los datos', () => {
    expect(ids(elegir(datos, HOY))).toEqual(ids(elegir({ ...datos, agenda: [...agenda].reverse() }, HOY)));
    expect(ids(elegir(datos, HOY))).not.toEqual(ids(elegir(datos, '2027-01-04')));
  });

  it('22 + 5 + 3, ninguna fuente pasa de 6 y hay de los próximos 14 días', () => {
    const l = elegir(datos, HOY) as { tipo: string; fuente: string; ficha?: { start: string } }[];
    expect(l.filter((i) => i.tipo === 'agenda')).toHaveLength(22);
    expect(l.filter((i) => i.tipo === 'lugar')).toHaveLength(5);
    expect(l.filter((i) => i.tipo === 'escapada')).toHaveLength(3);
    expect(l.filter((i) => i.fuente === 'Grande').length).toBeLessThanOrEqual(6);
    expect(l.filter((i) => i.ficha?.start === '2027-01-02').length).toBeGreaterThanOrEqual(15);
  });
});

describe('examen de fichas: comparación', () => {
  const de = (e: object, html: string) => comparar(e, html, HOY).resultado;

  it('coincide fecha y hora', () => expect(de(ficha(), pagina({}))).toBe('bien'));
  it('alcanza con que una función coincida', () => expect(de(ficha(), pagina({ startDate: '2027-01-15T21:00:00-03:00' }, {}))).toBe('bien'));
  it('otra fecha u otra hora es error', () => {
    expect(de(ficha(), pagina({ startDate: '2027-01-09T21:00:00-03:00' }))).toBe('error');
    expect(de(ficha(), pagina({ startDate: '2027-01-08T22:30:00-03:00' }))).toBe('error');
  });
  it('en UTC acepta la hora de Buenos Aires', () => expect(de(ficha(), pagina({ startDate: '2027-01-09T00:00:00Z' }))).toBe('bien'));
  it('la fuente tiene hora y la ficha no: incompleta', () => expect(de(ficha({ schedule: 'Ver horario en la fuente' }), pagina({}))).toBe('incompleta'));
  it('gratis contradictorio es error', () => {
    expect(de(ficha({ free: true }), pagina({ isAccessibleForFree: false }))).toBe('error');
    expect(de(ficha({ pago: true }), pagina({ isAccessibleForFree: true }))).toBe('error');
  });
  it('ante la duda, a mano', () => {
    expect(de(ficha(), '<p>sin datos</p>')).toBe('a mano');
    expect(de(ficha(), pagina({ name: 'Ciclo de cine coreano' }))).toBe('a mano');
    expect(de(ficha(), pagina({ startDate: '2026-12-01T21:00:00-03:00' }))).toBe('a mano');
    expect(de(ficha({ schedule: 'De 14 a 19 h' }), pagina({}))).toBe('a mano');
  });
  it('404 es error; bloqueo o caída, a mano; lugares nunca se dan por buenos', () => {
    const item = { tipo: 'agenda', ficha: ficha() };
    expect(veredicto(item, { status: 404 }, HOY).resultado).toBe('error');
    expect(veredicto(item, { status: 403 }, HOY).resultado).toBe('a mano');
    expect(veredicto(item, { falla: 'sin respuesta' }, HOY).resultado).toBe('a mano');
    expect(veredicto({ tipo: 'lugar' }, { status: 200 }, HOY).resultado).toBe('a mano');
  });
  it('respeta robots.txt', async () => {
    const pedidos: string[] = [];
    const pedir = async (u: string) => {
      pedidos.push(u);
      return { ok: true, status: 200, text: async () => 'User-agent: *\nDisallow: /no' };
    };
    const r = await bajar(['https://a.test/no', 'https://a.test/si'], { pedir, esperar: async () => {} });
    expect(r.get('https://a.test/no').falla).toBeTruthy();
    expect(pedidos).toEqual(['https://a.test/robots.txt', 'https://a.test/si']);
  });
});

describe('examen de fichas: salida', () => {
  const filas = [
    { tipo: 'agenda', id: 'a', fuente: 'F', url: 'https://a.test/x', resultado: 'a mano', motivo: 'duda', aMano: '' },
    { tipo: 'agenda', id: 'b', fuente: 'F', url: 'https://a.test/y', resultado: 'bien', motivo: 'ok', aMano: '' },
  ];
  const examen = { fecha: HOY, filas };

  it('lo anotado a mano se conserva y gana', () => {
    const md = examenMarkdown(examen, sumarSemana([], examen)).replace('| duda |  |', '| duda | error: otra hora |');
    const cerrado = conAMano(examen, leerAMano(md));
    expect(leerAMano(examenMarkdown(cerrado, []))).toEqual({ a: 'error: otra hora' });
    expect(contar(cerrado.filas)).toEqual({ bien: 1, error: 1, incompleta: 0, 'a mano': 0 });
    expect(porcentaje(contar(cerrado.filas))).toBe(50);
  });

  it('una semana es una sola línea del historial, máximo 26', () => {
    let h = sumarSemana(sumarSemana([], examen), { ...examen, fecha: '2026-12-30' });
    expect(h).toHaveLength(1);
    for (let i = 0; i < 30; i += 1) h = sumarSemana(h, { ...examen, fecha: new Date(Date.UTC(2027, 0, 4 + i * 7)).toISOString().slice(0, 10) });
    expect(h).toHaveLength(26);
  });
});
