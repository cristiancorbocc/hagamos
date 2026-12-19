// Video aprobado (dueño, 14/12/2026): una pieza del dueño sale solo con el video exacto que se aprobó.
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { problemasDeVideo, sha256 } from '../../scripts/social/huella-video.mjs';

const pieza = { date: '2026-12-16', molde: 'marca', piezaDelDueno: { aprobada: '2026-12-14', que: 'comercial' } };

function armar(sello: Record<string, unknown>, contenido = 'video aprobado') {
  const root = mkdtempSync(join(tmpdir(), 'huella-'));
  mkdirSync(join(root, 'redes/v'), { recursive: true });
  writeFileSync(join(root, 'redes/v/2026-12-16-4.mp4'), contenido);
  writeFileSync(join(root, 'redes/v/2026-12-16-4.calidad.json'), JSON.stringify(sello));
  return root;
}

describe('huella del video aprobado', () => {
  it('pasa si el archivo es exactamente el aprobado', () => {
    const root = armar({});
    const ok = sha256(join(root, 'redes/v/2026-12-16-4.mp4'));
    const root2 = armar({ hechoAfuera: { aprobadoPor: 'dueño' }, sha256: ok });
    expect(problemasDeVideo('2026-12-16-4', pieza, { root: root2 })).toEqual([]);
  });

  it('frena si el robot pisó el video (el caso del puchero, 14/12)', () => {
    const root = armar({ hechoAfuera: { aprobadoPor: 'dueño' }, sha256: 'otra-huella' }, 'video viejo del puchero');
    expect(problemasDeVideo('2026-12-16-4', pieza, { root })[0]).toMatch(/no es el aprobado/);
  });

  it('con sello viejo sin huella, frena si la duración no coincide', () => {
    const root = armar({ hechoAfuera: { aprobadoPor: 'dueño' }, seconds: 26.3 });
    expect(problemasDeVideo('2026-12-16-4', pieza, { root, medir: () => ({ seconds: 19.3 }) })[0]).toMatch(/19.3 s/);
  });

  it('frena si el sello lo escribió el robot y no el dueño', () => {
    const root = armar({ seconds: 26.3 });
    expect(problemasDeVideo('2026-12-16-4', pieza, { root })[0]).toMatch(/lo armó el robot/);
  });

  it('no toca las piezas que no son del dueño', () => {
    expect(problemasDeVideo('2026-12-16-4', { date: '2026-12-16' }, { root: '/no/existe' })).toEqual([]);
  });

  it('YouTube horizontal: frena sin el sello medido (el manifiesto 16:9 que no salió a las 08:00, 15/12)', () => {
    const root = mkdtempSync(join(tmpdir(), 'huella-yt-'));
    const video = join(root, 'horizontal.mp4');
    writeFileSync(video, 'video 16:9');
    const yt = { ...pieza, youtube: { formato: 'normal', video, sha256: sha256(video) } };
    expect(problemasDeVideo('2026-12-15-9', yt, { root })[0]).toMatch(/falta el sello/);
    writeFileSync(join(root, 'horizontal.calidad.json'), JSON.stringify({ width: 1920, height: 1080 }));
    expect(problemasDeVideo('2026-12-15-9', yt, { root })).toEqual([]);
  });
});
