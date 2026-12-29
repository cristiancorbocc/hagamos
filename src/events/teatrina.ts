// Lector de Teatrina (teatrina.com), la cartelera de teatro independiente (dueño, 12/12/2026: "Armalos").
// Toma solo hechos (qué obra, en qué sala y cuándo es la próxima función) con link a la ficha de Teatrina.
// Nunca textos, fotos ni precios. Su robots.txt deja leer /obras/ y /salas/ a robots que no son de entrenamiento
// de IA (relevado el 12/12/2026); el importador igual lo vuelve a mirar antes de cada pedido (src/events/robots.ts).
//
// Qué lee:
// - /salas/todas: cada sala con su dirección, agrupada por barrio o localidad. Solo quedan las salas de un barrio
//   de la Ciudad (src/events/zones.ts); el resto del país y el conurbano se descartan.
// - /obras/todas (teatro), /obras/todas/musica, /obras/todas/cine y /obras/todas/otros: cada obra con su sala y su
//   próxima función ("sáb, 19 dic"), sin año ni hora. El año se deduce (la próxima fecha que cae ese día de la semana).
// - La ficha de cada obra (26/12/2026): trae en schema.org todas las funciones con su hora. Se leen hasta TOPE_OBRAS por
//   día, primero las que tienen función antes, y se vuelven a leer cada RELECTURA_DIAS días.
// El sitio está hecho con Next.js: la lista llega dentro de los datos de la página (self.__next_f.push), no como
// HTML. El lector entiende los dos formatos.

import { normalizeCategory, todayInBuenosAires, validateEvent, type AgendaEvent } from './importer.ts';
import { findJsonLdEvents, hashId } from './jsonld.ts';
import { horaLocal, type FichasLeidas } from './boleterias.ts';
import { sinHora } from './horario.ts';
import { zoneOfBarrio } from './zones.ts';

export const TEATRINA_BASE = 'https://teatrina.com';
export const TEATRINA_NAME = 'Teatrina';
export const TEATRINA_LICENSE = 'Datos de hecho (qué, cuándo, dónde) con link a la fuente';
export const TEATRINA_SALAS = `${TEATRINA_BASE}/salas/todas`;
/** Índices de obras por rubro. Fever (/obras/todas/fever) no: son experiencias de otra boletería. */
export const TEATRINA_INDICES = [
  { url: `${TEATRINA_BASE}/obras/todas`, categoria: 'Teatro' },
  { url: `${TEATRINA_BASE}/obras/todas/musica`, categoria: 'Música' },
  { url: `${TEATRINA_BASE}/obras/todas/cine`, categoria: 'Cine' },
  { url: `${TEATRINA_BASE}/obras/todas/otros`, categoria: 'Otros' },
] as const;

/** Nombres de Teatrina que son barrios de la Ciudad con otro nombre. "Centro" y "Capital" no: hay en muchas ciudades. */
const BARRIO_ALIAS: Record<string, string> = { abasto: 'Balvanera' };

/** Lo que informa cada lector de un sitio privado (Teatrina y boleterías) para el resumen de la corrida. */
export interface InformeLectura {
  totalInSource: number;
  accepted: number;
  rejected: Array<{ title: string; reason: string }>;
}

export interface SalaTeatrina {
  nombre: string;
  direccion: string;
  /** Barrio de la Ciudad; null si la sala está fuera de CABA o el grupo es ambiguo. */
  barrio: string | null;
}

export interface FilaTeatrina {
  obra: string;
  titulo: string;
  sala: string | null;
  salaNombre: string;
  fecha: string | null;
}

/** El texto de los datos de Next.js (self.__next_f.push) ya decodificado; si no hay, el HTML tal cual. */
export function textoDePagina(html: string): string {
  const partes: string[] = [];
  for (const m of html.matchAll(/self\.__next_f\.push\(\[1,"((?:[^"\\]|\\.)*)"\]\)/g)) {
    try {
      partes.push(JSON.parse(`"${m[1]}"`) as string);
    } catch {
      // Un trozo roto no tira la página entera.
    }
  }
  return partes.length > 0 ? partes.join('') : html;
}

