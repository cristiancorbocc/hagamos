import { afterEach, describe, expect, it, vi } from 'vitest';
import { AGENDA_EVENTS } from '../events/agenda';
import { consultaParaIAs } from './openData';
vi.mock('cloudflare:email', () => ({ EmailMessage: class {} }));
// @ts-expect-error módulo .mjs sin tipos
import * as mcp from '../../infra/fichas/mcp.mjs';
// @ts-expect-error módulo .mjs sin tipos
import entrada from '../../infra/fichas/worker.mjs';

const plan = (x: object) => ({ titulo: 'Tango en la plaza', tipo: 'Danza', desde: '2026-12-28', hasta: '2026-12-28', largo: false, cuando: '', sala: 'Plaza Dorrego', barrio: 'San Telmo', gratis: true, link: 'l', ...x });
const datos = {
  actualizado: '2026-12-27',
  sitio: 'https://www.chehagamos.com',
  planes: [plan({}), plan({ titulo: 'Muestra', tipo: 'Exposición', desde: '2026-12-01', hasta: '2027-02-01', largo: true, semana: [6], barrio: 'Palermo', gratis: false }), plan({ titulo: 'Stand-up', tipo: 'Teatro', desde: '2026-12-01', hasta: '2027-01-10', dias: ['2026-12-01', '2027-01-10'] })],
  lugares: [{ nombre: 'MALBA', tipo: 'Museo', barrio: 'Palermo', gratis: false, que: '', link: 'x' }],
};
const AHORA = new Date('2026-12-28T01:00:00Z'); // 27/12, 22 h en Buenos Aires
const pedir = (method: string, params?: object, id: number | undefined = 1) => mcp.responderMcp({ jsonrpc: '2.0', id, method, params }, async () => datos, AHORA);
const titulos = async (args: object) => (await pedir('tools/call', { name: 'buscar_planes', arguments: args })).result.structuredContent.planes.map((p: { titulo: string }) => p.titulo);

describe('servidor para asistentes (/mcp)', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('se presenta, lista sus herramientas y no contesta los avisos', async () => {
    expect((await pedir('initialize', { protocolVersion: '2025-03-26' })).result.protocolVersion).toBe('2025-03-26');
    expect((await pedir('initialize', { protocolVersion: 'x' })).result.protocolVersion).toBe('2025-06-18');
    expect((await pedir('tools/list')).result.tools.map((t: { name: string }) => t.name)).toEqual(['buscar_planes', 'buscar_lugares']);
    expect(await mcp.responderMcp({ jsonrpc: '2.0', method: 'notifications/initialized' }, async () => datos)).toBeNull();
    expect((await pedir('otra/cosa')).error.code).toBe(-32601);
    expect((await pedir('tools/call', { name: 'borrar' })).error.code).toBe(-32602);
  });

  it('usa el día de Buenos Aires y respeta días y cierres', async () => {
    expect(mcp.hoyBA(AHORA)).toBe('2026-12-27');
    expect(await titulos({})).toEqual([]);
    expect(await titulos({ desde: '2026-12-28' })).toEqual(['Tango en la plaza']);
    expect(await titulos({ desde: '2027-01-02' })).toEqual(['Muestra']); // sábado
    expect(await titulos({ desde: '2027-01-10' })).toEqual(['Stand-up']);
    expect(await titulos({ hasta: '2027-01-31', barrio: 'palermo' })).toEqual(['Muestra']);
    expect(await titulos({ hasta: '2027-01-31', tipo: 'stand-up' })).toEqual(['Stand-up']);
    expect(await titulos({ desde: '2026-12-28', gratis: true, texto: 'dorrego tango' })).toEqual(['Tango en la plaza']);
  });

  it('si la agenda no responde, lo dice', async () => {
    const r = await mcp.responderMcp({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'buscar_planes' } }, async () => Promise.reject(new Error('x')));
    expect(r.result.isError).toBe(true);
  });

  it('por HTTP: solo POST, con error claro ante basura', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => Response.json(datos)));
    const url = 'https://www.chehagamos.com/mcp';
    expect((await entrada.fetch(new Request(url), {})).status).toBe(405);
    expect((await entrada.fetch(new Request(url, { method: 'POST', body: '{' }), {})).status).toBe(400);
    expect((await entrada.fetch(new Request(url, { method: 'POST', body: 'x'.repeat(40_000) }), {})).status).toBe(413);
    expect((await entrada.fetch(new Request(url, { method: 'POST', body: '{"jsonrpc":"2.0","method":"notifications/initialized"}' }), {})).status).toBe(202);
    const r = await entrada.fetch(new Request(url, { method: 'POST', body: JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name: 'buscar_lugares', arguments: { barrio: 'Palermo' } } }) }), {});
    expect((await r.json()).result.structuredContent.lugares[0].nombre).toBe('MALBA');
  });

  it('los datos salen de la agenda real, sin precios, y pesan poco', () => {
    const c = consultaParaIAs(AGENDA_EVENTS, '2026-12-27');
    expect(c.planes).toHaveLength(AGENDA_EVENTS.length);
    expect(JSON.stringify(c.planes[0])).not.toMatch(/precio|costo/);
    expect(JSON.stringify(c).length).toBeLessThan(1_000_000);
  });
});
