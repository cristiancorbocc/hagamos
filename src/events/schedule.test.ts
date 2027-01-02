import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { ROBOTS_RELOJ, horarioDe } from '../../scripts/lib/horarios.mjs';

// Desde el 06/12/2026 la agenda y el Quality Gate corren todos los días a las 03:30 de Buenos Aires (dueño).
// Bug del 2026-11-16 y 2026-11-30: el lunes temprano Turismo BA todavía mostraba la semana anterior,
// la importación la marcaba desactualizada y la agenda quedaba sin sus actividades: por eso la pasada del lunes a la tarde.
const workflow = readFileSync(join(process.cwd(), '.github', 'workflows', 'agenda-diaria.yml'), 'utf8');
// Su horario: el del flujo de GitHub o, si ya corre en el servidor propio, el anotado en horarios.mjs.
const agenda = ROBOTS_RELOJ.find((r: { id: string }) => r.id === 'agenda-diaria');
const crons: string[][] = horarioDe(agenda, () => workflow).map((c: string) => c.split(/\s+/));

/** Corridas programadas (hora y minuto UTC) para un día de la semana (0 = domingo). */
function runsOn(day: number): Array<[number, number]> {
  return crons
    .filter((f) => f[4] === '*' || (f[4] ?? '').split(',').map(Number).includes(day))
    .map((f) => [Number(f[1]), Number(f[0])]);
}

describe('horario de la agenda automática', () => {
  it('corre todos los días a las 03:30 de Buenos Aires (06:30 UTC)', () => {
    for (let day = 0; day <= 6; day += 1) expect(runsOn(day)).toContainEqual([6, 30]);
  });

  it('vuelve a correr el lunes a la tarde, cuando la fuente ya publicó su semana', () => {
    // 18 UTC = 15:00 de Buenos Aires.
    expect(runsOn(1).some(([h]) => h >= 18)).toBe(true);
  });

  it('el commit de la agenda no lleva [skip ci]: Cloudflare Pages no desplegaría', () => {
    expect(workflow).not.toMatch(/git commit[^\n]*\[skip ci\]/i);
  });
});
