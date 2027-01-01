// Poda de medios publicados hace más de 3 días (dueño, 11/12/2026, ING-03): qué borra y qué no, y que los lectores
// toleren la ausencia del binario de una pieza vieja.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
// @ts-expect-error módulo .mjs sin tipos
import { estaPodada, originalesPodables, planDePoda, podar, podarOriginales } from '../../scripts/social/podar-medios.mjs';
// @ts-expect-error módulo .mjs sin tipos
import { placasAlDia, qualityProblems } from '../../scripts/social/calidad.mjs';
// @ts-expect-error módulo .mjs sin tipos
import { needsVideo } from '../../scripts/social/video.mjs';

const AHORA = Date.parse('2026-12-11T12:00:00Z');
const hace = (horas: number) => new Date(AHORA - horas * 3600e3).toISOString();

function repo() {
  const root = mkdtempSync(join(tmpdir(), 'poda-'));
  for (const d of ['content/social/publicado', 'content/social/cola', 'public/redes/p', 'public/redes/v']) mkdirSync(join(root, d), { recursive: true });
  return root;
}
const escribir = (root: string, ruta: string, txt = 'x') => {
  mkdirSync(join(root, ruta, '..'), { recursive: true });
  writeFileSync(join(root, ruta), txt);
};
function pieza(root: string, stem: string, { publicado, post }: { publicado?: unknown; post?: unknown }) {
  if (publicado) escribir(root, `content/social/publicado/${stem}.json`, JSON.stringify(publicado));
  if (post) escribir(root, `content/social/cola/${stem}.json`, JSON.stringify(post));
  escribir(root, `public/redes/p/${stem}/01.jpg`, 'jpg');
  escribir(root, `public/redes/p/${stem}/historia/01.png`, 'png');
  escribir(root, `public/redes/p/${stem}/calidad.json`, '{}');
  escribir(root, `public/redes/v/${stem}.mp4`, 'mp4');
  escribir(root, `public/redes/v/${stem}.calidad.json`, '{}');
  escribir(root, `public/redes/v/${stem}.vtt`, 'WEBVTT');
}
const salio = (horas: number, redes = ['instagram', 'facebook', 'youtube', 'tiktok']) =>
  Object.fromEntries(redes.map((r) => [r, { id: '1', at: hace(horas) }]));
const POST = { date: '2026-12-07', instagram: {}, tiktok: {}, facebook: {}, youtube: {} };

