// Mascotas de Che, hagamos: cada función devuelve un <g> dibujado en una caja de 400x400.
// expr: 'feliz' | 'guino' | 'sorpresa'
export const C = {
  naranja: '#FF4A1C', naranjaOsc: '#D93A12', tinta: '#121212', papel: '#F6F5F2',
  tinte: '#FFE6DE', sol: '#FFC21A', blanco: '#FFFFFF', rosa: '#FF9C86',
};
const L = 7; // grosor de línea

function ojo(cx, cy, rx, ry, tipo, mirar = [0, 0]) {
  if (tipo === 'cerrado') {
    return `<path d="M${cx - rx} ${cy + 4} Q${cx} ${cy - ry * 0.9} ${cx + rx} ${cy + 4}" fill="none" stroke="${C.tinta}" stroke-width="${L}" stroke-linecap="round"/>`;
  }
  const k = tipo === 'grande' ? 1.15 : 1;
  const [mx, my] = mirar;
  return `<ellipse cx="${cx}" cy="${cy}" rx="${rx * k}" ry="${ry * k}" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="${L * 0.8}"/>
  <ellipse cx="${cx + mx}" cy="${cy + 3 + my}" rx="${rx * 0.55 * k}" ry="${ry * 0.6 * k}" fill="${C.tinta}"/>
  <circle cx="${cx + mx - rx * 0.2}" cy="${cy - ry * 0.18 + my}" r="${rx * 0.2}" fill="${C.blanco}"/>
  <circle cx="${cx + mx + rx * 0.18}" cy="${cy + ry * 0.25 + my}" r="${rx * 0.09}" fill="${C.blanco}"/>`;
}

function boca(cx, cy, w, expr) {
  if (expr === 'sorpresa') {
    return `<ellipse cx="${cx}" cy="${cy + 6}" rx="${w * 0.22}" ry="${w * 0.28}" fill="${C.tinta}"/>
    <ellipse cx="${cx}" cy="${cy + 14}" rx="${w * 0.13}" ry="${w * 0.1}" fill="${C.rosa}"/>`;
  }
  // sonrisa abierta con lengua
  const h = w * 0.55;
  return `<path d="M${cx - w / 2} ${cy} Q${cx} ${cy + h * 1.5} ${cx + w / 2} ${cy} Z" fill="${C.tinta}" stroke="${C.tinta}" stroke-width="${L * 0.6}" stroke-linejoin="round"/>
  <clipPath id="b${cx | 0}${cy | 0}"><path d="M${cx - w / 2} ${cy} Q${cx} ${cy + h * 1.5} ${cx + w / 2} ${cy} Z"/></clipPath>
  <ellipse clip-path="url(#b${cx | 0}${cy | 0})" cx="${cx}" cy="${cy + h * 0.85}" rx="${w * 0.28}" ry="${h * 0.35}" fill="${C.rosa}"/>`;
}

const sombra = (cx, cy, rx) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${rx * 0.13}" fill="${C.tinta}" opacity="0.12"/>`;

