// Albus, el gato del Botánico: mascota de Che, hagamos, armada por partes para animar.
// Versión 2: basada en las fotos del Albus real (atigrado marrón y gris, ojos verdes, nariz rosa,
// mentón blanco, orejas grandes, rayas en la frente y punta de la cola oscura).
// albus(p) devuelve un <g> en una caja de 400x400 (pies en y≈384).
const C = { naranja: '#FF4A1C', naranjaOsc: '#D93A12', tinta: '#121212', papel: '#F6F5F2', tinte: '#FFE6DE', sol: '#FFC21A', blanco: '#FFFFFF', rosa: '#FF9C86' };

const L = 7;
export const F = {
  pelo: '#9C7D5C',      // marrón atigrado
  claro: '#C8A880',     // pelo claro (mejillas, patas)
  raya: '#3B2F27',      // rayas oscuras
  dorado: '#D9A066',    // panza y pecho dorados
  blanco: '#FBF5EC',    // mentón y hocico
  ojo: '#A8C77A',       // verde claro
  ojoOsc: '#6F9250',
  nariz: '#E8968A',
  orejaIn: '#F0B9AE',
};

function ojo(cx, cy, rx, ry, p) {
  const { parpado = 0, mirar = [0, 0], tipo = 'abierto' } = p;
  const k = tipo === 'grande' ? 1.15 : 1;
  const cierre = Math.min(1, Math.max(0, parpado));
  if (cierre > 0.85 || tipo === 'cerrado') {
    return `<path d="M${cx - rx} ${cy + 4} Q${cx} ${cy - ry * 0.9} ${cx + rx} ${cy + 4}" fill="none" stroke="${C.tinta}" stroke-width="${L}" stroke-linecap="round"/>`;
  }
  if (tipo === 'feliz') {
    return `<path d="M${cx - rx} ${cy + 6} Q${cx} ${cy - ry * 1.1} ${cx + rx} ${cy + 6}" fill="none" stroke="${C.tinta}" stroke-width="${L * 1.1}" stroke-linecap="round"/>`;
  }
  const [mx, my] = mirar;
  const ryy = ry * k * (1 - cierre);
  // ojo verde con pupila grande, como en las fotos
  let s = `<ellipse cx="${cx}" cy="${cy}" rx="${rx * k}" ry="${Math.max(2, ryy)}" fill="${F.ojo}" stroke="${C.tinta}" stroke-width="${L * 0.8}"/>`;
  if (ryy > 6) {
    const pr = tipo === 'grande' ? 0.72 : 0.6;
    s += `<ellipse cx="${cx + mx * 0.8}" cy="${cy + 2 + my}" rx="${rx * pr * k}" ry="${Math.min(ry * (pr + 0.12) * k, ryy * 0.86)}" fill="${C.tinta}"/>
    <path d="M${cx - rx * k * 0.8} ${cy + ryy * 0.45} Q${cx} ${cy + ryy * 0.95} ${cx + rx * k * 0.8} ${cy + ryy * 0.45}" fill="none" stroke="${F.ojoOsc}" stroke-width="3" opacity="0.6"/>
    <circle cx="${cx + mx - rx * 0.25}" cy="${cy - ry * 0.25 * (1 - cierre) + my}" r="${rx * 0.24}" fill="${C.blanco}"/>
    <circle cx="${cx + mx + rx * 0.22}" cy="${cy + ry * 0.2 + my}" r="${rx * 0.1}" fill="${C.blanco}" opacity="0.8"/>`;
  }
  if (tipo === 'medio') {
    // párpado de aburrido: tapa la mitad de arriba
    s += `<path d="M${cx - rx * k - 5} ${cy + 2} A${rx * k + 5} ${ry * k + 5} 0 0 1 ${cx + rx * k + 5} ${cy + 2} Z" fill="${F.pelo}"/>
    <path d="M${cx - rx * k - 2} ${cy + 2} L${cx + rx * k + 2} ${cy + 2}" stroke="${C.tinta}" stroke-width="${L * 0.9}" stroke-linecap="round"/>`;
  }
  return s;
}

function boca(tipo, abre = 0) {
  if (tipo === 'o') return `<ellipse cx="200" cy="236" rx="11" ry="${13 + abre * 4}" fill="${C.tinta}"/>`;
  if (tipo === 'plana') return `<path d="M200 220 L200 228 M184 234 Q200 230 216 234" fill="none" stroke="${C.tinta}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
  const bigote = `<path d="M200 220 L200 228 M182 228 Q191 240 200 228 Q209 240 218 228" fill="none" stroke="${C.tinta}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
  if (tipo === 'abierta') {
    const h = 16 + abre * 10;
    return `${bigote}<path d="M184 232 Q200 ${232 + h * 1.6} 216 232 Z" fill="${C.tinta}" stroke="${C.tinta}" stroke-width="4" stroke-linejoin="round"/>
    <ellipse cx="200" cy="${234 + h * 0.95}" rx="9" ry="${h * 0.3}" fill="${C.rosa}"/>`;
  }
  return `${bigote}<path d="M190 236 Q200 254 210 236 Z" fill="${C.rosa}" stroke="${C.tinta}" stroke-width="4" stroke-linejoin="round"/>`;
}

