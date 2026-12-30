import type { KeyboardEvent, ReactNode } from 'react';
import { Animal } from './Animal';
import { FORMAS, lugaresDe, nombreDe, type BarrioId, type Lugar } from './lugares';
import { esDorado, fechaCorta, type Licencia, type Sello, type Titular, type Vista } from './motor';
import { nivel } from './niveles';

const TINTA = '#121212';
const PLATA = '#5c6876';
const ORO = '#a87209';
const GRIS = '#56616d';

const onda = (y: number, a: number, l: number) => {
  let d = '';
  for (let x = 0; x <= 640; x += 8) d += `${x ? 'L' : 'M'}${x} ${(y + a * Math.sin(x / l) + a * 0.5 * Math.sin((x / l) * 2.7 + y / 19)).toFixed(1)}`;
  return d;
};
const roseta = (cx: number, cy: number, r0: number) => {
  let d = '';
  for (let t = 0; t <= 1441; t += 3) {
    const a = (t * Math.PI) / 180;
    const r = r0 * (0.68 + 0.3 * Math.cos(a * 8.25));
    d += `${t ? 'L' : 'M'}${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
  }
  return d;
};
const ONDAS = Array.from({ length: 52 }, (_, i) => onda(8 + i * 16, 8, 52)).join('');
const ROSETA = roseta(300, 430, 235);

/** Textura de sello gastado: va una sola vez por página y todos los sellos la usan. */
export function FiltroTinta() {
  return (
    <svg className="pas-defs" width="0" height="0" aria-hidden="true" focusable="false">
      <filter id="pas-tinta" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="4" result="g" />
        <feDisplacementMap in="SourceGraphic" in2="g" scale="2.6" result="b" />
        <feTurbulence type="fractalNoise" baseFrequency=".34" numOctaves="3" seed="9" result="n" />
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -9 6.9" result="m" />
        <feComposite in="b" in2="m" operator="in" />
      </filter>
    </svg>
  );
}

const estadoSello = (s?: Sello) => (!s ? 'te falta' : esDorado(s) ? 'sello dorado' : 'sello plateado');

const letra = (n: string) => (n.length > 12 ? 19.5 : n.length > 11 ? 22 : 25);

/** Sello en un cuadro de 200 × 200: punteado si falta, plateado solo de línea y dorado relleno. */
export function Sello({ lugar, sello, tapado }: { lugar: Lugar; sello?: Sello | undefined; tapado?: boolean }) {
  const borde = FORMAS[lugar.forma];
  if (!sello) {
    return (
      <g>
        <path d={borde} fill="#fff" fillOpacity=".7" stroke="#75808c" strokeWidth="3" strokeDasharray="8 7" />
        {tapado ? null : (
          <g fill="none" stroke="#6b7682" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
            {lugar.piezas.map((d) => (
              <path key={d} d={d} />
            ))}
            <path d={lugar.linea} />
          </g>
        )}
        <text x="100" y={tapado ? 122 : 152} textAnchor="middle" fontSize={tapado ? 64 : letra(lugar.sello ?? lugar.nombre)} fontWeight="800" fill={GRIS}>
          {tapado ? '?' : lugar.sello ?? lugar.nombre}
        </text>
      </g>
    );
  }
  const oro = esDorado(sello);
  const c = oro ? ORO : PLATA;
  const alto = lugar.forma === 'flor' || lugar.forma === 'hexagono' ? 46 : 50;
  const clip = `pas-${lugar.id}`;
  return (
    <g>
      <clipPath id={clip}>
        <path d={borde} />
      </clipPath>
      <g filter="url(#pas-tinta)">
        <g fill="none" stroke={c} strokeWidth="5">
          <path d={borde} />
          <path d={borde} transform="translate(9 9) scale(.91)" strokeWidth="2.2" />
        </g>
        <g clipPath={`url(#${clip})`}>
          <g stroke={c} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" fill={oro ? c : 'none'} fillOpacity=".34">
            {lugar.piezas.map((d) => (
              <path key={d} d={d} />
            ))}
            <path d={lugar.linea} fill="none" />
          </g>
          {oro ? <rect y="127" width="200" height={alto} fill={c} /> : <path d={`M0 128H200M0 ${127 + alto}H200`} stroke={c} strokeWidth="3" />}
        </g>
      </g>
      <text x="100" y="149" textAnchor="middle" fontSize={letra(lugar.sello ?? lugar.nombre)} fontWeight="900" fill={oro ? '#fffbe9' : c}>
        {lugar.sello ?? lugar.nombre}
      </text>
      <text x="100" y="167" textAnchor="middle" fontSize="14" fontWeight="700" fill={oro ? '#fffbe9' : c}>
        {fechaCorta(sello.fecha)}
      </text>
    </g>
  );
}

export function SelloSuelto({ lugar, sello }: { lugar: Lugar; sello?: Sello | undefined }) {
  return (
    <svg className="pas-sello" viewBox="-6 -6 212 212" role="img" aria-label={sello ? `Sello ${esDorado(sello) ? 'dorado' : 'plateado'} de ${lugar.nombre}` : `El sello de ${lugar.nombre}, todavía sin ganar`}>
      <g transform="rotate(-6 100 100)">
        <Sello lugar={lugar} sello={sello} />
      </g>
    </svg>
  );
}

const POS_1 = [[112, 178, -9], [300, 190, 5], [488, 176, -4], [198, 350, 7], [404, 356, -8], [112, 520, 4], [300, 518, -5], [488, 524, 8], [198, 692, -7], [404, 696, 4]] as const;
const POS_2 = [[112, 182, -6], [300, 192, 5], [488, 180, -4], [206, 356, 6], [396, 360, -5]] as const;

/** Página de un barrio. La segunda aparece con la licencia A: tapada hasta el día 91 y con nombres desde ese día. */
export function Pagina({ barrio, sellos, tanda, vista, alTocar, cosida }: { barrio: BarrioId; sellos: Record<string, Sello>; tanda: 1 | 2; vista: Vista; /** Una hoja del librito: recta del lado de la costura. */ cosida?: boolean; /** Sin esto, la página se mira y no se toca. */ alTocar?: (id: string) => void }) {
  const lista = lugaresDe(barrio).filter((l) => l.tanda === tanda);
  const nombre = nombreDe(barrio);
  const pos = tanda === 1 ? POS_1 : POS_2;
  const alto = tanda === 1 ? 820 : 480;
  const tapado = tanda === 2 && vista.segunda !== 'abierta';
  const n = lista.filter((l) => sellos[l.id]).length;
  const marco = cosida ? MARCO_DATOS : `M22 0H578Q600 0 600 22V${alto - 22}Q600 ${alto} 578 ${alto}H22Q0 ${alto} 0 ${alto - 22}V22Q0 0 22 0Z`;
  const derecha = tapado && vista.abre ? `Se abre el ${fechaCorta(vista.abre)}` : `${n} de ${lista.length}`;
  return (
    <svg className={`pas-pagina${tanda === 2 && !tapado ? ' pas-pagina--nueva' : ''}`} viewBox={`-4 -4 608 ${alto + 8}`} role={tapado || !alTocar ? 'img' : 'group'} aria-label={`Sellos de ${nombre}${tanda === 2 ? ', página 2' : ''}: ${derecha}`}>
      <clipPath id={`pas-hoja-${tanda}${cosida ? `-${barrio}` : ''}`}>
        <path d={marco} />
      </clipPath>
      <g clipPath={`url(#pas-hoja-${tanda}${cosida ? `-${barrio}` : ''})`}>
        <path d={marco} fill="#f3f6ee" />
        <path d={ONDAS} fill="none" stroke="#a9cfe0" strokeWidth="1.1" opacity=".75" />
        <path d={ROSETA} fill="none" stroke="#f0b9a4" strokeWidth="1" opacity=".6" transform={tanda === 2 ? 'translate(60 -90) scale(.8)' : undefined} />
        <text x="44" y="62" fontSize="34" fontWeight="900" fill={TINTA}>
          {tanda === 1 ? nombre : `${nombre}, página 2`}
        </text>
        <text x="556" y="60" fontSize="24" fontWeight="700" fill={TINTA} textAnchor="end">
          {derecha}
        </text>
        {lista.map((l, i) => {
          const [x, y, r] = pos[i]!;
          return (
            <g
              key={l.id}
              transform={`translate(${x} ${y}) rotate(${r}) scale(.93) translate(-100 -100)`}
              {...(tapado || !alTocar
                ? {}
                : {
                    className: 'pas-toque',
                    role: 'button',
                    tabIndex: 0,
                    'aria-label': `${l.nombre}: ${estadoSello(sellos[l.id])}`,
                    onClick: () => alTocar(l.id),
                    onKeyDown: (e: KeyboardEvent) => {
                      if (e.key !== 'Enter' && e.key !== ' ') return;
                      e.preventDefault();
                      alTocar(l.id);
                    },
                  })}
            >
              <Sello lugar={l} sello={sellos[l.id]} tapado={tapado} />
            </g>
          );
        })}
      </g>
      <path d={marco} fill="none" stroke={TINTA} strokeWidth="5" />
    </svg>
  );
}

const mrz = (s: string) => s.padEnd(40, '<').slice(0, 40);
const SELVA = Array.from({ length: 22 }, (_, i) => onda(84 + i * 13, 9, 46)).join('');

const Dato = ({ x, y, titulo, valor }: { x: number; y: number; titulo: string; valor: string }) => (
  <>
    <text x={x} y={y} fontSize="18" fontWeight="500">{titulo}</text>
    <text x={x} y={y + 30} fontSize={valor.length > 18 ? 24 : 28} fontWeight="800">{valor}</text>
  </>
);
const Campo = ({ x, y, titulo, valor }: { x: number; y: number; titulo: string; valor: string }) => (
  <>
    <text x={x} y={y} fontSize="24" fontWeight="500">{titulo}</text>
    <text x={x} y={y + 36} fontSize="32" fontWeight="800">{valor}</text>
  </>
);
/** Recta del lado de la costura, redondeada del otro: una hoja, no una tarjeta. */
const MARCO_DATOS = 'M0 0H574Q600 0 600 26V794Q600 820 574 820H0Z';
const paraMrz = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, '<');