// 1) DALE: el globo de diálogo del logo, con cuerpo.
export function dale(expr = 'feliz') {
  const ojos = expr === 'guino'
    ? ojo(165, 150, 24, 29, 'abierto', [4, 0]) + ojo(240, 152, 24, 29, 'cerrado')
    : ojo(165, 150, 24, 29, expr === 'sorpresa' ? 'grande' : 'abierto', [4, 0]) + ojo(240, 150, 24, 29, expr === 'sorpresa' ? 'grande' : 'abierto', [4, 0]);
  const brazoIzq = expr === 'sorpresa'
    ? `<path d="M78 175 Q40 160 38 118" fill="none" stroke="${C.tinta}" stroke-width="${L * 2.4}" stroke-linecap="round"/>
       <path d="M78 175 Q40 160 38 118" fill="none" stroke="${C.naranja}" stroke-width="${L * 1.1}" stroke-linecap="round"/>
       <circle cx="38" cy="108" r="17" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="${L * 0.8}"/>`
    : `<path d="M74 170 Q30 140 40 86" fill="none" stroke="${C.tinta}" stroke-width="${L * 2.4}" stroke-linecap="round"/>
       <path d="M74 170 Q30 140 40 86" fill="none" stroke="${C.naranja}" stroke-width="${L * 1.1}" stroke-linecap="round"/>
       <circle cx="42" cy="76" r="18" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="${L * 0.8}"/>
       <path d="M18 60 Q12 52 16 44 M26 50 Q24 40 30 34" fill="none" stroke="${C.tinta}" stroke-width="4" stroke-linecap="round" opacity="0.55"/>`;
  const brazoDer = expr === 'sorpresa'
    ? `<path d="M330 175 Q368 160 370 118" fill="none" stroke="${C.tinta}" stroke-width="${L * 2.4}" stroke-linecap="round"/>
       <path d="M330 175 Q368 160 370 118" fill="none" stroke="${C.naranja}" stroke-width="${L * 1.1}" stroke-linecap="round"/>
       <circle cx="370" cy="108" r="17" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="${L * 0.8}"/>`
    : `<path d="M330 200 Q356 232 372 214" fill="none" stroke="${C.tinta}" stroke-width="${L * 2.4}" stroke-linecap="round"/>
       <path d="M330 200 Q356 232 372 214" fill="none" stroke="${C.naranja}" stroke-width="${L * 1.1}" stroke-linecap="round"/>
       <g transform="rotate(12 378 190)"><rect x="356" y="150" width="46" height="80" rx="9" fill="${C.tinta}"/>
       <rect x="361" y="158" width="36" height="62" rx="4" fill="${C.papel}"/>
       <path d="M379 170c-6 0-11 4.5-11 10 0 3 1.5 5.6 4 7.4l-1 4.6 5-2.7c1 .2 2 .3 3 .3 6 0 11-4.5 11-10s-5-9.6-11-9.6z" fill="${C.naranja}"/>
       <rect x="366" y="200" width="26" height="4" rx="2" fill="${C.tinta}" opacity="0.35"/><rect x="366" y="208" width="18" height="4" rx="2" fill="${C.tinta}" opacity="0.35"/></g>
       <circle cx="366" cy="212" r="17" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="${L * 0.8}"/>`;
  return `<g>
  ${sombra(200, 382, 120)}
  <!-- piernas -->
  <path d="M172 300 L166 352 M232 300 L238 352" stroke="${C.tinta}" stroke-width="${L * 1.6}" stroke-linecap="round"/>
  <path d="M136 362 Q138 340 168 344 Q190 346 188 364 Z" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="${L * 0.8}" stroke-linejoin="round"/>
  <path d="M264 362 Q262 340 232 344 Q212 346 214 364 Z" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="${L * 0.8}" stroke-linejoin="round"/>
  <path d="M140 362 L186 362 M216 362 L262 362" stroke="${C.naranja}" stroke-width="5"/>
  ${brazoIzq}${brazoDer}
  <!-- cuerpo: el globo del logo -->
  <g transform="translate(24 -4) scale(11)">
    <path d="M16 3C8.8 3 3 8.2 3 14.6c0 3.6 1.8 6.8 4.7 8.9L6.5 29l6.1-3.3c1.1.3 2.2.4 3.4.4 7.2 0 13-5.2 13-11.5S23.2 3 16 3z" fill="${C.naranja}" stroke="${C.tinta}" stroke-width="0.66" stroke-linejoin="round"/>
    <path d="M7 10.5c1.6-3.6 5-5.6 9-5.8" fill="none" stroke="${C.blanco}" stroke-width="0.9" stroke-linecap="round" opacity="0.55"/>
  </g>
  <!-- cachetes -->
  <ellipse cx="128" cy="200" rx="20" ry="12" fill="${C.rosa}" opacity="0.75"/>
  <ellipse cx="276" cy="200" rx="20" ry="12" fill="${C.rosa}" opacity="0.75"/>
  ${ojos}
  ${boca(203, 205, 64, expr)}
  <!-- los tres puntitos del logo, en la panza -->
  <circle cx="175" cy="262" r="8" fill="${C.tinta}"/><circle cx="203" cy="262" r="8" fill="${C.tinta}"/><circle cx="231" cy="262" r="8" fill="${C.tinta}"/>
  </g>`;
}

