// Piezas del dueño (11/12/2026): un video hecho afuera del robot sale solo con su aprobación ("piezaDelDueno"), con su
// texto tal cual, y en YouTube puede ir como video normal 16:9 ("que suba todo a YouTube, no solamente Shorts").
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { esPiezaDelDueno, validatePost } from '../../scripts/social/validate.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { youtubeText } from '../../scripts/social/captions.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { ytArchivo, ytNormal, ytUrl } from '../../scripts/social/publish.mjs';

const pieza = {
  date: '2026-12-11',
  publishAt: '19:00',
  pillar: 'Presentación',
  link: 'https://www.chehagamos.com/',
  music: 'ninguna',
  sources: ['public/redes/v/presentacion-9x16.mp4'],
  piezaDelDueno: { aprobada: '2026-12-11', que: 'Video de presentación' },
  slides: [{ kind: 'cover', title: 'Qué hacer hoy' }, { kind: 'closing', title: 'Gratis' }],
  instagram: { format: 'reel', caption: 'Che, hagamos: qué hacer en Buenos Aires hoy.' },
  youtube: { formato: 'normal', video: 'public/redes/v/presentacion-16x9.mp4', title: 'Che, hagamos: qué hacer en Buenos Aires hoy', description: 'https://www.chehagamos.com' },
};

describe('piezas del dueño', () => {
  it('sin la aprobación no hay excepción', () => {
    expect(esPiezaDelDueno(pieza)).toBe(true);
    expect(esPiezaDelDueno({ ...pieza, piezaDelDueno: undefined })).toBe(false);
    expect(esPiezaDelDueno({ ...pieza, piezaDelDueno: { aprobada: 'ayer', que: 'x' } })).toBe(false);
  });
  it('salta las reglas editoriales pero no las de verdad', () => {
    expect(validatePost(pieza, { sinAgenda: true, hoy: '2026-12-11' })).toEqual([]);
    expect(validatePost({ ...pieza, link: 'https://otro.com/' }, { sinAgenda: true, hoy: '2026-12-11' }).join()).toMatch(/link/);
    expect(validatePost({ ...pieza, sources: [] }, { sinAgenda: true, hoy: '2026-12-11' }).join()).toMatch(/sources/);
    expect(validatePost({ ...pieza, instagram: { format: 'reel', caption: 'Bajate la app' } }, { sinAgenda: true, hoy: '2026-12-11' }).join()).toMatch(/app/);
  });
  it('YouTube normal: el 16:9, sin #Shorts, con el texto tal cual y link de video normal', () => {
    expect(ytNormal(pieza)).toBe(true);
    expect(ytArchivo(pieza, 'public/redes/v/2026-12-11-9.mp4')).toBe('public/redes/v/presentacion-16x9.mp4');
    expect(youtubeText(pieza)).toEqual({ title: 'Che, hagamos: qué hacer en Buenos Aires hoy', description: 'https://www.chehagamos.com' });
    expect(ytUrl(pieza, 'abc')).toBe('https://www.youtube.com/watch?v=abc');
  });
  it('sin piezaDelDueno sigue siendo Short', () => {
    const comun = { ...pieza, piezaDelDueno: undefined };
    expect(ytNormal(comun)).toBe(false);
    expect(ytArchivo(comun, 'public/redes/v/x.mp4')).toBe('public/redes/v/x.mp4');
    expect(youtubeText(comun).title).toMatch(/#Shorts$/);
  });
});
