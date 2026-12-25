// Portada con una palabra muy larga (25/12/2026): «Transbordador» se salía del cuadro en la placa tipográfica, el dibujo
// fallaba y ninguna pieza de esa tanda pasaba a la cola.
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { GRILLA, portadaBuffer } from '../../scripts/social/portada.mjs';

const pieza = (variante: string, familia: string) => ({
  date: '2026-12-27',
  publishAt: '08:00',
  portada: { familia, variante },
  slides: [{ kind: 'cover', title: 'El Puente Transbordador en números', subtitle: 'La Boca' }],
  _sinFoto: true,
});

describe('portada con una palabra larga', () => {
  it.each([['tipo-naranja', 'B'], ['tipo-papel', 'B'], ['contraste', 'C']])('%s: el gancho entra en la grilla', async (variante, familia) => {
    const buf = await portadaBuffer(pieza(variante, familia));
    const { width, height } = await sharp(buf).metadata();
    expect([width, height]).toEqual([GRILLA.w, GRILLA.h]);
    // A la derecha de la grilla, a la altura del gancho, no hay letras: un solo color.
    const x = GRILLA.x + GRILLA.ancho + 8;
    const { channels } = await sharp(await sharp(buf).extract({ left: x, top: 950, width: GRILLA.w - x, height: 400 }).png().toBuffer()).stats();
    for (const c of channels) expect(c.stdev).toBeLessThan(3);
  });
});
