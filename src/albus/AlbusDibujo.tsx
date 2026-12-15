/**
 * Albus 2.0 (dueño, 15/12/2026: «Reemplazalo»), dibujado en SVG por partes para animarlo de verdad (cola, cabeza,
 * ojos, orejas, brazo). Es el mismo dibujo de los videos (`remotion/moldes/src/albusCanchero.js`, hecho a mano sin IA
 * de imágenes), pasado a JSX: gato atigrado canchero, pañuelo naranja, párpado bajo, cejas firmes, media sonrisa, muesca
 * en la oreja y cola en signo de pregunta. No habla. Guía de uso: `docs/ALBUS_PERSONAJE.md`.
 * Cada parte animable lleva su clase (`ab-cola`, `ab-cabeza`, `ab-ojo`, `ab-pupila`, `ab-oreja`, `ab-pata`) y el CSS
 * la mueve (`companero.css`). Siempre decorativo: el que lo usa pone `aria-hidden`.
 */
const T = '#121212'; // tinta
const P = '#9C7D5C'; // pelo
const CL = '#C8A880'; // pelo claro
const R = '#3B2F27'; // rayas
const DORADO = '#D9A066';
const HOCICO = '#FBF5EC';
const ROSA = '#FF9C86';
const NARANJA = '#FF4A1C';
const NARANJA_OSC = '#D93A12';

export type OjosAlbus = 'abierto' | 'feliz' | 'cerrado' | 'guino';
export type BocaAlbus = 'sonrisa' | 'abierta' | 'o';
export type PataAlbus = 'saluda' | 'senala' | 'baja';

type TipoOjo = 'canchero' | 'grande' | 'feliz' | 'cerrado';

function Ojo({ cx, tipo, lado }: { cx: number; tipo: TipoOjo; lado: 1 | -1 }) {
  const cy = 174;
  if (tipo === 'feliz') return <path d={`M${cx - 24} ${cy + 8}Q${cx} ${cy - 29} ${cx + 24} ${cy + 8}`} fill="none" stroke={T} strokeWidth="8" strokeLinecap="round" />;
  if (tipo === 'cerrado') return <path d={`M${cx - 24} ${cy + 2}Q${cx} ${cy + 12} ${cx + 24} ${cy + 2}`} fill="none" stroke={T} strokeWidth="7" strokeLinecap="round" />;
  const ry = tipo === 'grande' ? 27.5 : 25;
  const mx = tipo === 'grande' ? 0 : 9;
  const my = tipo === 'grande' ? 0 : 3;
  // Párpado canchero: baja en diagonal (más bajo del lado de adentro), mirada segura.
  const adentro = lado > 0 ? cx + 24 : cx - 24;
  const afuera = lado > 0 ? cx - 24 : cx + 24;
  return (
    <g className="ab-ojo">
      <ellipse cx={cx} cy={cy} rx="24" ry={ry} fill="#A8C77A" stroke={T} strokeWidth="5.6" />
      <g className="ab-pupila">
        <ellipse cx={cx + mx} cy={cy + 3 + my} rx="12" ry={ry * 0.62} fill={T} />
        <circle cx={cx + mx - 4.8} cy={cy - ry * 0.05 + my} r="4.8" fill="#fff" />
      </g>
      {tipo === 'canchero' && (
        <>
          <path d={`M${afuera - 6 * lado} ${cy - ry * 0.25}L${adentro + 6 * lado} ${cy - ry * 0.02}L${adentro + 6 * lado} ${cy - ry - 10}L${afuera - 6 * lado} ${cy - ry - 10}z`} fill={P} />
          <path d={`M${afuera - 4 * lado} ${cy - ry * 0.25}L${adentro + 4 * lado} ${cy - ry * 0.02}`} stroke={T} strokeWidth="7" strokeLinecap="round" />
        </>
      )}
    </g>
  );
}

function Cejas({ tipo }: { tipo: 'firme' | 'arriba' | 'ninguna' }) {
  if (tipo === 'ninguna') return null;
  if (tipo === 'arriba') return <path d="M134 120Q156 104 180 114M220 114Q244 104 266 120" fill="none" stroke={T} strokeWidth="9" strokeLinecap="round" />;
  return <path d="M134 134L180 148M220 148L266 134" stroke={T} strokeWidth="9" strokeLinecap="round" />;
}

