// Albus 2.0 (dueño, 14/12/2026): el mismo gato atigrado, ahora canchero, rebelde y para adelante. No habla: todo lo dice
// con la cara y el cuerpo, como el festejo de Duolingo cuando ganás. Pañuelo naranja de marca en lugar del collar,
// mirada de costado con párpado bajo, cejas firmes, media sonrisa de lado, muesca en la oreja y cola en alto.
// albus2(p) devuelve un <g> en una caja de 400x400 (pies en y≈384), igual que albus() para poder reemplazarlo.
import { F } from './albusDibujo';

const C = { naranja: '#FF4A1C', naranjaOsc: '#D93A12', tinta: '#121212', blanco: '#FFFFFF', rosa: '#FF9C86', sol: '#FFC21A' };
const L = 7;

function ojo(cx, cy, rx, ry, { tipo, mirar = [8, 2], lado = 1 }) {
  if (tipo === 'feliz') return `<path d="M${cx - rx} ${cy + 8} Q${cx} ${cy - ry * 1.15} ${cx + rx} ${cy + 8}" fill="none" stroke="${C.tinta}" stroke-width="${L * 1.15}" stroke-linecap="round"/>`;
  if (tipo === 'cerrado') return `<path d="M${cx - rx} ${cy + 2} Q${cx} ${cy + ry * 0.5} ${cx + rx} ${cy + 2}" fill="none" stroke="${C.tinta}" stroke-width="${L}" stroke-linecap="round"/>`;
  const [mx, my] = mirar;
  const grande = tipo === 'grande';
  const ryy = grande ? ry * 1.1 : ry;
  let s = `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ryy}" fill="${F.ojo}" stroke="${C.tinta}" stroke-width="${L * 0.8}"/>
  <ellipse cx="${cx + mx}" cy="${cy + 3 + my}" rx="${rx * 0.5}" ry="${ryy * 0.62}" fill="${C.tinta}"/>
  <circle cx="${cx + mx - rx * 0.2}" cy="${cy - ryy * 0.05 + my}" r="${rx * 0.2}" fill="${C.blanco}"/>`;
  if (!grande) {
    // párpado canchero: baja en diagonal (más bajo del lado de adentro), mirada segura
    const adentro = lado > 0 ? cx + rx : cx - rx, afuera = lado > 0 ? cx - rx : cx + rx;
    s += `<path d="M${afuera - 6 * lado} ${cy - ryy * 0.25} L${adentro + 6 * lado} ${cy - ryy * 0.02} L${adentro + 6 * lado} ${cy - ryy - 10} L${afuera - 6 * lado} ${cy - ryy - 10} Z" fill="${F.pelo}"/>
    <path d="M${afuera - 4 * lado} ${cy - ryy * 0.25} L${adentro + 4 * lado} ${cy - ryy * 0.02}" stroke="${C.tinta}" stroke-width="${L}" stroke-linecap="round"/>`;
  }
  return s;
}

function cejas(tipo) {
  if (tipo === 'una') return `<path d="M134 132 L180 146" stroke="${C.tinta}" stroke-width="9" stroke-linecap="round"/><path d="M222 122 Q244 104 268 114" fill="none" stroke="${C.tinta}" stroke-width="9" stroke-linecap="round"/>`;
  if (tipo === 'arriba') return `<path d="M134 120 Q156 104 180 114 M220 114 Q244 104 266 120" fill="none" stroke="${C.tinta}" stroke-width="9" stroke-linecap="round"/>`;
  return `<path d="M134 134 L180 148 M220 148 L266 134" stroke="${C.tinta}" stroke-width="9" stroke-linecap="round"/>`;
}

