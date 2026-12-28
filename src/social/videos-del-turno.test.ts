// El turno de redes baja solo los videos que usa (dueño, 24/12/2026): con el repo entero salía de 5 a 14 minutos tarde.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { guardar } from '../../scripts/social/guardar.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { esperaHastaLaHora, patronesDeMoldes, patronesDeProducir, patronesDelTurno, traer } from '../../scripts/social/videos-del-turno.mjs';

const carpetas: string[] = [];
const nueva = () => {
  const c = mkdtempSync(join(tmpdir(), 'videos-turno-'));
  carpetas.push(c);
  return c;
};
afterAll(() => {
  for (const c of carpetas) rmSync(c, { recursive: true, force: true, maxRetries: 3 });
});
const escribir = (base: string, ruta: string, dato: unknown) => {
  mkdirSync(dirname(join(base, ruta)), { recursive: true });
  writeFileSync(join(base, ruta), typeof dato === 'string' ? dato : JSON.stringify(dato));
};
const pieza = (date: string, publishAt: string, extra = {}) => ({ date, publishAt, instagram: { format: 'reel' }, tiktok: { format: 'video' }, ...extra });
const cola = (base: string, stem: string, post: unknown) => escribir(base, `content/social/cola/${stem}.json`, post);
const nowMs = Date.parse('2026-12-24T17:57:00-03:00');

