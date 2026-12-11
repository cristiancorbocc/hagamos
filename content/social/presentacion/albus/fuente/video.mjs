// Video de presentación de Che, hagamos con Albus (aprobado por el dueño el 11/12/2026). Pasos: ESTADO.md y README.md.
// Uso, desde la carpeta de trabajo (tiene capturas/ y ref/): NUEVO=voz node <esta carpeta>/video.mjs <9x16|16x9> foto <seg> [<seg>…]
// (un cuadro suelto a ref/) o … raw <desde> <hasta> (cuadros RGBA crudos a stdout, lo usa render.sh).
// Arma cada cuadro en SVG y lo pasa a resvg (@resvg/resvg-js del package.json del repo).
import fs from 'node:fs';
import path from 'node:path';
import { Resvg } from '@resvg/resvg-js';
import { albus } from './albus.mjs';
import { C } from './mascotas.mjs';

const FPS = 30;
// Tiempos de la primera voz (10 escenas, con la de la IA): las escenas se dibujan sobre esos tiempos.
const DATOS = JSON.parse(fs.readFileSync(new URL('./escenas-voz-vieja.json', import.meta.url), 'utf8'));
const TOTAL = DATOS.total;
const B = DATOS.escenas.map((e) => e.desde).concat([TOTAL]); // bordes de escena (tiempos de la voz vieja)
export const CORTE_A = B[8], CORTE_B = B[9];
// Voz nueva (NUEVO=carpeta): 9 bloques, sin la escena de la IA y con el final "Ahora ya sabés". Las escenas siguen
// dibujándose con los tiempos de la voz vieja: cada instante nuevo se lleva al viejo con anclas por frase (tiempo()).
const NUEVO = process.env.NUEVO ? JSON.parse(fs.readFileSync(`${process.env.NUEVO}/datos.json`, 'utf8')) : null;
const FRASES = NUEVO ? NUEVO.frases : DATOS.frases;
const norm = (x) => x.toLowerCase().normalize('NFD').replace(/[^a-zñ0-9 ]/g, '').trim();
let ANCLAS = null, BN8 = null;
if (NUEVO) {
  const bn = NUEVO.escenas.map((e) => e.desde);
  BN8 = bn[8];
  const a = [], b = [];
  for (let i = 0; i < 8; i++) a.push([bn[i], B[i]]);
  a.push([BN8, CORTE_A]); b.push([BN8, CORTE_B]);
  // frases iguales en las dos voces
  let j = 0;
  for (const fn of NUEVO.frases) {
    const k = DATOS.frases.findIndex((fo, idx) => idx >= j && norm(fo.texto) === norm(fn.texto) && ((fn.desde < BN8) === (fo.desde < CORTE_A)) && !(fo.desde >= CORTE_A && fo.desde < CORTE_B));
    if (k < 0) continue;
    j = k + 1;
    const fo = DATOS.frases[k];
    (fn.desde < BN8 ? a : b).push([fn.desde, fo.desde], [fn.hasta, fo.hasta]);
  }
  const ord = (l) => l.sort((x, y) => x[0] - y[0]).filter((p, i, l2) => i === 0 || (p[0] > l2[i - 1][0] && p[1] > l2[i - 1][1]));
  ANCLAS = [ord(a), ord(b)];
}
const interp = (l, t) => {
  if (t <= l[0][0]) return l[0][1] + (t - l[0][0]);
  for (let i = 1; i < l.length; i++) if (t <= l[i][0]) { const [x0, y0] = l[i - 1], [x1, y1] = l[i]; return y0 + ((t - x0) / (x1 - x0)) * (y1 - y0); }
  const [x, y] = l.at(-1); return y + (t - x);
};
// Pase de juegos → cierre: entre PASE_A y PASE_A + PASE_D se mezclan las dos escenas.
export const PASE_D = 0.75;
export const DELTA = 5.3;
export const PASE_A = NUEVO ? BN8 - 0.4 : 36.95;
export const TOTAL_OUT = NUEVO ? NUEVO.total : TOTAL - DELTA;
const fuente = (t) => (NUEVO ? (t < BN8 ? interp(ANCLAS[0], t) : interp(ANCLAS[1], t)) : t < PASE_A ? t : t + DELTA);
// momento (en tiempo viejo) en que aparece el dominio en el cierre
const DOM_T = NUEVO && NUEVO.dom ? interp(ANCLAS[1], NUEVO.dom.t0) : 45.79;
function pase(tOut) {
  if (tOut < PASE_A || tOut >= PASE_A + PASE_D) return null;
  return { a: pr(tOut, PASE_A, PASE_A + PASE_D), tA: Math.min(fuente(Math.min(tOut, NUEVO ? BN8 - 0.01 : tOut)), CORTE_A - 0.05), tB: Math.max(NUEVO ? fuente(Math.max(tOut, BN8)) : tOut + DELTA, CORTE_B) };
}

