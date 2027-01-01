/**
 * Director de efectos de los moldes (dueño, 29/12/2026: «hay que controlar el abuso [de] ese sonido como un bombo… utilicemos
 * otros recursos… tener una rotación de recursos para llamar la atención»). Antes cada molde ponía el bombo en cada cartel:
 * 12,7 por video, uno cada 3 s (29 videos medidos). Ahora el molde solo cuenta QUÉ pasa y CUÁNDO, y acá se decide qué suena:
 *   - bombo: tres como mucho por video y nunca dos a menos de 4 s;
 *   - lo que aparece en pantalla suena con una paleta suave de tres timbres que cambia de pieza en pieza, y no siempre;
 *   - los pases, la apertura y el golpe visual del drop también rotan.
 * Función pura, sin React: la prueba src/social/efectos-moldes.test.ts.
 */
export type Rol =
  | 'apertura' // el cuadro 0
  | 'clave' // el momento más fuerte del gancho: puede ser bombo
  | 'cierre' // entra la marca: puede ser bombo
  | 'acento' // aparece un cartel, un título, un número
  | 'pase' // cambio de escena
  | 'fijo'; // sonido propio de lo que se ve (el sello que estampa, la impresora, la cuenta regresiva)
export interface Evento { f: number; rol: Rol; s?: string; v?: number }
export interface Efecto { f: number; s: string; v: number }
export interface Contexto { drop: number | null; semilla: number }

export const MAX_BOMBOS = 3;
export const ENTRE_BOMBOS = 120; // cuadros (4 s)
export const ENTRE_ACENTOS = 45; // 1,5 s
export const MAX_POR_TIMBRE = 3;
export const MAX_PASES = 6;
const PEGADO = 9; // cuadros: dos sonidos más juntos se pisan
const ENTRE_PASES = 30;

/** Timbres suaves para lo que aparece, con su volumen. */
export const TIMBRES: [string, number][] = [
  ['madera', 0.3], ['campanita', 0.14], ['papel', 0.22], ['burbuja', 0.18], ['obturador', 0.45], ['cuerda', 0.22], ['chasquido', 0.42], ['escobilla', 0.2],
];
export const PASES: [string, number][] = [['whoosh', 0.4], ['papel', 0.26], ['barrido', 0.45], ['cinta', 0.22]];
export const APERTURAS: ([string, number] | null)[] = [['obturador', 0.6], null, ['campanita', 0.2], ['golpe', 0.5], ['cinta', 0.3], ['madera', 0.4], null];
/** Lo que se ve cuando vuelve la música, y si lleva bombo. Uno distinto por pieza. */
export const DROPS = [
  { tipo: 'destello', s: 'golpe', v: 0.8 }, { tipo: 'barrida', s: 'cinta', v: 0.45 }, { tipo: 'zoom', s: 'golpe', v: 0.7 },
  { tipo: 'foco', s: 'obturador', v: 0.8 }, { tipo: 'marco', s: 'madera', v: 0.6 },
] as const;

const ORDEN: Record<string, number> = { '-3': 0, '': 1, '-6': 2, '-7': 3, '-8': 4, '-4': 5, '-9': 6 };
const mod = (a: number, b: number) => ((a % b) + b) % b;

/** Número de la pieza en el calendario: las que salen seguidas llevan números seguidos. */
export function semillaDe(stem: string): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})(-\d+)?/.exec(stem);
  if (!m) return [...stem].reduce((n, ch) => (n * 31 + ch.charCodeAt(0)) % 9973, 7);
  return Math.round(Date.UTC(+m[1]!, +m[2]! - 1, +m[3]!) / 864e5) * 6 + (ORDEN[m[4] ?? ''] ?? 1);
}

export const dropDe = (semilla: number) => DROPS[mod(semilla, DROPS.length)]!;
/** Tres timbres; dos piezas seguidas no comparten ninguno. */
export const paletaDe = (semilla: number) => [0, 1, 2].map((i) => TIMBRES[mod(semilla * 3 + i, TIMBRES.length)]!);

export function planEfectos(eventos: Evento[], { drop, semilla }: Contexto): Efecto[] {
  const ev = eventos.map((e) => ({ ...e, f: Math.max(0, Math.round(e.f)) })).sort((a, b) => a.f - b.f);
  const out: Efecto[] = [];
  const bombos: number[] = drop !== null && dropDe(semilla).s === 'golpe' ? [drop] : [];
  const cabeBombo = (f: number) => bombos.length < MAX_BOMBOS && bombos.every((b) => Math.abs(b - f) >= ENTRE_BOMBOS);
  const ocupados: number[] = drop !== null ? [drop] : [];
  const libre = (f: number, d = PEGADO) => ocupados.every((x) => Math.abs(x - f) >= d);
  const poner = (f: number, s: string, v: number) => { out.push({ f, s, v }); ocupados.push(f); };

  // Lo propio de la imagen va siempre; los tics de la impresora o del reloj no tapan a nadie.
  for (const e of ev) if (e.rol === 'fijo') { if (e.s === 'tic' || e.s === 'pop') out.push({ f: e.f, s: e.s, v: e.v ?? 0.4 }); else poner(e.f, e.s!, e.v ?? 0.6); }

  // Bombos: primero el cierre con la marca, después el momento clave del gancho, y la apertura solo si le toca.
  const acentos: number[] = [];
  for (const rol of ['cierre', 'clave'] as const) for (const e of ev) {
    if (e.rol !== rol) continue;
    if (cabeBombo(e.f) && libre(e.f)) { bombos.push(e.f); poner(e.f, 'golpe', rol === 'cierre' ? 0.55 : 0.8); } else acentos.push(e.f);
  }
  const ap = APERTURAS[mod(semilla, APERTURAS.length)];
  for (const e of ev) if (e.rol === 'apertura' && ap && libre(e.f)) {
    if (ap[0] !== 'golpe') poner(e.f, ...ap);
    else if (cabeBombo(e.f)) { bombos.push(e.f); poner(e.f, ...ap); }
  }

  let ultimo = -Infinity, n = 0;
  for (const e of ev) if (e.rol === 'pase' && n < MAX_PASES && e.f - ultimo >= ENTRE_PASES && libre(e.f, 4)) {
    const [s, v] = PASES[mod(semilla + (n % 2) * (1 + mod(semilla, 3)), PASES.length)]!;
    poner(e.f, s, v); ultimo = e.f; n++;
  }

  const paleta = paletaDe(semilla);
  acentos.push(...ev.filter((e) => e.rol === 'acento').map((e) => e.f));
  acentos.sort((a, b) => a - b);
  const tope = paleta.length * MAX_POR_TIMBRE;
  // Repartidos a lo largo del video, no todos al principio.
  const hueco = Math.max(ENTRE_ACENTOS, ((acentos.at(-1) ?? 0) - (acentos[0] ?? 0)) / tope);
  let k = 0, antes = -Infinity;
  for (const f of acentos) {
    if (k >= tope) break;
    if (f - antes < hueco || !libre(f)) continue; // entra callado
    poner(f, ...paleta[k % paleta.length]!); antes = f; k++;
  }
  return out.sort((a, b) => a.f - b.f);
}
