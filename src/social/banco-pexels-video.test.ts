import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { argsCuadro, bancoCuadros, cuadro, cuadrosAptos } from '../../scripts/social/banco-pexels-video.mjs';
import { PLACES } from '../places/places';

type Cuadro = { id: string; video: number; t: number; archivo: string; ancho: number; alto: number; vertical: boolean; tema: string; lugar: string | null; apto: boolean };

// Cuadros de videos de Pexels (dueño 21/12/2026): miradas a mano, en alta, sin imágenes en el repo.
describe('banco de cuadros de videos de Pexels', () => {
  const medios: Cuadro[] = bancoCuadros();

  it('cada cuadro es de videos.pexels.com, en alta y con tema', () => {
    expect(medios.length).toBeGreaterThan(0);
    for (const m of medios) {
      expect(m.id).toBe(`pexelsv-${m.video}-${m.t}`);
      expect(m.archivo.startsWith(`https://videos.pexels.com/video-files/${m.video}/`)).toBe(true);
      expect(Math.min(m.ancho, m.alto)).toBeGreaterThanOrEqual(1080);
      expect(m.tema.length).toBeGreaterThan(3);
    }
  });

  it('sin ids repetidos y con lugares que existen en el sitio', () => {
    expect(new Set(medios.map((m) => m.id)).size).toBe(medios.length);
    const ids = new Set(PLACES.map((p) => p.id));
    for (const m of medios) if (m.lugar) expect(ids.has(m.lugar)).toBe(true);
  });

  it('frena un cuadro que no está o que apunta a otro sitio', () => {
    expect(() => cuadro('pexelsv-1-1', [])).toThrow(/no está mirado/);
    const malo = { id: 'x', apto: true, t: 1, archivo: 'https://otro.com/v.mp4' };
    expect(() => cuadro('x', [malo])).toThrow(/no permitido/);
  });

  it('ffmpeg lee solo el segundo pedido y saca un cuadro', () => {
    const m = cuadrosAptos()[0];
    const a = argsCuadro(m, 'x.jpg');
    expect(a.slice(a.indexOf('-ss'), a.indexOf('-ss') + 2)).toEqual(['-ss', String(m.t)]);
    expect(a).toContain('-frames:v');
  });
});
