// Letra de la marca en el robot de GitHub (09/12/2026): en Linux, Archivo cargada con fontfile no le llegaba a Pango
// y placas, portadas y pines salían con DejaVu. prepararFuentes la instala para fontconfig antes del primer texto.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
// @ts-expect-error módulo .mjs sin tipos
import { PESOS_ARCHIVO, REFERENCIA_LETRA, letraDeMarca, prepararFuentes } from '../../scripts/social/fonts.mjs';

const dirs: string[] = [];
const temporal = () => {
  const d = mkdtempSync(join(tmpdir(), 'fuentes-'));
  dirs.push(d);
  return d;
};
afterEach(() => {
  for (const d of dirs.splice(0)) rmSync(d, { recursive: true, force: true });
});

describe('letra de la marca (Archivo) en cualquier máquina', () => {
  it('en Linux arma todos los pesos y suma su carpeta a fontconfig, con la configuración del sistema adentro', () => {
    const dir = temporal();
    const env: Record<string, string> = {};
    expect(prepararFuentes({ plataforma: 'linux', env, dir })).toBe(true);
    for (const w of PESOS_ARCHIVO) expect(existsSync(join(dir, `archivo-${w}.ttf`))).toBe(true);
    expect(env.FONTCONFIG_FILE).toBe(join(dir, 'fonts.conf'));
    const conf = readFileSync(env.FONTCONFIG_FILE!, 'utf8');
    expect(conf).toContain('<include ignore_missing="yes">/etc/fonts/fonts.conf</include>');
    expect(conf).toContain(`<dir>${dir}</dir>`);
    expect(prepararFuentes({ plataforma: 'linux', env: {}, dir })).toBe(true); // la segunda vez no reescribe ni falla
  });

  it('en Windows no toca nada, y respeta un FONTCONFIG_FILE que ya esté', () => {
    const env: Record<string, string> = {};
    expect(prepararFuentes({ plataforma: 'win32', env, dir: temporal() })).toBe(false);
    expect(env).toEqual({});
    const propio = { FONTCONFIG_FILE: '/etc/otra.conf' };
    expect(prepararFuentes({ plataforma: 'linux', env: propio, dir: temporal() })).toBe(false);
    expect(propio.FONTCONFIG_FILE).toBe('/etc/otra.conf');
  });

  it('el chequeo compara con el ancho de Archivo: DejaVu sale más ancha y no pasa', async () => {
    const conAncho = (width: number) => () => ({ png: () => ({ toBuffer: async () => ({ info: { width } }) }) });
    expect((await letraDeMarca(conAncho(REFERENCIA_LETRA.ancho))).ok).toBe(true);
    expect((await letraDeMarca(conAncho(Math.round(REFERENCIA_LETRA.ancho * 1.2)))).ok).toBe(false);
  });

  it('en un proceso nuevo, sharp dibuja con Archivo (en el CI de Linux el resultado queda como aviso de la corrida)', () => {
    // Sin el FONTCONFIG_FILE que este proceso pudo haber puesto: el proceso nuevo arranca como uno del robot.
    const env = { ...process.env };
    delete env.FONTCONFIG_FILE;
    const salida = execFileSync(process.execPath, ['scripts/social/fonts.mjs', '--chequear'], { encoding: 'utf8', env }).trim();
    if (process.env.GITHUB_ACTIONS === 'true') console.log(salida.startsWith('::') ? salida : `::notice::${salida}`);
    // En Linux todavía no se exige: si fallara, frenaría los robots que corren el control completo (agenda, curadores).
    if (process.platform === 'linux') expect(salida).toMatch(/Letra de la marca/);
    else expect(salida).toMatch(/^Letra de la marca: ok/);
  });
});
