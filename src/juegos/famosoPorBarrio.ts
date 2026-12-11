/**
 * Motor de "Famoso por barrio" (reglas: context/juegos-reglas.md, dueño 07/12 y 08/12/2026).
 *
 * Principios para que sea justo para todos:
 * - El juego sortea todas las preguntas al empezar (semilla), no el anfitrión.
 * - Todos los equipos tienen la misma cantidad de preguntas por ronda (2, 3 o 4) y el mismo tiempo.
 * - El historial es la verdad: el marcador es la suma de las jugadas que no se anularon. Nada se borra.
 * - La pausa existe solo entre rondas; ahí se pueden editar puntos (queda anotado).
 */
import { FAMOSOS, type Famoso, type Vinculo } from './famosos';
import { HITOS } from './hitos';

export const JUEGOS_PATH = '/juegos';
export const FAMOSO_PATH = '/juegos/famoso-por-barrio';
/** Desafío del día (src/juegos/desafio.ts); vive acá para que /juegos lo enlace sin bajar el desafío. */
export const DESAFIO_PATH = '/juegos/desafio';
export const STORAGE_KEY = 'hagamos:juego:famoso';
/** Video introductorio (dueño, 08/12/2026: aparece al entrar al juego). 1280×720, ~6 MB, subtítulos en la imagen. */
export const FAMOSO_VIDEO = {
  src: '/juegos/famoso-por-barrio.mp4',
  poster: '/juegos/famoso-por-barrio-video.webp',
  tarjeta: '/juegos/famoso-por-barrio-tarjeta.webp',
  /** Los subtítulos también van en la imagen; esta pista es para lectores y quien los quiera aparte. */
  subtitulos: '/juegos/famoso-por-barrio.vtt',
  duracion: 'PT3M44S',
} as const;
/** Una partida guardada vence a las 12 h. */
export const VENCE_MS = 12 * 60 * 60 * 1000;

export type Tiempo = 30 | 60 | 90;
export type CantidadPreguntas = 2 | 3 | 4;

export const COLORES = [
  { id: 'naranja', nombre: 'Naranja', hex: '#ff4a1c', forma: '●' },
  { id: 'azul', nombre: 'Azul', hex: '#2f6fde', forma: '▲' },
  { id: 'violeta', nombre: 'Violeta', hex: '#7b4fd6', forma: '■' },
  { id: 'verde', nombre: 'Verde', hex: '#0f9b7a', forma: '◆' },
  { id: 'amarillo', nombre: 'Amarillo', hex: '#e0a800', forma: '★' },
  { id: 'rosa', nombre: 'Rosa', hex: '#d6407f', forma: '♥' },
  { id: 'celeste', nombre: 'Celeste', hex: '#1c9bd6', forma: '✚' },
  { id: 'gris', nombre: 'Gris', hex: '#6b6b70', forma: '⬢' },
] as const;
export type ColorId = (typeof COLORES)[number]['id'];

export interface Equipo {
  nombre: string;
  color: ColorId;
}

export interface Config {
  equipos: Equipo[];
  preguntas: CantidadPreguntas;
  tiempo: Tiempo;
  semilla: number;
}

export const NOMBRES_SUGERIDOS = ['Los del Sur', 'Las de Boedo', 'Los Primos', 'Las del Oeste'];

// ───────────────────────── Rondas ─────────────────────────

export const RONDAS = [
  { n: 1, titulo: '¿De qué barrio es?', como: 'Le toca a un equipo por vez: elige uno de 4 barrios. Si falla, rebota al siguiente.', puntos: 'Acierto +10 · rebote +5' },
  { n: 2, titulo: '¿En qué año nació?', como: 'Todos los equipos anotan en un papel el año y el mes. Después aparece la fecha real.', puntos: 'Exacto +10 · a 1-2 años +6 · a 3-5 +3 · mes +5 · el más cercano +2 (con 3 o más equipos)' },
  { n: 3, titulo: '¿Quién nació primero?', como: 'Le toca a un equipo por vez: dos famosos, ¿cuál nació antes? El que nació primero se queda y desafía al siguiente. Cada acierto suma a la cadena. Pueden plantarse; si fallan, pierden la cadena.', puntos: '+2 por acierto · 8 seguidos +4 extra' },
  { n: 4, titulo: '¿Quién soy?', como: 'Juegan todos a la vez, en papel. Primero aparece el barrio y el año; después, hitos de su vida y su obra, de lo menos obvio a lo más obvio. El equipo que se anima escribe el nombre, anota el número de pista y da vuelta el papel. Nadie dice nada en voz alta. Al final aparece el famoso y se dan vuelta los papeles.', puntos: 'Escrito en la pista 1 +10 · 2 +8 · 3 +6 · 4 +4 · 5 +2' },
  { n: 5, titulo: 'Del mismo barrio', como: 'Le toca a un equipo por vez: cuatro famosos, tres son del mismo barrio. ¿Cuál es el intruso?', puntos: 'Intruso +10 · y el barrio de los otros +3 · rebote +5' },
  { n: 6, titulo: 'Final con apuestas', como: 'Cada equipo anota en un papel cuánto apuesta, hasta los puntos que tiene. A la cuenta de 3, todos dan vuelta el papel a la vez. Después, una última pregunta con 3 pistas juntas: si aciertan suman la apuesta, si fallan la restan.', puntos: '± lo apostado' },
] as const;

