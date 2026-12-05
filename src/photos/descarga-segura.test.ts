import { existsSync, readFileSync, rmSync } from 'node:fs';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { descargar, dhash } from '../../scripts/lib/descarga-segura.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { checkUrl } from '../../scripts/lib/media-safety.mjs';

const foto = (w: number, h: number) =>
  sharp({ create: { width: w, height: h, channels: 3, background: '#c33' } })
    .composite([{ input: Buffer.from(`<svg width="${w}" height="${h}"><rect width="${w / 2}" height="${h}" fill="#126"/></svg>`) }])
    .withMetadata({ exif: { IFD0: { Copyright: 'x' } } })
    .jpeg()
    .toBuffer();

describe('descarga segura para scripts de otros lenguajes (fetch_ba_images.py)', () => {
  const dir = `.cache/test-descarga-${Date.now()}`;

  it('guarda la foto sin metadatos y devuelve medidas y huella', async () => {
    const buf = await foto(1600, 1000);
    const r = await descargar('https://live.staticflickr.com/1/2_x_k.jpg', `${dir}/a.jpg`, { minAncho: 1200, horizontal: true, download: async () => ({ buf }) });
    expect(r).toMatchObject({ ok: true, ancho: 1600, alto: 1000 });
    expect(r.dhash).toMatch(/^[0-9a-f]{16}$/);
    expect((await sharp(readFileSync(`${dir}/a.jpg`)).metadata()).exif).toBeUndefined();
    // La misma foto achicada da la misma huella: así no se baja dos veces desde dos bancos.
    expect(await dhash(await sharp(buf).resize(800).toBuffer())).toBe(r.dhash);
    rmSync(dir, { recursive: true, force: true });
  });

  it('rechaza fotos chicas o verticales', async () => {
    const chica = await foto(900, 600);
    await expect(descargar('https://x', `${dir}/b.jpg`, { minAncho: 1200, download: async () => ({ buf: chica }) })).rejects.toThrow(/muy chica/);
    const vertical = await foto(1300, 2000);
    await expect(descargar('https://x', `${dir}/c.jpg`, { minAncho: 1200, horizontal: true, download: async () => ({ buf: vertical }) })).rejects.toThrow(/horizontal/);
    expect(existsSync(`${dir}/b.jpg`) || existsSync(`${dir}/c.jpg`)).toBe(false);
  });

  it('Flickr y Unsplash están permitidos; cualquier otro dominio no', () => {
    expect(checkUrl('https://live.staticflickr.com/65535/1_a_k.jpg')).toBeNull();
    expect(checkUrl('https://images.unsplash.com/photo-1?w=2400')).toBeNull();
    expect(checkUrl('https://evil.example.com/x.jpg')).toMatch(/dominio/);
  });
});
