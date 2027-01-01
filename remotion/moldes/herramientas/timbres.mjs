// Timbres suaves para rotar los efectos de los moldes (dueño, 29/12/2026: menos bombo, «utilicemos otros recursos»). Sintetizados
// acá, propios y sin licencias, como los de sfx.mjs. Qué suena y cuándo lo decide src/directorEfectos.ts.
//   node remotion/moldes/herramientas/timbres.mjs remotion/moldes/base
import { writeFileSync } from 'node:fs';
const SR = 48000;
let seed = 11;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
const sen = (f, t) => Math.sin(2 * Math.PI * f * t);
const suave = (t, a = 0.002) => Math.min(1, t / a);

/** Segundos y forma de cada timbre: t en segundos. */
const T = {
  // Dos maderitas, como un reloj de pared.
  madera: [0.3, () => (t) => suave(t) * (sen(820, t) * Math.exp(-t * 48) + 0.45 * sen(1940, t) * Math.exp(-t * 75)) + (t > 0.09 ? 0.55 * sen(1090, t - 0.09) * Math.exp(-(t - 0.09) * 52) * suave(t - 0.09) : 0)],
  // Campanita: parciales desafinados, cola corta.
  campanita: [1.1, () => (t) => suave(t) * (sen(1568, t) * Math.exp(-t * 5) + 0.5 * sen(3140, t) * Math.exp(-t * 8) + 0.22 * sen(4710, t) * Math.exp(-t * 13))],
  // Hoja que se da vuelta: ruido que sube y baja con un quiebre.
  papel: [0.38, () => { let lp = 0, hp = 0; return (t) => { const x = rnd(); lp += 0.42 * (x - lp); hp += 0.06 * (lp - hp); const p = t / 0.38; return (lp - hp) * (Math.sin(Math.PI * Math.min(1, p * 1.5)) ** 2 * 0.7 + Math.exp(-(((t - 0.25) / 0.03) ** 2)) * 0.9) * (1 - p); }; }],
  // Burbuja: tono que sube rápido.
  burbuja: [0.16, () => { let ph = 0; return (t) => { ph += (2 * Math.PI * (330 + 900 * (t / 0.16) ** 1.6)) / SR; return Math.sin(ph) * suave(t, 0.006) * Math.exp(-t * 17); }; }],
  // Obturador de cámara: dos chasquidos cortos.
  obturador: [0.2, () => { let hp = 0; return (t) => { const x = rnd(); hp += 0.25 * (x - hp); const c = (d, k) => (t >= d ? Math.exp(-(t - d) * k) : 0); return (x - hp) * (c(0, 170) + 0.8 * c(0.075, 120)) + 0.3 * sen(1700, t) * c(0.075, 150); }; }],
  // Cuerda pulsada (Karplus-Strong).
  cuerda: [0.9, () => { const n = Math.round(SR / 294), b = Float32Array.from({ length: n }, rnd); let i = 0; return (t) => { const v = b[i], s = b[(i + 1) % n]; b[i] = (v + s) * 0.4975; i = (i + 1) % n; return v * Math.min(1, (0.9 - t) / 0.2); }; }],
  // Chasquido de dedos: ruido en banda, seco, con un poco de sala.
  chasquido: [0.22, () => { let a = 0, b = 0; return (t) => { const x = rnd(); a += 0.32 * (x - a); b += 0.14 * (a - b); return (a - b) * (Math.exp(-t * 95) + 0.16 * Math.exp(-t * 20)) * suave(t, 0.0008) + 0.25 * sen(1250, t) * Math.exp(-t * 90); }; }],
  // Escobilla de batería: roce corto.
  escobilla: [0.3, () => { let hp = 0; return (t) => { const x = rnd(); hp += 0.35 * (x - hp); return (x - hp) * suave(t, 0.02) * Math.exp(-t * 16); }; }],
  // Cinta que se adelanta: roce con tono que sube y frena.
  cinta: [0.45, () => { let ph = 0, lp = 0; return (t) => { const p = t / 0.45; ph += (2 * Math.PI * (260 + 1500 * Math.sin(Math.PI * p * 0.62))) / SR; lp += 0.3 * (rnd() - lp); return (Math.sin(ph) * 0.35 + lp * 0.8) * Math.sin(Math.PI * p) ** 1.4; }; }],
};

for (const [nombre, [seg, forma]] of Object.entries(T)) {
  const n = Math.round(seg * SR), g = forma(), d = Float32Array.from({ length: n }, (_, i) => g(i / SR) * Math.min(1, (n - i) / 240));
  const pico = d.reduce((m, v) => Math.max(m, Math.abs(v)), 0) || 1;
  const b = Buffer.alloc(44 + n * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20);
  b.writeUInt16LE(1, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34);
  b.write('data', 36); b.writeUInt32LE(n * 2, 40);
  d.forEach((v, i) => b.writeInt16LE(Math.round((v / pico) * 0.89 * 32767), 44 + i * 2));
  writeFileSync(`${process.argv[2]}/${nombre}.wav`, b);
}