function Boca({ tipo }: { tipo: BocaAlbus }) {
  const bigote = <path d="M200 220v8" stroke={T} strokeWidth="5" strokeLinecap="round" />;
  if (tipo === 'o') return <ellipse cx="200" cy="238" rx="11" ry="14" fill={T} />;
  if (tipo === 'abierta') {
    return (
      <>
        {bigote}
        <path d="M174 228Q200 282 226 228z" fill={T} stroke={T} strokeWidth="5" strokeLinejoin="round" />
        <ellipse cx="200" cy="256" rx="12" ry="7" fill={ROSA} />
        <path d="M182 230h36" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
      </>
    );
  }
  // Media sonrisa de lado: sube a la derecha.
  return (
    <>
      {bigote}
      <path d="M182 236Q196 242 206 234Q214 228 222 222" fill="none" stroke={T} strokeWidth="5.5" strokeLinecap="round" />
      <path d="M219 219l6 6" stroke={T} strokeWidth="4" strokeLinecap="round" />
    </>
  );
}

function Brazo({ d }: { d: string }) {
  return (
    <>
      <path d={d} fill="none" stroke={T} strokeWidth="44" strokeLinecap="round" />
      <path d={d} fill="none" stroke={P} strokeWidth="30" strokeLinecap="round" />
    </>
  );
}

function Puno({ x, y, r = 25 }: { x: number; y: number; r?: number }) {
  return (
    <>
      <circle cx={x} cy={y} r={r} fill={CL} stroke={T} strokeWidth="5.6" />
      <path d={`M${x - 12} ${y - 6}q6-5 12 0q6-5 12 0`} fill="none" stroke={T} strokeWidth="3.5" strokeLinecap="round" />
    </>
  );
}

const COLA = 'M112 352Q36 344 40 268Q44 206 92 196Q124 192 116 222';

