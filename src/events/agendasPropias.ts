// Agendas que se leen enteras en una o pocas páginas (dueño, 21/12/2026: "volver a evaluar las fuentes para encontrar más
// planes"): Hoy Milonga (JSON-LD), Entradas BA (boletería oficial de la Ciudad), Ciudad Cultural Konex (calendario) y
// Biblioteca Nacional (agenda). Sin Firecrawl. Solo hechos: qué, qué días, a qué hora, dónde y link; nunca textos, fotos
// ni precios.
//
// Un plan con varias funciones es una sola ficha con sus días enumerados en `days`: nunca se supone una repetición que la
// fuente no publica. Lo suspendido no entra, y lo que la fuente saca de su agenda sale de la nuestra (sinBajas).

import { decodeEntities, normalizeCategory, titleKey, validateEvent, type AgendaEvent, type Category } from './importer.ts';
import { horaLocal, lugarEnCaba } from './boleterias.ts';
import { findJsonLdEvents, hashId } from './jsonld.ts';

type Json = Record<string, unknown>;

export const AGENDAS_LICENSE = 'Datos de hecho (qué, cuándo, dónde) con link a la fuente';
export const HOY_MILONGA_URL = 'https://www.hoy-milonga.com/buenos-aires/es/milongas';
export const ENTRADAS_BA_SITEMAP = 'https://entradasba.buenosaires.gob.ar/sitemap.xml';
export const KONEX_URL = 'https://www.cckonex.org/agenda/';
export const BN_URL = 'https://www.bn.gov.ar/agenda-cultural';

export interface InformeAgenda {
  totalInSource: number;
  accepted: number;
  rejected: Array<{ title: string; reason: string }>;
}
export interface LecturaAgenda {
  events: AgendaEvent[];
  report: InformeAgenda;
}

/** Una función leída de la fuente. */
interface Funcion {
  titulo: string;
  dia: string;
  hora: string | null;
  venue: string;
  direccion: string;
  barrio: string;
  categoria: Category;
  descripcion: string;
  url: string;
}
interface Fuente {
  id: string;
  nombre: string;
}

const limpio = (v: unknown, max = 160): string =>
  decodeEntities(decodeEntities(String(v ?? '')).replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max)
    .trim();

const DIAS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
const conDia = (iso: string) => `${DIAS[new Date(`${iso}T12:00:00Z`).getUTCDay()]} ${iso.slice(8, 10)}/${iso.slice(5, 7)}`;
/** Hasta cuántas fechas se escriben en el horario; todas quedan en `days`. */
const FECHAS_A_LA_VISTA = 6;

/** "lun 21/12 y lun 28/12, 20:30 h. Confirmá en Hoy Milonga." */
export function textoDeDias(dias: string[], hora: string | null, nombre: string): string {
  const vistos = dias.slice(0, FECHAS_A_LA_VISTA).map(conDia);
  const lista = vistos.length > 1 ? `${vistos.slice(0, -1).join(', ')} y ${vistos.at(-1)}` : vistos[0]!;
  const mas = dias.length > FECHAS_A_LA_VISTA ? ' y más fechas' : '';
  return `${lista}${mas}${hora ? `, ${hora} h` : ''}. ${hora ? 'Confirmá' : 'Hora a confirmar'} en ${nombre}.`;
}

