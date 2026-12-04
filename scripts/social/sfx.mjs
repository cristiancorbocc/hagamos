// Efectos de sonido propios (Fase 1 del director creativo, 04/12/2026): "pop" para el gancho y "whoosh" para los
// cambios de plan. Se generan por código (sin licencias ni créditos) y quedan en assets/sfx/ como WAV mono 44,1 kHz.
//   node scripts/social/sfx.mjs
import { mkdirSync, writeFileSync } from 'node:fs';

export const SFX_DIR = 'assets/sfx';
export const SFX = { pop: `${SFX_DIR}/pop.wav`, whoosh: `${SFX_DIR}/whoosh.wav` };
const RATE = 44100;

/** WAV PCM de 16 bits, mono. */
export function wav(samples, rate = RATE) {
  const buf = Buffer.alloc(44 + samples.length * 2);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + samples.length * 2, 4);
  buf.write('WAVEfmt ', 8);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(rate, 24);
  buf.writeUInt32LE(rate * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(samples.length * 2, 40);
  samples.forEach((s, i) => buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, s)) * 32767), 44 + i * 2));
  return buf;
}

/** Pop: seno corto que cae de 900 a 300 Hz en 90 ms, con ataque instantáneo y caída rápida. */
export function pop(rate = RATE) {
  const n = Math.round(rate * 0.09);
  let phase = 0;
  return Array.from({ length: n }, (_, i) => {
    const t = i / n;
    phase += (2 * Math.PI * (900 - 600 * t)) / rate;
    return 0.8 * Math.sin(phase) * Math.exp(-6 * t);
  });
}

/** Whoosh: ruido filtrado (pasabajos que se abre y se cierra) que crece y se apaga en 450 ms. Semilla fija. */
export function whoosh(rate = RATE) {
  const n = Math.round(rate * 0.45);
  let seed = 7;
  const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648) * 2 - 1;
  let y = 0;
  const raw = Array.from({ length: n }, (_, i) => {
    const t = i / n;
    const env = Math.sin(Math.PI * t) ** 2;
    const a = 0.02 + 0.25 * env; // el filtro se abre en el medio: suena a "fiuuu"
    y += a * (rnd() - y);
    return env * y;
  });
  const peak = Math.max(...raw.map(Math.abs)) || 1;
  return raw.map((s) => (0.8 * s) / peak);
}

if (process.argv[1]?.endsWith('sfx.mjs')) {
  mkdirSync(SFX_DIR, { recursive: true });
  writeFileSync(SFX.pop, wav(pop()));
  writeFileSync(SFX.whoosh, wav(whoosh()));
  console.log(`Listos: ${Object.values(SFX).join(', ')}`);
}