// 2) RUFO: gato naranja del Botánico, con pañuelo fileteado.
export function rufo(expr = 'feliz') {
  const ojos = expr === 'guino'
    ? ojo(160, 175, 22, 26, 'abierto', [3, 0]) + ojo(240, 177, 22, 26, 'cerrado')
    : ojo(160, 175, 22, 26, expr === 'sorpresa' ? 'grande' : 'abierto', [3, 0]) + ojo(240, 175, 22, 26, expr === 'sorpresa' ? 'grande' : 'abierto', [3, 0]);
  const bocaGato = expr === 'sorpresa'
    ? `<ellipse cx="200" cy="232" rx="12" ry="15" fill="${C.tinta}"/>`
    : `<path d="M200 218 L200 226 M182 226 Q191 238 200 226 Q209 238 218 226" fill="none" stroke="${C.tinta}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
       ${expr === 'feliz' ? `<path d="M190 234 Q200 252 210 234 Z" fill="${C.rosa}" stroke="${C.tinta}" stroke-width="4" stroke-linejoin="round"/>` : ''}`;
  const pata = expr === 'sorpresa'
    ? '' // sorpresa: patas abajo
    : `<g><path d="M272 300 Q320 300 350 276" fill="none" stroke="${C.tinta}" stroke-width="44" stroke-linecap="round"/>
       <path d="M272 300 Q320 300 350 276" fill="none" stroke="${C.naranja}" stroke-width="30" stroke-linecap="round"/>
       <path d="M300 286 l6 24 M324 282 l8 20" stroke="${C.tinta}" stroke-width="5" stroke-linecap="round"/>
       <ellipse cx="360" cy="268" rx="24" ry="20" transform="rotate(-30 360 268)" fill="${C.tinte}" stroke="${C.tinta}" stroke-width="${L * 0.8}"/>
       <path d="M366 252 l8 -4 M372 262 l9 -2 M372 274 l8 1" stroke="${C.tinta}" stroke-width="3.5" stroke-linecap="round"/></g>`;
  return `<g>
  ${sombra(200, 384, 125)}
  <!-- cola -->
  <path d="M110 350 Q40 350 42 290 Q44 240 80 230" fill="none" stroke="${C.tinta}" stroke-width="40" stroke-linecap="round"/>
  <path d="M110 350 Q40 350 42 290 Q44 240 80 230" fill="none" stroke="${C.naranja}" stroke-width="26" stroke-linecap="round"/>
  <path d="M52 268 l24 6 M44 300 l26 2 M56 334 l20 -8" stroke="${C.tinta}" stroke-width="6" stroke-linecap="round"/>
  <!-- cuerpo -->
  <path d="M120 372 Q104 300 140 262 L260 262 Q296 300 280 372 Z" fill="${C.naranja}" stroke="${C.tinta}" stroke-width="${L}" stroke-linejoin="round"/>
  <path d="M168 372 Q170 310 200 300 Q230 310 232 372 Z" fill="${C.tinte}"/>
  <path d="M128 318 l22 4 M272 318 l-22 4 M124 344 l22 0 M276 344 l-22 0" stroke="${C.tinta}" stroke-width="6" stroke-linecap="round"/>
  <!-- patas delanteras -->
  <ellipse cx="168" cy="372" rx="26" ry="16" fill="${C.tinte}" stroke="${C.tinta}" stroke-width="${L * 0.8}"/>
  ${expr === 'sorpresa' || true ? `<ellipse cx="232" cy="372" rx="26" ry="16" fill="${C.tinte}" stroke="${C.tinta}" stroke-width="${L * 0.8}"/>` : ''}
  ${pata}
  <!-- pañuelo fileteado -->
  <path d="M128 262 Q200 290 272 262 L262 248 Q200 268 138 248 Z" fill="${C.sol}" stroke="${C.tinta}" stroke-width="${L * 0.8}" stroke-linejoin="round"/>
  <path d="M176 272 L200 318 L224 272 Z" fill="${C.sol}" stroke="${C.tinta}" stroke-width="${L * 0.8}" stroke-linejoin="round"/>
  <path d="M190 282 q10 -10 20 0 q-10 10 -4 18" fill="none" stroke="${C.naranjaOsc}" stroke-width="3.5" stroke-linecap="round"/>
  <path d="M150 262 q6 -6 12 0 M238 262 q6 -6 12 0" fill="none" stroke="${C.naranjaOsc}" stroke-width="3.5" stroke-linecap="round"/>
  <!-- cabeza con orejas -->
  <path d="M96 200 Q90 130 112 70 Q150 92 168 108 Q200 100 232 108 Q250 92 288 70 Q310 130 304 200 Q300 262 200 266 Q100 262 96 200 Z" fill="${C.naranja}" stroke="${C.tinta}" stroke-width="${L}" stroke-linejoin="round"/>
  <path d="M118 92 Q140 104 150 116 Q126 124 122 140 Z M282 92 Q260 104 250 116 Q274 124 278 140 Z" fill="${C.rosa}"/>
  <!-- rayas de la frente -->
  <path d="M200 112 L200 138 M178 114 L184 136 M222 114 L216 136" stroke="${C.tinta}" stroke-width="6.5" stroke-linecap="round"/>
  <path d="M100 196 l26 2 M102 218 l24 -4 M300 196 l-26 2 M298 218 l-24 -4" stroke="${C.tinta}" stroke-width="6" stroke-linecap="round"/>
  <!-- hocico -->
  <ellipse cx="200" cy="222" rx="46" ry="30" fill="${C.tinte}"/>
  <ellipse cx="128" cy="212" rx="16" ry="9" fill="${C.rosa}" opacity="0.8"/>
  <ellipse cx="272" cy="212" rx="16" ry="9" fill="${C.rosa}" opacity="0.8"/>
  ${ojos}
  <path d="M190 206 L210 206 L200 218 Z" fill="${C.tinta}" stroke="${C.tinta}" stroke-width="4" stroke-linejoin="round"/>
  ${bocaGato}
  <path d="M150 222 L104 214 M150 232 L106 238 M250 222 L296 214 M250 232 L294 238" stroke="${C.tinta}" stroke-width="3" stroke-linecap="round" opacity="0.7"/>
  </g>`;
}

