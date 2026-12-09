// Letra de la marca en el robot de GitHub (09/12/2026): en Linux, Archivo cargada con fontfile no le llegaba a Pango
// y placas, portadas y pines salían con DejaVu. prepararFuentes la instala para fontconfig antes del primer texto.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
// @ts-expect-error módulo .mjs sin tipos
import { PESOS_ARCHIVO, REFERENCIA_LETRA, archivoTtf, familiaTtf, fuenteArchivo, letraDeMarca, prepararFuentes } from '../../scripts/social/fonts.mjs';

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

  it('pide cada peso por la familia real de su TTF (@fontsource arma una familia por peso; solo el 700 es "Archivo")', () => {
    expect(familiaTtf(readFileSync(archivoTtf(800)))).toBe('Archivo ExtraBold');
    expect(familiaTtf(readFileSync(archivoTtf(700)))).toBe('Archivo');
    expect(fuenteArchivo(800, 64)).toBe('Archivo ExtraBold, ExtraBold 64');
    expect(fuenteArchivo(700, 150)).toBe('Archivo, Bold 150');
    expect(fuenteArchivo(600, 30)).toBe('Archivo SemiBold, SemiBold 30');
    expect(fuenteArchivo(500, 24)).toBe('Archivo Medium, Medium 24');
  });

  it('ningún script de redes vuelve a pedir "Archivo <Peso>" sin la familia exacta', () => {
    for (const f of ['render.mjs', 'portada.mjs', 'perfil-assets.mjs', 'fonts.mjs']) {
      expect(readFileSync(`scripts/social/${f}`, 'utf8'), f).not.toMatch(/font: `Archivo (Medium|SemiBold|Bold|ExtraBold|\$\{)/);
    }
  });

  it('el chequeo compara con el ancho de Archivo: Bold (1069) y DejaVu no pasan', async () => {
    const conAncho = (width: number) => () => ({ png: () => ({ toBuffer: async () => ({ info: { width } }) }) });
    expect((await letraDeMarca(conAncho(REFERENCIA_LETRA.ancho))).ok).toBe(true);
    expect((await letraDeMarca(conAncho(Math.round(REFERENCIA_LETRA.ancho * 1.2)))).ok).toBe(false);
    expect((await letraDeMarca(conAncho(1069))).ok).toBe(false);
  });

  // Dos órdenes de carga: fonts.mjs primero (--chequear) y sharp primero, como en render.mjs y portada.mjs (si sharp
  // iniciara fontconfig al cargarse, FONTCONFIG_FILE llegaría tarde).
  // El resultado va como anotación del test: en GitHub Actions, vitest la publica como aviso de la corrida (se lee con
  // la API pública, sin permisos; el registro de la corrida pide ser administrador).
  it.for([
    ['fonts.mjs primero', ['scripts/social/fonts.mjs', '--chequear']],
    [
      'sharp primero, como render.mjs',
      [
        '--input-type=module',
        '-e',
        "import sharp from 'sharp'; const { chequearLetra } = await import('./scripts/social/fonts.mjs'); console.log(await chequearLetra(sharp));",
      ],
    ],
  ] as const)('en un proceso nuevo (%s), sharp dibuja con Archivo', async ([orden, args], { annotate }) => {
    // Sin el FONTCONFIG_FILE que este proceso pudo haber puesto: el proceso nuevo arranca como uno del robot.
    const env = { ...process.env };
    delete env.FONTCONFIG_FILE;
    const salida = execFileSync(process.execPath, [...args], { encoding: 'utf8', env }).trim();
    const aviso = salida.startsWith('::warning::');
    await annotate(`[${orden}] ${salida.replace(/^::\w+::/, '')}`, aviso ? 'warning' : 'notice');
    // En Linux todavía no se exige: si fallara, frenaría los robots que corren el control completo (agenda, curadores).
    if (process.platform === 'linux') expect(salida).toMatch(/Letra de la marca/);
    else expect(salida).toMatch(/^Letra de la marca: ok/);
  });
});
