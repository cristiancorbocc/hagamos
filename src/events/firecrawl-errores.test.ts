import { describe, expect, it, vi } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { SinCreditosError, esperaRetryAfter, fetchRawHtml, pedirFirecrawl } from '../../scripts/firecrawl-scrape.mjs';

const resp = (status: number, json: unknown = {}, headers: Record<string, string> = {}) => new Response(JSON.stringify(json), { status, headers });

describe('Firecrawl: 402 y 429 se tratan distinto', () => {
  it('402 corta enseguida, sin reintentar ni esperar, con mensaje claro', async () => {
    const fetchImpl = vi.fn(async () => resp(402));
    const esperar = vi.fn(async () => {});
    await expect(pedirFirecrawl({ url: 'https://a.com' }, 'k', { fetchImpl, esperar, pausa: 0 })).rejects.toThrow('Firecrawl sin créditos (402)');
    await expect(pedirFirecrawl({ url: 'https://a.com' }, 'k', { fetchImpl, esperar, pausa: 0 })).rejects.toBeInstanceOf(SinCreditosError);
    expect(fetchImpl).toHaveBeenCalledTimes(2);
    expect(esperar).not.toHaveBeenCalled();
    await expect(fetchRawHtml('https://a.com', 'k', fetchImpl)).rejects.toThrow(/sin créditos \(402\)/);
  });

  it('429 espera con backoff 5 s y 15 s y después devuelve el 200', async () => {
    const fetchImpl = vi.fn().mockResolvedValueOnce(resp(429)).mockResolvedValueOnce(resp(429)).mockResolvedValueOnce(resp(200, { success: true }));
    const esperas: number[] = [];
    const res = await pedirFirecrawl({}, 'k', { fetchImpl, esperar: async (ms: number) => void esperas.push(ms), pausa: 0 });
    expect(res.status).toBe(200);
    expect(fetchImpl).toHaveBeenCalledTimes(3);
    expect(esperas).toEqual([5_000, 15_000]);
  });

  it('429 respeta Retry-After', async () => {
    const fetchImpl = vi.fn().mockResolvedValueOnce(resp(429, {}, { 'retry-after': '7' })).mockResolvedValueOnce(resp(200, { success: true }));
    const esperas: number[] = [];
    await pedirFirecrawl({}, 'k', { fetchImpl, esperar: async (ms: number) => void esperas.push(ms), pausa: 0 });
    expect(esperas).toEqual([7_000]);
    expect(esperaRetryAfter('abc')).toBeNull();
  });

  it('429 sostenido: 1 pedido + 3 reintentos y después falla', async () => {
    const fetchImpl = vi.fn(async () => resp(429));
    const esperas: number[] = [];
    await expect(pedirFirecrawl({}, 'k', { fetchImpl, esperar: async (ms: number) => void esperas.push(ms), pausa: 0 })).rejects.toThrow(/429/);
    expect(fetchImpl).toHaveBeenCalledTimes(4);
    expect(esperas).toEqual([5_000, 15_000, 45_000]);
  });
});