/** Junta las funciones de un mismo plan (título, lugar y hora) en una ficha con sus días. Lo que ya pasó no entra. */
function juntar(funciones: Funcion[], fuente: Fuente, hoy: string): AgendaEvent[] {
  const grupos = new Map<string, Funcion[]>();
  for (const f of funciones) {
    if (f.dia < hoy) continue;
    const clave = `${titleKey(f.titulo)}|${titleKey(f.venue)}|${f.hora ?? ''}`;
    grupos.set(clave, [...(grupos.get(clave) ?? []), f]);
  }
  const events: AgendaEvent[] = [];
  for (const [clave, fs] of grupos) {
    const dias = [...new Set(fs.map((f) => f.dia))].sort();
    const f = fs.find((x) => x.dia === dias[0])!;
    const event: AgendaEvent = {
      // Sin la fecha: el mismo plan conserva su página de una semana a la otra.
      id: `${fuente.id}-${hashId(clave)}`,
      title: f.titulo,
      description: f.descripcion,
      category: f.categoria,
      venue: f.venue,
      address: f.direccion,
      barrio: f.barrio,
      lat: null,
      lng: null,
      free: null,
      start: dias[0]!,
      end: dias.at(-1)!,
      schedule: textoDeDias(dias, f.hora, fuente.nombre),
      sourceUrl: f.url,
      sourceName: fuente.nombre,
      sourceLicense: AGENDAS_LICENSE,
      fetchedAt: hoy,
    };
    if (dias.length > 1) event.days = dias;
    if (validateEvent(event).length === 0) events.push(event);
  }
  return events;
}

const informe = (total: number, events: AgendaEvent[], rejected: InformeAgenda['rejected']): LecturaAgenda => ({
  events,
  report: { totalInSource: total, accepted: events.length, rejected },
});

// ---------- Hoy Milonga ----------

const HOY_MILONGA: Fuente = { id: 'hoymilonga', nombre: 'Hoy Milonga' };

/** Milongas y prácticas de los próximos días en la Ciudad: un DanceEvent por función; las suspendidas no entran. */
export function importHoyMilonga(html: string, hoy: string): LecturaAgenda {
  const nodos = findJsonLdEvents(html);
  const rejected: InformeAgenda['rejected'] = [];
  const funciones: Funcion[] = [];
  for (const n of nodos) {
    const titulo = limpio(n.name, 120);
    const inicio = String(n.startDate ?? '');
    const lugar = ((Array.isArray(n.location) ? n.location[0] : n.location) ?? {}) as Json;
    const enCaba = lugarEnCaba(lugar);
    const venue = limpio(lugar.name, 80);
    if (!titulo) rejected.push({ title: titulo, reason: 'sin título' });
    else if (!/^\d{4}-\d{2}-\d{2}/.test(inicio)) rejected.push({ title: titulo, reason: 'sin fecha de inicio' });
    else if (!/EventScheduled$/.test(String(n.eventStatus ?? 'EventScheduled'))) rejected.push({ title: titulo, reason: 'suspendida o reprogramada' });
    else if (!enCaba.ok) rejected.push({ title: titulo, reason: enCaba.motivo });
    else if (!venue) rejected.push({ title: titulo, reason: 'sin lugar' });
    else {
      const practica = /^\s*pr[aá]ctica/i.test(limpio(n.description, 40));
      funciones.push({
        titulo,
        dia: inicio.slice(0, 10),
        hora: horaLocal(inicio),
        venue,
        direccion: limpio((lugar.address as Json | undefined)?.streetAddress, 100),
        barrio: enCaba.barrio,
        categoria: 'Música',
        descripcion: `${practica ? 'Práctica de tango' : 'Milonga para bailar tango'} en ${venue}.`,
        // La ficha de cada milonga pide iniciar sesión (26/12/2026): se enlaza la cartelera, que es pública.
        url: HOY_MILONGA_URL,
      });
    }
  }
  return informe(nodos.length, juntar(funciones, HOY_MILONGA, hoy), rejected);
}

// ---------- Entradas BA ----------

const ENTRADAS_BA: Fuente = { id: 'entradasba', nombre: 'Entradas BA' };
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

