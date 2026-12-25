// Lector de LINDA, la agenda completa de la Ciudad (dueño, 25/12/2026: «Robot diario de LINDA»). Es la única que trae
// todas las muestras de los museos de la Ciudad con su fecha de cierre. Un solo pedido por día: el listado público que
// carga su propia página /agenda, en JSON. Contenidos del GCBA bajo CC BY 2.5 AR; nunca fotos ni precios.
//
// Lo que se corrige, visto el 25/12/2026:
// - «acceso: sin costo» convive con textos que dan la tarifa del museo: manda el texto;
// - una muestra puede figurar antes de abrir (Kuitca en el Moderno: enero en el listado, «Inicio: 8 de mayo» en el texto);
// - `fechaInicio` se corre todos los días para lo que ya empezó: se conserva la primera que se leyó.

import { hashId } from './jsonld.ts';
import type { LecturaAgenda } from './agendasPropias.ts';
import { addDays, decodeEntities, fromIso, normalize, normalizeCategory, titleKey, validateEvent, type AgendaEvent, type Category } from './importer.ts';
import { zoneOfBarrio } from './zones.ts';

export const LINDA_API = 'https://linda.buenosaires.gob.ar/api/frontend/events/filter?limit=500';
export const LINDA_FICHA = 'https://linda.buenosaires.gob.ar/eventos/';
export const LINDA_NAME = 'Gobierno de la Ciudad de Buenos Aires (Linda)';
export const LINDA_LICENSE = 'CC BY 2.5 AR';

/** Fichas que el robot no carga, con el motivo y la fecha: lo que la fuente no dice y se verificó a mano. */
export const LINDA_EXCLUIDAS: Readonly<Record<string, string>> = {
  'bom-lali-miranda-miranda-lali': 'agotado en Movistar Arena (25/12/2026)',
};

