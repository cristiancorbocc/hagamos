// ¿Toca un pin? pinterest-turno.mjs lo decide SIN paquetes de npm (09/12/2026): en un turno sin node_modules,
// pinterest.mjs moría en 0 s por sharp, continue-on-error lo escondía y no salió un solo pin. Acá se corre el script
// con un Node que no encuentra ningún paquete, como el robot de GitHub antes de instalar.
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
// @ts-expect-error módulo .mjs sin tipos
import { decidir } from '../../scripts/social/pinterest-turno.mjs';

const ART = (dia: string, hora: string) => Date.parse(`${dia}T${hora}:00-03:00`);
const CLAVES = { PINTEREST_APP_ID: 'id', PINTEREST_APP_SECRET: 'secreto', PINTEREST_REFRESH_TOKEN: 'token' };
const NOMBRES = Object.keys(CLAVES);

// Un Node "sin node_modules": cualquier paquete de npm da ERR_MODULE_NOT_FOUND, como en el runner antes de npm ci.
const dir = mkdtempSync(join(tmpdir(), 'sin-npm-'));
const hook = join(dir, 'sin-node-modules.mjs');
writeFileSync(
  hook,
  `import { registerHooks, builtinModules } from 'node:module';
const nativos = new Set(builtinModules);
registerHooks({
  resolve(spec, ctx, next) {
    const ruta = ['.', '/', 'file:', 'data:', 'node:'].some((p) => spec.startsWith(p)) || /^[a-zA-Z]:/.test(spec);
    if (!ruta && !nativos.has(spec) && !nativos.has(spec.split('/')[0])) {
      throw Object.assign(new Error('Cannot find package ' + spec + ' (sin node_modules)'), { code: 'ERR_MODULE_NOT_FOUND' });
    }
    return next(spec, ctx);
  },
});
`,
);
afterAll(() => rmSync(dir, { recursive: true, force: true }));

/** Corre node sin paquetes de npm, con el entorno dado (las claves de Pinterest, solo si vienen en `env`). */
const sinNpm = (args: string[], env: Record<string, string> = {}) => {
  const entorno: Record<string, string | undefined> = { ...process.env, ...env };
  for (const k of NOMBRES) if (!(k in env)) delete entorno[k];
  return spawnSync(process.execPath, ['--import', pathToFileURL(hook).href, ...args], { encoding: 'utf8', env: entorno, cwd: process.cwd() });
};

describe('pinterest-turno.mjs: ¿toca un pin? (sin paquetes de npm)', () => {
  it('el Node de prueba de verdad no encuentra paquetes (control del control)', () => {
    const r = sinNpm(['--input-type=module', '-e', "import 'sharp';"]);
    expect(r.status).not.toBe(0);
    expect(r.stderr).toContain('Cannot find package sharp');
  });

  it('corre sin node_modules: sin claves dice "no" y nombra las que faltan, solo los nombres', () => {
    const r = sinNpm(['scripts/social/pinterest-turno.mjs']);
    expect(r.stderr).not.toContain('Cannot find package');
    expect(r.status).toBe(0);
    expect(r.stdout.trim()).toBe('no');
    expect(r.stderr.startsWith('::warning::Pinterest no publica')).toBe(true);
    for (const k of NOMBRES) expect(r.stderr).toContain(k);
  });

  it('con las claves cargadas también corre sin node_modules (en pausa: "no", con el motivo)', () => {
    const r = sinNpm(['scripts/social/pinterest-turno.mjs'], { ...CLAVES, SOCIAL_PAUSED: 'true' });
    expect(r.status).toBe(0);
    expect(r.stdout.trim()).toBe('no');
    expect(r.stderr).toContain('redes en pausa');
  });

  it('decide en orden: claves, pausa, ventana, cupo del día y espera entre pines', () => {
    const ahora = ART('2026-12-10', '12:30');
    const pin = (hora: string) => ({ clave: hora, at: new Date(ART('2026-12-10', hora)).toISOString() });
    const sinDos = decidir({ env: { PINTEREST_APP_ID: 'id' }, nowMs: ahora, historial: [], enPausa: false });
    expect(sinDos.toca).toBe(false);
    expect(sinDos.aviso).toContain('el robot no ve PINTEREST_APP_SECRET, PINTEREST_REFRESH_TOKEN.');
    expect(decidir({ env: CLAVES, nowMs: ahora, historial: [], enPausa: true })).toEqual({ toca: false, motivo: 'redes en pausa' });
    expect(decidir({ env: CLAVES, nowMs: ART('2026-12-10', '23:30'), historial: [], enPausa: false }).motivo).toMatch(/fuera de la ventana/);
    expect(decidir({ env: { ...CLAVES, PINTEREST_POR_DIA: '1' }, nowMs: ahora, historial: [pin('09:30')], enPausa: false }).motivo).toMatch(/ya salieron/);
    expect(decidir({ env: CLAVES, nowMs: ahora, historial: [pin('11:30')], enPausa: false }).motivo).toMatch(/hace poco/);
    expect(decidir({ env: CLAVES, nowMs: ahora, historial: [pin('09:30')], enPausa: false })).toEqual({ toca: true });
  });

  it('redes.yml pregunta antes de instalar y recién si toca corre pinterest.mjs run', () => {
    const yml = readFileSync('.github/workflows/redes.yml', 'utf8');
    const desde = yml.indexOf('- name: Pinterest (un pin si toca)');
    expect(desde).toBeGreaterThan(0);
    const paso = yml.slice(desde, yml.indexOf('\n      - name:', desde));
    const pregunta = paso.indexOf('toca=$(node scripts/social/pinterest-turno.mjs)');
    const instala = paso.indexOf('if [ ! -d node_modules ]; then npm ci');
    const publica = paso.indexOf('node scripts/social/pinterest.mjs run');
    expect(pregunta).toBeGreaterThan(0);
    expect(instala).toBeGreaterThan(pregunta);
    expect(publica).toBeGreaterThan(instala);
  });
});
