import { describe, expect, it, vi } from 'vitest';
import { leerRobots } from './robots';

const resp = (status: number, txt = '') => ({ ok: status >= 200 && status < 300, status, text: async () => txt });
const sinEspera = async () => {};

describe('leerRobots', () => {
  it('devuelve el texto, y un 4xx es "sin reglas"', async () => {
    expect(await leerRobots(async () => resp(200, 'User-agent: *'), sinEspera)).toEqual({ txt: 'User-agent: *' });
    expect(await leerRobots(async () => resp(404, 'no está'), sinEspera)).toEqual({ txt: '' });
  });

  it('reintenta una vez si no contesta', async () => {
    const pedir = vi.fn().mockRejectedValueOnce(new Error('fetch failed')).mockResolvedValueOnce(resp(200, 'ok'));
    expect(await leerRobots(pedir, sinEspera)).toEqual({ txt: 'ok' });
    expect(pedir).toHaveBeenCalledTimes(2);
  });

  it('si sigue sin contestar o con 5xx informa la falla (no inventa una prohibición)', async () => {
    const pedir = vi.fn().mockResolvedValue(resp(503));
    expect(await leerRobots(pedir, sinEspera)).toEqual({ falla: 'respondió 503' });
    expect(pedir).toHaveBeenCalledTimes(2);
  });
});
