import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// RED-09 (17/12/2026): publicar y producir van en carriles distintos. El de publicar nunca corre dos veces a la vez
// ni se cancela (protección del 09/12 contra publicar dos veces).
const yml = readFileSync('.github/workflows/redes.yml', 'utf8').replace(/^\s*#.*$/gm, '');
const trabajo = (nombre: string) => {
  const ini = yml.indexOf(`\n  ${nombre}:\n`);
  expect(ini, `falta el trabajo ${nombre}`).toBeGreaterThan(-1);
  const resto = yml.slice(ini + 1);
  const sig = resto.slice(1).search(/\n {2}[a-z-]+:\n/);
  return sig < 0 ? resto : resto.slice(0, sig + 1);
};

describe('redes.yml: carriles de concurrencia', () => {
  it('no hay grupo de concurrencia a nivel del flujo', () => {
    expect(yml.split('\njobs:')[0]).not.toMatch(/^concurrency:/m);
  });
  it('turno (publicar): grupo redes, sin cancelar la corrida en curso', () => {
    const t = trabajo('turno');
    expect(t).toMatch(/concurrency:\n\s+group: redes\n\s+cancel-in-progress: false/);
    expect(t).toContain('node scripts/social/publish.mjs run');
    expect(t).toContain('scripts/social/guardar.mjs -m "Redes: turno');
    expect(t).toContain('reintento-reserva.mjs');
    expect(t).not.toContain('name: Adelantar videos');
  });
  it('producir (adelantar): otro grupo, sin cancelar, y nunca publica', () => {
    const p = trabajo('producir');
    expect(p).toMatch(/concurrency:\n\s+group: redes-producir\n\s+cancel-in-progress: false/);
    expect(p).toMatch(/needs: turno/);
    expect(p).toContain('name: Adelantar videos de los próximos turnos');
    expect(p).not.toMatch(/publish\.mjs|pinterest\.mjs|threads\.mjs|SOCIAL_PAUSED|IG_TOKEN|FB_TOKEN|YT_REFRESH_TOKEN/);
  });
  it('los dos grupos son distintos y ningún otro flujo usa el de publicar', () => {
    expect(trabajo('turno')).not.toContain('redes-producir');
    expect(trabajo('producir')).not.toMatch(/group: redes\n/);
  });
});
