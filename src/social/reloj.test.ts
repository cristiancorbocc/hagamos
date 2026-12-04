import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS sin tipos
import { CRONS, TURNOS_UTC, dispatch } from '../../infra/reloj-redes/worker.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { SLOT_STEM } from '../../scripts/social/validate.mjs';

const minutes = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
};
const runs = new Set<number>();
for (const c of CRONS as string[]) {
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
});