/**
 * p: { ojos: 'abierto'|'medio'|'grande'|'feliz'|'guino'|'cerrado', parpado, mirar:[x,y], boca, abre,
 *      cola (grados), cabeza (grados), oreja (grados), pata: null|'senala'|'saluda', pataAng (grados),
 *      squash (0 = normal), ceja: 0..1 (sorpresa) }
 */
export function albus(p = {}) {
  const ojos = p.ojos ?? 'abierto';
  const mirar = p.mirar ?? [3, 0];
  const parpado = p.parpado ?? 0;
  const oI = ojos === 'guino' ? { tipo: 'abierto', mirar, parpado } : { tipo: ojos, mirar, parpado };
  const oD = ojos === 'guino' ? { tipo: 'cerrado' } : { tipo: ojos, mirar, parpado };
  const cola = p.cola ?? 0;
  const cab = p.cabeza ?? 0;
  const oreja = p.oreja ?? 0;
  const sq = p.squash ?? 0;

  let pata = '';
  if (p.pata === 'senala' || p.pata === 'saluda') {
    const ang = p.pataAng ?? 0;
    const forma = p.pata === 'saluda'
      ? { d: 'M262 300 Q318 290 336 236', px: 340, py: 220, rot: -70, r: 'M290 290 l8 -14 M312 270 l12 -8 M326 250 l14 -2' }
      : { d: 'M272 300 Q320 300 350 276', px: 360, py: 268, rot: -30, r: 'M296 290 l4 14 M318 286 l8 12 M336 280 l10 10' };
    pata = `<g transform="rotate(${ang} 266 300)">
      <path d="${forma.d}" fill="none" stroke="${C.tinta}" stroke-width="44" stroke-linecap="round"/>
      <path d="${forma.d}" fill="none" stroke="${F.pelo}" stroke-width="30" stroke-linecap="round"/>
      <path d="${forma.r}" stroke="${F.raya}" stroke-width="6" stroke-linecap="round"/>
      <ellipse cx="${forma.px}" cy="${forma.py}" rx="24" ry="20" transform="rotate(${forma.rot} ${forma.px} ${forma.py})" fill="${F.claro}" stroke="${C.tinta}" stroke-width="${L * 0.8}"/>
    </g>`;
  }

  const colaD = 'M110 350 Q40 350 42 290 Q44 240 80 230';
  return `<g transform="translate(200 384) scale(${1 + sq * 0.5} ${1 - sq}) translate(-200 -384)">
  <ellipse cx="200" cy="384" rx="125" ry="16" fill="${C.tinta}" opacity="0.12"/>
  <g transform="rotate(${cola} 110 350)">
    <path d="${colaD}" fill="none" stroke="${C.tinta}" stroke-width="40" stroke-linecap="round"/>
    <path d="${colaD}" fill="none" stroke="${F.pelo}" stroke-width="26" stroke-linecap="round"/>
    <path d="M58 248 Q44 240 80 230" fill="none" stroke="${F.raya}" stroke-width="26" stroke-linecap="round"/>
    <path d="M48 276 l26 2 M42 306 l28 0 M54 336 l22 -10" stroke="${F.raya}" stroke-width="9" stroke-linecap="round"/>
  </g>
  <path d="M120 372 Q104 300 140 262 L260 262 Q296 300 280 372 Z" fill="${F.pelo}" stroke="${C.tinta}" stroke-width="${L}" stroke-linejoin="round"/>
  <path d="M162 372 Q164 304 200 294 Q236 304 238 372 Z" fill="${F.dorado}"/>
  <path d="M180 300 l20 10 l20 -10 M174 322 l26 8 l26 -8" fill="none" stroke="${F.raya}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity="0.55"/>
  <path d="M126 300 Q140 306 150 302 M122 326 l26 4 M124 350 l24 -2 M274 300 Q260 306 250 302 M278 326 l-26 4 M276 350 l-24 -2" fill="none" stroke="${F.raya}" stroke-width="8" stroke-linecap="round"/>
  <ellipse cx="168" cy="372" rx="26" ry="16" fill="${F.claro}" stroke="${C.tinta}" stroke-width="${L * 0.8}"/>
  <ellipse cx="232" cy="372" rx="26" ry="16" fill="${F.claro}" stroke="${C.tinta}" stroke-width="${L * 0.8}"/>
  <path d="M160 366 l0 10 M176 366 l0 10 M224 366 l0 10 M240 366 l0 10" stroke="${C.tinta}" stroke-width="3.5" stroke-linecap="round" opacity="0.6"/>
  ${pata}
  <path d="M140 258 Q200 282 260 258" fill="none" stroke="${C.tinta}" stroke-width="14" stroke-linecap="round"/>
  <path d="M140 258 Q200 282 260 258" fill="none" stroke="${C.naranja}" stroke-width="8" stroke-linecap="round"/>
  <circle cx="200" cy="276" r="5" fill="none" stroke="${C.tinta}" stroke-width="3.5"/>
  <g transform="rotate(${-(p.cabeza ?? 0) * 0.4} 200 278)">
    <rect x="172" y="281" width="56" height="23" rx="11.5" fill="${F.blanco}" stroke="${C.tinta}" stroke-width="3"/>
    <text x="200" y="297.5" text-anchor="middle" font-family="Inter" font-weight="700" font-size="14.5" fill="${F.raya}">Albus</text>
  </g>
  <g transform="rotate(${cab} 200 258)">
    <g transform="rotate(${-oreja} 130 110)"><path d="M98 156 Q86 100 104 46 Q150 78 174 108 Z" fill="${F.pelo}" stroke="${C.tinta}" stroke-width="${L}" stroke-linejoin="round"/><path d="M112 76 Q140 96 154 112 Q124 122 118 146 Q106 110 112 76 Z" fill="${F.orejaIn}"/><path d="M116 92 l14 14 M114 108 l12 12" stroke="${C.blanco}" stroke-width="2.5" stroke-linecap="round" opacity="0.9"/></g>
    <g transform="rotate(${oreja} 270 110)"><path d="M302 156 Q314 100 296 46 Q250 78 226 108 Z" fill="${F.pelo}" stroke="${C.tinta}" stroke-width="${L}" stroke-linejoin="round"/><path d="M288 76 Q260 96 246 112 Q276 122 282 146 Q294 110 288 76 Z" fill="${F.orejaIn}"/><path d="M284 92 l-14 14 M286 108 l-12 12" stroke="${C.blanco}" stroke-width="2.5" stroke-linecap="round" opacity="0.9"/></g>
    <path d="M96 200 Q92 140 118 112 Q160 100 200 102 Q240 100 282 112 Q308 140 304 200 Q300 262 200 266 Q100 262 96 200 Z" fill="${F.pelo}" stroke="${C.tinta}" stroke-width="${L}" stroke-linejoin="round"/>
    <path d="M140 196 Q132 236 168 252 L232 252 Q268 236 260 196 Q232 176 200 178 Q168 176 140 196 Z" fill="${F.claro}" opacity="0.55"/>
    <path d="M200 110 L200 142 M184 112 Q186 128 190 140 M216 112 Q214 128 210 140 M168 118 Q172 130 176 138 M232 118 Q228 130 224 138" stroke="${F.raya}" stroke-width="7" stroke-linecap="round" fill="none"/>
    <path d="M100 178 Q116 182 132 176 M100 200 l28 0 M104 222 l24 -6 M300 178 Q284 182 268 176 M300 200 l-28 0 M296 222 l-24 -6" stroke="${F.raya}" stroke-width="7" stroke-linecap="round" fill="none"/>
    <path d="M182 196 Q170 212 176 218 M218 196 Q230 212 224 218" stroke="${F.raya}" stroke-width="4" stroke-linecap="round" fill="none" opacity="0.5"/>
    <path d="M160 226 Q160 204 200 206 Q240 204 240 226 Q240 258 200 260 Q160 258 160 226 Z" fill="${F.blanco}"/>
    <ellipse cx="128" cy="214" rx="15" ry="8" fill="${C.rosa}" opacity="0.45"/>
    <ellipse cx="272" cy="214" rx="15" ry="8" fill="${C.rosa}" opacity="0.45"/>
    ${p.ceja ? `<path d="M140 ${136 - p.ceja * 10} q20 -10 40 0 M220 ${136 - p.ceja * 10} q20 -10 40 0" fill="none" stroke="${C.tinta}" stroke-width="6" stroke-linecap="round"/>` : ''}
    ${ojo(158, 172, 24, 27, oI)}${ojo(242, 172, 24, 27, oD)}
    <path d="M147 165 Q140 186 150 196 M253 165 Q260 186 250 196" stroke="${C.tinta}" stroke-width="0" fill="none"/>
    <path d="M188 204 Q200 200 212 204 Q212 212 200 220 Q188 212 188 204 Z" fill="${F.nariz}" stroke="${F.raya}" stroke-width="4.5" stroke-linejoin="round"/>
    ${boca(p.boca ?? 'sonrisa', p.abre ?? 0)}
    <circle cx="176" cy="226" r="2.6" fill="${F.raya}" opacity="0.6"/><circle cx="170" cy="234" r="2.6" fill="${F.raya}" opacity="0.6"/><circle cx="224" cy="226" r="2.6" fill="${F.raya}" opacity="0.6"/><circle cx="230" cy="234" r="2.6" fill="${F.raya}" opacity="0.6"/>
    <path d="M166 226 L100 214 M166 234 L102 240 M168 242 L110 262 M234 226 L300 214 M234 234 L298 240 M232 242 L290 262" stroke="${C.tinta}" stroke-width="2.6" stroke-linecap="round" opacity="0.55"/>
  </g>
  </g>`;
}