const SOLC = '#FFE7A3';
const NOCHE = '#17151F';

// ---------- utilidades ----------
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const pr = (t, a, b) => cl((t - a) / (b - a));
const eo = (x) => 1 - Math.pow(1 - x, 3);
const eio = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const back = (x) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const lerp = (a, b, x) => a + (b - a) * x;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const img64 = new Map();
function imagen(nombre) {
  if (!img64.has(nombre)) img64.set(nombre, 'data:image/png;base64,' + fs.readFileSync(path.join('capturas', nombre)).toString('base64'));
  return img64.get(nombre);
}
const IW = 805, IH = 1493; // tamaño de las capturas

// ---------- formatos ----------
const FMT = {
  '9x16': {
    W: 1080, H: 1920,
    tel: { cx: 768, top: 380, sw: 480 },
    al: { x: 8, y: 1010, s: 1.1 },
    lab: { x: 72, y: 250, size: 96 },
    sub: { cx: 540, y: 1640, size: 60, max: 960 },
  },
  '16x9': {
    W: 1920, H: 1080,
    tel: { cx: 1330, top: 92, sw: 418 },
    al: { x: 150, y: 440, s: 1.32 },
    lab: { x: 140, y: 330, size: 118 },
    sub: { cx: 960, y: 1012, size: 50, max: 1500 },
  },
};