export interface PreguntaBarrio {
  tipo: 'barrio';
  famoso: string;
  opciones: string[];
  correcta: string;
  /** Equipo de turno. */
  equipo: number;
}
export interface PreguntaAnio {
  tipo: 'anio';
  famoso: string;
}
export interface Cadena {
  tipo: 'cadena';
  equipo: number;
  pares: [string, string][];
}
export interface PreguntaQuien {
  tipo: 'quien';
  famoso: string;
  /** Sorteo de las pistas (cambian de partida en partida). Sin dato: las pistas fijas de la primera versión. */
  variante?: number;
}
export interface PreguntaIntruso {
  tipo: 'intruso';
  opciones: string[];
  intruso: string;
  barrio: string;
  equipo: number;
}
export interface PreguntaFinal {
  tipo: 'final';
  famoso: string;
  variante?: number;
}
export type Pregunta = PreguntaBarrio | PreguntaAnio | Cadena | PreguntaQuien | PreguntaIntruso | PreguntaFinal;

export interface Plan {
  r1: PreguntaBarrio[];
  r2: PreguntaAnio[];
  r3: Cadena[];
  r4: PreguntaQuien[];
  r5: PreguntaIntruso[];
  r6: PreguntaFinal[];
  /** Famosos para el desempate (año más cercano). */
  desempate: string[];
}

// ───────────────────────── Datos ─────────────────────────

const POR_ID = new Map(FAMOSOS.map((f) => [f.id, f]));
export function famoso(id: string): Famoso {
  const f = POR_ID.get(id);
  if (!f) throw new Error(`Famoso desconocido: ${id}`);
  return f;
}
export const anio = (f: Famoso) => Number(f.nacio.slice(0, 4));
export const mes = (f: Famoso) => Number(f.nacio.slice(5, 7));
export const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

/** Famosos que pueden aparecer en las rondas de barrio (tienen barrio con fuente). */
export const CON_BARRIO = FAMOSOS.filter((f) => f.barrio);
export const BARRIOS = [...new Set(CON_BARRIO.map((f) => f.barrio!))].sort((a, b) => a.localeCompare(b, 'es'));
/** Barrios con al menos 3 famosos: sirven para "Del mismo barrio". */
export const BARRIOS_DE_TRES = BARRIOS.filter((b) => CON_BARRIO.filter((f) => f.barrio === b).length >= 3);

const VERBO: Record<Vinculo, string> = { nacio: 'nació', 'se-crio': 'se crió', vivio: 'vivió' };
/** Las pistas de "¿Quién soy?" van en primera persona. */
const YO: Record<Vinculo, string> = { nacio: 'Nací', 'se-crio': 'Me crié', vivio: 'Viví' };
export const verbo = (f: Famoso) => (f.vinculo ? VERBO[f.vinculo] : 'nació');
/** "¿En qué barrio se crió Gustavo Cerati?" (la pregunta usa el vínculo verificado). */
export const preguntaBarrio = (f: Famoso) => `¿En qué barrio ${verbo(f)} ${f.nombre}?`;
export const barrioTexto = (f: Famoso) => (f.zona ? `${f.barrio} (${f.zona})` : f.barrio ?? '');
export const fuenteTexto = (f: Famoso, barrio = false) =>
  barrio && f.fuentesBarrio === 1 ? 'Fuente: Wikipedia, Wikidata o prensa (revisado entre el 08 y el 11/12/2026)' : 'Fuentes: Wikipedia en dos idiomas y Wikidata (revisado el 08/12/2026)';

