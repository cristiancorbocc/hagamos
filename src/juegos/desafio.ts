/**
 * Desafío del día (/juegos/desafio): 5 preguntas de famosos porteños, de 5 clases distintas cada día, las mismas para todos según la fecha de Buenos
 * Aires, para jugar de a uno en 2 minutos o menos (dueño, 09/12/2026; auditoría total P2-1). Sin backend ni cuentas:
 * la fecha es la semilla y la racha vive en el navegador.
 */
import { SITE_URL } from '../config/site';
import { todayInBuenosAires } from '../events/importer';
import { barrioSlug } from '../events/zones';
import { barrioPath } from '../places/paths';
import { FAMOSOS, type Famoso } from './famosos';
import {
  BARRIOS,
  BARRIOS_DE_TRES,
  CON_BARRIO,
  DESAFIO_PATH,
  MESES,
  anio,
  barrioTexto,
  hitosDe,
  mezclar,
  pistaOrigen,
  preguntaBarrio,
  rng,
  verbo,
} from './famosoPorBarrio';

export { DESAFIO_PATH };
export const DESAFIO_KEY = 'hagamos:juego:desafio';
export const PREGUNTAS_DESAFIO = 5;
/** Día 0 de la rotación (lanzamiento). */
export const DESAFIO_INICIO = '2026-12-10';
/** Un famoso no vuelve a salir antes de estos días: con 146 famosos y 5 por día, la rotación da 29 o 30. */
export const DIAS_SIN_REPETIR = 29;

// ───────────────────────── Fechas (siempre AAAA-MM-DD de Buenos Aires) ─────────────────────────

const DIA = 86_400_000;
const numeroDeDia = (f: string) => Date.UTC(+f.slice(0, 4), +f.slice(5, 7) - 1, +f.slice(8, 10)) / DIA;
/** Días que van de a hasta b. */
export const diasEntre = (a: string, b: string) => Math.round(numeroDeDia(b) - numeroDeDia(a));
export const sumarDias = (f: string, n: number) => new Date((numeroDeDia(f) + n) * DIA).toISOString().slice(0, 10);
/** Hoy en Buenos Aires: el desafío cambia a las 0 h de la Ciudad, igual para todos. */
export const hoyBA = (ahora: Date = new Date()) => todayInBuenosAires(ahora);

const DIAS_SEMANA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
/** "miércoles 10 de diciembre". */
export function fechaLarga(f: string): string {
  const d = new Date(numeroDeDia(f) * DIA);
  return `${DIAS_SEMANA[d.getUTCDay()]} ${d.getUTCDate()} de ${MESES[d.getUTCMonth()]}`;
}

// ───────────────────────── Rotación y preguntas ─────────────────────────

