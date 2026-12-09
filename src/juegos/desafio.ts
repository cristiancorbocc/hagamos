/**
 * Desafío del día (/juegos/desafio): 5 preguntas de famosos porteños, las mismas para todos según la fecha de Buenos
 * Aires, para jugar de a uno en 2 minutos o menos (dueño, 09/12/2026; auditoría total P2-1). Sin backend ni cuentas:
 * la fecha es la semilla y la racha vive en el navegador.
 */
import { SITE_URL } from '../config/site';
import { todayInBuenosAires } from '../events/importer';
import { barrioSlug } from '../events/zones';
import { barrioPath } from '../places/paths';
import { FAMOSOS, type Famoso } from './famosos';
import { BARRIOS, DESAFIO_PATH, MESES, anio, barrioTexto, mezclar, preguntaBarrio, rng, verbo } from './famosoPorBarrio';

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

export type TipoDesafio = 'barrio' | 'decada' | 'quien';

export interface PreguntaDesafio {
  tipo: TipoDesafio;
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

function conOpciones(
  base: Omit<PreguntaDesafio, 'opciones' | 'correcta'>,
  correcta: string,
  otras: string[],
  r: () => number,
): PreguntaDesafio {
  const opciones = mezclar([correcta, ...otras], r);
  return { ...base, opciones, correcta: opciones.indexOf(correcta) };
}

/** Con barrio: ¿en qué barrio? Sin barrio: ¿en qué década nació? o ¿quién es? (se alternan por posición). */
export function preguntaDe(f: Famoso, k: number, r: () => number): PreguntaDesafio {
  const disciplina = mayuscula(f.disciplina);
  if (f.barrio) {
    const otras = mezclar(BARRIOS.filter((b) => b !== f.barrio), r).slice(0, 3);
    const dato = `${f.nombre} ${verbo(f)} en ${barrioTexto(f)}.`;
    return conOpciones({ tipo: 'barrio', famoso: f, texto: preguntaBarrio(f), pistas: [disciplina], dato }, f.barrio, otras, r);
  }
  if (k % 2 === 0) {
    const d = decada(f);
    // Cuatro décadas seguidas que incluyen la correcta en un lugar sorteado, sin pasar de la de 2020.
    const desde = Math.min(d - Math.floor(r() * 4) * 10, 1990);
    const otras = [0, 1, 2, 3].map((i) => desde + i * 10).filter((x) => x !== d).map(etiquetaDecada);
    const texto = `¿En qué década nació ${f.nombre}?`;
    return conOpciones({ tipo: 'decada', famoso: f, texto, pistas: [disciplina], dato: `${f.nombre} nació en ${anio(f)}.` }, etiquetaDecada(d), otras, r);
  }
  const otras = mezclar(FAMOSOS.filter((o) => o.categoria === f.categoria && o.id !== f.id), r)
    .slice(0, 3)
    .map((o) => o.nombre);
  const pistas = [disciplina, `Nació en ${anio(f)}`];
  return conOpciones({ tipo: 'quien', famoso: f, texto: '¿Quién es?', pistas, dato: `Es ${f.nombre}.` }, f.nombre, otras, r);
}

export function preguntasDelDia(fecha: string): PreguntaDesafio[] {
  const r = rng(hash(`desafio:${fecha}`));
  return famososDelDia(fecha).map((f, k) => preguntaDe(f, k, r));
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

export type CanalCompartir = 'whatsapp' | 'compartir';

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
    a: `De la lista de Famoso por barrio: ${FAMOSOS.length} personas nacidas en la Ciudad, con la fecha y el lugar de nacimiento cruzados en Wikidata y Wikipedia. El barrio se pregunta solo cuando las fuentes no se contradicen, y ningún famoso se repite antes de los ${DIAS_SIN_REPETIR} días.`,
  },
  {
    q: '¿Dónde queda guardada la racha?',
    a: 'En este navegador, sin registrarse y sin datos personales. Si un día no jugás, la racha sigue gracias al día de gracia (uno por semana). Si borrás los datos del sitio o jugás desde otro dispositivo, arranca de cero.',
  },
];