const tieneBarrio = (f: Famoso) => Boolean(f.barrio && CON_BARRIO.includes(f));

/**
 * Pistas de "¿Quién soy?" (dueño, 10/12/2026): la primera es el barrio y el año; después, hitos reales de su vida y su
 * obra, de lo menos obvio a lo más obvio. Fuera el mes, las iniciales, la década y el "lo mío es…" (vagas o redundantes).
 */
export const hitosDe = (f: Famoso): readonly string[] => HITOS[f.id]?.hitos ?? [];
/**
 * Famosos para "¿Quién soy?" y la final: con hitos suficientes y barrio verificado (dueño, 11/12/2026: "todos son de
 * Buenos Aires, no es una pista; poné el barrio").
 */
export const CON_HITOS = FAMOSOS.filter((f) => hitosDe(f).length >= 4 && tieneBarrio(f));

/** Pista 1: barrio y año (solo famosos con barrio: ver CON_HITOS) ("Nací en San Telmo en 1943." · "Nací en 1951 y me crié en Caballito."). */
export function pistaOrigen(f: Famoso): string {
  const y = anio(f);
  if ((f.vinculo ?? 'nacio') === 'nacio') return `Nací en ${barrioTexto(f)} en ${y}.`;
  return `Nací en ${y} y ${YO[f.vinculo!].toLowerCase()} en ${barrioTexto(f)}.`;
}

/** Elige k índices de la lista, en orden (con variante cambian de partida en partida). */
function elegirEnOrden(idx: number[], k: number, r: (() => number) | null, final: boolean): number[] {
  if (idx.length <= k) return idx;
  if (!r) return final ? idx.slice(-k) : idx.slice(0, k);
  return mezclar(idx, r)
    .slice(0, k)
    .sort((a, b) => a - b);
}

/** Índices de los 4 hitos de una partida: 2 de la mitad difícil y 2 de la mitad fácil, siempre en orden. */
export function indicesHitos(f: Famoso, variante?: number): number[] {
  const n = hitosDe(f).length;
  const todos = [...Array(n).keys()];
  const corte = Math.ceil(n / 2);
  const r = variante === undefined ? null : rng(variante);
  return [...elegirEnOrden(todos.slice(0, corte), 2, r, false), ...elegirEnOrden(todos.slice(corte), 2, r, true)];
}

/** Las 5 pistas de "¿Quién soy?", de la más difícil a la más fácil. */
export const pistas = (f: Famoso, variante?: number) => [pistaOrigen(f), ...indicesHitos(f, variante).map((i) => hitosDe(f)[i]!)];

/** Las 3 pistas juntas de la final: con todos los puntos en juego tiene que poder acertarse (barrio y año + 2 hitos fáciles). */
export function pistasFinal(f: Famoso, variante?: number): string[] {
  const h = hitosDe(f);
  const n = h.length;
  const facil = n - 1;
  const medio = variante === undefined ? n - 2 : Math.ceil(n / 2) + Math.floor(rng(variante)() * (n - 1 - Math.ceil(n / 2)));
  return [pistaOrigen(f), h[medio]!, h[facil]!];
}

// ───────────────────────── Memoria entre partidas ─────────────────────────

/**
 * Famosos que ya salieron en este navegador, del más viejo al más nuevo (dueño, 08/12/2026: "que cambie partida
 * tras partida"). El sorteo usa primero los que nunca salieron y, cuando se acaban, los que salieron hace más tiempo.
 */
export const VISTOS_KEY = 'hagamos:juego:famoso:vistos';
export function leerVistos(raw: string | null): string[] {
  try {
    const v: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && POR_ID.has(x)) : [];
  } catch {
    return [];
  }
}
/** Protagonistas de un plan (lo que la mesa ve como pregunta). */
export function protagonistas(plan: Plan): string[] {
  return [
    ...plan.r1.map((q) => q.famoso),
    ...plan.r2.map((q) => q.famoso),
    ...plan.r4.map((q) => q.famoso),
    ...plan.r5.flatMap((q) => q.opciones),
    ...plan.r6.map((q) => q.famoso),
  ];
}
export function sumarVistos(vistos: readonly string[], plan: Plan): string[] {
  const nuevos = new Set(protagonistas(plan));
  return [...vistos.filter((id) => !nuevos.has(id)), ...nuevos].slice(-FAMOSOS.length);
}
/** Ordena para el sorteo: los que nunca salieron (mezclados) y después los vistos, del más viejo al más nuevo. */
function priorizar(lista: readonly Famoso[], vistos: readonly string[], r: () => number): Famoso[] {
  const edad = new Map(vistos.map((id, k) => [id, k]));
  const nunca = mezclar(lista.filter((f) => !edad.has(f.id)), r);
  const ya = lista.filter((f) => edad.has(f.id)).sort((a, b) => edad.get(a.id)! - edad.get(b.id)!);
  return [...nunca, ...ya];
}

