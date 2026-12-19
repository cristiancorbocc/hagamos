// Lector de Teatrina (teatrina.com), la cartelera de teatro independiente (dueño, 12/12/2026: "Armalos").
// Toma solo hechos (qué obra, en qué sala y cuándo es la próxima función) con link a la ficha de Teatrina.
// Nunca textos, fotos ni precios. Su robots.txt deja leer /obras/ y /salas/ a robots que no son de entrenamiento
// de IA (relevado el 12/12/2026); el importador igual lo vuelve a mirar antes de cada pedido (src/events/robots.ts).
//
// Qué lee, cinco pedidos por día:
// - /salas/todas: cada sala con su dirección, agrupada por barrio o localidad. Solo quedan las salas de un barrio
//   de la Ciudad (src/events/zones.ts); el resto del país y el conurbano se descartan.
// - /obras/todas (teatro), /obras/todas/musica, /obras/todas/cine y /obras/todas/otros: cada obra con su sala y su
//   próxima función ("sáb, 19 dic"), sin año ni hora. El año se deduce (la próxima fecha que cae ese día de la semana).
// El sitio está hecho con Next.js: la lista llega dentro de los datos de la página (self.__next_f.push), no como
// HTML. El lector entiende los dos formatos.

import { normalizeCategory, todayInBuenosAires, validateEvent, type AgendaEvent } from './importer.ts';
import { hashId } from './jsonld.ts';
import { zoneOfBarrio } from './zones.ts';

export const TEATRINA_BASE = 'https://teatrina.com';
export const TEATRINA_NAME = 'Teatrina';
export const TEATRINA_LICENSE = 'Datos de hecho (qué, cuándo, dónde) con link a la fuente; robots.txt lo permite';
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
): { events: AgendaEvent[]; report: InformeLectura } {
  const today = todayInBuenosAires(now);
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
      else events.set(id, event);
    }
  }
  if (total === 0) rejected.push({ title: '(índices de obras)', reason: 'cambió el formato de la página: no se encontró ninguna obra' });
  return {
    events: [...events.values()],
    report: { totalInSource: total, accepted: events.size, rejected },
  };
}
