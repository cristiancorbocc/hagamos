import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
// El registro real de podas (content/social) cambia cada noche: los tests no dependen de él (13/12/2026).
vi.mock('../../scripts/social/podar-medios.mjs', async (orig) => ({ ...(await orig()), estaPodada: () => false }));

// @ts-expect-error módulo JS de scripts sin tipos
import { guionPlacas, placasAlDia, videoProblems, VIDEO_QUALITY } from '../../scripts/social/calidad.mjs';

const slides = (n: number) => Array.from({ length: n }, (_, i) => ({ kind: 'item', title: `Placa ${i + 1}` }));

function carpeta(placas: number, sello?: object) {
  const root = mkdtempSync(join(tmpdir(), 'placas-'));
  const dir = join(root, 'redes/p/2026-12-09-2');
  mkdirSync(dir, { recursive: true });
  for (let i = 1; i <= placas; i++) writeFileSync(join(dir, `${String(i).padStart(2, '0')}.jpg`), '');
  if (sello) writeFileSync(join(dir, 'calidad.json'), JSON.stringify(sello));
  return root;
}

describe('Placas al día con el guion (08/12/2026: pieza de 5 placas con 2 dibujadas y voz cortada)', () => {
  it('con huella: coincide solo si el guion no cambió', () => {
    const post = { slides: slides(5), estilo: 'noche' };
    expect(placasAlDia('2026-12-09-2', post, carpeta(5, { guion: guionPlacas(post.slides, 'noche') }))).toBe(true);
    expect(placasAlDia('2026-12-09-2', post, carpeta(5, { guion: guionPlacas(slides(2), 'noche') }))).toBe(false);
  });
  it('sin huella (sellos viejos): cuenta las placas; sin 01.jpg nunca está al día', () => {
    expect(placasAlDia('2026-12-09-2', { slides: slides(5) }, carpeta(2, { fotos: [] }))).toBe(false);
    expect(placasAlDia('2026-12-09-2', { slides: slides(2) }, carpeta(2, { fotos: [] }))).toBe(true);
    expect(placasAlDia('2026-12-09-2', { slides: slides(2) }, carpeta(0))).toBe(false);
  });
  it('un video con la voz cortada no pasa el control', () => {
    const ok = { version: VIDEO_QUALITY, width: 1080, height: 1920, bitrate: 600_000 };
    expect(videoProblems(ok)).toEqual([]);
    expect(videoProblems({ ...ok, vozCortada: true })).toContain('la voz no entra entera en el video');
  });
});
