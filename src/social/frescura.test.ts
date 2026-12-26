import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { frescura, frescuraMarkdown } from '../../scripts/social/frescura.mjs';

const ahora = new Date('2026-12-26T14:00:00Z');
const datos = {
  instagram: { fetchedAt: '2026-12-24T12:19:00Z' },
  tiktok: { fetchedAt: '2026-12-26T11:00:00Z' },
  youtube: { fetchedAt: '2026-12-24T11:00:00Z' },
  threads: { fetchedAt: '2026-12-26T13:44:00Z' },
};
const estados = (filas: { red: string; estado: string }[]) => Object.fromEntries(filas.map((f) => [f.red, f.estado]));

describe('frescura de métricas por red', () => {
  it('una red en pausa no vuelve viejas a las demás', () => {
    const filas = frescura(datos, { ahora, pausadoIg: true });
    expect(estados(filas)).toEqual({ instagram: 'en pausa', tiktok: 'al día', youtube: 'atrasada', facebook: 'sin datos', threads: 'al día' });
    expect(frescuraMarkdown(filas)).toContain('@chehagamos.ba');
  });
  it('sin pausa, Instagram se mide por su propio corte', () => {
    expect(estados(frescura(datos, { ahora })).instagram).toBe('atrasada');
  });
});
