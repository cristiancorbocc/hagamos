// Guardián de tipos de publish.mjs: el número de errores de tsc (JSDoc + checkJs) no puede subir.
// Si bajás errores, bajá el tope en scripts/social/tipos-publish.tope.json.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const raiz = resolve(__dirname, '../..');

describe('tipos de publish.mjs', () => {
  it('no supera el tope de errores de tsc', () => {
    const { tope } = JSON.parse(readFileSync(resolve(raiz, 'scripts/social/tipos-publish.tope.json'), 'utf8')) as { tope: number };
    const tsc = resolve(raiz, 'node_modules/typescript/bin/tsc');
    const r = spawnSync(process.execPath, [tsc, '-p', 'scripts/social/tsconfig.publish.json'], { cwd: raiz, encoding: 'utf8' });
    const errores = ((r.stdout ?? '').match(/error TS\d+/g) ?? []).length;
    expect(errores, `tsc devolvió ${errores} errores; el tope es ${tope}`).toBeLessThanOrEqual(tope);
  }, 60_000);
});