/** Líneas "id:contenido" de los datos de Next.js, para resolver referencias "$L31". */
function lineasRsc(texto: string): Map<string, string> {
  const out = new Map<string, string>();
  for (const m of texto.matchAll(/(?:^|\n)([0-9a-f]+):([^\n]*)/g)) out.set(m[1]!, m[2]!);
  return out;
}

const desescapar = (s: string) => {
  try {
    return (JSON.parse(`"${s}"`) as string).replace(/\s+/g, ' ').trim();
  } catch {
    return s.trim();
  }
};

const decodeHtml = (s: string) =>
  s
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();

/** Primer enlace a /<tipo>/<slug> de un trozo, con su texto (formato Next.js o HTML). */
function enlace(trozo: string, tipo: 'obras' | 'salas'): { slug: string; texto: string; fin: number } | null {
  const rsc = new RegExp(`"href":"/${tipo}/([a-z0-9-]+)"(?:,"[a-zA-Z]+":(?:"(?:[^"\\\\]|\\\\.)*"|true|false|null))*,"children":"((?:[^"\\\\]|\\\\.)*)"`).exec(trozo);
  const html = new RegExp(`href="(?:https://teatrina\\.com)?/${tipo}/([a-z0-9-]+)"[^>]*>([\\s\\S]*?)</a>`).exec(trozo);
  const m = rsc && (!html || rsc.index <= html.index) ? { m: rsc, texto: desescapar(rsc[2]!) } : html ? { m: html, texto: decodeHtml(html[2]!) } : null;
  if (!m || m.m[1] === 'todas') return null;
  return { slug: m.m[1]!, texto: m.texto, fin: m.m.index + m.m[0].length };
}

/** Resuelve las referencias "$L…" de un trozo (filas que Next.js manda en otras líneas), hasta dos niveles. */
function conReferencias(trozo: string, lineas: Map<string, string>, nivel = 0): string {
  if (nivel > 1 || lineas.size === 0) return trozo;
  let extra = '';
  for (const m of trozo.matchAll(/"\$L([0-9a-f]+)"/g)) {
    const linea = lineas.get(m[1]!);
    // Una línea que es otro grupo entero (["$","section",…]) no es parte de este: se lee por su lado.
    if (linea?.startsWith('[') && !linea.startsWith('["$","section"')) extra += conReferencias(linea, lineas, nivel + 1);
  }
  return trozo + extra;
}

/** Salas de /salas/todas: slug → nombre, dirección y barrio de la Ciudad (o null). */
export function extraerSalas(html: string): Map<string, SalaTeatrina> {
  const texto = textoDePagina(html);
  const lineas = lineasRsc(texto);
  const salas = new Map<string, SalaTeatrina>();
  // Grupos: ["$","section","Almagro",…] en los datos de Next.js, o <h2>Almagro</h2> en HTML. En Next.js cada grupo
  // ocupa una línea y sus salas pueden venir en otras líneas ("$L21e"): se juntan antes de leerlas.
  const cortes = [...texto.matchAll(/\["\$","section","((?:[^"\\]|\\.)*)"|<h2[^>]*>([\s\S]*?)<\/h2>/g)];
  cortes.forEach((c, i) => {
    const rsc = c[1] !== undefined;
    const grupo = rsc ? desescapar(c[1]!) : decodeHtml(c[2]!);
    const desde = c.index! + c[0].length;
    let hasta = cortes[i + 1]?.index ?? texto.length;
    if (rsc) {
      const salto = texto.indexOf('\n', desde);
      if (salto !== -1 && salto < hasta) hasta = salto;
    }
    const trozo = rsc ? conReferencias(texto.slice(desde, hasta), lineas) : texto.slice(desde, hasta);
    const barrio = zoneOfBarrio(grupo) ? grupo : (BARRIO_ALIAS[grupo.toLowerCase()] ?? null);
    let resto = trozo;
    for (;;) {
      const e = enlace(resto, 'salas');
      if (!e) break;
      resto = resto.slice(e.fin);
      const siguiente = resto.search(/\/salas\//);
      const hastaSiguiente = siguiente === -1 ? resto.slice(0, 400) : resto.slice(0, siguiente);
      const dir = /"\s*·\s*","((?:[^"\\]|\\.)*)"|·\s*([^<"]+)</.exec(hastaSiguiente);
      const direccion = dir ? (dir[1] !== undefined ? desescapar(dir[1]) : decodeHtml(dir[2]!)) : '';
      // Una sala que figura en dos grupos queda con el primero que la ubica en la Ciudad.
      const previa = salas.get(e.slug);
      if (!previa || (!previa.barrio && barrio)) salas.set(e.slug, { nombre: e.texto, direccion, barrio });
    }
  });
  return salas;
}

