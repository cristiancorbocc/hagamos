import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// Bug del 2026-11-16 y 2026-11-30: a las 9:00 del lunes Turismo BA todavía mostraba la semana anterior,
// la importación la marcaba desactualizada y la agenda quedaba sin sus actividades hasta el miércoles.
const workflow = readFileSync(join(process.cwd(), '.github', 'workflows', 'agenda-semanal.yml'), 'utf8');
const crons = [...workflow.matchAll(/cron:\s*'([^']+)'/g)].map((m) => (m[1] ?? '').split(/\s+/));

/** Corridas programadas (hora UTC) para un día de la semana (0 = domingo). */
function runsOn(day: number): number[] {
  return crons
    .filter((f) => (f[4] ?? '').split(',').map(Number).includes(day))
    .map((f) => Number(f[1]));
}

describe('horario de la agenda automática', () => {
  it('sigue corriendo lunes, miércoles y viernes a las 9:00 de Buenos Aires', () => {
    for (const day of [1, 3, 5]) expect(runsOn(day)).toContain(12);
  });

  it('vuelve a correr el lunes a la tarde, cuando la fuente ya publicó su semana', () => {
    // 18 UTC = 15:00 de Buenos Aires.
    expect(runsOn(1).some((h) => h >= 18)).toBe(true);
  });
});
