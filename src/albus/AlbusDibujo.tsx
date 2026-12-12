/**
 * Albus dibujado en SVG por partes, para animarlo de verdad (cola, cabeza, ojos, patita). Es el mismo dibujo del video
 * de presentación (`content/social/presentacion/albus/fuente/albus.mjs`, hecho a mano sin IA de imágenes), pasado a
 * JSX. Cada parte animable lleva su clase (`ab-cola`, `ab-cabeza`, `ab-ojos`, `ab-pata`) y el CSS la mueve
 * (`companero.css`). Siempre decorativo: el que lo usa pone `aria-hidden`.
 */
const T = '#121212'; // tinta
const P = '#9C7D5C'; // pelo
const CL = '#C8A880'; // pelo claro
const R = '#3B2F27'; // rayas
const ROSA = '#FF9C86';

export type OjosAlbus = 'abierto' | 'feliz' | 'cerrado' | 'guino';
export type BocaAlbus = 'sonrisa' | 'abierta' | 'o';
export type PataAlbus = 'saluda' | 'senala' | 'baja';

function Ojo({ cx, tipo }: { cx: number; tipo: 'abierto' | 'feliz' | 'cerrado' }) {
  const cy = 172;
  if (tipo === 'cerrado') return <path d={`M${cx - 24} ${cy + 4}Q${cx} ${cy - 24} ${cx + 24} ${cy + 4}`} fill="none" stroke={T} strokeWidth="7" strokeLinecap="round" />;
  if (tipo === 'feliz') return <path d={`M${cx - 24} ${cy + 6}Q${cx} ${cy - 30} ${cx + 24} ${cy + 6}`} fill="none" stroke={T} strokeWidth="8" strokeLinecap="round" />;
  return (
    <g className="ab-ojo">
      <ellipse cx={cx} cy={cy} rx="24" ry="27" fill="#A8C77A" stroke={T} strokeWidth="5.6" />
      <g className="ab-pupila">
        <ellipse cx={cx + 2} cy={cy + 2} rx="14.4" ry="19.4" fill={T} />
      <circle cx={cx - 3} cy={cy - 7} r="5.8" fill="#fff" />
      <circle cx={cx + 8} cy={cy + 5} r="2.4" fill="#fff" opacity="0.8" />
      </g>
    </g>
  );
}

function Boca({ tipo }: { tipo: BocaAlbus }) {
  if (tipo === 'o') return <ellipse cx="200" cy="236" rx="11" ry="14" fill={T} />;
  const bigote = <path d="M200 220v8M182 228q9 12 18 0q9 12 18 0" fill="none" stroke={T} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />;
  if (tipo === 'abierta') {
    return (
      <>
        {bigote}
        <path d="M184 232q16 30 32 0z" fill={T} stroke={T} strokeWidth="4" strokeLinejoin="round" />
        <ellipse cx="200" cy="251" rx="9" ry="5" fill={ROSA} />
      </>
    );
  }
  return (
    <>
      {bigote}
      <path d="M190 236q10 18 20 0z" fill={ROSA} stroke={T} strokeWidth="4" strokeLinejoin="round" />
    </>
  );
}