/** Hasta tantas fechas se guardan los días puntuales; con más, es una temporada con días de la semana. */
const MAX_DIAS = 12;
/** Hasta tantas se escriben una por una en el horario. */
const MAX_DIAS_TEXTO = 5;
/** Rubros con función a una hora («a las 20 h»); el resto abre desde esa hora («desde las 11 h»). */
const CON_FUNCION: ReadonlySet<Category> = new Set(['Teatro', 'Música', 'Cine', 'Danza', 'Paseo', 'Infantil']);
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const PLURAL = ['domingos', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábados'];
const BBOX = { latMin: -34.71, latMax: -34.52, lngMin: -58.54, lngMax: -58.33 };
const BARRIOS: Readonly<Record<string, string>> = {
  san_nicolas: 'San Nicolás', san_cristobal: 'San Cristóbal', nunez: 'Núñez', constitucion: 'Constitución', agronomia: 'Agronomía', paternal: 'La Paternal',
  parque_patricios: 'Parque Patricios', villa_ortuzar: 'Villa Ortúzar', villa_pueyrredon: 'Villa Pueyrredón', velez_sarsfield: 'Vélez Sarsfield',
};

interface LindaEvento {
  id?: string;
  drupalId?: string;
  title?: string;
  description?: string;
  slug?: string;
  fechaInicio?: string;
  fechaFin?: string;
  direccion?: string | null;
  etiquetas?: string[];
  ubicacion?: { titulo?: string; direccion?: string; latitud?: number; longitud?: number } | null;
  fechasDelEvento?: string[];
  componentes?: unknown;
  barrio?: string;
  acceso?: string;
}

const texto = (v: unknown) =>
  decodeEntities((typeof v === 'string' ? v : JSON.stringify(v ?? '')).replace(/\\[nrt]/g, ' ').replace(/<[^>]+>/g, ' '))
    .replace(/[\u200b\ufeff]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

/** Día y hora de Buenos Aires (UTC−3, sin horario de verano) de un instante ISO. */
function local(iso: unknown): { dia: string; hora: string } | null {
  const t = typeof iso === 'string' ? Date.parse(iso) : NaN;
  if (Number.isNaN(t)) return null;
  const s = new Date(t - 3 * 3_600_000).toISOString();
  return { dia: s.slice(0, 10), hora: s.slice(11, 16) };
}

/** «"Océano interior" en el Museo Moderno» → «Océano interior»; «Génesis | Casa de la Cultura» → «Génesis». */
export function tituloLinda(crudo: string, sala: string): string {
  let t = texto(crudo).replace(/^["“”]([^"“”]+)["“”] en (?:el|la) (?:museo|moderno|centro|casa|teatro)\b.*$/i, '$1');
  const barra = t.lastIndexOf(' | ');
  if (barra > 0) {
    const lugar = titleKey(sala).split(' ');
    if (titleKey(t.slice(barra + 3)).split(' ').every((p) => lugar.includes(p))) t = t.slice(0, barra);
    else t = t.replace(/ \| /g, ': ');
  }
  return t.trim().slice(0, 120);
}

/** «FIGUEROA ALCORTA, PRES. AV. 3415» → «Av. Pres. Figueroa Alcorta 3415»; saca el código postal y la ciudad. */
export function direccionLinda(cruda: string): string {
  const d = texto(cruda);
  if (/[a-záéíóúñ]{2}/.test(d)) return d.replace(/,\s*(?:C\d{4}|Cdad|Ciudad|Buenos Aires|CABA).*$/i, '').replace(/^Avenida /, 'Av. ');
  const m = /^(.*?)\s*(\d{1,5})$/.exec(d);
  if (!m) return d;
  const av = /\bAV\.?(?=\s|$|[A-Z])/.test(m[1]!);
  const partes = m[1]!.replace(/\bAV\.?(?=\s|$|[A-Z])/, ' ').split(',').map((p) => p.replace(/\s+/g, ' ').trim()).filter(Boolean);
  // «APELLIDO, NOMBRE, TÍTULO»: se lee al revés.
  const nombre = [...partes].reverse().join(' ').toLowerCase().replace(/(^|\s)(\S)/g, (_t, a: string, b: string) => a + b.toUpperCase());
  return `${av ? 'Av. ' : ''}${nombre} ${m[2]}`;
}

function categoriaLinda(etiquetas: readonly string[], titulo: string, larga: boolean): Category {
  const e = etiquetas.map((x) => normalize(x.replace(/\u200b/g, ''))).join('|');
  const t = normalize(titulo);
  if (/\b(infantil|ninos|ninas|chicos)\b/.test(t)) return 'Infantil';
  if (/visitas guiadas/.test(e) || /^(visita|recorrido|paseo)/.test(t)) return 'Paseo';
  if (/\b(cine|cineclub)\b/.test(e)) return 'Cine';
  if (/\b(ballet|danza|milonga|pena)\b/.test(t)) return 'Danza';
  if (/teatro/.test(e)) return 'Teatro';
  if (/\b(feria|mercado|mercados)\b/.test(t)) return 'Feria';
  if (/deporte/.test(e)) return 'Deporte';
  if (/gastronomia/.test(e)) return 'Gastronomía';
  if (/exposiciones/.test(e)) return 'Exposición';
  if (/musica/.test(e)) return 'Música';
  if (/arte y cultura/.test(e) && larga) return 'Exposición';
  return normalizeCategory(titulo);
}

const hora = (h: string) => (h.endsWith(':00') ? String(Number(h.slice(0, 2))) : h.replace(/^0/, ''));
const lista = (xs: readonly string[]) => (xs.length < 2 ? (xs[0] ?? '') : `${xs.slice(0, -1).join(', ')} y ${xs[xs.length - 1]}`);
const mayuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * Los días de la semana de una temporada. Un martes suelto entre tres meses de muestra es un feriado, no «todos los
 * días»: un día cuenta si aparece al menos un tercio de las veces que el más frecuente.
 */
function diasDeSemana(dias: readonly string[]): number[] {
  const veces = new Map<number, number>();
  for (const d of dias) veces.set(fromIso(d).getUTCDay(), (veces.get(fromIso(d).getUTCDay()) ?? 0) + 1);
  const tope = Math.max(...veces.values());
  return [...veces].filter(([, n]) => n >= tope / 3).map(([w]) => w).sort();
}

/** Texto de horario propio, armado con las fechas y horas del listado. `porDia`: día → horas de inicio. */
export function horarioLinda(porDia: ReadonlyMap<string, readonly string[]>, category: Category): string {
  const dias = [...porDia.keys()].sort();
  const horasDe = (d: string) => porDia.get(d)!.filter((h) => h !== '00:00');
  if (dias.length <= MAX_DIAS_TEXTO) {
    const iguales = dias.every((d) => horasDe(d).join() === horasDe(dias[0]!).join());
    const nombres = dias.map((d, i) => {
      const f = fromIso(d);
      const cierraMes = i === dias.length - 1 || dias[i + 1]!.slice(0, 7) !== d.slice(0, 7);
      return `${DIAS[f.getUTCDay()]} ${f.getUTCDate()}${cierraMes ? ` de ${MESES[f.getUTCMonth()]}` : ''}`;
    });
    const horas = iguales ? horasDe(dias[0]!) : [];
    return `${mayuscula(lista(nombres))}${horas.length ? `, ${lista(horas.map(hora))} h` : ''}.${horas.length ? '' : ' Hora a confirmar en la fuente.'}`;
  }
  // Muchas fechas: por día de la semana, juntando los que comparten horario.
  const semana = new Map<string, number[]>();
  const semanales = diasDeSemana(dias);
  for (const w of [1, 2, 3, 4, 5, 6, 0]) {
    const suyos = dias.filter((d) => fromIso(d).getUTCDay() === w);
    if (!semanales.includes(w)) continue;
    const horas = [...new Set(suyos.flatMap(horasDe))].sort().join();
    semana.set(horas, [...(semana.get(horas) ?? []), w]);
  }
  const tramos = [...semana].map(([horas, ws]) => {
    const hs = horas.split(',').filter(Boolean);
    const cuando = ws.length === 7 ? 'todos los días' : lista(ws.map((w) => PLURAL[w]!));
    return hs.length === 0 ? cuando : `${cuando} ${hs.length === 1 && !CON_FUNCION.has(category) ? 'desde' : 'a'} las ${lista(hs.map(hora))} h`;
  });
  return `${mayuscula(tramos.join('; '))}. Confirmá en la fuente por feriados.`;
}

/** «Inicio: 8 de mayo de 2027» → 2027-05-08: cuándo abre según el texto. null si no lo dice con día. */
function inicioEnTexto(t: string): string | null {
  const m = /\bInicio[^:.]{0,25}:\s*(\d{1,2}) de ([a-z]+) de (\d{4})/i.exec(t);
  const mes = m ? MESES.indexOf(m[2]!.toLowerCase()) + 1 : 0;
  return m && mes > 0 ? `${m[3]}-${String(mes).padStart(2, '0')}-${m[1]!.padStart(2, '0')}` : null;
}

const TARIFA = /\$\s?\d/;
const GRATIS = /\bgratuit[ao]s?\b|\bgratis\b|sin costo|entrada libre|libre y gratuita/i;

export function importLinda(json: string, today: string): LecturaAgenda {
  const crudo = (JSON.parse(json) as { events?: unknown }).events;
  if (!Array.isArray(crudo)) throw new Error('cambió el formato de la página: el listado no trae actividades');
  const eventos = crudo as LindaEvento[];
  const textos = eventos.map((e) => texto(e.componentes));
  const sala = (e: LindaEvento) => texto(e.ubicacion?.titulo ?? '');
  // Museos que publican tarifa en alguna ficha: ahí «sin costo» sin más explicación no alcanza para decir gratis.
  const conTarifa = new Set(eventos.filter((e, i) => sala(e) && TARIFA.test(textos[i]!)).map((e) => titleKey(sala(e))));
  // Tres «Mercados Navideños» en tres plazas son tres planes: el título repetido lleva el lugar.
  const veces = new Map<string, number>();
  for (const e of eventos) {
    const k = titleKey(tituloLinda(e.title ?? '', sala(e)));
    veces.set(k, (veces.get(k) ?? 0) + 1);
  }
  const events: AgendaEvent[] = [];
  const rejected: LecturaAgenda['report']['rejected'] = [];
  for (const [i, e] of eventos.entries()) {
    const t = textos[i]!;
    const venue = sala(e);
    const propio = tituloLinda(e.title ?? '', venue);
    const title = venue && (veces.get(titleKey(propio)) ?? 0) > 1 ? `${propio}: ${venue}` : propio;
    const no = (reason: string) => rejected.push({ title: title || '(sin título)', reason });
    if (!e.slug || !/^[a-z0-9-]+$/.test(e.slug) || !title) { no('sin título o ficha'); continue; }
    if (LINDA_EXCLUIDAS[e.slug]) { no(LINDA_EXCLUIDAS[e.slug]!); continue; }
    if (!venue) { no('sin lugar'); continue; }
    const lat = Number(e.ubicacion?.latitud) || null;
    const lng = Number(e.ubicacion?.longitud) || null;
    const conPunto = lat !== null && lng !== null;
    if (conPunto && !(lat >= BBOX.latMin && lat <= BBOX.latMax && lng >= BBOX.lngMin && lng <= BBOX.lngMax)) { no('fuera de CABA (coordenadas)'); continue; }
    const abre = inicioEnTexto(t);
    const porDia = new Map<string, string[]>();
    const fechas = e.fechasDelEvento?.length ? e.fechasDelEvento : [e.fechaInicio, e.fechaFin];
    for (const f of fechas) {
      const l = local(f);
      if (!l || (abre && l.dia < abre)) continue;
      const horas = porDia.get(l.dia) ?? [];
      if (!horas.includes(l.hora)) porDia.set(l.dia, [...horas, l.hora].sort());
    }
    if (porDia.size === 0) { no('sin fecha legible'); continue; }
    if ([...porDia.keys()].every((d) => d < today)) { no('ya terminó'); continue; }
    const temporada = porDia.size > MAX_DIAS;
    // Con pocas fechas, las que ya pasaron no se muestran.
    if (!temporada) for (const d of [...porDia.keys()]) if (d < today) porDia.delete(d);
    const dias = [...porDia.keys()].sort();
    const start = dias[0]!;
    const end = dias[dias.length - 1]!;
    const semana = diasDeSemana(dias);
    const tarifa = TARIFA.test(t);
    const gratis = e.acceso === 'sin_costo' && !tarifa && (GRATIS.test(t) || !conTarifa.has(titleKey(venue)));
    const slugBarrio = e.barrio ?? '';
    const barrio = BARRIOS[slugBarrio] ?? slugBarrio.split('_').map(mayuscula).join(' ');
    const description = texto(e.description);
    const category = categoriaLinda(e.etiquetas ?? [], title, end > addDays(start, 14));
    const event: AgendaEvent = {
      id: `linda-${hashId(e.drupalId ?? e.slug)}`,
      title,
      description: TARIFA.test(description) ? '' : description.slice(0, 400),
      category,
      venue,
      address: direccionLinda(e.ubicacion?.direccion ?? e.direccion ?? ''),
      barrio: zoneOfBarrio(barrio) ? barrio : '',
      lat: conPunto ? Number(lat.toFixed(5)) : null,
      lng: conPunto ? Number(lng.toFixed(5)) : null,
      free: gratis ? true : null,
      ...(tarifa || e.acceso === 'con_entrada_paga' ? { pago: true as const } : {}),
      start,
      end,
      ...(!temporada && dias.length > 1 ? { days: dias } : {}),
      ...(temporada && semana.length < 7 ? { weekdays: semana } : {}),
      schedule: horarioLinda(porDia, category),
      sourceUrl: `${LINDA_FICHA}${e.slug}`,
      sourceName: LINDA_NAME,
      sourceLicense: LINDA_LICENSE,
      fetchedAt: today,
    };
    const errors = validateEvent(event);
    if (errors.length > 0) no(errors.join('; '));
    else events.push(event);
  }
  return { events, report: { totalInSource: eventos.length, accepted: events.length, rejected } };
}

/** Palabras comparables, sin la «s» final («Mercados Navideños» y «Mercado navideño»). */
const palabras = (s: string) => titleKey(s).split(' ').filter(Boolean).map((p) => p.replace(/s$/, ''));
const dentro = (a: readonly string[], b: readonly string[]) => a.length > 0 && a.every((p) => b.includes(p));
const contenidas = (a: string, b: string) => dentro(palabras(a), palabras(b)) || dentro(palabras(b), palabras(a));
const cerca = (a: AgendaEvent, b: AgendaEvent) =>
  a.lat !== null && b.lat !== null && a.lng !== null && b.lng !== null && Math.abs(a.lat - b.lat) < 0.0015 && Math.abs(a.lng - b.lng) < 0.0015;
const VACIAS = new Set(['ciclo', 'taller', 'visita', 'guiada', 'para', 'casa', 'cultura', 'museo', 'centro', 'cultural', 'espacio', 'infantil']);
/** ¿Comparten al menos la mitad de las palabras con peso (y dos o más) del título más corto? */
function parecidos(a: string, b: string): boolean {
  const [x, y] = [a, b].map((s) => [...new Set(palabras(s).filter((p) => p.length > 3 && !VACIAS.has(p)))]) as [string[], string[]];
  const comunes = x.filter((p) => y.includes(p)).length;
  return comunes >= 2 && comunes >= Math.min(x.length, y.length) / 2;
}
const DIA_MS = 86_400_000;
const dura = (e: AgendaEvent) => (fromIso(e.end).getTime() - fromIso(e.start).getTime()) / DIA_MS;

/**
 * ¿`otro` ya cubre este plan de LINDA? Fechas que se tocan, una copia que dura tanto como la de LINDA y:
 * - la misma ficha de LINDA como fuente (la cargó un curador); o
 * - el mismo lugar y un título dentro del otro (acá sí valen los cortos: «U2», «Rush», «Reik»); o
 * - el mismo lugar, las dos de pocos días, y títulos que comparten lo principal.
 * Dos muestras largas pueden empezar en fechas distintas (LINDA corre el inicio); una charla de un día no tapa a la
 * muestra ni al revés.
 */
export function yaCubierto(linda: AgendaEvent, otro: AgendaEvent): boolean {
  if (linda.start > otro.end || otro.start > linda.end || otro.end < addDays(linda.end, -7)) return false;
  if (linda.sourceUrl === otro.sourceUrl) return true;
  const inicios = Math.abs(fromIso(linda.start).getTime() - fromIso(otro.start).getTime()) / DIA_MS;
  if (inicios > 7 && !(dura(linda) >= 7 && dura(otro) >= 7)) return false;
  if (!cerca(linda, otro) && !contenidas(linda.venue, otro.venue)) return false;
  return contenidas(linda.title, otro.title) || (dura(linda) <= 7 && dura(otro) <= 7 && parecidos(linda.title, otro.title));
}

/** Lo de LINDA que nadie más tiene, con la fecha de inicio que ya se había leído (si no, cambiaría todos los días). */
export function soloLoQueFalta(leidos: readonly AgendaEvent[], guardados: readonly AgendaEvent[], otros: readonly AgendaEvent[]): AgendaEvent[] {
  const ajenos = otros.filter((o) => !o.id.startsWith('linda-'));
  return leidos
    .filter((l) => !ajenos.some((o) => yaCubierto(l, o)))
    .map((l) => {
      const previo = guardados.find((g) => g.sourceUrl === l.sourceUrl && g.id.startsWith('linda-'));
      return previo && !l.days && l.start !== l.end && previo.start < l.start && previo.end >= l.start ? { ...l, start: previo.start } : l;
    });
}