export function AlbusDibujo({
  ojos = 'abierto',
  boca = 'sonrisa',
  pata = 'baja',
  className = '',
}: {
  ojos?: OjosAlbus;
  boca?: BocaAlbus;
  pata?: PataAlbus;
  className?: string;
}) {
  // La cara sale de los ojos y la boca de siempre, así Companero y los juegos no cambian sus poses.
  const sorpresa = boca === 'o';
  const base: TipoOjo = sorpresa ? 'grande' : ojos === 'feliz' ? 'feliz' : ojos === 'cerrado' ? 'cerrado' : 'canchero';
  const der: TipoOjo = ojos === 'guino' ? 'cerrado' : base;
  const cejas = ojos === 'cerrado' && !sorpresa ? 'ninguna' : ojos === 'feliz' || sorpresa || boca === 'abierta' ? 'arriba' : 'firme';
  return (
    <svg className={`ab ${className}`.trim()} viewBox="30 36 340 364" width="64" height="68" overflow="visible" aria-hidden="true" focusable="false">
      <ellipse cx="200" cy="384" rx="125" ry="16" fill={T} opacity="0.12" />
      <g className="ab-cola">
        <path d={COLA} fill="none" stroke={T} strokeWidth="40" strokeLinecap="round" />
        <path d={COLA} fill="none" stroke={P} strokeWidth="26" strokeLinecap="round" />
        <path d="M100 196Q124 192 116 222" fill="none" stroke={R} strokeWidth="26" strokeLinecap="round" />
        <path d="M44 290l28 2M42 256l28 6M56 330l22-10" stroke={R} strokeWidth="9" strokeLinecap="round" />
      </g>
      <path d="M120 372Q104 300 140 262h120q36 38 20 110z" fill={P} stroke={T} strokeWidth="7" strokeLinejoin="round" />
      <path d="M162 372q2-68 38-78q36 10 38 78z" fill={DORADO} />
      <path d="M126 300q14 6 24 2M122 326l26 4M124 350l24-2M274 300q-14 6-24 2M278 326l-26 4M276 350l-24-2" fill="none" stroke={R} strokeWidth="8" strokeLinecap="round" />
      <ellipse cx="168" cy="372" rx="26" ry="16" fill={CL} stroke={T} strokeWidth="5.6" />
      <ellipse cx="232" cy="372" rx="26" ry="16" fill={CL} stroke={T} strokeWidth="5.6" />
      {/* Pañuelo naranja: triángulo sobre el pecho y dos puntas al viento. */}
      <path d="M250 262Q307 237 342 243L329 269Q289 269 254 276z" fill={NARANJA_OSC} stroke={T} strokeWidth="5" strokeLinejoin="round" />
      <path d="M252 270Q296 279 319 293L302 305Q274 292 248 282z" fill={NARANJA} stroke={T} strokeWidth="5" strokeLinejoin="round" />
      <path d="M136 256Q200 286 264 256L262 274Q232 290 200 318Q168 290 138 274z" fill={NARANJA} stroke={T} strokeWidth="7" strokeLinejoin="round" />
      <path d="M176 284l8 4M206 296l8-4M196 274l8 2" stroke={T} strokeWidth="4" strokeLinecap="round" opacity="0.35" />
      <circle cx="254" cy="266" r="11" fill={NARANJA_OSC} stroke={T} strokeWidth="5" />
      {pata === 'baja' && (
        // Brazos cruzados: la pose canchera de siempre.
        <g>
          <Brazo d="M132 318Q200 344 262 306" />
          <Brazo d="M268 324Q200 350 138 312" />
          <Puno x={142} y={312} r={20} />
          <Puno x={258} y={306} r={20} />
        </g>
      )}
      {pata === 'saluda' && (
        // Puño en alto, como cuando ganás.
        <g className="ab-pata">
          <Brazo d="M262 300Q338 250 344 104" />
          <Puno x={346} y={84} />
        </g>
      )}
      {pata === 'senala' && (
        <g className="ab-pata">
          <Brazo d="M262 300Q316 296 352 264" />
          <ellipse cx="364" cy="256" rx="24" ry="18" transform="rotate(-30 364 256)" fill={CL} stroke={T} strokeWidth="5.6" />
        </g>
      )}
      <g className="ab-cabeza">
        <g className="ab-oreja ab-oreja--i">
          <g transform="rotate(-6 130 110)">
            <path d="M98 156Q86 100 104 46Q150 78 174 108z" fill={P} stroke={T} strokeWidth="7" strokeLinejoin="round" />
            <path d="M112 76Q140 96 154 112Q124 122 118 146Q106 110 112 76z" fill="#F0B9AE" />
          </g>
        </g>
        <g className="ab-oreja ab-oreja--d">
          <g transform="rotate(4 270 110)">
            {/* Muesca en la oreja derecha: la marca de calle. */}
            <path d="M302 156Q311 116 306 96L292 88L302 74Q300 58 296 46Q250 78 226 108z" fill={P} stroke={T} strokeWidth="7" strokeLinejoin="round" />
            <path d="M288 76Q260 96 246 112Q276 122 282 146Q290 118 288 100z" fill="#F0B9AE" />
          </g>
        </g>
        <path d="M96 200Q92 140 118 112Q160 100 200 102Q240 100 282 112Q308 140 304 200Q300 262 200 266Q100 262 96 200z" fill={P} stroke={T} strokeWidth="7" strokeLinejoin="round" />
        <path d="M140 196Q132 236 168 252h64Q268 236 260 196Q232 176 200 178Q168 176 140 196z" fill={CL} opacity="0.55" />
        <path d="M200 110v28M184 112q2 14 6 24M216 112q-2 14-6 24" stroke={R} strokeWidth="7" strokeLinecap="round" fill="none" />
        <path d="M100 178q16 4 32-2M100 200h28M104 222l24-6M300 178q-16 4-32-2M300 200h-28M296 222l-24-6" stroke={R} strokeWidth="7" strokeLinecap="round" fill="none" />
        <path d="M160 226Q160 204 200 206Q240 204 240 226Q240 258 200 260Q160 258 160 226z" fill={HOCICO} />
        <g className="ab-ojos">
          <Ojo cx={158} tipo={base} lado={1} />
          <Ojo cx={242} tipo={der} lado={-1} />
        </g>
        <Cejas tipo={cejas} />
        <path d="M188 204Q200 200 212 204Q212 212 200 220Q188 212 188 204z" fill="#E8968A" stroke={R} strokeWidth="4.5" strokeLinejoin="round" />
        <Boca tipo={boca} />
        <path d="M166 226L100 214M166 234l-64 6M234 226l66-12M234 234l64 6" stroke={T} strokeWidth="2.6" strokeLinecap="round" opacity="0.55" />
      </g>
    </svg>
  );
}