const PATAS = {
  saluda: { d: 'M262 300Q318 290 336 236', px: 340, py: 220, rot: -70, r: 'M290 290l8-14M312 270l12-8M326 250l14-2' },
  senala: { d: 'M272 300Q320 300 350 276', px: 360, py: 268, rot: -30, r: 'M296 290l4 14M318 286l8 12M336 280l10 10' },
} as const;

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
  const izq = ojos === 'guino' ? 'abierto' : ojos;
  const der = ojos === 'guino' ? 'cerrado' : ojos;
  const f = pata === 'baja' ? null : PATAS[pata];
  return (
    <svg className={`ab ${className}`.trim()} viewBox="30 36 340 364" width="64" height="68" aria-hidden="true" focusable="false">
      <ellipse cx="200" cy="384" rx="125" ry="16" fill={T} opacity="0.12" />
      <g className="ab-cola">
        <path d="M110 350Q40 350 42 290Q44 240 80 230" fill="none" stroke={T} strokeWidth="40" strokeLinecap="round" />
        <path d="M110 350Q40 350 42 290Q44 240 80 230" fill="none" stroke={P} strokeWidth="26" strokeLinecap="round" />
        <path d="M58 248Q44 240 80 230" fill="none" stroke={R} strokeWidth="26" strokeLinecap="round" />
        <path d="M48 276l26 2M42 306h28M54 336l22-10" stroke={R} strokeWidth="9" strokeLinecap="round" />
      </g>
      <path d="M120 372Q104 300 140 262h120q36 38 20 110z" fill={P} stroke={T} strokeWidth="7" strokeLinejoin="round" />
      <path d="M162 372q2-68 38-78q36 10 38 78z" fill="#D9A066" />
      <path d="M126 300q14 6 24 2M122 326l26 4M124 350l24-2M274 300q-14 6-24 2M278 326l-26 4M276 350l-24-2" fill="none" stroke={R} strokeWidth="8" strokeLinecap="round" />
      <ellipse cx="168" cy="372" rx="26" ry="16" fill={CL} stroke={T} strokeWidth="5.6" />
      <ellipse cx="232" cy="372" rx="26" ry="16" fill={CL} stroke={T} strokeWidth="5.6" />
      {f && (
        <g className="ab-pata">
          <path d={f.d} fill="none" stroke={T} strokeWidth="44" strokeLinecap="round" />
          <path d={f.d} fill="none" stroke={P} strokeWidth="30" strokeLinecap="round" />
          <path d={f.r} stroke={R} strokeWidth="6" strokeLinecap="round" />
          <ellipse cx={f.px} cy={f.py} rx="24" ry="20" transform={`rotate(${f.rot} ${f.px} ${f.py})`} fill={CL} stroke={T} strokeWidth="5.6" />
        </g>
      )}
      <path d="M140 258q60 24 120 0" fill="none" stroke={T} strokeWidth="14" strokeLinecap="round" />
      <path d="M140 258q60 24 120 0" fill="none" stroke="#FF4A1C" strokeWidth="8" strokeLinecap="round" />
      <rect x="172" y="281" width="56" height="23" rx="11.5" fill="#FBF5EC" stroke={T} strokeWidth="3" />
      <text x="200" y="297.5" textAnchor="middle" fontWeight="700" fontSize="14.5" fill={R}>
        Albus
      </text>
      <g className="ab-cabeza">
        <g className="ab-oreja ab-oreja--i">
        <path d="M98 156Q86 100 104 46q46 32 70 62z" fill={P} stroke={T} strokeWidth="7" strokeLinejoin="round" />
        <path d="M112 76q28 20 42 36q-30 10-36 34q-12-36-6-70z" fill="#F0B9AE" />
        </g>
        <g className="ab-oreja ab-oreja--d">
        <path d="M302 156q12-56-6-110q-46 32-70 62z" fill={P} stroke={T} strokeWidth="7" strokeLinejoin="round" />
        <path d="M288 76q-28 20-42 36q30 10 36 34q12-36 6-70z" fill="#F0B9AE" />
        </g>
        <path d="M96 200Q92 140 118 112q42-12 82-10q40-2 82 10q26 28 22 88q-4 62-104 66Q100 262 96 200z" fill={P} stroke={T} strokeWidth="7" strokeLinejoin="round" />
        <path d="M200 110v32M184 112q2 16 6 28M216 112q-2 16-6 28M168 118q4 12 8 20M232 118q-4 12-8 20M100 178q16 4 32-2M100 200h28M104 222l24-6M300 178q-16 4-32-2M300 200h-28M296 222l-24-6" stroke={R} strokeWidth="7" strokeLinecap="round" fill="none" />
        <path d="M160 226q0-22 40-20q40-2 40 20q0 32-40 34q-40-2-40-34z" fill="#FBF5EC" />
        <ellipse cx="128" cy="214" rx="15" ry="8" fill={ROSA} opacity="0.45" />
        <ellipse cx="272" cy="214" rx="15" ry="8" fill={ROSA} opacity="0.45" />
        <g className="ab-ojos">
          <Ojo cx={158} tipo={izq} />
          <Ojo cx={242} tipo={der} />
        </g>
        <path d="M188 204q12-4 24 0q0 8-12 16q-12-8-12-16z" fill="#E8968A" stroke={R} strokeWidth="4.5" strokeLinejoin="round" />
        <Boca tipo={boca} />
        <path d="M166 226L100 214M166 234l-64 6M168 242l-58 20M234 226l66-12M234 234l64 6M232 242l58 20" stroke={T} strokeWidth="2.6" strokeLinecap="round" opacity="0.55" />
      </g>
    </svg>
  );
}
