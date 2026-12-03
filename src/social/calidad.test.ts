import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo .mjs sin tipos
import { MIN_BITRATE, VIDEO_QUALITY, qualityProblems, videoProblems } from '../../scripts/social/calidad.mjs';
// @ts-expect-error módulo .mjs sin tipos
import { MAX_UPSCALE, MOTION_ZOOM, commonsIndex, photoId, upscaleFor } from '../../scripts/social/fotos-hd.mjs';
// @ts-expect-error módulo .mjs sin tipos
import { needsVideo } from '../../scripts/social/video.mjs';

const okVideo = { version: VIDEO_QUALITY, width: 1080, height: 1920, bitrate: MIN_BITRATE * 2 };

function fixture({ fotos = [{ photo: '/lugares/x.webp', source: '3840×2560', upscale: 0.8 }], video = okVideo as object | null, placas = true } = {}) {
  const root = mkdtempSync(join(tmpdir(), 'calidad-'));
  mkdirSync(join(root, 'redes/p/d'), { recursive: true });
  mkdirSync(join(root, 'redes/v'), { recursive: true });
  if (placas) writeFileSync(join(root, 'redes/p/d/calidad.json'), JSON.stringify({ fotos, maxUpscale: MAX_UPSCALE }));
  if (video) {
    writeFileSync(join(root, 'redes/v/d.mp4'), '');
    writeFileSync(join(root, 'redes/v/d.calidad.json'), JSON.stringify(video));
  }
  return root;
}
const reel = { instagram: { format: 'reel' }, tiktok: { format: 'video' } };

describe('Fotos en alta para redes', () => {
  it('sabe de qué archivo de Commons sale cada foto del sitio', () => {
    expect(photoId('/lugares/feria-san-telmo.webp')).toBe('feria-san-telmo');
    expect(commonsIndex()['feria-san-telmo']).toMatch(/\.jpe?g$/i);
  });
  it('mide cuánto se estira una foto (la chica del sitio en un vertical se estira casi 5 veces)', () => {
    expect(upscaleFor(640, 400, 1080, 1920)).toBeCloseTo(4.8);
    expect(upscaleFor(3840, 2560, 1080, 1920, MOTION_ZOOM.pan)).toBeLessThan(MAX_UPSCALE);
  });
  it('el zoom de "adiviná" no pide más de lo que aguanta el fondo en alta', () => {
    expect(MOTION_ZOOM.reveal).toBeLessThanOrEqual(1.5);
  });
});

describe('Control de calidad antes de publicar', () => {
  it('deja salir una publicación con sello y fotos en alta', () => {
    expect(qualityProblems('d', reel, fixture())).toEqual([]);
  });
  it('frena si las placas no tienen sello (dibujadas con las fotos chicas)', () => {
    expect(qualityProblems('d', reel, fixture({ placas: false })).join()).toMatch(/sello/);
  });
  it('frena si alguna foto se estira de más', () => {
    const bad = fixture({ fotos: [{ photo: '/lugares/y.webp', source: '640×400', upscale: 2.4 }] });
    expect(qualityProblems('d', reel, bad).join()).toMatch(/pixelada/);
  });
  it('frena un video sin medir, de otra codificación, chico o comprimido de más', () => {
    expect(qualityProblems('d', reel, fixture({ video: null })).join()).toMatch(/video/);
    expect(videoProblems({ ...okVideo, version: 'v1' }).join()).toMatch(/vieja/);
    expect(videoProblems({ ...okVideo, width: 720, height: 1280 }).join()).toMatch(/1080×1920/);
    expect(videoProblems({ ...okVideo, bitrate: 900_000 }).join()).toMatch(/comprimido/);
  });
  it('un carrusel de fotos no necesita video', () => {
    expect(qualityProblems('d', { instagram: { format: 'carousel' }, tiktok: { format: 'photo' } }, fixture({ video: null }))).toEqual([]);
  });
  it('un video viejo (sin sello) se vuelve a armar antes de publicar', () => {
    const root = fixture({ video: null });
    writeFileSync(join(root, 'redes/v/d.mp4'), '');
    expect(needsVideo(reel, root, 'd')).toBe(true);
    expect(needsVideo(reel, fixture(), 'd')).toBe(false);
  });
});