/** La licencia del barrio. Sin ganarla todavía, se ve en gris y «En trámite»: es la meta, y se entiende qué falta. */
export function LicenciaBarrio({ barrio, licencia: l, titular, hechos, total }: { /** Su nombre: «Palermo» */ barrio: string; licencia: Licencia | null; titular: Titular; hechos: number; total: number }) {
  const [c0, c1, papel, trama] = l?.dorada ? ['#fff0b8', '#e3a92e', '#fbe6ab', '#c98f1f'] : l ? ['#f7f9fb', '#a9b4c0', '#e6ebf0', '#8b97a5'] : ['#dcebd2', '#bcd9ad', '#f3f6ee', '#a9cfe0'];
  const metal = !l ? '' : l.dorada ? 'Dorada' : 'Plateada';
  // Pueden verse varias a la vez en el Pasaporche: cada metal, su degradé.
  const id = `pas-metal-${l ? metal.toLowerCase() : '0'}`;
  const cinta = !l ? 'En trámite' : l.vigente ? null : 'Renovala';
  const tono = l ? '#a31d05' : '#16336b';
  return (
    <svg
      className={`pas-licencia${l && !l.vigente ? ' pas-licencia--vencida' : ''}`}
      viewBox="-4 -4 656 446"
      role="img"
      aria-label={l ? `Licencia ${barrio} ${metal.toLowerCase()}, clase ${l.clase}. ${l.vigente ? 'Vence' : 'Venció'} el ${fechaCorta(l.vence)}` : `Licencia ${barrio} en trámite: ${hechos} de ${total} sellos`}
    >
      <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={c0} />
        <stop offset=".45" stopColor={c1} />
        <stop offset=".6" stopColor={c0} />
        <stop offset="1" stopColor={c1} />
      </linearGradient>
      <clipPath id="pas-tarjeta"><rect width="640" height="430" rx="20" /></clipPath>
      <clipPath id="pas-foto"><rect x="24" y="96" width="194" height="232" rx="10" /></clipPath>
      <rect x="8" y="10" width="640" height="430" rx="20" fill="#0b1b3d" />
      <g clipPath="url(#pas-tarjeta)" fill={TINTA}>
        <rect width="640" height="430" fill={papel} />
        <path d={SELVA} fill="none" stroke={trama} strokeWidth="1.1" opacity=".55" />
        <path d={roseta(548, 226, 104)} fill="none" stroke={trama} strokeWidth="1.1" opacity=".75" />
        <rect width="640" height="76" fill={`url(#${id})`} />
        <path d="M0 76H640M0 346H640" stroke={TINTA} strokeWidth="4" />
        <text x="24" y="53" fontSize="39" fontWeight="900">{`Licencia ${barrio}`}</text>
        {metal ? <text x="616" y="51" fontSize="25" fontWeight="800" textAnchor="end">{metal}</text> : null}
        <g clipPath="url(#pas-foto)">
          <rect x="24" y="96" width="194" height="232" fill="#8fd0c4" />
          <g transform="translate(9 98) scale(.565)"><Animal id={titular.animal} /></g>
        </g>
        <rect x="24" y="96" width="194" height="232" rx="10" fill="none" stroke={TINTA} strokeWidth="4" />
        <Dato x={240} y={122} titulo="Titular" valor={titular.usuario} />
        <Dato x={240} y={192} titulo="Sellos" valor={l ? `${l.sellos} de ${l.sellos}` : `${hechos} de ${total}`} />
        {l ? <Dato x={400} y={192} titulo={l.vigente ? 'Vence' : 'Venció'} valor={fechaCorta(l.vence)} /> : null}
        {!l || l.vigente ? <Dato x={240} y={262} titulo="Habilita a" valor="Caminar sin rumbo" /> : null}
        <circle cx="578" cy={l ? 126 : 120} r="34" fill={`url(#${id})`} stroke={TINTA} strokeWidth="4" />
        <text x="578" y={l ? 141 : 135} fontSize="42" fontWeight="900" textAnchor="middle">{l?.clase ?? 'A'}</text>
        <rect y="348" width="640" height="82" fill="#fff" />
        <g className="pas-mono" fontSize="24" fontWeight="500">
          <text x="24" y="381" textLength="592">{mrz(`LIC<${paraMrz(barrio)}<<${paraMrz(titular.usuario)}`)}</text>
          <text x="24" y="412" textLength="592">{mrz(l ? `${l.clase}<<${l.sellos}<SELLOS<<${metal.toUpperCase()}<<${l.vence.replaceAll('-', '')}` : `EN<TRAMITE<<${hechos}<DE<${total}<SELLOS`)}</text>
        </g>
      </g>
      <rect width="640" height="430" rx="20" fill="none" stroke={TINTA} strokeWidth="5" />
      {cinta ? (
        <g transform={l ? 'translate(392 288) rotate(-5) scale(.72)' : 'translate(500 208) rotate(-9) scale(.6)'}>
          <rect x="-160" y="-48" width="320" height="86" rx="10" fill="#fff" fillOpacity=".92" stroke={tono} strokeWidth="7" />
          <text y="16" fontSize="54" fontWeight="900" textAnchor="middle" fill={tono}>{cinta}</text>
        </g>
      ) : null}
    </svg>
  );
}

