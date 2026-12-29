import type { ReactNode } from 'react';
import { Carpincho } from './Carpincho';
import type { AnimalId } from './reglasCuenta';

// La foto del Pasaporche: un animal porteño, nunca la cara de la persona (dueño, 27/12/2026). Todos en un cuadro de 400 × 410,
// con el trazo del carpincho aprobado: gruesos, de frente, cejas inclinadas y párpado a media asta.
const TINTA = '#121212';
const TRAZO = { stroke: TINTA, strokeWidth: 8, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;

function Ojos({ x1, x2, y, r = 23, iris = '#ffe9b8', parpado }: { x1: number; x2: number; y: number; r?: number; iris?: string; parpado: string }) {
  return (
    <>
      {[x1, x2].map((x) => (
        <g key={x}>
          <circle cx={x} cy={y} r={r} fill={iris} {...TRAZO} />
          <circle cx={x + 5} cy={y + 5} r={r / 2} fill={TINTA} />
          <circle cx={x + 1} cy={y + 2} r={r / 6} fill="#fff" />
          <path d={`M${x - r} ${y - 1}A${r} ${r} 0 0 1 ${x + r} ${y - 1}Z`} fill={parpado} {...TRAZO} />
        </g>
      ))}
      <path d={`M${x1 - r} ${y - 36}L${x1 + r - 3} ${y - 29}M${x2 - r + 3} ${y - 29}L${x2 + r} ${y - 40}`} fill="none" stroke={TINTA} strokeWidth="10" strokeLinecap="round" />
    </>
  );
}

const Paloma = () => (
  <>
    <rect width="400" height="410" fill="#ffc9b5" />
    <path d="M40 410Q44 300 128 268H272Q356 300 360 410Z" fill="#7f8fa3" {...TRAZO} />
    <path d="M76 410Q78 352 104 318M324 410Q322 352 296 318" fill="none" stroke={TINTA} strokeWidth="6" strokeLinecap="round" />
    <path d="M124 270Q132 226 128 200H272Q268 226 276 270Q250 318 200 320Q150 318 124 270Z" fill="#2f9c86" {...TRAZO} />
    <path d="M128 262Q200 312 272 262Q262 304 200 306Q138 304 128 262Z" fill="#8a5fb0" />
    <path d="M146 246l10 12 10-12 10 12 10-12M214 246l10 12 10-12 10 12 10-12" fill="none" stroke={TINTA} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" />
    <path d="M108 160Q108 66 200 66T292 160Q292 246 200 250Q108 246 108 160Z" fill="#9fb0c4" {...TRAZO} />
    <path d="M190 68Q188 44 204 32M208 68Q212 50 228 46" fill="none" {...TRAZO} />
    <path d="M176 178Q200 160 224 178L200 236Z" fill="#4a4f59" {...TRAZO} />
    <path d="M172 180Q172 158 200 160Q228 158 228 180Q214 190 200 182Q186 190 172 180Z" fill="#fff" {...TRAZO} />
    <Ojos x1={148} x2={252} y={150} iris="#ff8a3c" parpado="#9fb0c4" />
  </>
);

const Cotorra = () => (
  <>
    <rect width="400" height="410" fill="#ffd97a" />
    <path d="M48 410Q50 300 128 262H272Q350 300 352 410Z" fill="#3f9a3f" {...TRAZO} />
    <path d="M136 410Q124 300 200 286Q276 300 264 410Z" fill="#c9cfc7" />
    <path d="M158 336q14 12 28 0M214 336q14 12 28 0M186 366q14 12 28 0M150 392q14 12 28 0M222 392q14 12 28 0" fill="none" stroke="#7d867b" strokeWidth="6" strokeLinecap="round" />
    <path d="M86 410Q84 352 106 316M314 410Q316 352 294 316" fill="none" stroke={TINTA} strokeWidth="6" strokeLinecap="round" />
    <path d="M100 170Q96 64 200 62T300 170Q304 290 200 292Q96 290 100 170Z" fill="#58b84c" {...TRAZO} />
    <path d="M104 190Q112 122 160 112Q200 128 240 112Q288 122 296 190Q300 286 200 288Q100 286 104 190Z" fill="#d7dcd4" />
    <path d="M100 170Q96 64 200 62T300 170Q304 290 200 292Q96 290 100 170Z" fill="none" {...TRAZO} />
    <path d="M178 66Q168 38 184 24Q190 40 200 44Q206 26 224 24Q216 44 222 66" fill="#58b84c" {...TRAZO} />
    <path d="M160 190Q162 158 200 158T240 190Q240 236 204 264Q198 238 180 232Q160 222 160 190Z" fill="#f39a3d" {...TRAZO} />
    <path d="M186 184v4M214 184v4" {...TRAZO} />
    <path d="M176 230Q200 224 222 236" fill="none" stroke={TINTA} strokeWidth="6" strokeLinecap="round" />
    <Ojos x1={136} x2={264} y={166} iris="#fff3cf" parpado="#58b84c" />
  </>
);

const Perro = () => (
  <>
    <rect width="400" height="410" fill="#9ccbe8" />
    <path d="M44 410Q48 318 134 292H266Q352 318 356 410Z" fill="#e2a45c" {...TRAZO} />
    <path d="M150 300Q200 380 250 300L258 410H142Z" fill="#fff4e2" />
    <path d="M44 410Q48 318 134 292H266Q352 318 356 410Z" fill="none" {...TRAZO} />
    <path d="M112 160Q112 74 200 74T288 160L292 246Q288 322 200 324Q112 322 108 246Z" fill="#e2a45c" {...TRAZO} />
    <path d="M178 78Q176 150 158 206Q134 250 146 296Q168 320 200 320T254 296Q266 250 242 206Q224 150 222 78Q200 70 178 78Z" fill="#fff4e2" />
    <path d="M130 92Q84 58 62 104Q48 160 74 216Q100 216 112 172Z" fill="#8a5426" {...TRAZO} />
    <path d="M262 88Q282 34 318 48Q344 66 336 104Q306 112 288 140Z" fill="#8a5426" {...TRAZO} />
    <path d="M168 220Q170 200 200 200T232 220Q230 246 200 250Q170 246 168 220Z" fill={TINTA} />
    <path d="M182 214q8-6 18-5" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
    <path d="M200 250v20M160 262Q168 288 200 270Q230 288 244 258" fill="none" {...TRAZO} />
    <path d="M204 277Q226 284 234 274Q242 316 220 318Q202 316 204 277Z" fill="#f28b82" {...TRAZO} />
    <Ojos x1={150} x2={250} y={168} parpado="#e2a45c" />
    <path d="M136 296Q200 344 264 296L276 326Q200 378 124 326Z" fill="#ff4a1c" {...TRAZO} />
  </>
);

const Tortuga = () => (
  <>
    <rect width="400" height="410" fill="#f3b4c4" />
    <path d="M28 410Q18 214 200 196Q382 214 372 410Z" fill="#8a6a3a" {...TRAZO} />
    <path d="M70 410Q66 262 200 244Q334 262 330 410Z" fill="#b98f4e" {...TRAZO} />
    <path d="M44 300L82 316M356 300L318 316M110 226L128 262M290 226L272 262" fill="none" {...TRAZO} />
    <path d="M142 410Q150 340 146 290H254Q250 340 258 410Z" fill="#7fae52" {...TRAZO} />
    <path d="M168 346q32 12 64 0M164 378q36 12 72 0" fill="none" stroke={TINTA} strokeWidth="6" strokeLinecap="round" />
    <path d="M104 186Q100 72 200 70T296 186Q300 304 200 308Q100 304 104 186Z" fill="#97c763" {...TRAZO} />
    <path d="M178 92l22-10 22 10v22l-22 10-22-10ZM146 108l14 4M254 108l-14 4" fill="#7fae52" stroke={TINTA} strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" />
    <path d="M186 226v3M214 226v3" {...TRAZO} />
    <path d="M144 256Q176 282 214 270Q242 262 256 242" fill="none" {...TRAZO} />
    <path d="M122 232q8 8 4 18M278 226q-8 8-2 18" fill="none" stroke={TINTA} strokeWidth="6" strokeLinecap="round" />
    <Ojos x1={148} x2={252} y={178} r={26} parpado="#7fae52" />
  </>
);

/** Albus 2.0: pañuelo naranja, oreja con muesca y guiño (docs/ALBUS_PERSONAJE.md). No habla. */
const Albus = () => (
  <>
    <rect width="400" height="410" fill="#ffd25e" />
    <path d="M60 410Q64 330 140 300H260Q336 330 340 410Z" fill="#8f7355" {...TRAZO} />
    <path d="M98 130L90 34L176 86ZM302 130L310 62L296 56L300 30L224 86Z" fill="#8f7355" {...TRAZO} />
    <path d="M112 104L110 66L146 90ZM288 104L290 72L254 90Z" fill="#eda79c" />
    <path d="M100 150Q104 88 200 86T300 150L306 226Q300 310 200 312Q100 310 94 226Z" fill="#8f7355" {...TRAZO} />
    <path d="M178 94l5 30M200 92v36M222 94l-5 30M98 190l28 5M96 220l28-1M302 190l-28 5M304 220l-28-1" fill="none" stroke="#4a3826" strokeWidth="9" strokeLinecap="round" />
    <path d="M136 256Q138 214 200 214T264 256Q258 304 200 304T136 256Z" fill="#fff" />
    <path d="M184 222Q200 214 216 222Q212 240 200 244Q188 240 184 222Z" fill="#e58a80" {...TRAZO} strokeWidth={6} />
    <path d="M200 244v14M176 268Q206 286 232 258M226 252l12 6" fill="none" stroke={TINTA} strokeWidth="7" strokeLinecap="round" />
    <path d="M134 250L84 242M134 264L88 272M266 250L316 242M266 264L312 272" stroke={TINTA} strokeWidth="4" strokeLinecap="round" />
    <circle cx="150" cy="186" r="24" fill="#8cc152" {...TRAZO} />
    <circle cx="156" cy="191" r="12" fill={TINTA} />
    <circle cx="151" cy="187" r="4" fill="#fff" />
    <path d="M126 184A24 24 0 0 1 174 184Z" fill="#8f7355" {...TRAZO} />
    <path d="M226 186Q250 204 276 184" fill="none" {...TRAZO} />
    <path d="M122 144L172 158M228 158L276 140" stroke={TINTA} strokeWidth="11" strokeLinecap="round" />
    <path d="M124 296Q200 340 276 296L286 324Q246 384 200 392Q154 384 114 324Z" fill="#ff4a1c" {...TRAZO} />
    <path d="M176 348l14 6M212 342l14-6" stroke="#a82a08" strokeWidth="7" strokeLinecap="round" />
  </>
);

const DIBUJO: Record<AnimalId, () => ReactNode> = { carpincho: Carpincho, paloma: Paloma, cotorra: Cotorra, perro: Perro, tortuga: Tortuga, albus: Albus };

/** El dibujo suelto, para meter dentro de otro SVG. */
export function Animal({ id }: { id: AnimalId }) {
  const Dibujo = DIBUJO[id];
  return <Dibujo />;
}