// ───────────────────────── Sorteo ─────────────────────────

/** Generador pseudoaleatorio con semilla (mulberry32): la misma semilla da la misma partida. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function mezclar<T>(arr: readonly T[], r: () => number): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/**
 * Cuántas cadenas tiene cada equipo en la ronda 3 (dueño, 11/12/2026: "si la gente elige 2, serían 2 por equipo, si 3,
 * serían 3 por equipo, 4 sería 4 por equipo"; antes era 1, o 2 con 4 preguntas).
 */
export const cadenasPorEquipo = (p: CantidadPreguntas) => p;
export const PARES_POR_CADENA = 8;
/** Ronda 2: el doble de preguntas que el resto (dueño, 10/12/2026). */
export const preguntasAnio = (p: CantidadPreguntas) => 2 * p;

/**
 * Ronda 3 (dueño, 10/12/2026): "si acertás, se mantiene el famoso que acertó, no dos nuevos". El que nació primero se
 * queda y el próximo rival sale a veces más grande y a veces más chico (así no se gana eligiendo siempre al mismo),
 * con una diferencia de 3 a 25 años si se puede: ni regalado ni imposible. Nunca el mismo año ni un famoso repetido.
 */
export function armarCadena(r: () => number, n = PARES_POR_CADENA): [string, string][] {
  let actual = FAMOSOS[Math.floor(r() * FAMOSOS.length)]!;
  const usadosC = new Set([actual.id]);
  const pares: [string, string][] = [];
  while (pares.length < n) {
    const ya = actual;
    const libres = FAMOSOS.filter((f) => !usadosC.has(f.id) && anio(f) !== anio(ya));
    const quiereMayor = r() < 0.5;
    const lado = libres.filter((f) => (quiereMayor ? anio(f) < anio(ya) : anio(f) > anio(ya)));
    const base = lado.length ? lado : libres;
    const justos = base.filter((f) => Math.abs(anio(f) - anio(ya)) >= 3 && Math.abs(anio(f) - anio(ya)) <= 25);
    const lista = justos.length ? justos : base;
    const nuevo = lista[Math.floor(r() * lista.length)]!;
    usadosC.add(nuevo.id);
    pares.push(r() < 0.5 ? [ya.id, nuevo.id] : [nuevo.id, ya.id]);
    if (anio(nuevo) < anio(ya)) actual = nuevo;
  }
  return pares;
}