const FECHA = /(lun|mar|mi[eé]|jue|vie|s[aá]b|dom)\.?,?\s+(\d{1,2})\s+(ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic)\b/i;
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const DIAS = ['dom', 'lun', 'mar', 'mie', 'jue', 'vie', 'sab'];

/** Filas de un índice de obras: obra, título, sala y texto de la próxima función. */
export function extraerObras(html: string): FilaTeatrina[] {
  const texto = textoDePagina(html);
  const lineas = lineasRsc(texto);
  const filas: FilaTeatrina[] = [];
  const inicios = [...texto.matchAll(/"href":"\/obras\/(?!todas)[a-z0-9-]+"|href="(?:https:\/\/teatrina\.com)?\/obras\/(?!todas)[a-z0-9-]+"/g)].map((m) => m.index!);
  const rsc = texto !== html;
  inicios.forEach((ini, i) => {
    // Cada fila termina en la próxima obra o, en los datos de Next.js, al final de su línea: más allá hay otras filas.
    let hasta = inicios[i + 1] ?? Math.min(texto.length, ini + 2000);
    const salto = rsc ? texto.indexOf('\n', ini) : -1;
    if (salto !== -1 && salto < hasta) hasta = salto;
    let trozo = texto.slice(ini, hasta);
    const obra = enlace(trozo, 'obras');
    if (!obra) return;
    // Fila partida por Next.js: la sala viene en otra línea ("$L31").
    if (!/\/salas\//.test(trozo)) {
      const ref = /^[^"]{0,10}"\$L([0-9a-f]+)"/.exec(trozo.slice(obra.fin));
      if (ref && lineas.has(ref[1]!)) trozo += lineas.get(ref[1]!)!;
    }
    const sala = enlace(trozo, 'salas');
    const fecha = FECHA.exec(sala ? trozo.slice(sala.fin) : trozo);
    filas.push({ obra: obra.slug, titulo: obra.texto, sala: sala?.slug ?? null, salaNombre: sala?.texto ?? '', fecha: fecha ? fecha[0] : null });
  });
  return filas;
}

const sinTilde = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/**
 * Fecha AAAA-MM-DD de "sáb, 19 dic": la próxima desde hoy (o de hoy) que además cae ese día de la semana.
 * null si el día de la semana no coincide en ningún año cercano (dato roto: mejor no publicar).
 */
export function fechaProxima(texto: string, hoy: string): string | null {
  const m = FECHA.exec(texto);
  if (!m) return null;
  const dia = DIAS.indexOf(sinTilde(m[1]!).slice(0, 3));
  const mes = MESES.indexOf(m[3]!.toLowerCase());
  const n = Number(m[2]);
  const anio = Number(hoy.slice(0, 4));
  for (const a of [anio, anio + 1]) {
    const d = new Date(Date.UTC(a, mes, n));
    if (d.getUTCMonth() !== mes) continue;
    const iso = d.toISOString().slice(0, 10);
    if (iso < hoy) continue;
    return d.getUTCDay() === dia ? iso : null;
  }
  return null;
}

const ddmm = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;
const DIA_CORTO = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];

