// Tapas de destacadas de Instagram con Albus (mismo estilo que tapa-que-es.png).
// Uso: node tapas.mjs <carpeta-salida>
import fs from 'node:fs';
import { Resvg } from '@resvg/resvg-js';
import { albus } from './albus.mjs';
import { C } from './mascotas.mjs';

const W = 1080, H = 1920, cx = 540, cy = 960, R = 470;
const out = process.argv[2];
const T = C.tinta, Lw = 10;

// Cada objeto se dibuja centrado en (0,0), arriba a la derecha de Albus.
const calendario = `
  <rect x="-125" y="-120" width="250" height="230" rx="34" fill="${C.blanco}" stroke="${T}" stroke-width="${Lw}"/>
  <path d="M-125 -40 V-86 a34 34 0 0 1 34 -34 h182 a34 34 0 0 1 34 34 V-40 Z" fill="${C.naranja}" stroke="${T}" stroke-width="${Lw}" stroke-linejoin="round"/>
  <rect x="-72" y="-150" width="22" height="58" rx="11" fill="${C.blanco}" stroke="${T}" stroke-width="8"/>
  <rect x="50" y="-150" width="22" height="58" rx="11" fill="${C.blanco}" stroke="${T}" stroke-width="8"/>
  <text x="0" y="68" text-anchor="middle" font-family="Inter" font-weight="800" font-size="96" fill="${T}">HOY</text>`;

const etiqueta = `
  <g transform="rotate(-14)">
    <path d="M-150 -78 H90 L150 0 L90 78 H-150 a24 24 0 0 1 -24 -24 V-54 a24 24 0 0 1 24 -24 Z" fill="${C.blanco}" stroke="${T}" stroke-width="${Lw}" stroke-linejoin="round"/>
    <circle cx="96" cy="0" r="16" fill="${C.sol}" stroke="${T}" stroke-width="8"/>
    <text x="-38" y="44" text-anchor="middle" font-family="Inter" font-weight="800" font-size="128" fill="${C.naranja}">$0</text>
  </g>`;

const pin = `
  <path d="M0 150 C-40 90 -120 20 -120 -50 A120 120 0 0 1 120 -50 C120 20 40 90 0 150 Z" fill="${C.naranja}" stroke="${T}" stroke-width="${Lw}" stroke-linejoin="round"/>
  <circle cx="0" cy="-50" r="68" fill="${C.blanco}" stroke="${T}" stroke-width="8"/>
  <path d="M-38 -38 V-62 L0 -94 L38 -62 V-38 Z" fill="${C.sol}" stroke="${T}" stroke-width="8" stroke-linejoin="round"/>
  <rect x="-11" y="-62" width="22" height="24" fill="${T}"/>`;

const libro = `
  <path d="M0 -70 Q-70 -110 -160 -96 V90 Q-70 76 0 116 Z" fill="${C.blanco}" stroke="${T}" stroke-width="${Lw}" stroke-linejoin="round"/>
  <path d="M0 -70 Q70 -110 160 -96 V90 Q70 76 0 116 Z" fill="${C.blanco}" stroke="${T}" stroke-width="${Lw}" stroke-linejoin="round"/>
  <path d="M-128 -50 Q-70 -60 -30 -38 M-128 -10 Q-70 -20 -30 2 M-128 30 Q-70 20 -30 42" fill="none" stroke="${T}" stroke-width="7" stroke-linecap="round" opacity="0.35"/>
  <path d="M30 -38 Q70 -60 128 -50 M30 2 Q70 -20 128 -10 M30 42 Q70 20 128 30" fill="none" stroke="${T}" stroke-width="7" stroke-linecap="round" opacity="0.35"/>
  <path d="M60 -88 V-10 L84 -30 L108 -10 V-92" fill="${C.naranja}" stroke="${T}" stroke-width="7" stroke-linejoin="round"/>
  <path d="M-150 -150 l14 26 M-100 -170 l0 30 M-50 -160 l-10 26" stroke="${T}" stroke-width="9" stroke-linecap="round"/>`;

const valija = `
  <g transform="rotate(8)">
    <path d="M-50 -98 V-130 a20 20 0 0 1 20 -20 h60 a20 20 0 0 1 20 20 V-98" fill="none" stroke="${T}" stroke-width="16" stroke-linecap="round"/>
    <rect x="-150" y="-100" width="300" height="210" rx="36" fill="${C.naranja}" stroke="${T}" stroke-width="${Lw}"/>
    <path d="M-80 -100 V110 M80 -100 V110" stroke="${T}" stroke-width="${Lw}"/>
    <rect x="-80" y="-100" width="160" height="210" fill="${C.sol}" stroke="${T}" stroke-width="${Lw}"/>
    <circle cx="-110" cy="20" r="22" fill="${C.blanco}" stroke="${T}" stroke-width="7"/>
    <path d="M100 -30 l30 30 l-30 30" fill="none" stroke="${C.blanco}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="-110" cy="132" r="18" fill="${T}"/><circle cx="110" cy="132" r="18" fill="${T}"/>
  </g>`;

const tapas = [
  { archivo: 'tapa-hoy.png', obj: calendario, at: [cx + 110, cy - 285],
    pose: { ojos: 'feliz', boca: 'abierta', abre: 0.5, pata: 'saluda', pataAng: 0, cabeza: 6, cola: 10 } },
  { archivo: 'tapa-gratis.png', obj: etiqueta, at: [cx + 105, cy - 300],
    pose: { ojos: 'guino', boca: 'sonrisa', mirar: [6, -4], cabeza: -8, cola: -18 } },
  { archivo: 'tapa-barrios.png', obj: pin, at: [cx + 185, cy - 300],
    pose: { ojos: 'abierto', boca: 'sonrisa', mirar: [10, -10], cabeza: 10, oreja: -6, cola: 6 } },
  { archivo: 'tapa-historias.png', obj: libro, at: [cx + 110, cy - 290],
    pose: { ojos: 'grande', boca: 'o', abre: 0.4, ceja: 0.9, mirar: [6, -8], cabeza: 8, oreja: 6, cola: -6 } },
  { archivo: 'tapa-escapadas.png', obj: valija, at: [cx + 120, cy - 290],
    pose: { ojos: 'feliz', boca: 'abierta', abre: 0.8, pata: 'saluda', pataAng: 12, cabeza: -6, cola: 22, squash: -0.04 } },
];

for (const t of tapas) {
  const s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
<rect width="${W}" height="${H}" fill="${C.naranja}"/>
<circle cx="${cx}" cy="${cy}" r="${R}" fill="${C.sol}"/>
<g transform="translate(${t.at[0]} ${t.at[1]}) scale(${t.k ?? 0.8})">${t.obj}</g>
<g transform="translate(${cx - 340} ${cy - 250}) scale(1.55)">${albus(t.pose)}</g>
</svg>`;
  const png = new Resvg(s, { font: { loadSystemFonts: true, defaultFontFamily: 'Inter' } }).render().asPng();
  fs.writeFileSync(`${out}/${t.archivo}`, png);
  console.log(t.archivo);
}