function boca(tipo) {
  const bigote = `<path d="M200 220 L200 228" stroke="${C.tinta}" stroke-width="5" stroke-linecap="round"/>`;
  if (tipo === 'gana') return `${bigote}<path d="M174 228 Q200 282 226 228 Z" fill="${C.tinta}" stroke="${C.tinta}" stroke-width="5" stroke-linejoin="round"/><ellipse cx="200" cy="256" rx="12" ry="7" fill="${C.rosa}"/><path d="M182 230 L218 230" stroke="${C.blanco}" stroke-width="5" stroke-linecap="round"/>`;
  // media sonrisa de lado: sube a la derecha
  return `${bigote}<path d="M182 236 Q196 242 206 234 Q214 228 222 222" fill="none" stroke="${C.tinta}" stroke-width="5.5" stroke-linecap="round"/><path d="M219 219 l6 6" stroke="${C.tinta}" stroke-width="4" stroke-linecap="round"/>`;
}

const brazo = (d, extra = '') => `<path d="${d}" fill="none" stroke="${C.tinta}" stroke-width="44" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${F.pelo}" stroke-width="30" stroke-linecap="round"/>${extra}`;
const puno = (x, y) => `<circle cx="${x}" cy="${y}" r="25" fill="${F.claro}" stroke="${C.tinta}" stroke-width="${L * 0.8}"/><path d="M${x - 12} ${y - 6} q6 -5 12 0 q6 -5 12 0" fill="none" stroke="${C.tinta}" stroke-width="3.5" stroke-linecap="round"/>`;

/**
 * p: { cara: 'canchero'|'gana'|'ceja'|'guino'|'duerme', squash, brazoAng (grados), brazos: null|'cruzados'|'puno'|'dosPunos'|'senala'|'celular',
 *      salto (px hacia arriba), viento (0..1, el pañuelo), cola (grados), cabeza (grados), mochila (bool), mirar }
 */
