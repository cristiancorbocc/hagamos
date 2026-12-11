// Poda de medios publicados hace más de 3 días (dueño, 11/12/2026, ING-03): qué borra y qué no, y que los lectores
// toleren la ausencia del binario de una pieza vieja.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
// @ts-expect-error módulo .mjs sin tipos
import { estaPodada, planDePoda, podar } from '../../scripts/social/podar-medios.mjs';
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