// 3) BONDI: un colectivo porteño con filete.
function filete(x, y, s, flip = false) {
  const t = `translate(${x} ${y}) scale(${flip ? -s : s} ${s})`;
  return `<g transform="${t}" fill="none" stroke-linecap="round">
    <path d="M0 0 C 10 -14 30 -14 34 0 C 37 10 26 16 20 8 C 16 2 22 -3 26 1" stroke="${C.sol}" stroke-width="4"/>
    <path d="M0 0 C -6 10 -2 20 8 22" stroke="${C.sol}" stroke-width="4"/>
    <path d="M6 -8 C 14 -16 24 -14 28 -6" stroke="${C.blanco}" stroke-width="2"/>
    <circle cx="8" cy="22" r="3.5" fill="${C.sol}" stroke="none"/>
  </g>`;
}
export function bondi(expr = 'feliz') {
  const ojos = expr === 'guino'
    ? ojo(158, 152, 26, 30, 'abierto', [3, 2]) + ojo(242, 154, 26, 30, 'cerrado')
    : ojo(158, 152, 26, 30, expr === 'sorpresa' ? 'grande' : 'abierto', [3, 2]) + ojo(242, 152, 26, 30, expr === 'sorpresa' ? 'grande' : 'abierto', [3, 2]);
  const parrilla = expr === 'sorpresa'
    ? `<ellipse cx="200" cy="262" rx="26" ry="20" fill="${C.tinta}"/>`
    : `<path d="M150 250 Q200 296 250 250 Z" fill="${C.tinta}" stroke="${C.tinta}" stroke-width="5" stroke-linejoin="round"/>
       <path d="M166 256 L234 256" stroke="${C.blanco}" stroke-width="7" stroke-linecap="square"/>
       ${expr === 'feliz' ? `<ellipse cx="200" cy="276" rx="16" ry="7" fill="${C.rosa}"/>` : ''}`;
  return `<g>
  ${sombra(200, 386, 140)}
  <!-- ruedas -->
  <rect x="88" y="330" width="56" height="52" rx="18" fill="${C.tinta}"/>
  <rect x="256" y="330" width="56" height="52" rx="18" fill="${C.tinta}"/>
  <!-- espejos -->
  <path d="M74 120 Q48 118 46 150" fill="none" stroke="${C.tinta}" stroke-width="7" stroke-linecap="round"/>
  <rect x="30" y="146" width="30" height="44" rx="9" fill="${C.tinta}"/>
  <path d="M326 120 Q352 118 354 150" fill="none" stroke="${C.tinta}" stroke-width="7" stroke-linecap="round"/>
  <rect x="340" y="146" width="30" height="44" rx="9" fill="${C.tinta}"/>
  <!-- carrocería -->
  <rect x="70" y="40" width="260" height="310" rx="40" fill="${C.naranja}" stroke="${C.tinta}" stroke-width="${L}"/>
  <!-- franja inferior -->
  <path d="M72 290 L328 290 L328 312 Q328 348 290 348 L110 348 Q72 348 72 312 Z" fill="${C.tinta}"/>
  <!-- cartel de destino -->
  <rect x="104" y="54" width="192" height="40" rx="10" fill="${C.tinta}"/>
  <text x="200" y="82" text-anchor="middle" font-family="Inter" font-weight="800" font-size="21" fill="${C.sol}" letter-spacing="1">A HACER ALGO</text>
  <!-- parabrisas -->
  <rect x="94" y="104" width="212" height="104" rx="22" fill="${C.papel}" stroke="${C.tinta}" stroke-width="${L * 0.8}"/>
  <path d="M200 106 L200 206" stroke="${C.tinta}" stroke-width="5"/>
  <path d="M112 124 L136 112 M112 140 L150 120" stroke="${C.blanco}" stroke-width="5" stroke-linecap="round"/>
  ${ojos}
  <!-- cachetes -->
  <ellipse cx="116" cy="232" rx="18" ry="10" fill="${C.rosa}" opacity="0.8"/>
  <ellipse cx="284" cy="232" rx="18" ry="10" fill="${C.rosa}" opacity="0.8"/>
  <!-- faros -->
  <circle cx="104" cy="270" r="16" fill="${C.sol}" stroke="${C.tinta}" stroke-width="${L * 0.8}"/>
  <circle cx="296" cy="270" r="16" fill="${C.sol}" stroke="${C.tinta}" stroke-width="${L * 0.8}"/>
  <circle cx="99" cy="265" r="4" fill="${C.blanco}"/><circle cx="291" cy="265" r="4" fill="${C.blanco}"/>
  ${parrilla}
  <!-- filete -->
  ${filete(128, 316, 1.1)}${filete(272, 316, 1.1, true)}
  <path d="M184 322 Q200 312 216 322 Q200 332 184 322 Z" fill="${C.sol}"/>
  </g>`;
}
