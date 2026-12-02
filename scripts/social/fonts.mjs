// Archivo (licencia OFL) en TTF para dibujar las placas con sharp/Pango.
// @fontsource trae WOFF 1.0: es un TTF con las tablas comprimidas con zlib, así que se reconstruye sin dependencias.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { inflateSync } from 'node:zlib';

export function woffToTtf(woff) {
  if (woff.readUInt32BE(0) !== 0x774f4646) throw new Error('No es WOFF 1.0');
  const flavor = woff.readUInt32BE(4);
  const numTables = woff.readUInt16BE(12);
  const tables = [];
  for (let i = 0; i < numTables; i++) {
    const o = 44 + i * 20;
    const [tag, offset, compLength, origLength, checksum] = [
      woff.readUInt32BE(o),
      woff.readUInt32BE(o + 4),
      woff.readUInt32BE(o + 8),
      woff.readUInt32BE(o + 12),
      woff.readUInt32BE(o + 16),
    ];
    const raw = woff.subarray(offset, offset + compLength);
    tables.push({ tag, checksum, data: compLength < origLength ? inflateSync(raw) : Buffer.from(raw) });
  }
  let entrySelector = 0;
  while (2 ** (entrySelector + 1) <= numTables) entrySelector++;
  const searchRange = 2 ** entrySelector * 16;
  const header = Buffer.alloc(12 + numTables * 16);
  header.writeUInt32BE(flavor, 0);
  header.writeUInt16BE(numTables, 4);
  header.writeUInt16BE(searchRange, 6);
  header.writeUInt16BE(entrySelector, 8);
  header.writeUInt16BE(numTables * 16 - searchRange, 10);
  let offset = header.length;
  const bodies = [];
  tables.forEach((t, i) => {
    const o = 12 + i * 16;
    header.writeUInt32BE(t.tag, o);
    header.writeUInt32BE(t.checksum, o + 4);
    header.writeUInt32BE(offset, o + 8);
    header.writeUInt32BE(t.data.length, o + 12);
    const padded = Buffer.alloc(Math.ceil(t.data.length / 4) * 4);
    t.data.copy(padded);
    bodies.push(padded);
    offset += padded.length;
  });
  return Buffer.concat([header, ...bodies]);
}

/** Ruta a un TTF de Archivo del peso pedido (se arma una vez por máquina). */
export function archivoTtf(weight = 800) {
  const dir = join(tmpdir(), 'che-hagamos-fonts');
  const out = join(dir, `archivo-${weight}.ttf`);
  if (!existsSync(out)) {
    mkdirSync(dir, { recursive: true });
    const src = `node_modules/@fontsource/archivo/files/archivo-latin-${weight}-normal.woff`;
    writeFileSync(out, woffToTtf(readFileSync(src)));
  }
  return out;
}
