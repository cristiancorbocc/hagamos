// Portada en Facebook y YouTube con reintento (dueño, 01/01/2027).
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
// @ts-expect-error módulo .mjs sin tipos
import { HORAS, INTENTOS, faltaPortada, fbPortada, repasarPortadas } from '../../scripts/social/portadas-red.mjs';
// @ts-expect-error módulo .mjs sin tipos
import { ytMiniatura } from '../../scripts/social/publish.mjs';

const ahora = Date.parse('2027-01-01T15:00:00Z');
const at = '2027-01-01T11:00:00Z';

describe('faltaPortada', () => {
  it('pide la portada solo si quedó en false, hace poco y con intentos', () => {
    expect(faltaPortada({ facebook: { id: '1', at, portada: false }, youtube: { id: '2', at, portada: false } }, ahora)).toEqual(['facebook', 'youtube']);
    expect(faltaPortada({ facebook: { id: '1', at }, youtube: { id: '2', at, portada: true } }, ahora)).toEqual([]);
    expect(faltaPortada({ facebook: { omitido: 'x', at, portada: false } }, ahora)).toEqual([]);
    expect(faltaPortada({ facebook: { id: '1', at, portada: false, portadaIntentos: INTENTOS } }, ahora)).toEqual([]);
    expect(faltaPortada({ facebook: { id: '1', at, portada: false } }, Date.parse(at) + (HORAS + 1) * 3_600_000)).toEqual([]);
  });
});

describe('repasarPortadas', () => {
  const armar = () => {
    const dir = mkdtempSync(join(tmpdir(), 'portadas-'));
    const jpg = join(dir, 'p.jpg');
    writeFileSync(jpg, 'x');
    writeFileSync(join(dir, 'a.json'), JSON.stringify({ tiktok: { publish_id: 't' }, facebook: { id: '1', at, portada: false }, youtube: { id: '2', at, portada: false, portadaError: 'viejo' } }));
    writeFileSync(join(dir, 'roto.json'), '{');
    return { dir, archivoDe: () => jpg, guardar: (s: string, r: unknown) => writeFileSync(join(dir, `${s}.json`), JSON.stringify(r)), leer: () => JSON.parse(readFileSync(join(dir, 'a.json'), 'utf8')) };
  };
  it('anota la que salió y el motivo de la que falló, sin tocar el resto', async () => {
    const t = armar();
    const hechos = await repasarPortadas({ ...t, ahora, subir: { facebook: async () => { throw new Error('sin permiso'); }, youtube: async () => {} } });
    expect(hechos.map((h: { red: string; ok: boolean }) => [h.red, h.ok])).toEqual([['facebook', false], ['youtube', true]]);
    expect(t.leer()).toEqual({ tiktok: { publish_id: 't' }, facebook: { id: '1', at, portada: false, portadaIntentos: 1, portadaError: 'sin permiso' }, youtube: { id: '2', at, portada: true, portadaIntentos: 1 } });
  });
  it('sin credenciales no gasta intentos', async () => {
    const t = armar();
    expect(await repasarPortadas({ ...t, ahora, subir: { facebook: null, youtube: null } })).toEqual([]);
    expect(t.leer().facebook.portadaIntentos).toBeUndefined();
  });
});

describe('fbPortada', () => {
  const jpg = join(mkdtempSync(join(tmpdir(), 'portada-')), 'p.jpg');
  writeFileSync(jpg, 'x');
  it('manda la imagen como miniatura elegida', async () => {
    const pedir = vi.fn<(url: string, opts: RequestInit) => Promise<Response>>(async () => new Response('{"success":true}'));
    await fbPortada('123', jpg, 'tok', pedir as unknown as typeof fetch);
    const [url, opts] = pedir.mock.calls[0]!;
    expect(url).toMatch(/\/123\/thumbnails$/);
    expect((opts.body as FormData).get('is_preferred')).toBe('true');
    expect((opts.body as FormData).get('source')).toBeInstanceOf(Blob);
  });
  it('si Facebook la rechaza, dice el motivo', async () => {
    const pedir = async () => new Response('{"error":{"message":"(#200) falta permiso","code":200}}', { status: 403 });
    await expect(fbPortada('123', jpg, 'tok', pedir as unknown as typeof fetch)).rejects.toThrow('falta permiso');
  });
});

describe('ytMiniatura', () => {
  it('el Short usa la portada de la grilla y el largo, la suya', () => {
    expect(ytMiniatura({}, 'x')).toBe('public/redes/p/x/portada.jpg');
    const largo = { piezaDelDueno: {}, youtube: { formato: 'normal', video: 'content/youtube/a.mp4', miniatura: 'content/youtube/a.jpg' } };
    expect(ytMiniatura(largo, 'x')).toBe('content/youtube/a.jpg');
    expect(ytMiniatura({ ...largo, youtube: { ...largo.youtube, miniatura: undefined } }, 'x')).toBeNull();
  });
});