/** Día y mes sin año: el próximo que cae desde hoy. */
const proximo = (dia: number, mes: number, hoy: string): string => {
  const armado = (anio: number) => `${anio}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
  const anio = Number(hoy.slice(0, 4));
  return armado(anio) >= hoy ? armado(anio) : armado(anio + 1);
};

/** Fichas del sitemap de Entradas BA (/evento/<uuid>). */
export const fichasEntradasBa = (xml: string): string[] => [
  ...new Set([...xml.matchAll(/<loc>\s*(https:\/\/entradasba\.buenosaires\.gob\.ar\/evento\/[a-f0-9-]{36})\s*<\/loc>/g)].map((m) => m[1]!)),
];

/** Una ficha: título, los próximos días que muestra el selector, hora, sala y dirección. */
export function importEntradasBa(html: string, url: string, hoy: string): LecturaAgenda {
  const original = limpio(/<h1[^>]*>([\s\S]*?)<\/h1>/.exec(html)?.[1], 120);
  // "BALLET El Cascanueces": el rubro va pegado adelante en mayúsculas; "(Particular)" es el tipo de entrada.
  const titulo = original.replace(/^(BALLET|[ÓO]PERA|CONCIERTO)\s+(?=\S)/, '').replace(/\s*\(particular\)\s*/i, ' ').trim();
  const rechazo = (reason: string) => informe(1, [], [{ title: titulo, reason }]);
  if (!titulo) return rechazo('sin título');
  // Turnos para escuelas e instituciones: no son un plan para el público.
  if (/instituci[oó]n|educativ|escuela|colegio/i.test(titulo)) return rechazo('solo para instituciones');
  // La entrada general de un museo o cementerio: el lugar ya está en Lugares, no es un plan de agenda.
  if (/^visitas? diarias?$/i.test(titulo)) return rechazo('entrada general de un lugar');
  const espacio = limpio(/href="\/espacios\/\d+"[^>]*>([\s\S]*?)<\/a>/.exec(html)?.[1], 80);
  const direccion = limpio(/Ubicaci[oó]n<\/strong><\/p><p>([\s\S]*?)<br/.exec(html)?.[1], 100).replace(/^boleter[ií]a:\s*/i, '');
  const funciones: Funcion[] = [];
  for (const tarjeta of html.split(/<div class="fecha-card/).slice(1)) {
    const de = (clase: string) => limpio(new RegExp(`<div class="${clase}[^"]*">([^<]*)<`).exec(tarjeta)?.[1]);
    const dia = Number(de('dia-numero'));
    const mes = MESES.indexOf(de('dia-nombre').toLowerCase()) + 1;
    const publicada = de('sala-nombre').split('|')[0]!.replace(/^mapa /i, '').trim();
    // "Sala 0-3" o "Cine" solos no dicen dónde es: va el espacio de la ficha.
    const sala = /^(sala|cine|auditorio|microcine)\b(?! .*(museo|teatro|centro))/i.test(publicada) ? espacio : publicada;
    if (!dia || !mes || !sala) continue;
    const generico = /^visita (guiada|general)$/i.test(titulo);
    const deTitulo = normalizeCategory(original);
    funciones.push({
      titulo: generico ? `${titulo} en ${sala}` : titulo,
      dia: proximo(dia, mes, hoy),
      hora: /^(\d{2}:\d{2})/.exec(de('horario-unico'))?.[1] ?? null,
      venue: sala,
      direccion: /\d/.test(direccion) ? direccion : '',
      barrio: '',
      categoria: /^visita|mirador|recorrido/i.test(titulo) ? 'Paseo' : deTitulo !== 'Otros' ? deTitulo : /^teatro col[oó]n/i.test(sala) ? 'Música' : 'Otros',
      descripcion: '',
      url,
    });
  }
  const events = juntar(funciones, ENTRADAS_BA, hoy).map((e) => ({ ...e, ticketUrl: url }));
  return events.length > 0 ? informe(1, events, []) : rechazo('sin próximas fechas');
}

// ---------- Ciudad Cultural Konex ----------

const KONEX: Fuente = { id: 'konex', nombre: 'Ciudad Cultural Konex' };
const sumarMeses = (hoy: string, n: number) => {
  const total = Number(hoy.slice(0, 4)) * 12 + Number(hoy.slice(5, 7)) - 1 + n;
  return { anio: String(Math.floor(total / 12)), mes: String((total % 12) + 1).padStart(2, '0') };
};
/** El calendario del mes en curso y los dos que siguen. */
export const paginasKonex = (hoy: string): string[] => [
  KONEX_URL,
  ...[1, 2].map((n) => {
    const { anio, mes } = sumarMeses(hoy, n);
    return `${KONEX_URL}fecha/${mes}-${anio}`;
  }),
];

