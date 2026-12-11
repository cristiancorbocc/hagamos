import { Resvg } from '@resvg/resvg-js';
import fs from 'node:fs';
import { dale, rufo, bondi, C } from './mascotas.mjs';
const out = process.argv[2];
const P = [
  { n: 1, nombre: 'Dale', f: dale, linea: ['El globo del logo, con patas. El amigo que', 'siempre dice que sí y te muestra el plan en el celu.'], porque: ['Es la marca misma: el que ve a Dale', 'reconoce a Che, hagamos al toque.'] },
  { n: 2, nombre: 'Rufo', f: rufo, linea: ['Gato naranja del Botánico. Conoce cada terraza,', 'sale de noche y vuelve con el dato.'], porque: ['Los gatos rinden en redes, y el pañuelo', 'con filete lo hace bien porteño.'] },
  { n: 3, nombre: 'Bondi', f: bondi, linea: ['Un colectivo porteño con filete. Te lleva', 'a todos lados y sabe dónde bajarse.'], porque: ['Es Buenos Aires puro, y el cartel de', 'destino cambia según el plan del video.'] },
];
const caps = [['feliz', 'Saluda'], ['guino', 'Te guiña'], ['sorpresa', '¡Uh, mirá!']];
const txt = (x, y, s, size, w, fill, anchor = 'middle', extra = '') => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="Inter" font-weight="${w}" font-size="${size}" fill="${fill}" ${extra}>${s}</text>`;
const render = (svg, file) => fs.writeFileSync(file, new Resvg(svg, { font: { loadSystemFonts: true, defaultFontFamily: 'Inter' } }).render().asPng());

for (const p of P) {
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350">
  <defs><radialGradient id="luz" cx="50%" cy="35%" r="60%"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="${C.papel}"/></radialGradient></defs>
  <rect width="1080" height="1350" fill="url(#luz)"/>
  ${txt(60, 92, `PROPUESTA ${p.n} DE 3`, 26, 700, '#5B5B5F', 'start', 'letter-spacing="3"')}
  <g transform="translate(812 52) scale(1.6)"><path d="M16 3C8.8 3 3 8.2 3 14.6c0 3.6 1.8 6.8 4.7 8.9L6.5 29l6.1-3.3c1.1.3 2.2.4 3.4.4 7.2 0 13-5.2 13-11.5S23.2 3 16 3z" fill="${C.naranja}"/><circle cx="10.5" cy="14.8" r="2.1" fill="${C.tinta}"/><circle cx="16" cy="14.8" r="2.1" fill="${C.tinta}"/><circle cx="21.5" cy="14.8" r="2.1" fill="${C.tinta}"/></g>
  ${txt(922, 92, '', 1, 400, C.tinta)}
  <text x="866" y="88" font-family="Inter" font-weight="800" font-size="26" fill="${C.tinta}"><tspan fill="#C42B0E">che,</tspan> hagamos</text>
  <g transform="translate(240 130) scale(1.5)">${p.f('feliz')}</g>
  ${txt(540, 832, p.nombre, 120, 800, C.tinta, 'middle', 'letter-spacing="-3"')}
  ${txt(540, 892, p.linea[0], 32, 500, C.tinta)}${txt(540, 934, p.linea[1], 32, 500, C.tinta)}
  ${txt(540, 990, p.porque[0], 26, 500, '#5B5B5F')}${txt(540, 1024, p.porque[1], 26, 500, '#5B5B5F')}
  <rect x="40" y="1060" width="1000" height="260" rx="28" fill="#FFFFFF" stroke="#E4E2DD" stroke-width="2"/>`;
  caps.forEach(([e, c], i) => {
    const x = 90 + i * 320;
    s += `<g transform="translate(${x} 1072) scale(0.5)">${p.f(e)}</g>${txt(x + 100, 1300, c, 24, 700, '#5B5B5F')}`;
  });
  s += '</svg>';
  render(s, `${out}/mascota-${p.n}-${p.nombre.toLowerCase()}.png`);
}
// Vista de las tres juntas
let s = `<svg xmlns="http://www.w3.org/2000/svg" width="1500" height="760" viewBox="0 0 1500 760"><rect width="1500" height="760" fill="${C.papel}"/>
${txt(750, 80, 'Tres personajes para Che, hagamos', 44, 800, C.tinta, 'middle', 'letter-spacing="-1"')}`;
P.forEach((p, i) => {
  const x = 60 + i * 480;
  s += `<rect x="${x}" y="120" width="420" height="590" rx="28" fill="#FFFFFF" stroke="#E4E2DD" stroke-width="2"/>
  <g transform="translate(${x + 20} 150) scale(0.95)">${p.f('feliz')}</g>
  ${txt(x + 210, 620, `${p.n}. ${p.nombre}`, 56, 800, C.tinta, 'middle', 'letter-spacing="-1"')}
  ${txt(x + 210, 670, ['El globo del logo', 'Gato del Botánico', 'Colectivo con filete'][i], 26, 500, '#5B5B5F')}`;
});
s += '</svg>';
render(s, `${out}/mascotas-las-tres.png`);
