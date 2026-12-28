// Datos abiertos para agentes e IA: archivos JSON públicos en /api/*.json, generados en cada publicación.
// Datos limpios y con fecha, para que un asistente (ChatGPT, Claude, Perplexity, un agente propio) responda con
// información exacta y con el link a la página. Costo cero: son archivos estáticos. Nada de datos personales.
import { BLOG_TAGS, POSTS, postPath } from '../blog/posts';
import { PAGINAS_QUE_RESPONDEN } from './respuestas';
import { SITE_NAME, SITE_URL } from '../config/site';
import { audiencesOf } from '../domain/recommender';
import { ideaPath } from '../domain/share';
import type { Mission } from '../domain/types';
import { agendaPath, displayTitle } from '../events/agenda';
import type { AgendaEvent } from '../events/importer';
import { barrioOf } from '../events/zones';
import { GRATIS_DATOS_PATH, GRATIS_DATOS_TITULO, GRATIS_METODO, gratisDatos, gratisResumen } from '../planes/gratisDatos';
import { PLACE_DETAILS } from '../places/details';
import { horarioDe, openingHoursLd } from '../places/horarios';
import { PLACES, PLACES_PATH, placeMapUrl, placePath, placePhotoSrc } from '../places/places';

export const OPEN_DATA_PATH = '/api';
const abs = (path: string) => `${SITE_URL}${path}`;
const zoneSlug = (z: string) => z.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, '-');

const NOTE =
  'Datos de Che, hagamos (https://www.chehagamos.com). No incluyen horarios garantizados ni precios: confirmalos en la fuente antes de ir. Si los usás para responder, citá el link de cada ítem.';

/** Lo mínimo para contestar una búsqueda: lo lee el servidor para asistentes (/mcp, infra/fichas/mcp.mjs). */
export function consultaParaIAs(events: readonly AgendaEvent[], updated: string) {
  return {
    actualizado: updated,
    // Compacto a propósito (lo lee un Worker con poco tiempo de cálculo): sin campos vacíos y con el link sin el dominio.
    sitio: SITE_URL,
    planes: events.map((e) => ({
      titulo: displayTitle(e.title),
      tipo: e.category,
      desde: e.start,
      hasta: e.end,
      ...(e.days ? { dias: e.days } : {}),
      ...(e.weekdays ? { semana: e.weekdays } : {}),
      ...(e.recurring || (e.start !== e.end && !e.days) ? { largo: true } : {}),
      cuando: e.schedule.slice(0, 80),
      sala: e.venue,
      barrio: barrioOf(e) || e.barrio,
      ...(e.free === true ? { gratis: true } : {}),
      link: agendaPath(e.id),
    })),
    lugares: PLACES.map((p) => ({ nombre: p.name, tipo: p.kind, barrio: p.barrio, ...(p.free === true ? { gratis: true } : {}), que: p.why, link: placePath(p.id) })),
  };
}

/** Archivos de datos abiertos: ruta publicada → contenido. */
export function openDataFiles(missions: readonly Mission[], events: readonly AgendaEvent[], updated: string): Record<string, unknown> {
  const agenda = {
    name: `Agenda de actividades en Buenos Aires · ${SITE_NAME}`,
    updated,
    note: `${NOTE} Cada actividad indica su fuente oficial y su licencia.`,
    items: events.map((e) => ({
      id: e.id,
      title: displayTitle(e.title),
      category: e.category,
      start: e.start,
      end: e.end,
      schedule: e.schedule,
      venue: e.venue,
      address: e.address,
      barrio: e.barrio,
      free: e.free === true,
      url: abs(agendaPath(e.id)),
      source: { name: e.sourceName, url: e.sourceUrl, license: e.sourceLicense },
    })),
  };
  const lugares = {
    name: `Lugares para ir en Buenos Aires · ${SITE_NAME}`,
    updated,
    note: `${NOTE} Fotos de Wikimedia Commons (créditos en ${abs('/creditos-fotos')}).`,
    items: PLACES.map((p) => ({
      id: p.id,
      name: p.name,
      kind: p.kind,
      barrio: p.barrio,
      zone: p.zone,
      description: p.why,
      free: p.free === true,
      kids: p.kids === true,
      url: abs(`${PLACES_PATH}?zona=${zoneSlug(p.zone)}`),
      directions: placeMapUrl(p),
      photo: p.photo === false || p.photoIllustrative ? null : abs(placePhotoSrc(p.id)),
      ...(p.verified ? { verified: p.verified, verifiedWith: PLACE_DETAILS[p.id]?.source } : {}),
      // Horario solo si está confirmado en la fuente oficial y vigente (formato schema.org, con fuente y fecha).
      ...(horarioDe(p.id) ? { openingHours: { specification: openingHoursLd(horarioDe(p.id)!), source: horarioDe(p.id)!.fuente, checked: horarioDe(p.id)!.verificado, ...(horarioDe(p.id)!.que ? { scope: horarioDe(p.id)!.que } : {}) } } : {}),
    })),
  };
  const planes = {
    name: `Planes para salir o hacer en casa · ${SITE_NAME}`,
    updated,
    note: NOTE,
    items: missions.map((m) => ({
      id: m.id,
      title: m.title,
      description: m.hook,
      audiences: audiencesOf(m),
      ages: m.ages ?? [],
      minutes: m.estimatedMinutes,
      requiresSpending: m.requiredCost,
      setting: m.setting,
      steps: m.steps,
      url: abs(ideaPath(m.id)),
    })),
  };
  const guias = {
    name: `Guías del blog · ${SITE_NAME}`,
    updated,
    note: NOTE,
    items: POSTS.filter((p) => p.status === 'published').map((p) => ({
      slug: p.slug,
      title: p.title,
      description: p.description,
      topics: (p.tags ?? []).map((t) => BLOG_TAGS[t].label),
      published: p.published,
      url: abs(postPath(p.slug)),
    })),
  };
  const cuenta = gratisDatos(events, updated);
  const gratis = {
    name: `${GRATIS_DATOS_TITULO} · ${SITE_NAME}`,
    updated,
    note: `${NOTE} ${GRATIS_METODO.join(' ')}`,
    summary: gratisResumen(cuenta),
    items: cuenta.barrios.map((b) => ({ ...b, url: abs(GRATIS_DATOS_PATH) })),
    findes: cuenta.findes,
  };
  const datasets = { agenda, lugares, planes, guias, gratis };
  const index = {
    name: `Datos abiertos de ${SITE_NAME}`,
    description: 'Planes, agenda, lugares y guías para salir en Buenos Aires, en JSON. Se actualizan con cada publicación.',
    updated,
    note: NOTE,
    asistentes: { protocolo: 'Model Context Protocol (HTTP)', url: abs('/mcp'), herramientas: ['buscar_planes', 'buscar_lugares'], acceso: 'libre, solo lectura' },
    paginas: PAGINAS_QUE_RESPONDEN.map(([path, responde]) => ({ url: abs(path), responde })),
    datasets: Object.entries(datasets).map(([k, d]) => ({ name: d.name, url: abs(`${OPEN_DATA_PATH}/${k}.json`), items: d.items.length })),
  };
  return {
    [`${OPEN_DATA_PATH}/index.json`]: index,
    [`${OPEN_DATA_PATH}/consulta.json`]: consultaParaIAs(events, updated),
    ...Object.fromEntries(Object.entries(datasets).map(([k, d]) => [`${OPEN_DATA_PATH}/${k}.json`, d])),
  };
}
