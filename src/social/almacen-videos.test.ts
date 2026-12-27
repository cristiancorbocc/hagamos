import { copyFileSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { guardarVideos, hayVideo, leerVale, origenes, traerVideo, valeDe, videosDe } from '../../scripts/social/almacen-videos.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { delTurno } from '../../scripts/social/videos-del-turno.mjs';

// Videos fuera de git (dueño, 26/12/2026): el .mp4 va a un Release y en git queda su vale.
let dir = '';
let nube: Map<string, Buffer>;
let git: string[][];
const v = () => join(dir, '2026-12-28.mp4');
const gh = (args: string[]) => {
  if (args[1] === 'upload') nube.set(args[3]!.split(/[\\/]/).at(-1)!, readFileSync(args[3]!));
  if (args[1] === 'view' && args.includes('assets')) return String([...nube.values()].at(-1)?.length ?? '');
  return '';
};
const traer = (url: string, destino: string) => writeFileSync(destino, nube.get(url.split('/').at(-1)!) ?? 'roto');
const opciones = () => ({ gh, git: (a: string[]) => git.push(a), log: () => {} });

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'almacen-test-'));
  nube = new Map();
  git = [];
  writeFileSync(v(), 'video aprobado');
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

describe('almacén de videos', () => {
  it('guarda en el Release, saca el .mp4 de git y vuelve exactamente igual', () => {
    expect(guardarVideos([v()], opciones())).toBe(1);
    expect(git.at(-1)).toEqual(['add', '--sparse', '--', valeDe(v())]);
    rmSync(v());
    expect(hayVideo(v())).toBe(true);
    expect(videosDe(dir)).toEqual([`${dir}/2026-12-28.mp4`]);
    expect(traerVideo(v(), { traer })).toBe(true);
    expect(readFileSync(v(), 'utf8')).toBe('video aprobado');
    expect(traerVideo(v(), { traer })).toBe(false);
  });

  it('si el Release falla, el video va a git como antes y no queda un vale falso', () => {
    const roto = () => {
      throw new Error('HTTP 503');
    };
    expect(guardarVideos([v()], { ...opciones(), gh: roto })).toBe(0);
    expect(git.at(-1)).toEqual(['add', '--sparse', '--', v()]);
    expect(leerVale(v())).toBeNull();
  });

  it('una subida a medias cuenta como falla', () => {
    const corto = (a: string[]) => (a[1] === 'view' && a.includes('assets') ? '3' : gh(a));
    expect(guardarVideos([v()], { ...opciones(), gh: corto })).toBe(0);
  });

  it('nunca deja en el disco algo que no sea el video guardado, y cambia una versión vieja', () => {
    guardarVideos([v()], opciones());
    rmSync(v());
    expect(() => traerVideo(v(), { traer: (_: string, d: string) => writeFileSync(d, 'otra cosa') })).toThrow('no es el video guardado');
    expect(existsSync(v())).toBe(false);
    writeFileSync(v(), 'versión vieja');
    expect(traerVideo(v(), { traer, enGit: () => false })).toBe(true);
    expect(readFileSync(v(), 'utf8')).toBe('video aprobado');
    // Un .mp4 commiteado después que el vale es lo último aprobado: manda.
    writeFileSync(v(), 'versión nueva en git');
    expect(traerVideo(v(), { traer, enGit: () => true })).toBe(false);
    expect(readFileSync(v(), 'utf8')).toBe('versión nueva en git');
  });

  it('si el Release no contesta, lo toma del sitio (solo lo que se ve ahí)', () => {
    expect(origenes('public/redes/v/2026-12-28.tiktok.mp4', 'a.mp4')).toEqual(['https://github.com/cristiancorbocc/hagamos/releases/download/videos-redes/a.mp4', 'https://www.chehagamos.com/redes/v/2026-12-28.tiktok.mp4']);
    expect(origenes('remotion/moldes/auto/salida/x.mp4', 'a.mp4')).toHaveLength(1);
  });

  it('el corte de YouTube no está en el sitio: solo sale del Release', () => {
    expect(origenes('public/redes/v/x.youtube.mp4', 'a.mp4')).toHaveLength(1);
    expect(origenes('public/redes/v/x.tiktok.mp4', 'a.mp4')).toHaveLength(2);
  });

  it('cada versión tiene su nombre: la nueva no pisa a la anterior', () => {
    guardarVideos([v()], opciones());
    copyFileSync(valeDe(v()), join(dir, 'viejo.mp4.nube.json'));
    writeFileSync(v(), 'segunda versión');
    guardarVideos([v()], opciones());
    expect(nube.size).toBe(2);
    traerVideo(join(dir, 'viejo.mp4'), { traer });
    expect(readFileSync(join(dir, 'viejo.mp4'), 'utf8')).toBe('video aprobado');
  });

  it('el turno trae sus piezas y sus cortes, no las reservas ni otra pieza del día', () => {
    const p = ['/public/redes/v/2026-12-28.mp4', '/public/redes/v/2026-12-28.*.mp4', '/public/redes/v/reserva-*.mp4'];
    const si = (x: string) => delTurno(p, `public/redes/v/${x}.mp4`);
    expect([si('2026-12-28'), si('2026-12-28.tiktok'), si('2026-12-28-2'), si('reserva-pizza')]).toEqual([true, true, false, false]);
  });
});
