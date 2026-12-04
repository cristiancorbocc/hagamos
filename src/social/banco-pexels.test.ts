import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { aptas, bancoPexels, fotoPexels, fotosDe, pexelsUrl } from '../../scripts/social/banco-pexels.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { checkUrl } from '../../scripts/lib/media-safety.mjs';
import { PLACES } from '../places/places';

type Medio = { id: string; pexels: number; tema: string; lugar: string | null; vertical: boolean; licencia: string; apto: boolean; revisado: string };

describe('banco de fotos de Pexels', () => {
  const medios: Medio[] = bancoPexels();

  it('cada foto fue mirada, tiene tema, licencia sin atribución y no se repite', () => {
    expect(medios.length).toBeGreaterThan(50);
    const ids = new Set<number>();
    for (const m of medios) {
      expect(m.id).toBe(`pexels-${m.pexels}`);
      expect(m.tema.length).toBeGreaterThan(3);
      expect(m.licencia).toMatch(/sin atribución/);
      expect(m.revisado).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(ids.has(m.pexels)).toBe(false);
      ids.add(m.pexels);
    }
  });

  it('el lugar, si está, es un lugar real del sitio', () => {
    const lugares = new Set(PLACES.map((p) => p.id));
    for (const m of medios.filter((x) => x.lugar)) expect(lugares.has(m.lugar!)).toBe(true);
    expect(fotosDe('teatro-colon', aptas(medios)).length).toBeGreaterThan(3);
  });

  it('pide la foto en alta por el lado largo y solo a images.pexels.com', () => {
    const v = new URL(pexelsUrl(33126408, true));
    expect(v.hostname).toBe('images.pexels.com');
    expect(v.searchParams.get('h')).toBe('2400');
    expect(new URL(pexelsUrl(1, false)).searchParams.get('w')).toBe('2400');
    expect(() => checkUrl(pexelsUrl(33126408))).not.toThrow();
    expect(() => pexelsUrl('../x')).toThrow();
  });

  it('baja con la descarga segura y no vuelve a bajar lo que ya tiene', async () => {
    const pedidos: string[] = [];
    const download = async (url: string) => (pedidos.push(url), { buf: Buffer.from('jpg') });
    const dir = `.cache/test-pexels-${Date.now()}`;
    const m = { pexels: 123, vertical: true };
    await fotoPexels(m, { dir, download });
    await fotoPexels(m, { dir, download });
    expect(pedidos).toHaveLength(1);
  });
});