/** Sorteo completo. Ningún famoso se repite como protagonista (rondas 1, 2, 4, 6 y desempate). */
export function armarPlan(config: Pick<Config, 'equipos' | 'preguntas' | 'semilla'>, vistos: readonly string[] = []): Plan {
  const r = rng(config.semilla);
  const T = config.equipos.length;
  const P = config.preguntas;
  const usados = new Set<string>();
  const tomar = (lista: readonly Famoso[], n: number) => {
    // Primero los que no salieron en partidas anteriores; el orden final se vuelve a mezclar.
    const out = mezclar(priorizar(lista.filter((f) => !usados.has(f.id)), vistos, r).slice(0, n), r);
    if (out.length < n) throw new Error('No alcanzan los famosos para esta partida');
    out.forEach((f) => usados.add(f.id));
    return out;
  };

  const r1 = tomar(CON_BARRIO, T * P).map<PreguntaBarrio>((f, i) => {
    const otros = mezclar(BARRIOS.filter((b) => b !== f.barrio), r).slice(0, 3);
    return { tipo: 'barrio', famoso: f.id, correcta: f.barrio!, opciones: mezclar([f.barrio!, ...otros], r), equipo: i % T };
  });
  // "¿Quién soy?" y la final, solo con famosos que tienen hitos; se sortean antes para que no se los lleve la ronda 2.
  const variante = () => Math.floor(r() * 2 ** 31);
  const r4 = tomar(CON_HITOS, 2 * P).map<PreguntaQuien>((f) => ({ tipo: 'quien', famoso: f.id, variante: variante() }));
  const r6 = tomar(CON_HITOS, 1).map<PreguntaFinal>((f) => ({ tipo: 'final', famoso: f.id, variante: variante() }));
  // Ronda 2: el doble de preguntas que las otras rondas de mesa (dueño, 10/12/2026).
  const r2 = tomar(FAMOSOS, preguntasAnio(P)).map<PreguntaAnio>((f) => ({ tipo: 'anio', famoso: f.id }));
  const desempate = tomar(FAMOSOS, 3).map((f) => f.id);

  // Ronda 3: cadenas donde el que nació primero se queda y desafía al siguiente.
  const r3: Cadena[] = [];
  const nCadenas = cadenasPorEquipo(P);
  for (let c = 0; c < nCadenas; c++) for (let e = 0; e < T; e++) r3.push({ tipo: 'cadena', equipo: e, pares: armarCadena(r) });

  // Ronda 5: tres del mismo barrio y un intruso de otro barrio. Se reparten los barrios para no repetir el mismo trío.
  const r5: PreguntaIntruso[] = [];
  const barrios = mezclar(BARRIOS_DE_TRES, r);
  const triosUsados = new Set<string>();
  for (let i = 0; i < T * P; i++) {
    const barrio = barrios[i % barrios.length]!;
    let trio: Famoso[] = [];
    for (let intento = 0; intento < 20; intento++) {
      trio = (intento === 0 ? priorizar(CON_BARRIO.filter((f) => f.barrio === barrio), vistos, r) : mezclar(CON_BARRIO.filter((f) => f.barrio === barrio), r)).slice(0, 3);
      const clave = trio.map((f) => f.id).sort().join('|');
      if (!triosUsados.has(clave)) {
        triosUsados.add(clave);
        break;
      }
    }
    const intruso = priorizar(CON_BARRIO.filter((f) => f.barrio !== barrio), vistos, r)[0]!;
    r5.push({ tipo: 'intruso', barrio, intruso: intruso.id, opciones: mezclar([...trio.map((f) => f.id), intruso.id], r), equipo: i % T });
  }

  return { r1, r2, r3, r4, r5, r6, desempate };
}

/** Las preguntas de una ronda, en orden. */
export function preguntasDe(plan: Plan, ronda: number): Pregunta[] {
  switch (ronda) {
    case 1:
      return plan.r1;
    case 2:
      return plan.r2;
    case 3:
      return plan.r3;
    case 4:
      return plan.r4;
    case 5:
      return plan.r5;
    case 6:
      return plan.r6;
    default:
      return [];
  }
}

/**
 * Si la partida se cortó con una pregunta en pantalla, esa pregunta se anula y el mismo equipo recibe otra nueva
 * (sorteada con otra semilla, sin repetir protagonistas).
 */
export function reemplazarPregunta(plan: Plan, ronda: number, i: number, semilla: number): Plan {
  const r = rng(semilla);
  const usados = new Set<string>([
    ...plan.r1.map((q) => q.famoso),
    ...plan.r2.map((q) => q.famoso),
    ...plan.r4.map((q) => q.famoso),
    ...plan.r6.map((q) => q.famoso),
    ...plan.desempate,
  ]);
  const libre = (lista: readonly Famoso[]) => mezclar(lista.filter((f) => !usados.has(f.id)), r)[0];
  const copia: Plan = { ...plan, r1: [...plan.r1], r2: [...plan.r2], r3: [...plan.r3], r4: [...plan.r4], r5: [...plan.r5], r6: [...plan.r6] };
  if (ronda === 1) {
    const q = copia.r1[i]!;
    const f = libre(CON_BARRIO);
    if (f) {
      const otros = mezclar(BARRIOS.filter((b) => b !== f.barrio), r).slice(0, 3);
      copia.r1[i] = { ...q, famoso: f.id, correcta: f.barrio!, opciones: mezclar([f.barrio!, ...otros], r) };
    }
  } else if (ronda === 2) {
    const f = libre(FAMOSOS);
    if (f) copia.r2[i] = { tipo: 'anio', famoso: f.id };
  } else if (ronda === 4) {
    const f = libre(CON_HITOS);
    if (f) copia.r4[i] = { tipo: 'quien', famoso: f.id, variante: Math.floor(r() * 2 ** 31) };
  } else if (ronda === 6) {
    const f = libre(CON_HITOS);
    if (f) copia.r6[i] = { tipo: 'final', famoso: f.id, variante: Math.floor(r() * 2 ** 31) };
  } else if (ronda === 3) {
    const q = copia.r3[i]!;
    copia.r3[i] = { ...q, pares: armarCadena(r) };
  } else if (ronda === 5) {
    const q = copia.r5[i]!;
    const intruso = mezclar(CON_BARRIO.filter((f) => f.barrio !== q.barrio && f.id !== q.intruso), r)[0]!;
    const trio = q.opciones.filter((o) => o !== q.intruso);
    copia.r5[i] = { ...q, intruso: intruso.id, opciones: mezclar([...trio, intruso.id], r) };
  }
  return copia;
}

