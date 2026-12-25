// Videos rotos (25/12/2026): el TikTok de las 15:30 no salió porque su corte se había subido cortado.
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { mp4Sano, problemaDeMp4, problemasDeArchivo, videosRotos } from '../../scripts/social/mp4-sano.mjs';

const caja = (tipo: string, datos = 8) => {
  const b = Buffer.alloc(8 + datos);
  b.writeUInt32BE(8 + datos, 0);
  b.write(tipo, 4, 'latin1');
  return b;
};
const sano = Buffer.concat([caja('ftyp'), caja('moov', 40), caja('mdat', 200)]);
const dir = () => mkdtempSync(join(tmpdir(), 'mp4-'));
const archivo = (b: Buffer) => {
  const f = join(dir(), 'v.mp4');
  writeFileSync(f, b);
  return f;
};

describe('videos rotos', () => {
  it('un MP4 entero pasa, con el índice adelante o atrás', () => {
    expect(problemaDeMp4(archivo(sano))).toBeNull();
    expect(problemaDeMp4(archivo(Buffer.concat([caja('ftyp'), caja('mdat', 200), caja('moov', 40)])))).toBeNull();
  });

  it('frena el que quedó cortado (el caso del 25/12: sin moov)', () => {
    const abierto = caja('mdat', 200);
    abierto.writeUInt32BE(0, 0); // ffmpeg interrumpido: mdat sin cerrar
    expect(problemaDeMp4(archivo(Buffer.concat([caja('ftyp'), abierto])))).toMatch(/cortado/);
    expect(problemaDeMp4(archivo(Buffer.concat([caja('ftyp'), caja('mdat', 200)])))).toMatch(/índice/);
    expect(problemaDeMp4(archivo(sano.subarray(0, sano.length - 50)))).toMatch(/cortado/);
  });

  it('frena un archivo vacío o que no es video', () => {
    expect(problemaDeMp4(archivo(Buffer.alloc(0)))).not.toBeNull();
    expect(problemaDeMp4(archivo(Buffer.from('<!doctype html><title>404</title>')))).toMatch(/no es un MP4/);
  });

  it('dice qué corte de la pieza está roto y no se queja de lo que falta', () => {
    const root = dir();
    mkdirSync(join(root, 'redes/v'), { recursive: true });
    writeFileSync(join(root, 'redes/v/2026-12-25-6.mp4'), sano);
    writeFileSync(join(root, 'redes/v/2026-12-25-6.tiktok.mp4'), sano.subarray(0, 60));
    expect(videosRotos('2026-12-25-6', { root }).map((r: { corte: string }) => r.corte)).toEqual(['tiktok']);
    expect(problemasDeArchivo('2026-12-25-6', { root })[0]).toMatch(/2026-12-25-6\.tiktok\.mp4 está cortado/);
    expect(videosRotos('2026-12-25-7', { root })).toEqual([]);
    expect(mp4Sano(join(root, 'no-esta.mp4'))).toBe(false);
  });
});
