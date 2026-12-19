import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo .mjs sin tipos
import { MIN_BITRATE, VIDEO_QUALITY, qualityProblems, videoProblems } from '../../scripts/social/calidad.mjs';
// @ts-expect-error módulo .mjs sin tipos
import { MAX_UPSCALE, MOTION_ZOOM, commonsIndex, photoId, upscaleFor } from '../../scripts/social/fotos-hd.mjs';
// @ts-expect-error módulo .mjs sin tipos
import { guionDe, needsVideo } from '../../scripts/social/video.mjs';
// @ts-expect-error módulo .mjs sin tipos
import { sirveLaVersion } from '../../scripts/social/publish.mjs';
// @ts-expect-error módulo .mjs sin tipos
import { ZONAS_VERSION } from '../../scripts/social/zonas-seguras.mjs';

const okVideo = { version: VIDEO_QUALITY, zonas: ZONAS_VERSION, width: 1080, height: 1920, bitrate: MIN_BITRATE * 2 };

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
    expect(videoProblems({ ...okVideo, bitrate: 150_000 }).join()).toMatch(/comprimido/);
  });
  it('RED-14: un reel que pide voz y salió sin voz no se publica; con voz o sin pedirla, sí', () => {
    const conVoz = { ...reel, voz: { texto: 'hola' } };
    expect(qualityProblems('d', conVoz, fixture({ video: { ...okVideo, voz: null } })).join()).toMatch(/sin voz/);
    expect(qualityProblems('d', conVoz, fixture({ video: { ...okVideo, voz: 'Elena' } }))).toEqual([]);
    expect(qualityProblems('d', reel, fixture({ video: { ...okVideo, voz: null } }))).toEqual([]);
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
  it('si la pieza sumó voz o cambió el guion después de armar el video, se rearma (dueño, 07/12/2026)', () => {
    const conVoz = { ...reel, voz: { bloques: ['¿Lunes libre? Tres planes.'] } };
    // Video armado sin voz y la pieza ahora pide voz.
    expect(needsVideo(conVoz, fixture({ video: { ...okVideo, voz: null } }), 'd')).toBe(true);
    // Video con la huella de este guion: no se toca; con la huella de otro guion: se rearma.
    expect(needsVideo(conVoz, fixture({ video: { ...okVideo, voz: 'es-AR-ElenaNeural', guion: guionDe(conVoz) } }), 'd')).toBe(false);
    expect(needsVideo(conVoz, fixture({ video: { ...okVideo, voz: 'es-AR-ElenaNeural', guion: guionDe(reel) } }), 'd')).toBe(true);
    // Sellos viejos sin huella y sin voz pedida: no se rearman (no se rehacen videos ya publicados).
    expect(needsVideo(reel, fixture({ video: { ...okVideo, voz: null } }), 'd')).toBe(false);
  });
  it('antes de publicar espera que el sitio sirva el video nuevo, no el viejo con el mismo nombre', () => {
    const r = (len: string | null, ok = true) => ({ ok, headers: { get: () => len } });
    expect(sirveLaVersion(r('5000'), 5000)).toBe(true);
    expect(sirveLaVersion(r('4000'), 5000)).toBe(false);
    expect(sirveLaVersion(r(null), 5000)).toBe(true);
    expect(sirveLaVersion(r('5000', false), 5000)).toBe(false);
    expect(sirveLaVersion(r('1'), undefined)).toBe(true);
  });
});