/** Convierte los índices de obras en actividades de la agenda (solo salas de la Ciudad). */
export function importTeatrina(
  indices: Array<{ categoria: string; html: string }>,
  salasHtml: string,
  now: Date = new Date(),
): { events: AgendaEvent[]; report: InformeLectura & { salaDe: Map<string, string> } } {
  const today = todayInBuenosAires(now);
  /** Id del plan → sala en Teatrina: una obra puede estar en varias. */
  const salaDe = new Map<string, string>();
  const salas = extraerSalas(salasHtml);
  const events = new Map<string, AgendaEvent>();
  const rejected: InformeLectura['rejected'] = [];
  let total = 0;
  for (const { categoria, html } of indices) {
    for (const f of extraerObras(html)) {
      total += 1;
      const sala = f.sala ? salas.get(f.sala) : undefined;
      if (!f.sala) {
        rejected.push({ title: f.titulo, reason: 'sin sala' });
        continue;
      }
      if (!sala?.barrio) {
        rejected.push({ title: f.titulo, reason: sala ? 'fuera de CABA' : 'sala sin barrio en Teatrina' });
        continue;
      }
      const fecha = f.fecha ? fechaProxima(f.fecha, today) : null;
      if (!fecha) {
        rejected.push({ title: f.titulo, reason: f.fecha ? `fecha que no cuadra (${f.fecha})` : 'sin próxima función' });
        continue;
      }
      const id = `teatrina-${hashId(`${f.obra}|${f.sala}`)}`;
      if (events.has(id)) continue; // la misma obra en dos índices
      const dia = DIA_CORTO[new Date(`${fecha}T12:00:00Z`).getUTCDay()]!;
      const event: AgendaEvent = {
        id,
        title: f.titulo,
        description: '',
        category: normalizeCategory(categoria),
        venue: sala.nombre || f.salaNombre,
        address: sala.direccion,
        barrio: sala.barrio,
        lat: null,
        lng: null,
        free: null,
        start: fecha,
        end: fecha,
        schedule: `Próxima función: ${dia} ${ddmm(fecha)}. Más fechas y horarios en Teatrina.`,
        sourceUrl: `${TEATRINA_BASE}/obras/${f.obra}`,
        sourceName: TEATRINA_NAME,
        sourceLicense: TEATRINA_LICENSE,
        fetchedAt: today,
      };
      const errors = validateEvent(event);
      if (errors.length) rejected.push({ title: f.titulo, reason: errors.join(', ') });
      else {
        events.set(id, event);
        salaDe.set(id, f.sala);
      }
    }
  }
  if (total === 0) rejected.push({ title: '(índices de obras)', reason: 'cambió el formato de la página: no se encontró ninguna obra' });
  return {
    events: [...events.values()],
    report: { totalInSource: total, accepted: events.size, rejected, salaDe },
  };
}

/** Fichas de obras por corrida y cada cuántos días se vuelve a leer una (dueño, 26/12/2026: faltaba la hora de todas). */
export const TOPE_OBRAS = 150;
export const RELECTURA_DIAS = 7;
/** Más fechas que estas no entran en el texto de horarios cuando cada día tiene su hora. */
const TOPE_FECHAS_SUELTAS = 8;