/** Calendario de shows: cada día con función trae el link, el rubro, el nombre y la hora. */
export function importKonex(paginas: string[], hoy: string): LecturaAgenda {
  const funciones: Funcion[] = [];
  for (const html of paginas) {
    for (const bloque of html.split(/<li class="fecha /).slice(1)) {
      const dia = /data-fecha="(\d{4}-\d{2}-\d{2})"/.exec(bloque)?.[1];
      if (!dia) continue;
      for (const m of bloque.matchAll(/<a href="(https:\/\/[^"]+)" class="([^"]*)"><span class="nombre">([\s\S]*?)<\/span>(?:<span class="hora">\s*(\d{1,2}:\d{2}))?/g)) {
        funciones.push({
          titulo: limpio(m[3], 120),
          dia,
          hora: m[4] ? m[4].padStart(5, '0') : null,
          venue: 'Ciudad Cultural Konex',
          direccion: 'Sarmiento 3131',
          barrio: 'Balvanera',
          categoria: normalizeCategory(m[2]!),
          descripcion: '',
          url: m[1]!,
        });
      }
    }
  }
  const validas = funciones.filter((f) => f.titulo);
  return informe(funciones.length, juntar(validas, KONEX, hoy), []);
}

// ---------- Biblioteca Nacional ----------

const BN: Fuente = { id: 'bn', nombre: 'Biblioteca Nacional' };
/** La agenda del mes en curso y de los dos que siguen. */
export const paginasBn = (hoy: string): string[] =>
  [0, 1, 2].map((n) => {
    const { anio, mes } = sumarMeses(hoy, n);
    return `${BN_URL}?mes=${mes}%2F${anio}`;
  });

const SEDES: Record<string, { venue: string; direccion: string }> = {
  BN: { venue: 'Biblioteca Nacional Mariano Moreno', direccion: 'Agüero 2502' },
  MLL: { venue: 'Museo del libro y de la lengua', direccion: 'Av. Las Heras 2555' },
};
const fechaCorta = (s: string | undefined): string | null => {
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{2})$/.exec(s ?? '');
  return m ? `20${m[3]}-${m[2]!.padStart(2, '0')}-${m[1]!.padStart(2, '0')}` : null;
};

const DIA_BN = '(?:lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bados?|domingos?|feriados)';
const TRAMO_BN = `(?:de )?${DIA_BN}(?:(?: a | y |, )${DIA_BN})*(?: de)? \\d{1,2}(?:[:.]\\d{2})? a \\d{1,2}(?:[:.]\\d{2})?(?: ?hs?\\b\\.?)`;

/**
 * Los días y horas que dice el texto de la ficha ("de lunes a viernes de 9 a 21 hs. y sábados y domingos de 12 a 19 hs.").
 * El encabezado trae una sola franja sin días y no alcanza (28/12/2026). Si el texto no lo dice, o dice dos cosas, nada.
 */
export function horarioDeNotaBn(html: string): string | null {
  const texto = limpio(html.replace(/<script[\s\S]*?<\/script>|<!--[\s\S]*?-->/g, ''), html.length);
  const hallados = new Set(
    [...texto.matchAll(new RegExp(`${TRAMO_BN}(?:(?: y |, | )${TRAMO_BN})*`, 'gi'))].map((m) =>
      m[0]
        .toLowerCase()
        .replace(/ ?\bhs?\b\.?/g, ' h')
        .replace(/^(?!de )/, 'de '),
    ),
  );
  return hallados.size === 1 ? [...hallados][0]! : null;
}