describe('videos del turno', () => {
  it('trae todas las de hoy, lo que quedó sin salir y las reservas; no lo de mañana ni lo viejo', () => {
    const root = nueva();
    cola(root, '2026-12-24-6', pieza('2026-12-24', '18:00'));
    cola(root, '2026-12-24-8', pieza('2026-12-24', '22:00'));
    cola(root, '2026-12-24', pieza('2026-12-24', '08:00'));
    escribir(root, 'content/social/publicado/2026-12-24.json', { instagram: { id: '1' }, tiktok: { publish_id: '2' } });
    cola(root, '2026-12-23', pieza('2026-12-23', '08:00', { youtube: { formato: 'normal', video: 'content/youtube/guia.mp4' } }));
    escribir(root, 'content/social/publicado/2026-12-23.json', { instagram: { id: '1' } });
    cola(root, '2026-12-25', pieza('2026-12-25', '08:00'));
    cola(root, '2026-12-20', pieza('2026-12-20', '08:00'));
    expect(patronesDelTurno({ nowMs, root })).toEqual([
      '/public/redes/v/2026-12-23.mp4', '/public/redes/v/2026-12-23.*.mp4', '/content/youtube/guia.mp4',
      ...['2026-12-24-6', '2026-12-24-8', '2026-12-24'].flatMap((s) => [`/public/redes/v/${s}.mp4`, `/public/redes/v/${s}.*.mp4`]),
      '/public/redes/v/reserva-*.mp4',
    ]);
  });

  it('trae la de ayer a la que solo le falta Threads: el reintento la toma (2026-12-27-8, 28/12/2026)', () => {
    const root = nueva();
    cola(root, '2026-12-23-8', pieza('2026-12-23', '20:30', { link: 'https://www.chehagamos.com/lugares/plaza-lavalle' }));
    const salio = { id: '1' };
    escribir(root, 'content/social/publicado/2026-12-23-8.json', { instagram: salio, tiktok: salio, facebook: salio, youtube: salio, threads: { omitido: 'tarde', recuperable: true } });
    expect(patronesDelTurno({ nowMs, root })).toContain('/public/redes/v/2026-12-23-8.mp4');
  });

  it('espera a la hora exacta solo si falta poco', () => {
    const root = nueva();
    cola(root, '2026-12-24-6', pieza('2026-12-24', '18:00'));
    expect(esperaHastaLaHora({ nowMs, root })).toBe(3 * 60e3);
    expect(esperaHastaLaHora({ nowMs: nowMs + 4 * 60e3, root })).toBe(0);
    expect(esperaHastaLaHora({ nowMs: nowMs - 30 * 60e3, root })).toBe(0);
  });

  it('con el checkout parcial se guarda un video nuevo y nunca se borran los que no se bajaron', () => {
    const base = nueva();
    const git = (cwd: string, ...a: string[]) => execFileSync('git', a, { cwd, encoding: 'utf8', stdio: 'pipe' }).trim();
    const id = ['-c', 'user.name=t', '-c', 'user.email=t@example.com'];
    git(base, 'init', '-q', '--bare', '-b', 'main', 'origin.git');
    git(base, 'clone', '-q', 'origin.git', 'semilla');
    const semilla = join(base, 'semilla');
    for (const v of ['viejo', 'turno']) escribir(semilla, `public/redes/v/${v}.mp4`, v);
    git(semilla, 'add', '-A');
    git(semilla, ...id, 'commit', '-qm', 'base');
    git(semilla, 'push', '-q', 'origin', 'HEAD:main');
    git(base, 'clone', '-q', '-b', 'main', '--no-checkout', 'origin.git', 'robot');
    const robot = join(base, 'robot');
    git(robot, 'config', 'user.name', 't');
    git(robot, 'config', 'user.email', 't@example.com');
    git(robot, 'sparse-checkout', 'set', '--no-cone', '/*', '!/public/redes/v/*.mp4');
    git(robot, 'checkout', '-q', 'main');
    expect(existsSync(join(robot, 'public/redes/v/turno.mp4'))).toBe(false);
    expect(traer(['/public/redes/v/turno.mp4'], robot)).toBe(true);
    expect(existsSync(join(robot, 'public/redes/v/turno.mp4'))).toBe(true);
    expect(existsSync(join(robot, 'public/redes/v/viejo.mp4'))).toBe(false);
    writeFileSync(join(robot, 'public/redes/v/nuevo.mp4'), 'nuevo');
    expect(guardar({ cwd: robot, mensaje: 'x', rutas: ['public/redes/v'], esperar: () => {} }).subido).toBe(true);
    expect(git(join(base, 'origin.git'), 'ls-tree', '-r', '--name-only', 'main').split('\n')).toEqual(['nuevo', 'turno', 'viejo'].map((v) => `public/redes/v/${v}.mp4`));
    git(robot, 'sparse-checkout', 'disable'); // el respaldo de redes.yml: baja todo como antes
    expect(existsSync(join(robot, 'public/redes/v/viejo.mp4'))).toBe(true);
  }, 30_000);

  it('producir mira todas las piezas de hoy y de mañana, también las que ya salieron', () => {
    const root = nueva();
    for (const s of ['2026-12-23', '2026-12-24', '2026-12-25-3', '2026-12-26']) cola(root, s, pieza(s.slice(0, 10), '08:00'));
    escribir(root, 'content/social/publicado/2026-12-24.json', { instagram: { id: '1' }, tiktok: { publish_id: '2' } });
    expect(patronesDeProducir({ nowMs, root })).toEqual(['2026-12-24', '2026-12-25-3'].flatMap((s) => [`/public/redes/v/${s}.mp4`, `/public/redes/v/${s}.*.mp4`]));
  });

  it('moldes: los originales aprobados y los videos de todo su día, con el largo de YouTube; un nombre raro corta', () => {
    const root = nueva();
    cola(root, '2026-12-28-8', pieza('2026-12-28', '20:00', { youtube: { formato: 'normal', video: 'content/youtube/la-boca.mp4' } }));
    expect(patronesDeMoldes(['2026-12-28-9', '2026-12-28-4', 'reserva-cafes'], root)).toEqual([
      ...['2026-12-28-9', '2026-12-28-4', 'reserva-cafes'].flatMap((s) => [`/remotion/moldes/auto/salida/${s}.mp4`, `/remotion/moldes/auto/salida/${s}.*.mp4`]),
      '/public/redes/v/2026-12-28*.mp4', '/public/redes/v/reserva-cafes.mp4', '/public/redes/v/reserva-cafes.*.mp4', '/content/youtube/la-boca.mp4',
    ]);
    expect(() => patronesDeMoldes(['../x'])).toThrow('nombre inválido');
  });

  it('ningún robot baja los videos de más, y los que usan alguno lo traen antes, con respaldo (dueño, 26/12/2026)', () => {
    for (const f of readdirSync('.github/workflows')) {
      const yml = readFileSync(`.github/workflows/${f}`, 'utf8');
      const bajadas = yml.split(/\n {6}- /).filter((p) => p.startsWith('uses: actions/checkout@'));
      for (const b of bajadas) expect(b, f).toContain('sparse-checkout:');
    }
    const redes = readFileSync('.github/workflows/redes.yml', 'utf8');
    const producir = redes.slice(redes.indexOf('\n  producir:'));
    expect(producir).toMatch(/videos-del-turno\.mjs producir \|\| \{.*git sparse-checkout disable; \}/);
    expect(producir.indexOf('videos-del-turno.mjs producir')).toBeLessThan(producir.indexOf('name: Adelantar videos'));
    const moldes = readFileSync('.github/workflows/moldes-auto.yml', 'utf8');
    expect(moldes).toMatch(/videos-del-turno\.mjs moldes \$APROBADAS \|\| \{.*git sparse-checkout disable; \}/);
    expect(moldes.indexOf('videos-del-turno.mjs moldes')).toBeLessThan(moldes.indexOf('name: Pasar a la cola las aprobadas'));
  });

  it('redes.yml trae los videos antes de todo y, si no puede, baja el repo entero', () => {
    const yml = readFileSync('.github/workflows/redes.yml', 'utf8');
    const orden = ['Traer los videos del turno', 'Reemplazar piezas que no llegan', 'Esperar la hora exacta', 'Publicar, responder y bajar datos'].map((n) => yml.indexOf(`- name: ${n}`));
    expect(orden.every((n, i) => n > 0 && (i === 0 || n > orden[i - 1]!))).toBe(true);
    expect(yml).toMatch(/videos-del-turno\.mjs traer \|\| \{.*git sparse-checkout disable; \}/);
  });
});