export function albus2(p = {}) {
  const cara = p.cara ?? 'canchero';
  const cab = p.cabeza ?? -4;
  const v = p.viento ?? 0.5;
  const salto = p.salto ?? 0;
  const ojoTipo = cara === 'gana' ? 'feliz' : cara === 'duerme' ? 'cerrado' : 'abierto';
  const mirar = p.mirar ?? (cara === 'ceja' ? [0, 0] : [9, 3]);

  let brazos = '';
  if (p.brazos === 'cruzados') {
    brazos = brazo('M132 318 Q200 344 262 306') + brazo('M268 324 Q200 350 138 312') + puno(142, 312).replace('r="25"', 'r="20"') + puno(258, 306).replace('r="25"', 'r="20"');
  } else if (p.brazos === 'puno') {
    brazos = brazo('M262 300 Q338 250 344 104') + puno(346, 84);
  } else if (p.brazos === 'dosPunos') {
    brazos = brazo('M262 300 Q338 250 344 104') + puno(346, 84) + brazo('M138 300 Q62 250 56 104') + puno(54, 84);
  } else if (p.brazos === 'senala') {
    brazos = brazo('M262 300 Q316 296 352 264') + `<ellipse cx="364" cy="256" rx="24" ry="18" transform="rotate(-30 364 256)" fill="${F.claro}" stroke="${C.tinta}" stroke-width="${L * 0.8}"/>`;
  } else if (p.brazos === 'celular') {
    brazos = brazo('M262 304 Q306 290 312 246') + `<g transform="rotate(10 318 214)"><rect x="290" y="168" width="58" height="96" rx="12" fill="${C.tinta}"/><rect x="296" y="176" width="46" height="78" rx="7" fill="#f6f5f2"/><rect x="302" y="184" width="34" height="18" rx="4" fill="${C.naranja}"/><rect x="302" y="208" width="34" height="6" rx="3" fill="#cfcac2"/><rect x="302" y="219" width="26" height="6" rx="3" fill="#cfcac2"/></g>` + puno(310, 250).replace('r="25"', 'r="21"');
  }

  const mochila = p.mochila ? `<rect x="96" y="276" width="50" height="86" rx="16" fill="${C.naranjaOsc}" stroke="${C.tinta}" stroke-width="${L}"/><path d="M150 266 Q160 320 156 362 M250 266 Q240 320 244 362" fill="none" stroke="${C.tinta}" stroke-width="12" stroke-linecap="round"/><path d="M150 266 Q160 320 156 362 M250 266 Q240 320 244 362" fill="none" stroke="${C.naranja}" stroke-width="6" stroke-linecap="round"/>` : '';

  // cola en alto, en signo de pregunta
  const colaD = 'M112 352 Q36 344 40 268 Q44 206 92 196 Q124 192 116 222';
  const lineas = salto > 0 ? `<path d="M150 ${400 - salto * 0.2} l-8 30 M200 ${404 - salto * 0.2} l0 34 M250 ${400 - salto * 0.2} l8 30" stroke="${C.tinta}" stroke-width="7" stroke-linecap="round" opacity="0.5"/>` : '';

  return `<g>
  <ellipse cx="200" cy="384" rx="${125 - salto * 0.4}" ry="16" fill="${C.tinta}" opacity="${0.12 - salto * 0.0005}"/>
  ${lineas}
  <g transform="translate(0 ${-salto}) rotate(${p.inclina ?? 0} 200 384) translate(200 384) scale(${1 + (p.squash ?? 0) * 0.5} ${1 - (p.squash ?? 0)}) translate(-200 -384)">
  <g transform="rotate(${p.cola ?? 0} 112 352)">
    <path d="${colaD}" fill="none" stroke="${C.tinta}" stroke-width="40" stroke-linecap="round"/>
    <path d="${colaD}" fill="none" stroke="${F.pelo}" stroke-width="26" stroke-linecap="round"/>
    <path d="M100 196 Q124 192 116 222" fill="none" stroke="${F.raya}" stroke-width="26" stroke-linecap="round"/>
    <path d="M44 290 l28 2 M42 256 l28 6 M56 330 l22 -10" stroke="${F.raya}" stroke-width="9" stroke-linecap="round"/>
  </g>
  ${mochila}
  <path d="M120 372 Q104 300 140 262 L260 262 Q296 300 280 372 Z" fill="${F.pelo}" stroke="${C.tinta}" stroke-width="${L}" stroke-linejoin="round"/>
  <path d="M162 372 Q164 304 200 294 Q236 304 238 372 Z" fill="${F.dorado}"/>
  <path d="M126 300 Q140 306 150 302 M122 326 l26 4 M124 350 l24 -2 M274 300 Q260 306 250 302 M278 326 l-26 4 M276 350 l-24 -2" fill="none" stroke="${F.raya}" stroke-width="8" stroke-linecap="round"/>
  <ellipse cx="168" cy="372" rx="26" ry="16" fill="${F.claro}" stroke="${C.tinta}" stroke-width="${L * 0.8}"/>
  <ellipse cx="232" cy="372" rx="26" ry="16" fill="${F.claro}" stroke="${C.tinta}" stroke-width="${L * 0.8}"/>
  <!-- pañuelo naranja: triángulo sobre el pecho y dos puntas al viento -->
  <path d="M250 262 Q${292 + v * 30} ${250 - v * 26} ${322 + v * 40} ${258 - v * 30} L${312 + v * 34} ${278 - v * 18} Q${282 + v * 14} ${272 - v * 6} 254 276 Z" fill="${C.naranjaOsc}" stroke="${C.tinta}" stroke-width="5" stroke-linejoin="round"/>
  <path d="M252 270 Q${286 + v * 20} ${282 - v * 6} ${304 + v * 30} ${298 - v * 10} L${290 + v * 24} ${308 - v * 6} Q${270 + v * 8} ${292} 248 282 Z" fill="${C.naranja}" stroke="${C.tinta}" stroke-width="5" stroke-linejoin="round"/>
  <path d="M136 256 Q200 286 264 256 L262 274 Q232 290 200 318 Q168 290 138 274 Z" fill="${C.naranja}" stroke="${C.tinta}" stroke-width="${L}" stroke-linejoin="round"/>
  <path d="M176 284 l8 4 M206 296 l8 -4 M196 274 l8 2" stroke="${C.tinta}" stroke-width="4" stroke-linecap="round" opacity="0.35"/>
  <circle cx="254" cy="266" r="11" fill="${C.naranjaOsc}" stroke="${C.tinta}" stroke-width="5"/>
  <g transform="rotate(${p.brazoAng ?? 0} 262 300)">${brazos}</g>
  <g transform="rotate(${cab} 200 258)">
    <g transform="rotate(-6 130 110)"><path d="M98 156 Q86 100 104 46 Q150 78 174 108 Z" fill="${F.pelo}" stroke="${C.tinta}" stroke-width="${L}" stroke-linejoin="round"/><path d="M112 76 Q140 96 154 112 Q124 122 118 146 Q106 110 112 76 Z" fill="${F.orejaIn}"/></g>
    <g transform="rotate(4 270 110)"><path d="M302 156 Q311 116 306 96 L292 88 L302 74 Q300 58 296 46 Q250 78 226 108 Z" fill="${F.pelo}" stroke="${C.tinta}" stroke-width="${L}" stroke-linejoin="round"/><path d="M288 76 Q260 96 246 112 Q276 122 282 146 Q290 118 288 100 Z" fill="${F.orejaIn}"/></g>
    <path d="M96 200 Q92 140 118 112 Q160 100 200 102 Q240 100 282 112 Q308 140 304 200 Q300 262 200 266 Q100 262 96 200 Z" fill="${F.pelo}" stroke="${C.tinta}" stroke-width="${L}" stroke-linejoin="round"/>
    <path d="M140 196 Q132 236 168 252 L232 252 Q268 236 260 196 Q232 176 200 178 Q168 176 140 196 Z" fill="${F.claro}" opacity="0.55"/>
    <path d="M200 110 L200 138 M184 112 Q186 126 190 136 M216 112 Q214 126 210 136" stroke="${F.raya}" stroke-width="7" stroke-linecap="round" fill="none"/>
    <path d="M100 178 Q116 182 132 176 M100 200 l28 0 M104 222 l24 -6 M300 178 Q284 182 268 176 M300 200 l-28 0 M296 222 l-24 -6" stroke="${F.raya}" stroke-width="7" stroke-linecap="round" fill="none"/>
    <path d="M160 226 Q160 204 200 206 Q240 204 240 226 Q240 258 200 260 Q160 258 160 226 Z" fill="${F.blanco}"/>
    ${ojo(158, 174, 24, 25, { tipo: ojoTipo, mirar, lado: 1 })}${ojo(242, 174, 24, 25, { tipo: cara === 'ceja' ? 'grande' : cara === 'guino' ? 'cerrado' : ojoTipo, mirar, lado: -1 })}
    ${cara === 'gana' ? cejas('arriba') : cara === 'ceja' ? cejas('una') : cara === 'duerme' ? '' : cejas('firme')}
    ${cara === 'duerme' ? `<text x="318" y="150" font-family="Archivo, sans-serif" font-weight="900" font-size="44" fill="${C.naranja}" stroke="${C.tinta}" stroke-width="3">z</text><text x="350" y="112" font-family="Archivo, sans-serif" font-weight="900" font-size="30" fill="${C.naranja}" stroke="${C.tinta}" stroke-width="3">z</text>` : ''}
    <path d="M188 204 Q200 200 212 204 Q212 212 200 220 Q188 212 188 204 Z" fill="${F.nariz}" stroke="${F.raya}" stroke-width="4.5" stroke-linejoin="round"/>
    ${boca(cara === 'gana' ? 'gana' : 'canchera')}
    <path d="M166 226 L100 214 M166 234 L102 240 M234 226 L300 214 M234 234 L298 240" stroke="${C.tinta}" stroke-width="2.6" stroke-linecap="round" opacity="0.55"/>
  </g>
  </g>
  </g>`;
}