/** Muestras, música, cine y charlas de la Biblioteca y su museo. Los talleres tienen inscripción y cupo: no entran. */
export function importBibliotecaNacional(paginas: string[], hoy: string, notas: ReadonlyMap<string, string> = new Map()): LecturaAgenda {
  const vistos = new Map<string, AgendaEvent>();
  const rejected: InformeAgenda['rejected'] = [];
  const links = new Set<string>();
  for (const html of paginas) {
    for (const m of html.matchAll(/<a href="(https:\/\/www\.bn\.gov\.ar\/agenda-cultural\/[^"?]+)"([\s\S]*?)<\/a>/g)) {
      const url = m[1]!;
      if (links.has(url)) continue;
      const [sede = '', rubro = ''] = limpio(/<span class="label[^>]*>([\s\S]*?)<\/span>/.exec(m[2]!)?.[1]).split('|').map((s) => s.trim());
      const titulo = limpio(/<h3>([\s\S]*?)<\/h3>/.exec(m[2]!)?.[1], 120);
      if (!titulo || !rubro) continue;
      links.add(url);
      const cuando = limpio(/<time[^>]*>([\s\S]*?)<\/time>/.exec(m[2]!)?.[1]);
      const fechas = cuando.match(/\d{1,2}\/\d{1,2}\/\d{2}\b/g) ?? [];
      const horas = cuando.match(/\d{2}:\d{2}/g) ?? [];
      const start = fechaCorta(fechas[0]);
      const end = fechaCorta(fechas[1]) ?? start;
      const lugar = SEDES[sede];
      const reason = !lugar ? `sede desconocida (${sede})` : /taller|itinerante/i.test(rubro) ? `rubro ${rubro}` : !start || !end ? 'sin fecha' : end < hoy ? 'terminó' : '';
      if (reason || !lugar || !start || !end) {
        rejected.push({ title: titulo, reason });
        continue;
      }
      // En algo de varios días, la franja del encabezado no dice qué días vale: solo sirve lo que dice el texto.
      const franja = horas.length > 1 && horas[0] !== horas[1] ? `de ${horas[0]} a ${horas[1]} h` : horas[0] ? `${horas[0]} h` : '';
      const horario = start === end ? franja : (horarioDeNotaBn(notas.get(url) ?? '') ?? '');
      const dias = start === end ? conDia(start) : `Hasta el ${end.slice(8, 10)}/${end.slice(5, 7)}/${end.slice(0, 4)}`;
      const event: AgendaEvent = {
        id: `${BN.id}-${hashId(url)}`,
        title: titulo,
        description: '',
        category: normalizeCategory(rubro),
        venue: lugar.venue,
        address: lugar.direccion,
        barrio: 'Recoleta',
        lat: null,
        lng: null,
        free: null,
        start,
        end,
        schedule: `${dias}${horario ? `, ${horario}. Días de apertura` : '. Días y horarios'} en ${BN.nombre}.`,
        sourceUrl: url,
        sourceName: BN.nombre,
        sourceLicense: AGENDAS_LICENSE,
        fetchedAt: hoy,
      };
      const errores = validateEvent(event);
      if (errores.length) rejected.push({ title: titulo, reason: errores.join(', ') });
      else vistos.set(event.id, event);
    }
  }
  return informe(links.size, [...vistos.values()], rejected);
}

// ---------- Bajas ----------

/** Prefijos de id de las fuentes que se leen enteras: lo que ya no está en la lectura de hoy, la fuente lo sacó. */
export const LECTURA_ENTERA: Readonly<Record<string, string>> = { 'hoy-milonga': 'hoymilonga-', konex: 'konex-', bn: 'bn-', linda: 'linda-' };

/**
 * Lo guardado sin lo que una fuente leída entera ya no publica (una milonga que se suspendió). Si la lectura de hoy trae
 * menos de la mitad de lo que había vigente, no se saca nada: lo más probable es una página a medio cargar.
 */
export function sinBajas(guardados: AgendaEvent[], leidos: AgendaEvent[], fuenteId: string, hoy: string): AgendaEvent[] {
  const prefijo = LECTURA_ENTERA[fuenteId];
  if (!prefijo) return guardados;
  const suyos = guardados.filter((e) => e.id.startsWith(prefijo) && e.end >= hoy);
  if (leidos.length === 0 || leidos.length < suyos.length / 2) return guardados;
  const hoyEstan = new Set(leidos.map((e) => e.id));
  return guardados.filter((e) => !e.id.startsWith(prefijo) || e.end < hoy || hoyEstan.has(e.id));
}
