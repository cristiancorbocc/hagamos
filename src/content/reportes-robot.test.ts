import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';

// Controles nacidos de dos falsos/verdaderos rojos del parte del 14/12/2026 (orquestador).
describe('los robots guardan lo que escriben', () => {
  it('el reporte visual lleva fecha (si no, un reporte idéntico no genera commit y el parte lo da por frenado)', () => {
    const src = readFileSync('scripts/qa-visual.mjs', 'utf8');
    expect(src).toMatch(/reporte\.json`, JSON\.stringify\(\{[^}]*fecha:/);
  });

  it('el resumen semanal agrega todo lo que reescribe semanal.mjs antes de empujar', () => {
    const yml = readFileSync('.github/workflows/semanal.yml', 'utf8');
    const guardar = yml.split('- name: Guardar el resumen')[1] ?? '';
    const escritos = [...readFileSync('scripts/semanal.mjs', 'utf8').matchAll(/writeFileSync\('((?:content|context)\/[^'`]+)'/g)].map((m) => m[1]);
    expect(escritos.length).toBeGreaterThan(0);
    if (/git add -u\b/.test(guardar)) return;
    for (const f of escritos) expect(guardar, f).toContain(f);
  });
});