/** La hoja de datos: es «el Pasaporche» que se comparte. Tiene el formato de una hoja, igual que las de los barrios, para que no se
 *  confunda con una licencia (dueño, 29/12/2026). Se va llenando mientras la persona lo crea. */
export function HojaDatos({ titular, sellos, licencias, emitido = true }: { titular: Titular; sellos: number; licencias: number; /** Falta emitirlo: todavía sin fecha. */ emitido?: boolean }) {
  const quien = titular.usuario || '¿Quién sos?';
  return (
    <svg className="pas-datos" viewBox="-4 -4 608 828" role="img" aria-label={`Pasaporche de ${titular.usuario || 'alguien sin usuario todavía'}${emitido ? `, nivel ${nivel(sellos).nombre}, ${sellos} ${sellos === 1 ? 'sello' : 'sellos'}` : ''}`}>
      <clipPath id="pas-hd"><path d={MARCO_DATOS} /></clipPath>
      <clipPath id="pas-hd-foto"><rect x="56" y="112" width="250" height="300" rx="10" /></clipPath>
      <g clipPath="url(#pas-hd)" fill={TINTA}>
        <rect width="600" height="820" fill="#f3f6ee" />
        <path d={ONDAS} fill="none" stroke="#a9cfe0" strokeWidth="1.1" opacity=".75" />
        <path d={ROSETA} fill="none" stroke="#f0b9a4" strokeWidth="1" opacity=".6" />
        <rect width="26" height="820" fill="#dbe4d6" />
        <path d="M13 24V800" stroke="#16336b" strokeWidth="4" strokeDasharray="20 14" />
        <text x="56" y="76" fontSize="46" fontWeight="900" fill="#16336b">Pasaporche</text>
        <g clipPath="url(#pas-hd-foto)">
          <g transform="translate(29 112) scale(.76)"><Animal id={titular.animal} /></g>
        </g>
        <rect x="56" y="112" width="250" height="300" rx="10" fill="none" stroke={TINTA} strokeWidth="4" />
        <Campo x={334} y={136} titulo="Nivel" valor={nivel(sellos).nombre} />
        <Campo x={334} y={222} titulo="Sellos" valor={String(sellos)} />
        <Campo x={450} y={222} titulo="Licencias" valor={String(licencias)} />
        <Campo x={334} y={308} titulo="Emitido" valor={emitido ? fechaCorta(titular.desde) : 'En trámite'} />
        <text x="56" y="454" fontSize="24" fontWeight="500">Titular</text>
        <text x="56" y="502" fontSize={quien.length > 15 ? 38 : 50} fontWeight="900">{quien}</text>
        <text x="56" y="554" fontSize="24" fontWeight="500">Vale para</text>
        <text x="56" y="592" fontSize="32" fontWeight="800">Perderse por Buenos Aires</text>
        <rect y="694" width="600" height="126" fill="#fff" />
        <path d="M0 694H600" stroke={TINTA} strokeWidth="4" />
        <g className="pas-mono" fontSize="22" fontWeight="500">
          <text x="44" y="744" textLength="516">{mrz(`PAS<BUE<<${paraMrz(titular.usuario || 'TU USUARIO')}`)}</text>
          <text x="44" y="784" textLength="516">{mrz(`${paraMrz(titular.animal)}<<${sellos}<SELLOS<<${licencias}<LICENCIAS`)}</text>
        </g>
      </g>
      <path d={MARCO_DATOS} fill="none" stroke={TINTA} strokeWidth="5" />
    </svg>
  );
}

