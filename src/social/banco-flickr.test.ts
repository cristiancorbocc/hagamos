import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { bancoFlickr, flickrAptas, fotoDeFlickr, LICENCIAS_FLICKR } from '../../scripts/social/banco-flickr.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { BANCO_COVERR_VIDEO, bancoCuadros, cuadro } from '../../scripts/social/banco-pexels-video.mjs';
// @ts-expect-error módulo JS de los moldes sin tipos
import { creditoDe, creditoPlano } from '../../remotion/moldes/herramientas/auto-pieza.mjs';
import { PLACES } from '../places/places';

type Foto = { flickr: string; archivo: string; pagina: string; autor: string; licencia: string; ancho: number; alto: number; vertical: boolean; tema: string; lugar: string | null; apto: boolean };
const ids = new Set(PLACES.map((p) => p.id));

// Flickr con licencia libre y Coverr (dueño 21/12/2026: «Sí, arrancá»): elegidas a mano, en alta y con crédito.
describe('banco de fotos de Flickr', () => {
  const medios: Foto[] = bancoFlickr();

  it('cada foto tiene autor, licencia libre, página y archivo en alta', () => {
    expect(medios.length).toBeGreaterThan(100);
    for (const m of medios) {
      expect(m.licencia).toMatch(LICENCIAS_FLICKR);
      expect(m.autor.trim().length).toBeGreaterThan(0);
      expect(m.pagina).toMatch(new RegExp(`^https://www\\.flickr\\.com/photos/[^/]+/${m.flickr}/$`));
      expect(m.archivo).toMatch(new RegExp(`^https://live\\.staticflickr\\.com/\\d+/${m.flickr}_[0-9a-f]+_[a-z0-9]+\\.(jpg|png)$`));
      expect(Math.min(m.ancho, m.alto)).toBeGreaterThanOrEqual(1080);
      expect(m.vertical).toBe(m.alto > m.ancho);
      expect(m.tema.length).toBeGreaterThan(3);
      if (m.lugar) expect(ids.has(m.lugar)).toBe(true);
    }
    expect(new Set(medios.map((m) => m.flickr)).size).toBe(medios.length);
  });

  it('frena una foto que no está, sin autor, con otra licencia o de otro sitio', () => {
    const ok = flickrAptas()[0];
    expect(fotoDeFlickr(ok.flickr)).toEqual(ok);
    expect(() => fotoDeFlickr('1', [])).toThrow(/no está mirada/);
    expect(() => fotoDeFlickr('1', [{ ...ok, flickr: '1', autor: '' }])).toThrow(/sin autor/);
    expect(() => fotoDeFlickr('1', [{ ...ok, flickr: '1', licencia: 'CC BY-NC 2.0' }])).toThrow(/licencia no apta/);
    expect(() => fotoDeFlickr('1', [{ ...ok, flickr: '1', archivo: 'https://otro.com/a.jpg' }])).toThrow(/no permitido/);
  });

  it('el crédito dice autor, Flickr y licencia', () => {
    const f = { fuente: 'Flickr', autor: 'Beatrice Murch', lic: 'CC BY 2.0' };
    expect(creditoPlano(f)).toBe('Foto: Beatrice Murch / Flickr, CC BY 2.0');
    expect(creditoDe(f)).toBe('Beatrice Murch, CC BY 2.0');
  });
});

describe('cuadros de videos de Coverr', () => {
  it('son de cdn.coverr.co, en alta, con tema y lugar que existe', () => {
    const medios = bancoCuadros(BANCO_COVERR_VIDEO);
    expect(medios.length).toBeGreaterThan(0);
    for (const m of medios) {
      expect(cuadro(m.id).archivo).toBe(`https://cdn.coverr.co/videos/coverr-${m.video}/1080p.mp4`);
      expect(m.archivo).not.toMatch(/ai-generation/);
      expect(Math.min(m.ancho, m.alto)).toBeGreaterThanOrEqual(1080);
      if (m.lugar) expect(ids.has(m.lugar)).toBe(true);
    }
    expect(creditoPlano({ fuente: 'Coverr' })).toBe('Foto: Coverr');
  });
});
