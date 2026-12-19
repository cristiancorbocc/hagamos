// Efectos de sonido sintetizados (propios, sin licencias): golpe, subida, tic de proyector, barrido y sello.
import { writeFileSync } from 'node:fs';
const SR = 48000;
const wav = (name, data) => {
  const n = data.length, b = Buffer.alloc(44 + n * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20);
  b.writeUInt16LE(1, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34);
  b.write('data', 36); b.writeUInt32LE(n * 2, 40);
  let peak = 0; for (const v of data) peak = Math.max(peak, Math.abs(v));
  data.forEach((v, i) => b.writeInt16LE(Math.round((v / (peak || 1)) * 0.89 * 32767), 44 + i * 2));
  writeFileSync(`${process.argv[2]}/${name}.wav`, b);
};
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
const len = (s) => Math.round(s * SR);

// Golpe: bombo grave con caída de tono + ruido corto + cola.
{ const n = len(1.4), d = new Float32Array(n); let ph = 0, lp = 0;
  for (let i = 0; i < n; i++) { const t = i / SR; const f = 38 + 110 * Math.exp(-t * 18); ph += (2 * Math.PI * f) / SR;
    const body = Math.sin(ph) * Math.exp(-t * 3.2); lp += 0.08 * (rnd() - lp); const crack = rnd() * Math.exp(-t * 40) * 0.6 + lp * Math.exp(-t * 6) * 0.8;
    d[i] = Math.tanh((body * 1.3 + crack) * 1.6); }
  wav('golpe', d); }
// Subida: ruido filtrado que se abre + tono que sube, termina en seco.
{ const n = len(1.1), d = new Float32Array(n); let lp = 0, ph = 0;
  for (let i = 0; i < n; i++) { const t = i / SR, p = t / 1.1; const a = 0.01 + 0.5 * p * p; lp += a * (rnd() - lp); ph += (2 * Math.PI * (180 + 1400 * p * p)) / SR;
    d[i] = (lp * 0.9 + Math.sin(ph) * 0.25) * p * p; }
  wav('subida', d); }
// Tic de proyector.
{ const n = len(0.08), d = new Float32Array(n);
  for (let i = 0; i < n; i++) { const t = i / SR; d[i] = (rnd() * 0.7 + Math.sin(2 * Math.PI * 2400 * t) * 0.5) * Math.exp(-t * 90); }
  wav('tic', d); }
// Barrido (whoosh) con paneo de tono.
{ const n = len(0.55), d = new Float32Array(n); let lp = 0;
  for (let i = 0; i < n; i++) { const t = i / SR, p = t / 0.55; const env = Math.sin(Math.PI * p) ** 2; const a = 0.03 + 0.25 * Math.sin(Math.PI * p);
    lp += a * (rnd() - lp); d[i] = lp * env; }
  wav('barrido', d); }
// Sello: golpe seco medio.
{ const n = len(0.35), d = new Float32Array(n); let ph = 0;
  for (let i = 0; i < n; i++) { const t = i / SR; ph += (2 * Math.PI * (90 + 160 * Math.exp(-t * 30))) / SR;
    d[i] = Math.tanh((Math.sin(ph) * Math.exp(-t * 14) + rnd() * Math.exp(-t * 55) * 0.8) * 2); }
  wav('sello', d); }
// Proyector: traqueteo de fondo para el comienzo.
{ const n = len(1.0), d = new Float32Array(n);
  for (let i = 0; i < n; i++) { const t = i / SR; const fase = (t * 24) % 1; d[i] = rnd() * Math.exp(-fase * 60) * 0.6 + rnd() * 0.04; }
  wav('proyector', d); }
console.log('ok');