/** El Pasaporche recién entregado: se levanta la tapa, pasa una hoja y queda la de los datos (dueño, 29/12/2026). */
export function Apertura({ children }: { children: ReactNode }) {
  return (
    <div className="pas-libro">
      {children}
      <div className="pas-vuelta pas-vuelta--hoja" aria-hidden="true" />
      <div className="pas-vuelta pas-vuelta--tapa" aria-hidden="true">
        <Tapa />
      </div>
    </div>
  );
}

/** Tapa del Pasaporche cerrado. Inspirada en uno de verdad, sin escudos ni símbolos oficiales (dueño): el emblema es propio. */
export function Tapa() {
  return (
    <svg className="pas-tapa" viewBox="0 0 340 470" role="img" aria-label="Tapa del Pasaporche, azul con letras doradas">
      <path d="M8 6H310Q332 6 332 28V442Q332 464 310 464H8Z" fill="#0b1b3d" transform="translate(6 5)" />
      <path d="M6 4H308Q330 4 330 26V440Q330 462 308 462H6Z" fill="#1c3f82" stroke={TINTA} strokeWidth="5" strokeLinejoin="round" />
      <path d="M26 6V460" stroke="#122c5f" strokeWidth="6" />
      <g fill="#f2c65a" textAnchor="middle">
        <text x="178" y="76" fontSize="29" fontWeight="700">Buenos Aires</text>
        <text x="178" y="406" fontSize="42" fontWeight="900">Pasaporche</text>
      </g>
      <g fill="none" stroke="#f2c65a" strokeLinejoin="round" strokeLinecap="round">
        <path d={roseta(178, 224, 118)} strokeWidth="1.2" opacity=".8" />
        <circle cx="178" cy="224" r="72" fill="#1c3f82" strokeWidth="5" />
        <path d="M168 262V186L178 166L188 186V262Z" strokeWidth="5" />
        <path d="M132 262H224M146 262V236H168M188 262V228H210V262M154 248h6M196 242h6" strokeWidth="5" />
        <path d="M140 200a14 14 0 0 1 14-14M206 184l8-8M216 200h10" strokeWidth="5" />
      </g>
    </svg>
  );
}

