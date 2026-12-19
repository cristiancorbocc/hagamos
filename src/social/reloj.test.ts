import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS sin tipos
import { ALARMA, CRONS, CRON_DIARIOS, TURNOS_UTC, dispatch, robotDiario, turno } from '../../infra/reloj-redes/worker.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { SLOT_STEM } from '../../scripts/social/validate.mjs';

const minutes = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
};
const runs = new Set<number>();
for (const c of (CRONS as string[]).filter((x) => x !== CRON_DIARIOS)) {
  const [min, hours] = c.split(' ');
  for (const h of (hours ?? '').split(',')) for (const m of (min ?? '').split(',')) runs.add(Number(h) * 60 + Number(m));
}

describe('reloj del robot de redes (Cloudflare Worker)', () => {
  it('los turnos son los de la cola, pasados a UTC', () => {
    const ba = Object.keys(SLOT_STEM).map((t) => (minutes(t) + 180) % 1440).sort((a, b) => a - b);
    expect(TURNOS_UTC.map(minutes).sort((a: number, b: number) => a - b)).toEqual(ba);
  });
  it('pide el robot 3 minutos antes de cada turno y otra vez 12 minutos después', () => {
    for (const t of TURNOS_UTC as string[]) {
      const at = minutes(t);
      expect(runs.has((at - 3 + 1440) % 1440), `${t} −3`).toBe(true);
      expect(runs.has((at + 12) % 1440), `${t} +12`).toBe(true);
    }
    expect(runs.size).toBe(16);
  });
  it('wrangler.toml tiene las mismas crons que worker.mjs', () => {
    const toml = readFileSync('infra/reloj-redes/wrangler.toml', 'utf8');
    for (const c of CRONS as string[]) expect(toml).toContain(`"${c}"`);
  });
  it('dispara el workflow con el token del secreto, sin exponerlo', async () => {
    let call: { url: string; init: RequestInit } | null = null;
    const fake = async (url: string, init: RequestInit) => ((call = { url, init }), new Response(null, { status: 204 }));
    await expect(dispatch({ GITHUB_TOKEN: 'x' }, fake)).resolves.toBe(204);
    expect(call!.url).toBe('https://api.github.com/repos/cristiancorbocc/hagamos/actions/workflows/redes.yml/dispatches');
    expect(JSON.parse(String(call!.init.body))).toEqual({ ref: 'main' });
    await expect(dispatch({ GITHUB_TOKEN: 'x' }, async () => new Response(null, { status: 401 }))).rejects.toThrow(/401/);
  });
  it('robots diarios: pide la agenda, Analytics o el guardián solo si GitHub no los largó desde su horario', async () => {
    const pedidos: string[] = [];
    const fake = (corrio: boolean) => async (url: string, init?: RequestInit) => {
      if (init?.method === 'POST') return (pedidos.push(url), new Response(null, { status: 204 }));
      return Response.json({ total_count: corrio ? 1 : 0 });
    };
    const env = { GITHUB_TOKEN: 'x' };
    await expect(robotDiario(env, Date.parse('2026-12-12T06:45:00Z'), fake(false))).resolves.toBe('pedido agenda-diaria.yml');
    await expect(robotDiario(env, Date.parse('2026-12-12T07:45:00Z'), fake(true))).resolves.toBe('ya corrió analytics-diario.yml');
    await expect(robotDiario(env, Date.parse('2026-12-12T09:45:00Z'), fake(false))).resolves.toBe('pedido guardian.yml');
    await expect(robotDiario(env, Date.parse('2026-12-12T13:45:00Z'), fake(false))).resolves.toBe('nada');
    await expect(robotDiario(env, Date.parse('2026-12-13T03:45:00Z'), fake(true))).resolves.toBe('ya corrió pistas-redes.yml');
    expect(pedidos).toEqual([
      'https://api.github.com/repos/cristiancorbocc/hagamos/actions/workflows/agenda-diaria.yml/dispatches',
      'https://api.github.com/repos/cristiancorbocc/hagamos/actions/workflows/guardian.yml/dispatches',
    ]);
  });
  it('la cron de los robots diarios coincide con sus horas', () => {
    expect(CRON_DIARIOS).toBe('45 3,6,7,9 * * *');
  });

  it('con cada turno pide también la alarma de robots, y si ese pedido falla el turno sale igual', async () => {
    const pedidos: string[] = [];
    const ok = (async (url: string) => { pedidos.push(url); return { status: 204 }; }) as unknown as typeof fetch;
    expect(await turno({ GITHUB_TOKEN: 'x' }, ok)).toContain(ALARMA);
    expect(pedidos.map((u) => u.split('/workflows/')[1])).toEqual(['redes.yml/dispatches', `${ALARMA}/dispatches`]);
    const falla = (async (url: string) => ({ status: url.includes(ALARMA) ? 403 : 204 })) as unknown as typeof fetch;
    expect(await turno({ GITHUB_TOKEN: 'x' }, falla)).toBe('pedido redes.yml');
  });
});