// ---------- piezas ----------
function logo(x, y, s, colorTexto = C.tinta, colorChe = '#C42B0E', burbuja = C.naranja) {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M0 22 C0 8 12 -2 28 -2 C44 -2 56 8 56 22 C56 36 44 46 28 46 C24 46 20 45.4 16.8 44.2 L4 50 L7.6 39 C2.8 34.6 0 28.6 0 22 Z" fill="${burbuja}"/>
    <circle cx="17" cy="22" r="4.2" fill="${C.blanco}"/><circle cx="28" cy="22" r="4.2" fill="${C.blanco}"/><circle cx="39" cy="22" r="4.2" fill="${C.blanco}"/>
    <text x="70" y="38" font-family="Inter" font-weight="800" font-size="42" letter-spacing="-1" fill="${colorTexto}"><tspan fill="${colorChe}">che,</tspan> hagamos</text>
  </g>`;
}

function fondo(W, H, t, color, base = C.papel) {
  const a = t * 6;
  return `<rect width="${W}" height="${H}" fill="${base}"/>
  <circle cx="${W * 0.86 + Math.sin(t * 0.5) * 30}" cy="${H * 0.18 + Math.cos(t * 0.4) * 30}" r="${Math.min(W, H) * 0.42}" fill="${color}" opacity="0.9"/>
  <circle cx="${W * 0.08 + Math.cos(t * 0.45) * 25}" cy="${H * 0.82 + Math.sin(t * 0.5) * 25}" r="${Math.min(W, H) * 0.3}" fill="${color}" opacity="0.7"/>
  <g opacity="0.5" transform="rotate(${a} ${W * 0.2} ${H * 0.3})">${[0, 1, 2, 3, 4].map((i) => `<circle cx="${W * 0.2 + i * 26}" cy="${H * 0.3}" r="5" fill="${C.naranja}" opacity="${0.15 + i * 0.05}"/>`).join('')}</g>`;
}

/** capas = [{img, desde, z:[z0,z1], f:[fx,fy]}], toques = [{t, x, y}] */
function telefono(f, t, capas, toques, ent, sacudir = 0) {
  const { cx, top, sw } = f.tel;
  const sh = sw * IH / IW;
  const b = sw * 0.032;
  const k = sw / IW;
  const y0 = top + (1 - eo(ent)) * (f.H * 0.6);
  const rot = (1 - eo(ent)) * 8 + Math.sin(sacudir * Math.PI * 4) * 2 * (1 - sacudir) * (sacudir > 0 ? 1 : 0);
  const x0 = cx - sw / 2;
  let pant = '';
  capas.forEach((c, i) => {
    const sig = capas[i + 1];
    if (t < c.desde - 0.001 && i > 0) return;
    const dur = (sig ? sig.desde : c.hasta ?? 999) - c.desde;
    const zz = c.z ?? [1, 1.06];
    const z = lerp(zz[0], zz[1], eio(pr(t, c.desde, c.desde + Math.max(dur, 0.5))));
    const [fx, fy] = c.f ?? [IW / 2, IH / 2];
    const ap = i === 0 ? 1 : eo(pr(t, c.desde, c.desde + 0.35));
    const dy = (1 - ap) * sh * 0.25;
    pant += `<g opacity="${ap}" transform="translate(0 ${dy})"><g transform="translate(${fx * k} ${fy * k}) scale(${z}) translate(${-fx * k} ${-fy * k})">
      <image href="${imagen(c.img)}" x="0" y="0" width="${sw}" height="${sh}" preserveAspectRatio="none"/></g></g>`;
  });
  for (const q of toques ?? []) {
    const p = pr(t, q.t, q.t + 0.6);
    if (p <= 0 || p >= 1) continue;
    pant += `<circle cx="${q.x * k}" cy="${q.y * k}" r="${18 + 70 * eo(p)}" fill="${C.naranja}" opacity="${0.45 * (1 - p)}"/>
      <circle cx="${q.x * k}" cy="${q.y * k}" r="${26 * (1 - p * 0.5)}" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="4" opacity="${1 - p}"/>`;
  }
  return `<g transform="translate(${x0} ${y0}) rotate(${rot} ${sw / 2} ${sh / 2})">
    <rect x="${-b + 14}" y="${-b + 22}" width="${sw + 2 * b}" height="${sh + 2 * b}" rx="${b * 3.4}" fill="${C.tinta}" opacity="0.16"/>
    <rect x="${-b}" y="${-b}" width="${sw + 2 * b}" height="${sh + 2 * b}" rx="${b * 3.4}" fill="${C.tinta}"/>
    <clipPath id="pant"><rect x="0" y="0" width="${sw}" height="${sh}" rx="${b * 2.4}"/></clipPath>
    <g clip-path="url(#pant)"><rect width="${sw}" height="${sh}" fill="${C.papel}"/>${pant}</g>
  </g>`;
}

function etiqueta(f, t, texto, desde, hasta, color = C.tinta) {
  const { x, y, size } = f.lab;
  const ent = eo(pr(t, desde + 0.05, desde + 0.5));
  const sal = pr(t, hasta - 0.25, hasta);
  if (ent <= 0 || sal >= 1) return '';
  const palabras = texto.split(' ');
  const lineas = [];
  // en 16:9 parte en dos líneas si es largo
  if (f.W > f.H && texto.length > 10 && palabras.length > 1) {
    const mitad = Math.ceil(palabras.length / 2);
    lineas.push(palabras.slice(0, mitad).join(' '), palabras.slice(mitad).join(' '));
  } else lineas.push(texto);
  const largo = Math.max(...lineas.map((l) => l.length));
  const ancho = largo * size * 0.6 * eo(pr(t, desde + 0.25, desde + 0.7));
  const y0 = y - (lineas.length - 1) * size * 1.02;
  let s = `<g opacity="${1 - sal}" transform="translate(0 ${(1 - ent) * 60 - sal * 40})">
    <rect x="${x - 8}" y="${y + size * 0.12}" width="${ancho}" height="${size * 0.28}" fill="${C.sol}"/>`;
  lineas.forEach((l, i) => {
    s += `<text x="${x}" y="${y0 + i * size * 1.02}" font-family="Inter" font-weight="800" font-size="${size}" letter-spacing="${-size * 0.03}" fill="${color}">${esc(l)}</text>`;
  });
  return s + '</g>';
}

const CLAVE = /(gratis|Elegí por mí|Escapadas|Desafío del día|Claude|chehagamos\.com|hagamos algo\.|votar\.|con mapa\.)/;
let SIN_SUB = false;
let T_SUB = null; // tiempo de la voz (nueva) para los subtítulos; las escenas usan el tiempo viejo
function subtitulo(f, tEsc, oscuro = false, yOver = null) {
  if (SIN_SUB) return '';
  const t = T_SUB ?? tEsc;
  const fr = FRASES.find((x) => t >= x.desde - 0.05 && t < x.hasta + 0.25);
  if (!fr) return '';
  const { cx, size, max } = f.sub;
  const y = yOver ?? f.sub.y;
  const p = eo(pr(t, fr.desde - 0.05, fr.desde + 0.12));
  let sz = size;
  let w = fr.texto.length * sz * 0.56 + sz * 0.9;
  if (w > max) { sz *= max / w; w = max; }
  const partes = fr.texto.split(CLAVE).filter(Boolean)
    .map((pa) => (CLAVE.test(pa) ? `<tspan fill="${oscuro ? '#C42B0E' : C.sol}">${esc(pa)}</tspan>` : esc(pa))).join('');
  const sc = 0.88 + 0.12 * back(p);
  return `<g transform="translate(${cx} ${y}) scale(${sc})" opacity="${p}">
    <rect x="${-w / 2}" y="${-sz * 0.98}" width="${w}" height="${sz * 1.42}" rx="${sz * 0.32}" fill="${oscuro ? C.papel : C.tinta}"/>
    <text x="0" y="0" text-anchor="middle" font-family="Inter" font-weight="800" font-size="${sz}" fill="${oscuro ? C.tinta : C.blanco}">${partes}</text>
  </g>`;
}

// Pose de base de Albus: parpadeo, respiración, cola.
function idle(t, extra = {}) {
  const ciclo = (t + 0.7) % 3.3;
  const parpado = ciclo < 0.14 ? Math.sin((ciclo / 0.14) * Math.PI) : 0;
  return {
    parpado, cola: Math.sin(t * 2.2) * 9, squash: Math.sin(t * 3.1) * 0.012,
    oreja: (t % 4.1) < 0.18 ? Math.sin(((t % 4.1) / 0.18) * Math.PI) * 10 : 0,
    ...extra,
  };
}

function ponerAlbus(f, t, pose, ent = 1, dx = 0, dy = 0, escala = 1) {
  const { x, y, s } = f.al;
  const e = back(cl(ent));
  const salto = pose.salto ?? 0;
  return `<g transform="translate(${x + dx} ${y + dy + (1 - cl(ent)) * 500 - salto * 60}) scale(${s * escala * (0.6 + 0.4 * e)})" opacity="${cl(ent * 3)}">${albus(pose)}</g>`;
}

function burbujaWipe(W, H, p, color = C.naranja) {
  // burbuja del logo que crece desde el centro; p 0..1
  if (p <= 0 || p >= 1) return '';
  const r = Math.hypot(W, H) * 0.62 * Math.sin(p * Math.PI);
  const cx = W / 2, cy = H / 2;
  return `<g><circle cx="${cx}" cy="${cy}" r="${r}" fill="${color}"/>
    <path d="M${cx - r * 0.55} ${cy + r * 0.78} L${cx - r * 0.85} ${cy + r * 1.05} L${cx - r * 0.2} ${cy + r * 0.95} Z" fill="${color}"/></g>`;
}

// ---------- escenas ----------
function escenaBar(f, t) {
  const { W, H } = f;
  const vert = H > W;
  const mesaY = vert ? H * 0.66 : H * 0.72;
  const neon = (Math.sin(t * 23) > -0.6 || t > 1.2) ? 1 : 0.35;
  let s = `<rect width="${W}" height="${H}" fill="${NOCHE}"/>`;
  // estantes con botellas
  for (let fila = 0; fila < 2; fila++) {
    const yy = (vert ? H * 0.36 : H * 0.3) + fila * (vert ? 200 : 150);
    s += `<rect x="${W * 0.08}" y="${yy}" width="${W * 0.84}" height="10" fill="#2C2838"/>`;
    for (let i = 0; i < (vert ? 9 : 16); i++) {
      const bx = W * 0.1 + i * (W * 0.8 / (vert ? 9 : 16));
      const col = ['#3B5B4A', '#6B3A26', '#2F4A6B', '#7A5A2A'][(i + fila) % 4];
      s += `<rect x="${bx}" y="${yy - 90}" width="34" height="90" rx="8" fill="${col}" opacity="0.8"/><rect x="${bx + 11}" y="${yy - 122}" width="12" height="36" rx="4" fill="${col}" opacity="0.8"/>`;
    }
  }
  // cartel de neón
  s += `<g opacity="${neon}"><rect x="${W / 2 - 170}" y="${vert ? H * 0.2 : H * 0.07}" width="340" height="120" rx="26" fill="none" stroke="${C.rosa}" stroke-width="8"/>
    <text x="${W / 2}" y="${(vert ? H * 0.2 : H * 0.07) + 88}" text-anchor="middle" font-family="Inter" font-weight="800" font-size="78" fill="${C.rosa}" letter-spacing="8">BAR</text></g>`;
  // Albus aburrido detrás de la barra
  const pose = idle(t, { ojos: 'medio', boca: 'plana', cabeza: -9 + Math.sin(t * 1.3) * 2, mirar: [0, 4], cola: 0 });
  if (t > 1.55) Object.assign(pose, { ojos: 'grande', boca: 'o', cabeza: 0, ceja: 1, salto: eo(pr(t, 1.55, 1.75)) * 0.3 });
  const sAl = vert ? 1.5 : 1.25;
  const ax = W / 2 - 200 * sAl, ay = mesaY - 330 * sAl;
  s += `<g transform="translate(${ax} ${ay - (pose.salto ?? 0) * 50}) scale(${sAl})">${albus(pose)}</g>`;
  // barra y copa
  s += `<rect x="0" y="${mesaY}" width="${W}" height="${H - mesaY}" fill="#5A3020"/><rect x="0" y="${mesaY}" width="${W}" height="22" fill="#7A4430"/>
    <g transform="translate(${W / 2 + 160 * sAl} ${mesaY - 120})"><path d="M0 0 L70 0 L60 110 L10 110 Z" fill="${C.sol}" opacity="0.85"/><path d="M0 0 L70 0 L60 110 L10 110 Z" fill="none" stroke="#FFFFFF" stroke-width="5" opacity="0.6"/><rect x="0" y="-14" width="70" height="20" rx="6" fill="#FFFFFF" opacity="0.85"/></g>`;
  // viñeta
  s += `<rect width="${W}" height="${H}" fill="url(#vin)"/>`;
  return s;
}

export function albusMarca(f) {
  const vert = f.H > f.W;
  const sAl = vert ? 1.2 : 1.0;
  return { sAl, ax: vert ? f.W / 2 - 200 * sAl : 40, ay: vert ? f.H * 0.76 : f.H * 0.6 };
}

function marca(f, t, t0, conAlbus = true) {
  const { W, H } = f;
  const vert = H > W;
  let s = `<rect width="${W}" height="${H}" fill="${C.tinta}"/>`;
  s += `<circle cx="${W / 2}" cy="${vert ? H * 0.3 : H * 0.28}" r="${(vert ? 520 : 420) + Math.sin(t * 1.4) * 14}" fill="${C.naranja}" opacity="0.12"/>`;
  const pl = back(pr(t, t0 + 0.05, t0 + 0.55));
  const ls = vert ? 2.6 : 2.4;
  const lw = 380 * ls;
  s += `<g transform="translate(${W / 2} ${vert ? H * 0.22 : H * 0.16}) scale(${pl}) translate(${-lw / 2} 0)">${logo(0, 0, ls, C.blanco, C.naranja)}</g>`;
  const chips = [['Sin cuenta', 42.7], ['Sin descargas', 43.68], ['Gratis', 44.88]];
  const cy = vert ? H * 0.38 : H * 0.42;
  const szc = vert ? 54 : 48;
  const anchos = chips.map(([txt]) => txt.length * szc * 0.58 + szc * 1.6);
  const totalW = anchos.reduce((a, b) => a + b, 0) + 50 * (chips.length - 1);
  chips.forEach(([txt, tc], i) => {
    const p = back(pr(t, tc - 0.05, tc + 0.3));
    if (p <= 0) return;
    const sz = szc;
    const w = anchos[i];
    const yy = vert ? cy + i * (sz * 1.75) : cy;
    const xx = vert ? W / 2 : W / 2 - totalW / 2 + anchos.slice(0, i).reduce((a, b) => a + b + 50, 0) + w / 2;
    s += `<g transform="translate(${xx} ${yy}) scale(${p})">
      <rect x="${-w / 2}" y="${-sz * 0.95}" width="${w}" height="${sz * 1.45}" rx="${sz * 0.72}" fill="${i === 2 ? C.sol : 'none'}" stroke="${C.sol}" stroke-width="5"/>
      <text x="${sz * 0.35}" y="${sz * 0.06}" text-anchor="middle" font-family="Inter" font-weight="800" font-size="${sz}" fill="${i === 2 ? C.tinta : C.blanco}">${txt}</text>
      <path d="M${-w / 2 + sz * 0.55} ${-sz * 0.25} l${sz * 0.2} ${sz * 0.22} l${sz * 0.36} ${-sz * 0.42}" fill="none" stroke="${i === 2 ? C.tinta : C.sol}" stroke-width="${sz * 0.12}" stroke-linecap="round" stroke-linejoin="round"/>
    </g>`;
  });
  const pd = eo(pr(t, DOM_T, DOM_T + 0.46));
  const dsz = vert ? 104 : 96;
  const dy = vert ? H * 0.64 : H * 0.62;
  if (pd > 0) {
    const dw = 'chehagamos.com'.length * dsz * 0.6;
    s += `<g opacity="${pd}" transform="translate(${W / 2} ${dy + (1 - pd) * 40})">
      <text x="0" y="0" text-anchor="middle" font-family="Inter" font-weight="800" font-size="${dsz}" letter-spacing="-2" fill="${C.blanco}">chehagamos<tspan fill="${C.naranja}">.com</tspan></text>
      <rect x="${-dw / 2}" y="${dsz * 0.22}" width="${dw * eo(pr(t, DOM_T + 0.21, DOM_T + 0.91))}" height="${dsz * 0.12}" rx="6" fill="${C.sol}"/></g>`;
  }
  // Albus saluda
  const pose = idle(t, { ojos: t > DOM_T + 1.62 ? 'feliz' : 'abierto', boca: 'abierta', abre: 0.3 + 0.3 * Math.sin(t * 9), pata: 'saluda', pataAng: Math.sin(t * 7) * 14, mirar: [0, 0] });
  const { ax, ay, sAl } = albusMarca(f);
  if (conAlbus) s += `<g transform="translate(${ax} ${ay}) scale(${sAl})">${albus(pose)}</g>`;
  return s;
}

function claude(f, t, t0, t1) {
  const { W, H } = f;
  const vert = H > W;
  let s = fondo(W, H, t, SOLC);
  const items = [['Cada dato, con su fuente', 40.31], ['Con fecha de verificación', 41.15], ['Si no se confirma, no se publica', 41.9]];
  const cw = vert ? 900 : 900, chh = vert ? 640 : 560;
  const cx = vert ? (W - cw) / 2 : W * 0.5;
  const cy = vert ? 420 : 160;
  const e = eo(pr(t, t0, t0 + 0.45));
  s += `<g transform="translate(${cx} ${cy + (1 - e) * 300})" opacity="${e}">
    <rect x="12" y="18" width="${cw}" height="${chh}" rx="44" fill="${C.tinta}" opacity="0.14"/>
    <rect width="${cw}" height="${chh}" rx="44" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="6"/>
    <text x="56" y="110" font-family="Inter" font-weight="800" font-size="40" fill="#C42B0E" letter-spacing="2">LO HACE UNA IA</text>
    <text x="56" y="190" font-family="Inter" font-weight="800" font-size="64" fill="${C.tinta}" letter-spacing="-1.5">y lo chequea todo</text>`;
  items.forEach(([txt, tc], i) => {
    const p = back(pr(t, tc - 0.1, tc + 0.25));
    const yy = 290 + i * 110;
    s += `<g transform="translate(56 ${yy})" opacity="${cl(p)}">
      <circle cx="30" cy="-16" r="${30 * p}" fill="${C.naranja}"/>
      <path d="M16 -16 l10 10 l20 -22" fill="none" stroke="${C.blanco}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" opacity="${p > 0.6 ? 1 : 0}"/>
      <text x="84" y="0" font-family="Inter" font-weight="700" font-size="${vert ? 42 : 40}" fill="${C.tinta}">${txt}</text></g>`;
  });
  s += '</g>';
  return s;
}

const ESC = [
  // 2: portada
  { color: C.tinte, etiqueta: null, capas: [{ img: 's2-inicio.png', desde: 2.9, z: [1, 1.08], f: [400, 500] }], tel: 2.9,
    pose: (t) => ({ ojos: t < 2.8 ? 'grande' : 'abierto', boca: t < 2.8 ? 'o' : 'abierta', abre: 0.2, ceja: t < 2.8 ? 1 : 0, pata: t > 3.3 ? 'senala' : null, pataAng: -18, mirar: [9, -2] }) },
  // 3: agenda
  { color: SOLC, etiqueta: 'Agenda', capas: [{ img: 's3a-agenda.png', desde: 6.65, z: [1, 1.05], f: [400, 900] }, { img: 's3b-agenda-gratis.png', desde: 10.95, z: [1.05, 1.35], f: [272, 1005] }],
    toques: [{ t: 10.75, x: 272, y: 1005 }],
    pose: (t) => (t > 10.9 && t < 12.2 ? { ojos: 'grande', boca: 'abierta', abre: 0.5, salto: eo(pr(t, 10.9, 11.1)) * (1 - pr(t, 11.1, 11.5)), pata: 'senala', pataAng: -20, mirar: [9, -3] } : { pata: 'senala', pataAng: -14 + Math.sin(t * 3) * 4, mirar: [9, -3] }) },
  // 4: elegí por mí
  { color: C.tinte, etiqueta: 'Elegí por mí', capas: [{ img: 's4-elegi-por-mi.png', desde: 13.76, z: [1, 1.22], f: [400, 1000] }],
    toques: [{ t: 15.95, x: 125, y: 680 }],
    pose: (t) => (t > 16.9 ? { ojos: 'guino', boca: 'abierta', abre: 0.3, pata: 'senala', pataAng: -22, mirar: [9, -2] } : { ojos: t < 15.4 ? 'abierto' : 'grande', mirar: [6 + Math.sin(t * 2) * 4, -2], cabeza: Math.sin(t * 1.5) * 5 }) },
  // 5: guardar
  { color: SOLC, etiqueta: 'Guardar', etiqueta2: { texto: 'Tus guardadas', desde: 21.4 },
    capas: [{ img: 's5a-guardado.png', desde: 18.82, z: [1.12, 1.22], f: [345, 627] }, { img: 's5c-tus-guardadas.png', desde: 21.4, z: [1, 1.12], f: [400, 900] }],
    toques: [{ t: 19.9, x: 345, y: 627 }, { t: 23.2, x: 400, y: 1157 }],
    pose: (t) => (t > 23.3 ? { ojos: 'feliz', boca: 'abierta', abre: 0.4, pata: 'senala', pataAng: -24 } : { pata: 'senala', pataAng: -16 + Math.sin(t * 3) * 4, mirar: [9, -2] }) },
  // 6: lugares y mapa
  { color: C.tinte, etiqueta: 'Lugares y mapa', capas: [{ img: 's6b-tortoni.png', desde: 24.52, z: [1, 1.1], f: [400, 600] }, { img: 's6-ficha-botanico.png', desde: 26.95, z: [1, 1.12], f: [400, 640] }, { img: 's5a-guardado.png', desde: 28.6, z: [1.05, 1.2], f: [400, 910] }],
    globo: { texto: '¡Mi casa!', desde: 27.3, hasta: 28.9 },
    pose: (t) => (t > 27.1 && t < 29 ? { ojos: 'feliz', boca: 'abierta', abre: 0.4, cabeza: 6, cola: Math.sin(t * 6) * 16, pata: 'senala', pataAng: -20 } : { mirar: [8, -3], pata: 'senala', pataAng: -12 }) },
  // 7: escapadas
  { color: SOLC, etiqueta: 'Escapadas', capas: [{ img: 's7-escapadas.png', desde: 30.26, z: [1, 1.12], f: [400, 1100] }],
    pose: (t) => ({ ojos: 'abierto', boca: 'abierta', abre: 0.2, mirar: [9, -3], pata: 'senala', pataAng: -14 + Math.sin(t * 3) * 4, cabeza: Math.sin(t * 2) * 4 }) },
  // 8: juegos
  { color: C.tinte, etiqueta: 'Desafío del día', capas: [{ img: 's8-juegos.png', desde: 34.12, z: [1, 1.18], f: [400, 1000] }],
    toques: [{ t: 36.3, x: 200, y: 1145 }],
    pose: (t) => (t > 35.9 ? { ojos: 'grande', ceja: 1, boca: 'abierta', abre: 0.5, salto: Math.abs(Math.sin((t - 35.9) * 5)) * 0.4 * (1 - pr(t, 36.4, 37.2)) } : { mirar: [8, -2], pata: 'senala', pataAng: -14 }) },
];

const vin = (W, H) => `<defs><radialGradient id="vin" cx="50%" cy="45%" r="75%"><stop offset="60%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity="0.55"/></radialGradient></defs>`;

function escena(f, t, conAlbus = true) {
  const { W, H } = f;
  let s = '';
  const n = B.findIndex((b, i) => t >= b && t < B[i + 1]);
  if (n === 0) {
    s += escenaBar(f, t);
    s += subtitulo(f, t, true);
  } else if (n >= 1 && n <= 7) {
    const e = ESC[n - 1];
    const t0 = B[n], t1 = B[n + 1];
    s += fondo(W, H, t, e.color);
    // etiqueta
    if (n === 1) {
      const p = back(pr(t, t0 + 0.15, t0 + 0.6));
      const ls = H > W ? 1.9 : 2.2;
      s += `<g transform="translate(${f.lab.x} ${f.lab.y - 80 * ls * 0.5}) scale(${cl(p, 0, 1.2)})">${logo(0, 0, ls)}</g>`;
      const pd = eo(pr(t, 4.7, 5.1));
      if (pd > 0) s += `<g opacity="${pd}"><rect x="${f.lab.x}" y="${f.lab.y + 70}" width="${430}" height="74" rx="37" fill="${C.tinta}"/><text x="${f.lab.x + 215}" y="${f.lab.y + 120}" text-anchor="middle" font-family="Inter" font-weight="800" font-size="40" fill="${C.blanco}">chehagamos.com</text></g>`;
    } else if (e.etiqueta2 && t >= e.etiqueta2.desde - 0.25) {
      s += etiqueta(f, t, e.etiqueta2.texto, e.etiqueta2.desde - 0.05, t1);
    } else {
      s += etiqueta(f, t, e.etiqueta, t0, e.etiqueta2 ? e.etiqueta2.desde : t1);
    }
    const entTel = n === 1 ? pr(t, e.tel, e.tel + 0.6) : 1;
    const sac = n > 1 ? pr(t, t0, t0 + 0.45) : 0;
    s += telefono(f, t, e.capas, e.toques, entTel, sac);
    // Albus
    const entAl = n === 1 ? pr(t, t0 + 0.2, t0 + 0.7) : 1;
    const pose = idle(t, e.pose(t));
    if (conAlbus) s += ponerAlbus(f, t, pose, entAl);
    if (e.globo && t > e.globo.desde && t < e.globo.hasta) {
      const p = back(pr(t, e.globo.desde, e.globo.desde + 0.3)) * (1 - pr(t, e.globo.hasta - 0.2, e.globo.hasta));
      const vertG = H > W;
      const gx = vertG ? f.al.x + 70 * f.al.s : f.al.x + 330 * f.al.s, gy = vertG ? f.al.y - 10 * f.al.s : f.al.y + 20 * f.al.s;
      s += `<g transform="translate(${gx} ${gy}) scale(${p})"><rect x="-10" y="-80" width="300" height="100" rx="50" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="6"/>
        <path d="M30 14 L10 50 L70 18" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="6" stroke-linejoin="round"/><rect x="24" y="4" width="50" height="14" fill="${C.blanco}"/>
        <text x="140" y="-12" text-anchor="middle" font-family="Inter" font-weight="800" font-size="50" fill="${C.tinta}">${esc(e.globo.texto)}</text></g>`;
    }
    s += subtitulo(f, t);
  } else if (n === 8) {
    const t0 = B[8], t1 = B[9];
    s += claude(f, t, t0, t1);
    const pose = idle(t, { cabeza: Math.sin(t * 4) * 6, ojos: t > 41.9 ? 'feliz' : 'abierto', boca: 'sonrisa', mirar: [8, -4] });
    const vert = H > W;
    s += ponerAlbus(f, t, pose, 1, vert ? 0 : -60, vert ? 60 : 40, vert ? 1 : 0.95);
    s += subtitulo(f, t);
  } else {
    s += marca(f, t, B[9], conAlbus);
    s += subtitulo(f, t, true, H > W ? 1420 : null);
  }
  return s;
}

export function cuadro(fmt, tOut) {
  const t = fuente(tOut);
  T_SUB = NUEVO ? tOut : null;
  const f = FMT[fmt];
  const { W, H } = f;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${vin(W, H)}`;
  const ps = pase(tOut);
  if (!ps) {
    s += escena(f, t);
  } else {
    // pase suave de los juegos al cierre: fundido cruzado y Albus que salta de su lugar al del cierre
    const a = eio(ps.a);
    SIN_SUB = true;
    s += `<g>${escena(f, ps.tA, false)}</g><g opacity="${a}">${escena(f, ps.tB, false)}</g>`;
    SIN_SUB = false;
    const e8 = ESC[6];
    const poseA = idle(ps.tA, { ojos: 'feliz', boca: 'abierta', abre: 0.3, pata: 'saluda', pataAng: Math.sin(ps.tA * 7) * 10 });
    const { ax, ay, sAl } = albusMarca(f);
    const x = lerp(f.al.x, ax, a), y = lerp(f.al.y, ay, a) - Math.sin(a * Math.PI) * (H > W ? 160 : 110), sc = lerp(f.al.s, sAl, a);
    s += `<g transform="translate(${x} ${y}) scale(${sc})">${albus(poseA)}</g>`;
    s += a < 0.5 ? subtitulo(f, ps.tA) : subtitulo(f, ps.tB, true, H > W ? 1420 : null);
  }
  // cortinas de burbuja
  s += burbujaWipe(W, H, pr(t, B[1] - 0.3, B[1] + 0.3));
  // cortes internos: un destello suave
  for (let i = 2; i <= 7; i++) {
    const p = pr(t, B[i] - 0.08, B[i] + 0.16);
    if (p > 0 && p < 1) s += `<rect width="${W}" height="${H}" fill="${C.papel}" opacity="${0.5 * Math.sin(p * Math.PI)}"/>`;
  }
  // fundido de entrada y salida
  const fin = pr(tOut, TOTAL_OUT - 0.5, TOTAL_OUT);
  if (tOut < 0.25) s += `<rect width="${W}" height="${H}" fill="#000" opacity="${1 - tOut / 0.25}"/>`;
  if (fin > 0) s += `<rect width="${W}" height="${H}" fill="#000" opacity="${fin}"/>`;
  return s + '</svg>';
}

const opciones = { font: { loadSystemFonts: true, defaultFontFamily: 'Inter' } };
export const render = (fmt, t) => new Resvg(cuadro(fmt, t), opciones).render();

if ((process.argv[1] ?? '').endsWith('video.mjs')) {
  const [fmt = '9x16', modo = 'foto', ...resto] = process.argv.slice(2);
  if (modo === 'foto') {
    for (const ts of resto) fs.writeFileSync(`ref/${fmt}-${ts}.png`, render(fmt, Number(ts)).asPng());
  } else if (modo === 'raw') {
    // escribe RGBA crudo a stdout desde el cuadro a hasta b
    const a = Number(resto[0] ?? 0), b = Number(resto[1] ?? Math.round(TOTAL_OUT * FPS));
    for (let i = a; i < b; i++) {
      if (i % 3 === 0) { if (global.gc) global.gc(); await new Promise((ok) => setImmediate(ok)); }
      const r = render(fmt, i / FPS);
      const buf = Buffer.from(r.pixels); let off = 0; while (off < buf.length) { try { off += fs.writeSync(1, buf, off); } catch (e) { if (e.code !== "EAGAIN") throw e; } }
    }
  }
}
export { TOTAL, FPS, FMT };