/** Un tramo por sello: se ve de un vistazo cuánto hay y cuánto falta. */
/** La racha: una tira con un sello por día. Hasta siete; con más, el número lo dice. */
export function Racha({ dias }: { dias: number }) {
  const n = Math.min(dias, 7);
  return (
    <svg className="pas-racha" viewBox="-4 -4 648 368" role="img" aria-label={`Racha: ${dias} días seguidos sumando sellos`}>
      <rect width="640" height="360" rx="24" fill="#ffd25e" stroke={TINTA} strokeWidth="6" />
      <g fill={TINTA}>
        <text x="320" y="170" fontSize="170" fontWeight="900" textAnchor="middle">{dias}</text>
        <text x="320" y="226" fontSize="46" fontWeight="900" textAnchor="middle">días seguidos</text>
      </g>
      {Array.from({ length: n }, (_, i) => {
        const x = 320 + (i - (n - 1) / 2) * 80;
        return (
          <g key={i}>
            <circle cx={x} cy="292" r="30" fill="#ff4a1c" stroke={TINTA} strokeWidth="5" />
            <path d={`M${x - 13} 293l9 10 17-20`} fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );
      })}
    </svg>
  );
}

export function Tramos({ hechos, total, nuevo }: { hechos: number; total: number; nuevo?: boolean | 'todos' }) {
  return (
    <div className="pas-tramos" role="img" aria-label={`${hechos} de ${total} sellos`}>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={i < hechos ? (nuevo && (nuevo === 'todos' || i === hechos - 1) ? 'pas-lleno pas-nuevo' : 'pas-lleno') : undefined} />
      ))}
    </div>
  );
}