const sumarDias = (iso: string, n: number) => new Date(Date.parse(`${iso}T12:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
const DIAS_LARGOS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const DIAS_PLURAL = ['Domingos', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábados'];
const MESES_LARGOS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const diaSemana = (iso: string) => new Date(`${iso}T12:00:00Z`).getUTCDay();
const mayus = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
const horas = (hs: readonly string[]) => `${hs.length === 1 ? hs[0] : `${hs.slice(0, -1).join(', ')} y ${hs[hs.length - 1]}`} h`;

export interface FuncionesDeObra {
  /** Día (AAAA-MM-DD) → horas de inicio, de la primera a la última. */
  porDia: Map<string, string[]>;
  /** La ficha dice que es gratis o a la gorra; si no lo dice, no se asume nada. */
  gratis: boolean;
  gorra: boolean;
  /** Teatrina la carga como obra, pero es una milonga para ir a bailar (La Hereje, 26/12/2026). */
  milonga: boolean;
  /** La ficha anuncia más funciones que las que trae en schema.org (vienen de a 10): último día anunciado. */
  siguenHasta: string | null;
}

/** "Hasta el 22/1/27 · 44 funciones": lo que la ficha dice en palabras, para saber si la lista viene cortada. */
function anunciadas(html: string): { hasta: string; total: number } | null {
  const texto = html
    .replace(/<script[\s\S]*?<\/script>|<!--[\s\S]*?-->/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&middot;/g, '·')
    .replace(/\s+/g, ' ');
  const m = /Hasta el (\d{1,2})\/(\d{1,2})\/(\d{2}) ?· ?(\d+) funciones/i.exec(texto);
  return m ? { hasta: `20${m[3]}-${m[2]!.padStart(2, '0')}-${m[1]!.padStart(2, '0')}`, total: Number(m[4]) } : null;
}

/** Las funciones con hora de la ficha de una obra, solo las de esa sala y de hoy a 90 días. */
export function funcionesDeObra(html: string, salaSlug: string, hoy: string): FuncionesDeObra {
  const porDia = new Map<string, string[]>();
  let gratis = false;
  let gorra = false;
  let milonga = false;
  let listadas = 0;
  for (const nodo of findJsonLdEvents(html)) {
    const lugar = nodo.location as { url?: unknown } | undefined;
    if (typeof lugar?.url !== 'string' || !lugar.url.endsWith(`/salas/${salaSlug}`)) continue;
    listadas += 1;
    if (/Cancelled|Postponed/.test(String(nodo.eventStatus ?? ''))) continue;
    const hora = horaLocal(nodo.startDate);
    const dia = String(nodo.startDate ?? '').slice(0, 10);
    if (!hora || !/^\d{4}-\d{2}-\d{2}$/.test(dia) || dia < hoy || dia > sumarDias(hoy, 90)) continue;
    porDia.set(dia, [...new Set([...(porDia.get(dia) ?? []), hora])].sort());
    if (nodo.isAccessibleForFree === true) gratis = true;
    if (/\ba la gorra\b/i.test(String(nodo.description ?? ''))) gorra = true;
    if (String(nodo['@type']) === 'DanceEvent' && /\bes una milonga\b/i.test(String(nodo.description ?? ''))) milonga = true;
  }
  const dice = anunciadas(html);
  const cortada = dice !== null && dice.total > listadas;
  if (cortada && porDia.size > 1) {
    // El corte puede caer a mitad de un día: si el último trae menos horas que los otros, no se muestra.
    const dias = [...porDia.keys()].sort();
    const ultimo = dias[dias.length - 1]!;
    if (porDia.get(ultimo)!.length < Math.max(...dias.slice(0, -1).map((d) => porDia.get(d)!.length))) porDia.delete(ultimo);
  }
  return { porDia, gratis, gorra, milonga, siguenHasta: cortada ? dice.hasta : null };
}

/**
 * El horario en palabras, para que se lea y para que timeOn encuentre la hora de cada día: una sola función
 * ("sáb 26/12, 21:00 h"), la misma hora todas las semanas ("Viernes, 21:00 h. Sábados, 20:00 y 22:00 h") o, si cambia,
 * fecha por fecha. Devuelve también los días que quedan dichos: nunca se muestra uno sin su hora.
 */
export function horarioDeFunciones(porDia: ReadonlyMap<string, string[]>): { dias: string[]; schedule: string } | null {
  let dias = [...porDia.keys()].sort();
  if (dias.length === 0) return null;
  // La trasnoche (00:30) lleva la fecha exacta: con el día de la semana se leería como la noche siguiente.
  if (dias.length > 1 && dias.some((d) => porDia.get(d)!.some((h) => h < '05:00'))) dias = dias.slice(0, 1);
  if (dias.length === 1) return { dias, schedule: `${DIA_CORTO[diaSemana(dias[0]!)]} ${ddmm(dias[0]!)}, ${horas(porDia.get(dias[0]!)!)}.` };
  const porSemana = new Map<number, Set<string>>();
  for (const d of dias) porSemana.set(diaSemana(d), (porSemana.get(diaSemana(d)) ?? new Set()).add(horas(porDia.get(d)!)));
  if ([...porSemana.values()].every((v) => v.size === 1)) {
    const orden = [...porSemana.keys()].sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7));
    return { dias, schedule: `${orden.map((n) => `${DIAS_PLURAL[n]}, ${[...porSemana.get(n)!][0]}`).join('. ')}.` };
  }
  dias = dias.slice(0, TOPE_FECHAS_SUELTAS);
  return { dias, schedule: `${dias.map((d) => mayus(`${DIAS_LARGOS[diaSemana(d)]} ${Number(d.slice(8))} de ${MESES_LARGOS[Number(d.slice(5, 7)) - 1]}, ${horas(porDia.get(d)!)}`)).join('. ')}.` };
}

/** El plan con sus funciones y su hora; el mismo si la ficha no las trae. */
export function conFunciones(e: AgendaEvent, f: FuncionesDeObra): AgendaEvent {
  const h = horarioDeFunciones(f.porDia);
  if (!h) return e;
  const ultimo = h.dias[h.dias.length - 1]!;
  // Con la lista cortada, la obra no termina en la última función leída; los días siguen siendo solo los que tienen hora.
  const sigue = f.siguenHasta && f.siguenHasta > ultimo ? f.siguenHasta : null;
  const event: AgendaEvent = {
    ...e,
    start: h.dias[0]!,
    end: sigue ?? ultimo,
    schedule: `${h.schedule}${sigue ? ` Hay funciones hasta el ${ddmm(sigue)}.` : ''} Confirmá en Teatrina.`,
    ...(h.dias.length > 1 || sigue ? { days: h.dias } : {}),
    ...(f.milonga ? { category: 'Música' } : {}),
    ...(f.gratis ? { free: true } : {}),
    ...(f.gorra && !f.gratis ? { gorra: true } : {}),
  };
  return validateEvent(event).length === 0 ? event : e;
}

/**
 * Lo que ya se sabía de una obra sirve hoy si tiene hora, se leyó hace poco y su próxima función es la que dice el índice.
 * Así no se vuelve a pedir la ficha todos los días.
 */
export function reusarFunciones(e: AgendaEvent, guardado: AgendaEvent | undefined, leidas: FichasLeidas, hoy: string): AgendaEvent | null {
  if (!guardado || sinHora(guardado)) return null;
  if ((leidas[e.sourceUrl]?.leida ?? '') <= sumarDias(hoy, -RELECTURA_DIAS)) return null;
  const dias = (guardado.days ?? [guardado.start]).filter((d) => d >= hoy);
  if (dias[0] !== e.start) return null;
  const resto = { ...guardado };
  delete resto.days;
  const ultimo = dias[dias.length - 1]!;
  const end = guardado.days && guardado.end > ultimo ? guardado.end : ultimo;
  return { ...resto, title: e.title, venue: e.venue, address: e.address, start: dias[0], end, ...(dias.length > 1 || end > ultimo ? { days: dias } : {}), fetchedAt: hoy };
}

/** Qué fichas pedir hoy: lo que no se pudo reusar, primero lo que tiene función antes. Una sin hora publicada espera 3 días. */
export function obrasAPedir(events: readonly AgendaEvent[], leidas: FichasLeidas, hoy: string, tope = TOPE_OBRAS): AgendaEvent[] {
  return events
    .filter((e) => leidas[e.sourceUrl]?.resultado !== SIN_HORA_PUBLICADA || leidas[e.sourceUrl]!.leida <= sumarDias(hoy, -3))
    .sort((a, b) => a.start.localeCompare(b.start))
    .slice(0, tope);
}
export const SIN_HORA_PUBLICADA = 'sin hora publicada';