/** Hash FNV-1a de 32 bits: ordena a los famosos y siembra cada día. */
export function hash(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/**
 * Orden fijo de la rotación: cada día toma los 5 que siguen. Un famoso vuelve recién cuando la vuelta se completa
 * (N/5 días). El orden sale de un hash del id: sumar o sacar un famoso no baraja a todos los demás.
 */
export const ORDEN: readonly Famoso[] = [...FAMOSOS].sort(
  (a, b) => hash(`desafio:${a.id}`) - hash(`desafio:${b.id}`) || a.id.localeCompare(b.id),
);

export function famososDelDia(fecha: string, orden: readonly Famoso[] = ORDEN): Famoso[] {
  const n = orden.length;
  const base = diasEntre(DESAFIO_INICIO, fecha) * PREGUNTAS_DESAFIO;
  return Array.from({ length: PREGUNTAS_DESAFIO }, (_, k) => orden[(((base + k) % n) + n) % n]!);
}

/**
 * Siete clases de pregunta, al estilo de Famoso por barrio (dueño, 15/12/2026: "siempre preguntás por el barrio… que
 * sean más creativas"). Cada día salen 5 clases distintas, en otro orden: el barrio es una más, no la regla.
 */
export type TipoDesafio = 'quien' | 'momento' | 'primero' | 'intruso' | 'vecino' | 'barrio' | 'decada';
export const TIPOS_DESAFIO: readonly TipoDesafio[] = ['quien', 'momento', 'primero', 'intruso', 'vecino', 'barrio', 'decada'];
/** Nombre corto de cada clase, para la tarjeta de la pregunta. */
export const NOMBRE_TIPO: Record<TipoDesafio, string> = {
  quien: '¿Quién soy?',
  momento: 'Momento de película',
  primero: 'Línea de tiempo',
  intruso: 'El intruso del barrio',
  vecino: 'Vecinos famosos',
  barrio: '¿De qué barrio es?',
  decada: '¿En qué década?',
};

export interface PreguntaDesafio {
  tipo: TipoDesafio;
  /** El protagonista del día (la rotación de 29 días cuida que no se repita). */
  famoso: Famoso;
  texto: string;
  pistas: string[];
  opciones: string[];
  correcta: number;
  /** La respuesta contada, para mostrar después de elegir. */
  dato: string;
}

const decada = (f: Famoso) => Math.floor(anio(f) / 10) * 10;
const mayuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export const etiquetaDecada = (d: number) => `Década de ${d}`;
const conBarrio = (f: Famoso) => CON_BARRIO.includes(f);
const PORTENOS_POR_BARRIO = new Map(BARRIOS.map((b) => [b, CON_BARRIO.filter((f) => f.barrio === b)]));
const vecinos = (f: Famoso) => (f.barrio ? (PORTENOS_POR_BARRIO.get(f.barrio) ?? []).filter((o) => o.id !== f.id) : []);
/** "A, B y C". */
const lista = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} y ${xs.at(-1)}`);

function conOpciones(
  base: Omit<PreguntaDesafio, 'opciones' | 'correcta'>,
  correcta: string,
  otras: string[],
  r: () => number,
): PreguntaDesafio {
  const opciones = mezclar([correcta, ...otras], r);
  return { ...base, opciones, correcta: opciones.indexOf(correcta) };
}

/** Qué clases de pregunta admite cada famoso (todas salen de datos verificados: famosos.ts y hitos.ts). */
export function tiposPosibles(f: Famoso): TipoDesafio[] {
  return TIPOS_DESAFIO.filter((t) => {
    if (t === 'quien' || t === 'momento') return hitosDe(f).length >= 4;
    if (t === 'intruso' || t === 'barrio') return conBarrio(f);
    if (t === 'vecino') return conBarrio(f) && vecinos(f).length > 0;
    return true;
  });
}

/** Palabras del nombre que delatarían al famoso en un hito ajeno ("Pedro Aznar" → aznar, pedro). */
const palabrasDe = (f: Famoso) => f.nombre.toLowerCase().split(/[\s.]+/).filter((w) => w.length >= 4);

/**
 * Arma la pregunta de una clase para un famoso. Reglas para que haya una sola respuesta verdadera:
 * - "¿Quién soy?": las otras tres opciones nacieron en otro año (la primera pista dice el año).
 * - "Momento": los momentos de las otras opciones son de famosos de otra disciplina y no lo nombran.
 * - "Línea de tiempo": el protagonista le saca al menos 2 años a los otros tres.
 * - "Intruso" y "Vecinos": solo famosos con barrio verificado.
 */
export function preguntaDe(f: Famoso, tipo: TipoDesafio, r: () => number): PreguntaDesafio {
  const disciplina = mayuscula(f.disciplina);
  const y = anio(f);
  switch (tipo) {
    case 'quien': {
      const h = hitosDe(f);
      const corte = Math.ceil(h.length / 2);
      // Una pista difícil y una del medio: la más obvia (la última) queda para la respuesta.
      const dificil = h[Math.floor(r() * corte)]!;
      const media = h[corte + Math.floor(r() * (h.length - 1 - corte))]!;
      const origen = conBarrio(f) ? pistaOrigen(f) : `Nací en ${y}.`;
      const otras = mezclar(FAMOSOS.filter((o) => o.categoria === f.categoria && o.id !== f.id && anio(o) !== y), r)
        .slice(0, 3)
        .map((o) => o.nombre);
      return conOpciones({ tipo, famoso: f, texto: '¿Quién soy?', pistas: [origen, dificil, media], dato: `Es ${f.nombre}. ${h.at(-1)}` }, f.nombre, otras, r);
    }
    case 'momento': {
      const h = hitosDe(f);
      const propio = h[Math.ceil(h.length / 2) - 1 + Math.floor(r() * 2)]!;
      const prohibidas = palabrasDe(f);
      const ajenos = mezclar(FAMOSOS.filter((o) => o.categoria !== f.categoria && hitosDe(o).length >= 4), r)
        .map((o) => mezclar(hitosDe(o), r).find((t) => !prohibidas.some((w) => t.toLowerCase().includes(w))))
        .filter((t): t is string => t !== undefined && t !== propio)
        .slice(0, 3);
      const texto = `¿Cuál de estos momentos es de ${f.nombre}?`;
      // Sin la disciplina como pista: con el nombre alcanza y si no, sería regalada.
      return conOpciones({ tipo, famoso: f, texto, pistas: [], dato: `${f.nombre}: «${propio}»` }, propio, ajenos, r);
    }
    case 'primero': {
      // Si es de los más grandes, se pregunta quién nació primero; si es de los más jóvenes, quién es el más joven.
      const viejo = y <= 1960;
      const otros = mezclar(FAMOSOS.filter((o) => (viejo ? anio(o) >= y + 2 : anio(o) <= y - 2)), r).slice(0, 3);
      const todos = [f, ...otros].sort((a, b) => anio(a) - anio(b));
      const texto = viejo ? '¿Quién nació primero?' : '¿Quién es el más joven de los cuatro?';
      const dato = `${f.nombre} nació en ${y}. Orden: ${todos.map((o) => `${o.nombre} (${anio(o)})`).join(', ')}.`;
      return conOpciones({ tipo, famoso: f, texto, pistas: [], dato }, f.nombre, otros.map((o) => o.nombre), r);
    }
    case 'intruso': {
      const barrio = mezclar(BARRIOS_DE_TRES.filter((b) => b !== f.barrio), r)[0]!;
      const tres = mezclar(PORTENOS_POR_BARRIO.get(barrio)!, r).slice(0, 3);
      const dato = `${lista(tres.map((o) => o.nombre))} son de ${barrio}. ${f.nombre} ${verbo(f)} en ${barrioTexto(f)}.`;
      const texto = 'Tres son del mismo barrio. ¿Quién es el intruso?';
      return conOpciones({ tipo, famoso: f, texto, pistas: [], dato }, f.nombre, tres.map((o) => o.nombre), r);
    }
    case 'vecino': {
      const vecino = mezclar(vecinos(f), r)[0]!;
      const otras = mezclar(CON_BARRIO.filter((o) => o.barrio !== f.barrio), r)
        .slice(0, 3)
        .map((o) => o.nombre);
      const texto = `¿Quién es del mismo barrio que ${f.nombre}?`;
      const dato = `${f.nombre} y ${vecino.nombre} son de ${f.barrio}.`;
      return conOpciones({ tipo, famoso: f, texto, pistas: [disciplina], dato }, vecino.nombre, otras, r);
    }
    case 'barrio': {
      const otras = mezclar(BARRIOS.filter((b) => b !== f.barrio), r).slice(0, 3);
      const dato = `${f.nombre} ${verbo(f)} en ${barrioTexto(f)}.`;
      return conOpciones({ tipo, famoso: f, texto: preguntaBarrio(f), pistas: [disciplina], dato }, f.barrio!, otras, r);
    }
    case 'decada': {
      const d = decada(f);
      // Cuatro décadas seguidas que incluyen la correcta en un lugar sorteado, sin pasar de la de 2020.
      const desde = Math.min(d - Math.floor(r() * 4) * 10, 1990);
      const otras = [0, 1, 2, 3].map((i) => desde + i * 10).filter((x) => x !== d).map(etiquetaDecada);
      const texto = `¿En qué década nació ${f.nombre}?`;
      return conOpciones({ tipo, famoso: f, texto, pistas: [disciplina], dato: `${f.nombre} nació en ${y}.` }, etiquetaDecada(d), otras, r);
    }
  }
}

/**
 * Clase de pregunta de cada famoso del día: todas distintas, respetando el orden sorteado para ese día (búsqueda
 * chica, 7 clases × 5 famosos). Si no hay forma (5 famosos sin barrio), se repite la que menos molesta.
 */
export function clasesDelDia(famosos: readonly Famoso[], orden: readonly TipoDesafio[]): TipoDesafio[] {
  const posibles = famosos.map(tiposPosibles);
  const elegidas: TipoDesafio[] = [];
  const probar = (k: number): boolean => {
    if (k === famosos.length) return true;
    for (const t of orden) {
      if (elegidas.includes(t) || !posibles[k]!.includes(t)) continue;
      elegidas.push(t);
      if (probar(k + 1)) return true;
      elegidas.pop();
    }
    return false;
  };
  if (probar(0)) return elegidas;
  return posibles.map((ps, k) => orden.find((t) => ps.includes(t) && !elegidas.slice(0, k).includes(t)) ?? orden.find((t) => ps.includes(t))!);
}

/** Las 5 del día: 5 clases distintas de pregunta, en otro orden cada día; el barrio sale a lo sumo una vez. */
export function preguntasDelDia(fecha: string): PreguntaDesafio[] {
  const r = rng(hash(`desafio:${fecha}`));
  const famosos = famososDelDia(fecha);
  const tipos = clasesDelDia(famosos, mezclar(TIPOS_DESAFIO, r));
  return famosos.map((f, k) => preguntaDe(f, tipos[k]!, r));
}

// ───────────────────────── "Hoy en <barrio>" ─────────────────────────

/**
 * Barrios con página propia (/barrios/<slug>, los de BARRIO_INTROS). Va escrita acá para no bajar todas las fichas de
 * lugares con el juego; un test verifica que cada uno siga teniendo su página.
 */
export const BARRIOS_CON_PAGINA: readonly string[] = [
  'Almagro', 'Balvanera', 'Barracas', 'Belgrano', 'Boedo', 'Caballito', 'Chacarita', 'Colegiales', 'Flores',
  'La Boca', 'La Paternal', 'Liniers', 'Mataderos', 'Monserrat', 'Nueva Pompeya', 'Núñez', 'Palermo',
  'Parque Chacabuco', 'Parque Chas', 'Parque Patricios', 'Puerto Madero', 'Recoleta', 'Saavedra', 'San Telmo',
  'Villa Crespo', 'Villa Devoto', 'Villa Urquiza',
];

export interface BarrioDelDia {
  barrio: string;
  path: string;
  /** El famoso del día que es de ese barrio (si ninguno tiene página, el barrio sale sorteado y no hay famoso). */
  famoso?: Famoso;
}

export function barrioDelDia(fecha: string, famosos: readonly Famoso[] = famososDelDia(fecha)): BarrioDelDia {
  const f = famosos.find((x) => x.barrio !== undefined && BARRIOS_CON_PAGINA.includes(x.barrio));
  const barrio = f?.barrio ?? BARRIOS_CON_PAGINA[hash(`barrio:${fecha}`) % BARRIOS_CON_PAGINA.length]!;
  const path = barrioPath(barrioSlug(barrio));
  return f ? { barrio, path, famoso: f } : { barrio, path };
}

// ───────────────────────── Racha (en el navegador) ─────────────────────────

export interface ResultadoDesafio {
  fecha: string;
  aciertos: boolean[];
  segundos: number;
}

export interface EstadoDesafio {
  v: 1;
  racha: number;
  /** Último día jugado. */
  ultimo?: string;
  /** Día que se perdonó (uno por semana). */
  gracia?: string;
  mejor?: number;
  resultado?: ResultadoDesafio;
}

export const ESTADO_INICIAL: EstadoDesafio = { v: 1, racha: 0 };
const esFecha = (x: unknown): x is string => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x);

function resultadoValido(x: unknown): x is ResultadoDesafio {
  const r = x as Partial<ResultadoDesafio> | null;
  return (
    !!r &&
    esFecha(r.fecha) &&
    Array.isArray(r.aciertos) &&
    r.aciertos.length === PREGUNTAS_DESAFIO &&
    r.aciertos.every((a) => typeof a === 'boolean') &&
    typeof r.segundos === 'number'
  );
}

/** Lee lo guardado; cualquier cosa rota vuelve al estado inicial. */
export function leerEstado(raw: string | null): EstadoDesafio {
  try {
    const e = JSON.parse(raw ?? '') as Partial<EstadoDesafio> | null;
    if (!e || e.v !== 1 || typeof e.racha !== 'number' || !(e.racha >= 0)) return ESTADO_INICIAL;
    const estado: EstadoDesafio = { v: 1, racha: Math.floor(e.racha) };
    if (esFecha(e.ultimo)) estado.ultimo = e.ultimo;
    if (esFecha(e.gracia)) estado.gracia = e.gracia;
    if (typeof e.mejor === 'number') estado.mejor = e.mejor;
    if (resultadoValido(e.resultado)) estado.resultado = e.resultado;
    return estado;
  } catch {
    return ESTADO_INICIAL;
  }
}

/** Un día de gracia por semana: si faltaste un solo día, la racha aguanta. */
export const graciaLibre = (e: EstadoDesafio, faltado: string) => !e.gracia || diasEntre(e.gracia, faltado) >= 7;

/** La racha que se ve hoy, antes de jugar: se corta si faltaste dos días o uno sin gracia. */
export function rachaVigente(e: EstadoDesafio, hoy: string): number {
  if (!e.ultimo) return 0;
  const g = diasEntre(e.ultimo, hoy);
  if (g === 0 || g === 1) return e.racha;
  if (g === 2 && graciaLibre(e, sumarDias(hoy, -1))) return e.racha;
  return 0;
}

/** Cierra el desafío de hoy: suma a la racha (o la reinicia) y guarda el resultado. Jugar dos veces no suma. */
export function terminar(e: EstadoDesafio, fecha: string, aciertos: boolean[], segundos: number): EstadoDesafio {
  if (e.ultimo === fecha) return e;
  const g = e.ultimo ? diasEntre(e.ultimo, fecha) : 0;
  const faltado = sumarDias(fecha, -1);
  const usaGracia = g === 2 && graciaLibre(e, faltado);
  const racha = g === 1 || usaGracia ? e.racha + 1 : 1;
  const nuevo: EstadoDesafio = { v: 1, racha, ultimo: fecha, mejor: Math.max(e.mejor ?? 0, racha), resultado: { fecha, aciertos, segundos } };
  const gracia = usaGracia ? faltado : e.gracia;
  if (gracia) nuevo.gracia = gracia;
  return nuevo;
}

// ───────────────────────── Compartir (sin las respuestas) ─────────────────────────

export type CanalCompartir = 'whatsapp' | 'compartir' | 'historia';

export function urlDesafio(canal: CanalCompartir): string {
  const u = new URL(`${SITE_URL}${DESAFIO_PATH}`);
  u.searchParams.set('utm_source', 'juego');
  u.searchParams.set('utm_medium', 'share');
  u.searchParams.set('utm_campaign', 'desafio-del-dia');
  u.searchParams.set('utm_content', canal);
  return u.toString();
}

export const aciertosDe = (r: Pick<ResultadoDesafio, 'aciertos'>) => r.aciertos.filter(Boolean).length;
export const cuadros = (aciertos: readonly boolean[]) => aciertos.map((a) => (a ? '🟧' : '⬜')).join('');

export function textoCompartir(r: ResultadoDesafio, racha: number, canal: CanalCompartir): string {
  const [, m, d] = r.fecha.split('-');
  const rachaTexto = racha > 1 ? ` · racha de ${racha} días` : '';
  return [
    `Desafío del día de Che, hagamos · ${Number(d)}/${Number(m)}`,
    `${cuadros(r.aciertos)} ${aciertosDe(r)} de ${PREGUNTAS_DESAFIO}${rachaTexto}`,
    `¿Me ganás? ${urlDesafio(canal)}`,
  ].join('\n');
}

/** Texto corto para Facebook, Threads, Telegram y X: el link (con la red en el UTM) lo suma cada red. */
export function textoRedes(r: ResultadoDesafio, racha: number): string {
  const rachaTexto = racha > 1 ? `, racha de ${racha} días` : '';
  return `Hice ${aciertosDe(r)} de ${PREGUNTAS_DESAFIO} en el Desafío del día de Che, hagamos ${cuadros(r.aciertos)}${rachaTexto}. ¿Me ganás?`;
}

/** "48 s" o "1:12 min". */
export const tiempoTexto = (s: number) => (s < 60 ? `${s} s` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')} min`);

/** Preguntas frecuentes del Desafío: se ven en la página y van como FAQ en su JSON-LD, con las mismas palabras. */
export const DESAFIO_FAQ: readonly { q: string; a: string }[] = [
  {
    q: '¿A qué hora cambia el Desafío del día?',
    a: 'A las 0 h de Buenos Aires. Durante el día las 5 preguntas son las mismas para todos, así que se puede comparar el resultado con amigos o en el grupo de la familia sin pasar las respuestas.',
  },
  {
    q: '¿De dónde salen los famosos?',
    a: `De la lista de Famoso por barrio: ${FAMOSOS.length} personas nacidas en la Ciudad, con la fecha y el lugar de nacimiento cruzados en Wikidata y Wikipedia, y los hitos de su vida y su obra sacados de Wikipedia. El barrio se pregunta solo cuando las fuentes no se contradicen, y ningún famoso se repite antes de los ${DIAS_SIN_REPETIR} días.`,
  },
  {
    q: '¿Dónde queda guardada la racha?',
    a: 'En este navegador, sin registrarse y sin datos personales. Si un día no jugás, la racha sigue gracias al día de gracia (uno por semana). Si borrás los datos del sitio o jugás desde otro dispositivo, arranca de cero.',
  },
];