describe('poda de medios publicados', () => {
  it('borra solo los binarios de lo publicado hace más de 3 días y deja los JSON y subtítulos', () => {
    const root = repo();
    pieza(root, '2026-12-07-3', { publicado: salio(100), post: POST });
    const r = podar({ nowMs: AHORA, root });
    expect(r.stems).toEqual(['2026-12-07-3']);
    expect(r.archivos).toHaveLength(3);
    expect(existsSync(join(root, 'public/redes/p/2026-12-07-3/01.jpg'))).toBe(false);
    expect(existsSync(join(root, 'public/redes/p/2026-12-07-3/historia/01.png'))).toBe(false);
    expect(existsSync(join(root, 'public/redes/v/2026-12-07-3.mp4'))).toBe(false);
    expect(existsSync(join(root, 'public/redes/p/2026-12-07-3/calidad.json'))).toBe(true);
    expect(existsSync(join(root, 'public/redes/v/2026-12-07-3.calidad.json'))).toBe(true);
    expect(existsSync(join(root, 'public/redes/v/2026-12-07-3.vtt'))).toBe(true);
    expect(JSON.parse(readFileSync(join(root, 'content/social/podado.json'), 'utf8'))['2026-12-07-3']).toBe('2026-12-11');
    expect(estaPodada('2026-12-07-3', root)).toBe(true);
  });

  it('--dry-run no borra nada pero cuenta', () => {
    const root = repo();
    pieza(root, '2026-12-07-3', { publicado: salio(100), post: POST });
    const r = podar({ nowMs: AHORA, root, dryRun: true });
    expect(r.archivos).toHaveLength(3);
    expect(r.bytes).toBeGreaterThan(0);
    expect(existsSync(join(root, 'public/redes/v/2026-12-07-3.mp4'))).toBe(true);
    expect(existsSync(join(root, 'content/social/podado.json'))).toBe(false);
  });

  it('no toca lo publicado hace menos de 3 días, ni lo que no tiene registro, ni reservas ni ejemplos', () => {
    const root = repo();
    pieza(root, '2026-12-10-3', { publicado: salio(30), post: { ...POST, date: '2026-12-10' } });
    pieza(root, '2026-12-11', { post: { ...POST, date: '2026-12-11' } }); // de hoy, sin registro
    pieza(root, '2026-12-12-3', { post: { ...POST, date: '2026-12-12' } }); // la cola de mañana
    pieza(root, 'ejemplo-versus', {});
    pieza(root, 'duelo-fugazzeta', {});
    expect(planDePoda({ nowMs: AHORA, root }).stems).toEqual([]);
  });

  it('espera si falta una red que le tocaba dentro del día, y cierra la pieza cuando el día ya pasó', () => {
    const root = repo();
    pieza(root, '2026-12-07-3', { publicado: salio(80, ['instagram', 'facebook', 'tiktok']), post: POST });
    // El 07/12 vence a las 23:59 ART; el corte de 3 días (08/12 12:00Z) ya lo pasó: la red sin registro no se espera más.
    expect(planDePoda({ nowMs: AHORA, root }).stems).toEqual(['2026-12-07-3']);
    const root2 = repo();
    pieza(root2, '2026-12-08-3', { publicado: salio(73, ['instagram', 'facebook', 'tiktok']), post: { ...POST, date: '2026-12-08' } });
    expect(planDePoda({ nowMs: AHORA, root: root2 }).stems).toEqual([]);
  });

  it('si un registro viejo tiene historias recientes, no poda', () => {
    const root = repo();
    pieza(root, '2026-12-07-3', { publicado: { ...salio(100), stories: { ids: ['1'], at: hace(20) } }, post: POST });
    expect(planDePoda({ nowMs: AHORA, root }).stems).toEqual([]);
  });
});

describe('lectores toleran la pieza podada', () => {
  const cwd = process.cwd();
  afterEach(() => process.chdir(cwd));
  const post = { date: '2026-12-07', slides: [{ titulo: 'a' }], estilo: 'noche', instagram: { format: 'reel' } };

  it('sin marca, la ausencia de placas y video es un problema (se rehacen)', () => {
    process.chdir(repo()); // sin podado.json (el del repo real ya anota piezas)
    expect(placasAlDia('2026-12-07-3', post, '/no/existe')).toBe(false);
    expect(needsVideo(post, '/no/existe', '2026-12-07-3')).toBe(true);
    expect(qualityProblems('2026-12-07-3', post, '/no/existe').length).toBeGreaterThan(0);
  });

  it('con la pieza anotada en podado.json, nada de eso frena ni se rehace', () => {
    const root = repo();
    writeFileSync(join(root, 'content/social/podado.json'), JSON.stringify({ '2026-12-07-3': '2026-12-11' }));
    process.chdir(root);
    expect(placasAlDia('2026-12-07-3', post, '/no/existe')).toBe(true);
    expect(needsVideo(post, '/no/existe', '2026-12-07-3')).toBe(false);
    expect(qualityProblems('2026-12-07-3', post, '/no/existe')).toEqual([]);
    expect(needsVideo(post, '/no/existe', '2026-12-08-3')).toBe(true);
  });
});