// ───────────────────────── Puntos ─────────────────────────

/** Ronda 2: puntos por cercanía del año (sin el +2 del más cercano ni el bonus del mes). */
export function puntosAnio(respuesta: number, real: number): number {
  const d = Math.abs(respuesta - real);
  if (d === 0) return 10;
  if (d <= 2) return 6;
  if (d <= 5) return 3;
  return 0;
}

/** Ronda 2: equipos que se llevan el +2 del más cercano (con 3 o más equipos, solo si nadie lo clavó; si empatan, todos). */
export function masCercanos(respuestas: (number | null)[], real: number): number[] {
  const validas = respuestas.map((r, i) => ({ i, d: r === null ? Infinity : Math.abs(r - real) })).filter((x) => Number.isFinite(x.d));
  // Mano a mano siempre hay un más cercano: con 2 equipos ese +2 no cuenta (dueño, 10/12/2026).
  if (respuestas.length < 3 || validas.length === 0 || validas.some((x) => x.d === 0)) return [];
  const min = Math.min(...validas.map((x) => x.d));
  return validas.filter((x) => x.d === min).map((x) => x.i);
}

/** Ronda 3: la cadena que entra al plantarse (o al llegar al tope). */
export function puntosCadena(aciertos: number): number {
  const n = Math.min(aciertos, PARES_POR_CADENA);
  return n * 2 + (n === PARES_POR_CADENA ? 4 : 0);
}

/** Ronda 4: puntos según cuántas pistas había a la vista. */
export const puntosPistas = (n: number) => Math.max(0, 12 - 2 * n);

/** Ronda 4: lo que suma un equipo según la pista en la que escribió (null = no escribió) y si acertó. */
export const puntosQuien = (pista: number | null, acerto: boolean) => (pista !== null && acerto ? puntosPistas(pista) : 0);

/** Ronda 6: se apuesta como máximo lo ganado hasta ese momento (dueño, 08/12/2026). */
export const topeApuesta = (puntaje: number) => Math.max(0, puntaje);

/** Ronda 6: lo que suma o resta la apuesta, sin bajar de 0. */
export function puntosApuesta(apuesta: number, acerto: boolean, puntaje: number): number {
  const a = Math.max(0, Math.min(apuesta, topeApuesta(puntaje)));
  return acerto ? a : -Math.min(a, puntaje);
}

/** Desempate: índice del equipo más cercano al año real, o null si empatan en distancia. */
export function ganadorDesempate(respuestas: { equipo: number; anio: number | null }[], real: number): number | null {
  const v = respuestas.filter((x) => x.anio !== null).map((x) => ({ e: x.equipo, d: Math.abs(x.anio! - real) }));
  if (v.length === 0) return null;
  const min = Math.min(...v.map((x) => x.d));
  const g = v.filter((x) => x.d === min);
  return g.length === 1 ? g[0]!.e : null;
}

// ───────────────────────── Duración ─────────────────────────

/**
 * Piso de una partida (dueño, 09/12/2026, auditoría JUE-06: "¿Bajar el tiempo? Sí, podemos, pero un mínimo de 20' me
 * gustaría ya que son varias rondas"; antes se empujaba a 40 o más). Ninguna combinación del armado baja de acá: lo
 * cuida famosoPorBarrio.exhaustivo.test.ts. Se acorta con menos preguntas por ronda, nunca sacando rondas.
 */
