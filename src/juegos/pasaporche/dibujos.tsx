import { Carpincho } from './Carpincho';
import { FORMAS, LUGARES, type Lugar } from './lugares';
import { esDorado, fechaCorta, type Licencia, type Sello, type Vista } from './motor';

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

const letra = (n: string) => (n.length > 13 ? 17 : n.length > 10 ? 18.5 : 21);

/** Sello en un cuadro de 200 × 200: punteado si falta, plateado solo de línea y dorado relleno. */
function Sello({ lugar, sello, tapado }: { lugar: Lugar; sello?: Sello | undefined; tapado?: boolean }) {
  const borde = FORMAS[lugar.forma];
  if (!sello) {
    return (
      <g fill="#fff" fillOpacity="0.01" stroke="#75808c" strokeWidth="2.5" strokeDasharray="8 7">
        <path d={borde} />
        <text x="100" y={tapado ? 122 : 107} textAnchor="middle" fontSize={tapado ? 64 : letra(lugar.nombre)} fontWeight="800" fill={GRIS} fillOpacity="1" stroke="none">
          {tapado ? '?' : lugar.nombre}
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
      <text x="100" y="149" textAnchor="middle" fontSize={letra(lugar.nombre)} fontWeight="900" fill={oro ? '#fffbe9' : c}>
        {lugar.nombre}
      </text>
      <text x="100" y="167" textAnchor="middle" fontSize="14" fontWeight="700" fill={oro ? '#fffbe9' : c}>
        {fechaCorta(sello.fecha)}
      </text>
    </g>
  );
}

export function SelloSuelto({ lugar, sello }: { lugar: Lugar; sello: Sello }) {
  return (
    <svg className="pas-sello" viewBox="-6 -6 212 212" role="img" aria-label={`Sello ${esDorado(sello) ? 'dorado' : 'plateado'} de ${lugar.nombre}`}>
      <g transform="rotate(-6 100 100)">
        <Sello lugar={lugar} sello={sello} />
      </g>
    </svg>
  );
}

const POS_1 = [[112, 178, -9], [300, 190, 5], [488, 176, -4], [198, 350, 7], [404, 356, -8], [112, 520, 4], [300, 518, -5], [488, 524, 8], [198, 692, -7], [404, 696, 4]] as const;
const POS_2 = [[112, 182, -6], [300, 192, 5], [488, 180, -4], [206, 356, 6], [396, 360, -5]] as const;

/** Página de Palermo. La segunda aparece con la licencia A: tapada hasta el día 91 y con nombres desde ese día. */
export function Pagina({ sellos, tanda, vista, alTocar }: { sellos: Record<string, Sello>; tanda: 1 | 2; vista: Vista; alTocar: (id: string) => void }) {
  const lista = LUGARES.filter((l) => l.tanda === tanda);
  const pos = tanda === 1 ? POS_1 : POS_2;
  const alto = tanda === 1 ? 820 : 480;
  const tapado = tanda === 2 && vista.segunda !== 'abierta';
  const n = lista.filter((l) => sellos[l.id]).length;
  const marco = `M22 0H578Q600 0 600 22V${alto - 22}Q600 ${alto} 578 ${alto}H22Q0 ${alto} 0 ${alto - 22}V22Q0 0 22 0Z`;
  const derecha = tapado && vista.abre ? `Se abre el ${fechaCorta(vista.abre)}` : `${n} de ${lista.length}`;
  return (
    <svg className={`pas-pagina${tanda === 2 && !tapado ? ' pas-pagina--nueva' : ''}`} viewBox={`-4 -4 608 ${alto + 8}`} role="img" aria-label={`Página ${tanda} de Palermo: ${derecha}`}>
      <clipPath id={`pas-hoja-${tanda}`}>
        <path d={marco} />
      </clipPath>
      <g clipPath={`url(#pas-hoja-${tanda})`}>
        <path d={marco} fill="#f3f6ee" />
        <path d={ONDAS} fill="none" stroke="#a9cfe0" strokeWidth="1.1" opacity=".75" />
        <path d={ROSETA} fill="none" stroke="#f0b9a4" strokeWidth="1" opacity=".6" transform={tanda === 2 ? 'translate(60 -90) scale(.8)' : undefined} />
        <text x="44" y="62" fontSize="34" fontWeight="900" fill={TINTA}>
          {tanda === 1 ? 'Pasaporche' : 'Página 2'}
        </text>
        <text x="556" y="60" fontSize="24" fontWeight="700" fill={TINTA} textAnchor="end">
          {derecha}
        </text>
        {lista.map((l, i) => {
          const [x, y, r] = pos[i]!;
          return (
            <g key={l.id} transform={`translate(${x} ${y}) rotate(${r}) scale(.93) translate(-100 -100)`} className={tapado ? undefined : 'pas-toque'} onClick={tapado ? undefined : () => alTocar(l.id)}>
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

export function LicenciaPalermo({ licencia: l, titular = 'Carpincho' }: { licencia: Licencia; titular?: string }) {
  const [c0, c1, papel, trama] = l.dorada ? ['#fff0b8', '#e3a92e', '#fbe6ab', '#c98f1f'] : ['#f7f9fb', '#a9b4c0', '#e6ebf0', '#8b97a5'];
  const metal = l.dorada ? 'Dorada' : 'Plateada';
  const dato = (x: number, y: number, titulo: string, valor: string) => (
    <>
      <text x={x} y={y} fontSize="18" fontWeight="500">{titulo}</text>
      <text x={x} y={y + 30} fontSize="28" fontWeight="800">{valor}</text>
    </>
  );
  return (
    <svg className={`pas-licencia${l.vigente ? '' : ' pas-licencia--vencida'}`} viewBox="-4 -4 656 446" role="img" aria-label={`Licencia Palermo ${metal.toLowerCase()}, clase ${l.clase}. ${l.vigente ? 'Vence' : 'Venció'} el ${fechaCorta(l.vence)}`}>
      <linearGradient id="pas-metal" x1="0" y1="0" x2="1" y2="1">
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
        <rect width="640" height="76" fill="url(#pas-metal)" />
        <path d="M0 76H640M0 346H640" stroke={TINTA} strokeWidth="4" />
        <text x="24" y="53" fontSize="39" fontWeight="900">Licencia Palermo</text>
        <text x="616" y="51" fontSize="25" fontWeight="800" textAnchor="end">{metal}</text>
        <g clipPath="url(#pas-foto)">
          <g transform="translate(9 110) scale(.56)"><Carpincho /></g>
          <rect x="24" y="96" width="194" height="14" fill="#8fd0c4" />
        </g>
        <rect x="24" y="96" width="194" height="232" rx="10" fill="none" stroke={TINTA} strokeWidth="4" />
        {dato(240, 122, 'Titular', titular)}
        {dato(240, 192, 'Sellos', `${l.sellos} de ${l.sellos}`)}
        {dato(400, 192, l.vigente ? 'Vence' : 'Venció', fechaCorta(l.vence))}
        {l.vigente ? dato(240, 262, 'Habilita a', 'Caminar sin rumbo') : null}
        <circle cx="578" cy="126" r="38" fill="url(#pas-metal)" stroke={TINTA} strokeWidth="4" />
        <text x="578" y="142" fontSize="46" fontWeight="900" textAnchor="middle">{l.clase}</text>
        <rect y="348" width="640" height="82" fill="#fff" />
        <g className="pas-mono" fontSize="24" fontWeight="500">
          <text x="24" y="381" textLength="592">{mrz(`LIC<PALERMO<<${titular.toUpperCase().replace(/[^A-Z0-9]/g, '<')}`)}</text>
          <text x="24" y="412" textLength="592">{mrz(`${l.clase}<<${l.sellos}<SELLOS<<${metal.toUpperCase()}<<${l.vence.replaceAll('-', '')}`)}</text>
        </g>
      </g>
      <rect width="640" height="430" rx="20" fill="none" stroke={TINTA} strokeWidth="5" />
      {l.vigente ? null : (
        <g transform="translate(392 288) rotate(-5) scale(.72)">
          <rect x="-150" y="-48" width="300" height="86" rx="10" fill="#fff" fillOpacity=".9" stroke="#a31d05" strokeWidth="7" />
          <text y="16" fontSize="54" fontWeight="900" textAnchor="middle" fill="#a31d05">Renovala</text>
        </g>
      )}
    </svg>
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
        <g transform={adentro ? 'translate(222 150)' : 'translate(290 206)'}>
          <circle r="16" fill="#ff4a1c" stroke={TINTA} strokeWidth="4" />
          <circle r="6" fill="#fff" />
        </g>
      )}
      <text x="160" y="228" fontSize="15" fontWeight="700" textAnchor="middle" fill={TINTA}>50 metros</text>
    </svg>
  );
}