describe('originales de moldes a los 3 días de publicados (dueño, 01/01/2027)', () => {
  const S = 'remotion/moldes/auto/salida';
  const DIA = 24;
  const cola = (root: string, stem: string, pub: unknown, post: unknown = { ...POST, date: stem.slice(0, 10) }) => {
    escribir(root, `content/social/publicado/${stem}.json`, JSON.stringify(pub));
    if (post) escribir(root, `content/social/cola/${stem}.json`, JSON.stringify(post));
  };

  it('borra el original, sus cortes y su vale; deja lo reciente, lo que falló, las reservas y los datos', () => {
    const root = repo();
    cola(root, '2026-12-02-3', salio(9 * DIA));
    cola(root, '2026-12-06-3', salio(2 * DIA)); // menos de 3 días
    cola(root, '2026-12-05-3', salio(4 * DIA)); // antes esperaba una semana
    cola(root, '2026-12-02-4', salio(9 * DIA, ['instagram', 'facebook'])); // faltan dos redes
    cola(root, '2026-12-02-5', { ...salio(9 * DIA), tiktok: { publish_id: '1', at: hace(9 * DIA), estado: 'FAILED' } });
    cola(root, '2026-12-02-6', salio(9 * DIA), null); // sin pieza en la cola no se sabe qué le tocaba
    const borra = [`${S}/2026-12-02-3.mp4`, `${S}/2026-12-02-3.tiktok.mp4`, `${S}/2026-12-02-3.youtube.mp4.nube.json`, `${S}/2026-12-05-3.mp4`];
    const deja = [
      ...['2026-12-06-3', '2026-12-02-4', '2026-12-02-5', '2026-12-02-6', '2026-12-02-7', 'reserva-cafes'].map((s) => `${S}/${s}.mp4`),
      `${S}/2026-12-02-3.creditos.json`,
      `${S}/2026-12-02-3.hoja.jpg`,
      'remotion/moldes/auto/piezas/2026-12-02-3.json',
      'content/youtube/la-boca.mp4',
    ];
    expect(originalesPodables([...borra, ...deja], { nowMs: AHORA, root })).toEqual(borra);
  });

  it('los largos de YouTube no se podan', () => {
    const root = repo();
    pieza(root, '2026-12-02', { publicado: salio(9 * DIA), post: { ...POST, youtube: { video: 'content/youtube/la-boca.mp4' } } });
    escribir(root, 'content/youtube/la-boca.mp4');
    podar({ nowMs: AHORA, root });
    expect(existsSync(join(root, 'content/youtube/la-boca.mp4'))).toBe(true);
  });

  it('los saca de git aunque el robot no los haya bajado, y la prueba no toca nada', () => {
    const root = repo();
    const git = (...a: string[]) => execFileSync('git', a, { cwd: root, encoding: 'utf8' });
    cola(root, '2026-12-02-3', salio(9 * DIA));
    escribir(root, `${S}/2026-12-02-3.mp4`);
    escribir(root, `${S}/reserva-cafes.mp4`);
    git('init', '-q');
    git('add', '-A');
    git('-c', 'user.name=t', '-c', 'user.email=t@example.com', 'commit', '-qm', 'base');
    git('sparse-checkout', 'set', '--no-cone', '/*', `!/${S}/*.mp4`);
    expect(podarOriginales({ nowMs: AHORA, cwd: root, dryRun: true })).toHaveLength(1);
    expect(git('diff', '--cached', '--name-only')).toBe('');
    expect(podarOriginales({ nowMs: AHORA, cwd: root })).toEqual([`${S}/2026-12-02-3.mp4`]);
    expect(git('diff', '--cached', '--name-only').trim()).toBe(`${S}/2026-12-02-3.mp4`);
  });

  it('moldes-auto no rehace el original que se borró', () => {
    const yml = readFileSync('.github/workflows/moldes-auto.yml', 'utf8');
    const faltan = yml.slice(yml.indexOf('faltan=""'), yml.indexOf('aprobadas=""'));
    expect(yml.indexOf('limite=$(date')).toBeLessThan(yml.indexOf('faltan=""'));
    expect(faltan.indexOf('< "$limite" ]] && continue')).toBeGreaterThan(0);
    expect(faltan.indexOf('< "$limite" ]] && continue')).toBeLessThan(faltan.indexOf('hay "remotion/moldes/auto/salida/$stem.mp4"'));
  });
});