export const MINUTOS_MINIMOS = 20;
/** Preguntas por equipo en cada ronda con que arranca el armado (2 equipos a 60 s ≈ 39 minutos). */
export const PREGUNTAS_POR_DEFECTO: CantidadPreguntas = 2;

/** Minutos estimados (incluye explicaciones, resultados y marcadores; sin las pausas que se tome la mesa). */
export function duracionEstimada(equipos: number, preguntas: CantidadPreguntas, tiempo: Tiempo): number {
  // Ronda 2 doble desde el 10/12/2026: cada pregunta extra suma unos 2 minutos (papel, carga y revelación).
  // Ronda 3 con tantas cadenas por equipo como preguntas desde el 11/12/2026: cada cadena de más suma unos 2 minutos.
  const cadenasDeMas = equipos * (cadenasPorEquipo(preguntas) - (preguntas === 4 ? 2 : 1));
  const base = 3.17 * equipos * preguntas + 7.2 * preguntas + 0.8 * equipos + 6 + 2 * cadenasDeMas;
  const factor = tiempo === 30 ? 0.85 : tiempo === 90 ? 1.15 : 1;
  return Math.round(base * factor);
}

/** Cada cuántos segundos aparece una pista nueva en "¿Quién soy?". */
export const segundosPorPista = (t: Tiempo) => (t === 30 ? 15 : t === 60 ? 20 : 25);

// ───────────────────────── Historial ─────────────────────────

export type TipoJugada = 'juego' | 'ajuste' | 'falta' | 'desempate' | 'corte';

export interface Jugada {
  n: number;
  ronda: number | null;
  equipo: number;
  puntos: number;
  motivo: string;
  tipo: TipoJugada;
  anulada?: boolean;
}

export interface Comodines {
  /** "50 y 50" de la ronda 1, uno por equipo. */
  mitad: boolean[];
}

export type Fase =
  | { tipo: 'antes' }
  | { tipo: 'intro'; ronda: number }
  | { tipo: 'pregunta'; ronda: number; i: number }
  | { tipo: 'pausa'; ronda: number }
  | { tipo: 'apuestas' }
  | { tipo: 'desempate'; intento: number }
  | { tipo: 'fin' };

export interface Partida {
  v: 1;
  config: Config;
  plan: Plan;
  fase: Fase;
  historial: Jugada[];
  comodines: Comodines;
  /** Apuestas secretas de la ronda 6 (por equipo). */
  apuestas: number[] | null;
  /** true mientras una pregunta está a la vista (para anularla si se corta). */
  enCurso: boolean;
  /** Cortes ya recuperados (para sortear la pregunta nueva con otra semilla). */
  cortes: number;
  creada: number;
  actualizada: number;
  /** Cuándo arrancó cada ronda y cuándo terminó la partida (ms): la duración real (prueba cronometrada, JUE-06). */
  tiempos?: { rondas: Record<number, number>; fin?: number };
}

export function nuevaPartida(config: Config, ahora = Date.now(), vistos: readonly string[] = []): Partida {
  const T = config.equipos.length;
  return {
    v: 1,
    config,
    plan: armarPlan(config, vistos),
    fase: { tipo: 'antes' },
    historial: [],
    comodines: { mitad: Array(T).fill(true) },
    apuestas: null,
    enCurso: false,
    cortes: 0,
    creada: ahora,
    actualizada: ahora,
  };
}

/** Marcador: la suma del historial (sin lo anulado), nunca menos de 0. */
export function puntajes(p: Pick<Partida, 'historial' | 'config'>): number[] {
  const tot = p.config.equipos.map(() => 0);
  for (const j of p.historial) if (!j.anulada) tot[j.equipo] = (tot[j.equipo] ?? 0) + j.puntos;
  return tot.map((x) => Math.max(0, x));
}

/** Lo que sumó cada equipo en una ronda. */
export function puntajesRonda(p: Pick<Partida, 'historial' | 'config'>, ronda: number): number[] {
  const tot = p.config.equipos.map(() => 0);
  for (const j of p.historial) if (!j.anulada && j.ronda === ronda) tot[j.equipo] = (tot[j.equipo] ?? 0) + j.puntos;
  return tot;
}

export function anotar(p: Partida, j: Omit<Jugada, 'n'>): Partida {
  const n = (p.historial.at(-1)?.n ?? 0) + 1;
  return { ...p, historial: [...p.historial, { ...j, n }], actualizada: Date.now() };
}
export function anotarVarias(p: Partida, js: Omit<Jugada, 'n'>[]): Partida {
  return js.reduce(anotar, p);
}