/** Dónde quedó la persona respecto del círculo de 50 metros. */
export function Mira({ lugar, adentro }: { lugar: Lugar; adentro: boolean | null }) {
  return (
    <svg className="pas-mira" viewBox="0 0 320 236" role="img" aria-label={adentro === null ? `El círculo de 50 metros de ${lugar.nombre}` : adentro ? 'Estás dentro de los 50 metros' : 'Estás fuera de los 50 metros'}>
      <rect width="320" height="236" rx="16" fill="#cfe88f" />
      <circle cx="160" cy="112" r="94" fill="#fff" fillOpacity=".55" stroke={TINTA} strokeWidth="3" strokeDasharray="9 8" />
      <g transform="translate(110 54) scale(.5)" fill="none" stroke={TINTA} strokeWidth="6" strokeLinejoin="round" strokeLinecap="round">
        <path d={FORMAS[lugar.forma]} fill="#fff" />
        <g transform="translate(0 22)">
          {lugar.piezas.map((d) => <path key={d} d={d} />)}
          <path d={lugar.linea} />
        </g>
      </g>
      {adentro === null ? null : (
        <g className="pas-yo" transform={adentro ? 'translate(222 150)' : 'translate(290 200)'}>
          <circle r="16" fill="#ff4a1c" stroke={TINTA} strokeWidth="4" />
          <circle r="6" fill="#fff" />
        </g>
      )}
      <text x="160" y="228" fontSize="15" fontWeight="700" textAnchor="middle" fill={TINTA}>50 metros</text>
    </svg>
  );
}