/** Anular (o recuperar) una jugada: queda en el historial tachada, nunca se borra. */
export function alternarAnulada(p: Partida, n: number): Partida {
  return { ...p, historial: p.historial.map((j) => (j.n === n ? { ...j, anulada: !j.anulada } : j)), actualizada: Date.now() };
}

export const correcciones = (p: Pick<Partida, 'historial'>) => p.historial.filter((j) => j.anulada || j.tipo === 'ajuste').length;

/** Equipos empatados en el primer puesto (más de uno = hay desempate). */
export function primeros(p: Pick<Partida, 'historial' | 'config'>): number[] {
  const t = puntajes(p);
  const max = Math.max(...t);
  return t.map((x, i) => (x === max ? i : -1)).filter((i) => i >= 0);
}

// ───────────────────────── Avance ─────────────────────────

/** Qué viene después de la fase actual. */
export function siguiente(p: Partida): Fase {
  const f = p.fase;
  switch (f.tipo) {
    case 'antes':
      return { tipo: 'intro', ronda: 1 };
    case 'intro':
      return f.ronda === 6 ? { tipo: 'apuestas' } : { tipo: 'pregunta', ronda: f.ronda, i: 0 };
    case 'pregunta': {
      const total = preguntasDe(p.plan, f.ronda).length;
      if (f.i + 1 < total) return { tipo: 'pregunta', ronda: f.ronda, i: f.i + 1 };
      if (f.ronda === 6) return primeros(p).length > 1 ? { tipo: 'desempate', intento: 0 } : { tipo: 'fin' };
      return { tipo: 'pausa', ronda: f.ronda };
    }
    case 'pausa':
      return { tipo: 'intro', ronda: f.ronda + 1 };
    case 'apuestas':
      return { tipo: 'pregunta', ronda: 6, i: 0 };
    case 'desempate':
      return { tipo: 'fin' };
    case 'fin':
      return { tipo: 'fin' };
  }
}

export function avanzar(p: Partida, ahora = Date.now()): Partida {
  const fase = siguiente(p);
  const rondas = { ...p.tiempos?.rondas };
  if (fase.tipo === 'intro' && rondas[fase.ronda] === undefined) rondas[fase.ronda] = ahora;
  const fin = fase.tipo === 'fin' ? ahora : p.tiempos?.fin;
  const tiempos = fin === undefined ? { rondas } : { rondas, fin };
  return { ...p, fase, enCurso: fase.tipo === 'pregunta', actualizada: ahora, tiempos };
}

/** Minutos reales de la partida y de cada ronda (null si le faltan tiempos, como una partida guardada antes). */
export function duracionReal(p: Pick<Partida, 'tiempos'>): { total: number; rondas: number[] } | null {
  const t = p.tiempos;
  if (t?.fin === undefined) return null;
  const inicios = RONDAS.map((_, k) => t.rondas[k + 1]);
  if (inicios.some((x) => x === undefined)) return null;
  const marcas = [...(inicios as number[]), t.fin];
  const min = (ms: number) => Math.max(0, Math.round(ms / 60_000));
  return { total: min(t.fin - marcas[0]!), rondas: marcas.slice(0, -1).map((x, k) => min(marcas[k + 1]! - x)) };
}

/** Al volver a una partida: si se cortó con una pregunta en pantalla, se anula y se sortea otra para el mismo equipo. */
export function retomar(p: Partida): Partida {
  if (!(p.enCurso && p.fase.tipo === 'pregunta')) return p;
  const { ronda, i } = p.fase;
  const semilla = p.config.semilla + 7919 * (p.cortes + 1);
  return { ...p, plan: reemplazarPregunta(p.plan, ronda, i, semilla), cortes: p.cortes + 1, actualizada: Date.now() };
}

/** Lee una partida guardada (o null si no hay, está rota o venció). */
export function leerPartida(raw: string | null, ahora = Date.now()): Partida | null {
  if (!raw) return null;
  try {
    const p = JSON.parse(raw) as Partida;
    if (p?.v !== 1 || !Array.isArray(p.historial) || !p.config?.equipos?.length || !p.plan) return null;
    if (ahora - p.actualizada > VENCE_MS || p.fase.tipo === 'fin') return null;
    return p;
  } catch {
    return null;
  }
}
