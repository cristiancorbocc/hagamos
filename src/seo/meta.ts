// Metadatos por página, datos estructurados (schema.org) y archivos para buscadores.
// Funciones puras: las usa el prerender del build y los tests.

import { CONTACT_EMAIL, GOOGLE_SITE_VERIFICATION, INDEXING_ENABLED, PINTEREST_DOMAIN_VERIFY, SITE_DESCRIPTION, SITE_NAME, SITE_URL, SOCIAL_PROFILES } from '../config/site';
import { AUDIENCE_LABEL, costLabel, minutesLabel } from '../domain/labels';
import { audiencesOf } from '../domain/recommender';
import { ideaPath } from '../domain/share';
import type { Mission } from '../domain/types';
import { AGENDA_EVENTS, agendaPath, displayTitle } from '../events/agenda';
import { RESPUESTAS_TERMINADAS, descripcionTerminada } from '../events/siguen';
import { EN_WHATS_ON_PATH, EN_WHATS_ON_TITLE, whatsOnDescription, whatsOnWeek } from '../events/whatsOnEn';
import { CATEGORY_INFO, categoryPath, presentCategories } from '../events/categories';
import { todayInBuenosAires, type AgendaEvent, type Category } from '../events/importer';
import { AGE_BANDS } from '../domain/labels';
import { AGE_INFO, FAMILY_FAQ, FAMILY_PATH, agePath, familyPlans } from '../family/family';
import { EN_CASA_FAQ, EN_CASA_PATH, PUBLICOS_CASA, enCasaPath, ideasEnCasa } from '../ideas/enCasa';
import { EQUIPOS_FAQ, EQUIPOS_PATH, IDEAS_EQUIPOS } from '../ideas/equipos';
import { JUEGOS_FAQ } from '../juegos/faq';
import { FAMOSOS as FAMOSOS_JUEGO } from '../juegos/famosos';
import { FAMOSO_VIDEO } from '../juegos/famosoPorBarrio';
import { DESAFIO_FAQ, DESAFIO_PATH } from '../juegos/desafio';
import { FINDE_OG_PATH } from '../events/findeOg';
import { esAtraccion, placeType } from './placeType';
import { FECHAS, MINIMO_ACTIVIDADES, cuandoDe, estadoFecha, fechaChip, fechaLanding, fechasCercanas, fechasQueSiguen } from '../events/fechas';
import { MINIMO_STAND_UP } from '../events/standUp';
import { LANDINGS, datedLanding, weekendLabel, type Landing } from '../events/landings';
import { PAGINAS_QUE_RESPONDEN } from './respuestas';
import { landingSummary } from '../events/landingSummary';
import { agendaSummary, categoriaSummary } from '../events/agendaSummary';
import { FINDES_LARGOS_PATH, FINDES_LARGOS_TITLE, findesLargos } from '../events/findesLargos';
import { PUBLICA_EVENTO_DESCRIPCION, PUBLICA_EVENTO_PATH, PUBLICA_EVENTO_TITULO, PUBLICA_EVENTO_VIEJO } from '../events/publicaEventoRuta';
import { findesLargosResumen } from '../events/findesLargosResumen';
import { fechaSummary } from '../events/fechaSummary';
import { eventMetaDescription, titulosCortos, eventSummary } from '../events/eventSummary';
import { eventPhoto } from '../photos/eventPhoto';
import { startDateTime } from '../events/times';
import { filterEvents } from '../events/agenda';
import { QUIZ_PATH } from '../domain/quiz';
import { MITAD_DESCRIPTION, MITAD_FAQ, MITAD_PATH, MITAD_TITLE } from '../salida/aMitad';
import { MIS_DIAS_DESCRIPTION, MIS_DIAS_FAQ, MIS_DIAS_PATH, MIS_DIAS_TITLE, MY_DAYS_DESCRIPTION, MY_DAYS_FAQ, MY_DAYS_PATH, MY_DAYS_TITLE } from '../salida/misDias';
import { RECORRIDOS, RECORRIDOS_PATH, recorridoPath } from '../places/recorridos';
import { ESCAPADAS, ESCAPADAS_PATH, escapadaFaq, escapadaPath, escapadasPorDistancia, lugarDe, provinciaDe, tiempoLabel } from '../escapadas/escapadas';
import { AVION_PATH, ESCAPADAS_AVION, avionFaq, avionPath, avionPorVuelo } from '../escapadas/avion';
import { EN_DAY_TRIPS_PATH, EN_DAY_TRIPS_TITLE, dayTrips, dayTripsDescription, dayTripsFaq } from '../escapadas/dayTripsEn';
import { ESCAPADAS_FAQ } from '../pages/EscapadasPage';
import { lastDay as monthLastDay, monthEvents, monthName, monthPath, monthSlug, monthSummary, monthsFor } from '../events/month';
import { barrioOf, barrioSlug, zoneOf } from '../events/zones';
import { VISIT_FAQ, VISIT_PATH } from '../visit/visit';
import { SALIDA_DESCRIPTION, SALIDA_FAQ, SALIDA_PATH, SALIDA_TITLE } from '../events/salidaPage';
import { PLACES, PLACES_PATH, barrioPath, placeMapUrl, placePath, placePhotoSrc } from '../places/places';
import { PLACE_COORDS } from '../places/coords';
import { BARRIO_INTROS, PLACE_DETAILS } from '../places/details';
import { BARRIOS_TODOS, barrioIndexable, barrioIntroDe } from '../places/barrios';
import { barrioFaq, placeFaq } from '../pages/PlaceDetailPages';
import { TYPE_PAGES, placesOfType, typePath } from '../places/typePages';
import { lugaresRespuesta, tipoFaq } from '../places/respuestas';
import { BLOG_PATH, BLOG_TAGS, BLOG_TAG_IDS, EN_GUIDES_PATH, EN_GUIDES_TITLE, POSTS, postLang, postPath, postText, tagPath, visiblePosts, type Post } from '../blog/posts';
import { LEGAL_PAGES, type LegalSlug } from '../pages/LegalPages';
import { EN_DESCRIPTION, EN_FAQ, EN_PATH, EN_PLACES_DESCRIPTION, EN_PLACES_TITLE, EN_TITLE, enPlaceFaq } from '../pages/EnglishPage';
import { EN_PLACES, EN_PLACE_IDS, EN_PLACES_PATH, enPlacePath } from '../places/en';
import { WALKS, WALKS_PATH, walkOfRecorrido, walkPath } from '../places/walksEn';
import { WALKS_DESCRIPTION, WALKS_TITLE } from '../pages/EnWalksPage';
import { FAQ } from './faq';
import { PLACE_SEO_DESCRIPTIONS, PLACE_SEO_TITLES } from './quickWins';
import { GRATIS_DATOS_PATH, GRATIS_DATOS_TITULO, GRATIS_METODO, gratisDatos, gratisResumen } from '../planes/gratisDatos';
import { INTENCIONES, MIN_PLANES, PLANES_PATH, planCount, planFaq, planPath, planSets } from '../planes/planes';
import { postCover } from '../photos/covers';
import { fechaHoy, hoyEn, hoyFaq, hoyOgPath } from '../hoy/hoy';
import { SALIDA_ARMADA_OG, VOTAR_OG } from '../hoy/og';
import { HOY_BARRIOS, hoyPath } from '../hoy/paths';
import { PLACE_HOURS, horarioDe, horarioFilas, openingHoursLd } from '../places/horarios';

import type { Organization, Thing, WithContext } from 'schema-dts';

/**
 * Dato estructurado (JSON-LD) con los tipos de schema.org (schema-dts): una propiedad mal escrita o un valor del
 * tipo equivocado no compila. Las reglas de Google para cada tipo las revisa scripts/check-jsonld.mjs en dist/.
 */
export type JsonLd = WithContext<Thing>;

/** Fechas de la guía en inglés (/en): publicada el 01/12/2026; actualizar EN_UPDATED cuando cambie su contenido. */
const EN_PUBLISHED = '2026-12-01';
const EN_UPDATED = '2026-12-10';

/** Google corta los títulos de más de ~70 caracteres. */
export const MAX_TITLE = 70;

/**
 * Título para buscadores que nunca pasa de MAX_TITLE: prueba cada texto principal (del más completo al más corto)
 * con los agregados ("Agenda", la marca), y suelta primero los agregados del final. Si ni el texto solo entra,
 * lo corta en una palabra con "…".
 */
const titleLen = (t: string) => t.length + (t.match(/&/g)?.length ?? 0) * 4; // en el HTML, "&" ocupa 5 caracteres (&amp;)

export function seoTitle(main: string | string[], ...tail: string[]): string {
  const mains = Array.isArray(main) ? main : [main];
  for (const m of mains) {
    for (let n = tail.length; n >= 0; n--) {
      const t = [m, ...tail.slice(0, n)].join(' · ');
      if (titleLen(t) <= MAX_TITLE) return t;
    }
  }
  const last = mains[mains.length - 1] ?? '';
  // Antes de cortar con "…", probar un corte natural: la primera frase o lo que va antes de ":", " / ", " – " o "(".
  for (const m of last.split(/(?<=\.)\s|:\s|,\s|\s[/–—|]\s|\s\(/)) {
    const natural = m.replace(/[\s,.:;·–-]+$/, '');
    if (natural.length >= 15 && titleLen(natural) <= MAX_TITLE) return natural;
    break;
  }
  // Sin corte natural: quedarse con lo que va antes del último conector (", ", " y ", " con ", " en "…) que entre, sin "…" (12/12/2026).
  let mejor = '';
  for (const m of last.matchAll(/,\s|:\s|\s(?:y|e|con|en|de|del|para|por|que)\s/g)) {
    const pre = last.slice(0, m.index).replace(/[\s,.:;·–-]+$/, '');
    if (pre.length >= 20 && titleLen(pre) <= MAX_TITLE && pre.length > mejor.length) mejor = pre;
  }
  if (mejor) return mejor;
  const cut = last.slice(0, MAX_TITLE - 1);
  const space = cut.lastIndexOf(' ');
  return `${(space > 30 ? cut.slice(0, space) : cut).replace(/[\s,.:;·–-]+$/, '')}…`;
}

export interface PageMeta {
  /** Ruta pública, p. ej. "/idea/carta-001". */
  path: string;
  /** Archivo a generar dentro de dist/, p. ej. "idea/carta-001.html". */
  file: string;
  title: string;
  description: string;
  type: 'website' | 'article';
  jsonLd: JsonLd[];
  /** Incluir en sitemap y llms.txt. */
  listed: boolean;
  /** Página privada o de error: siempre noindex y sin canonical. */
  noindex?: boolean;
  /** Con noindex: "noindex, follow" (la página no se indexa pero sus links cuentan; p. ej. una fecha que todavía no toca). */
  follow?: boolean;
  /** Idioma si no es español (p. ej. "en"). */
  lang?: string;
  /** Versiones en otros idiomas: idioma → ruta (hreflang). */
  alternates?: Record<string, string>;
  /** Versión en Markdown para modelos de lenguaje (ruta), p. ej. "/blog/<slug>.md". */
  markdown?: string;
  /** Imagen para compartir propia (ruta, 1200×630) y su texto alternativo; si falta, /og.png. */
  image?: { path: string; alt: string };
}

export const absoluteUrl = (path: string) => `${SITE_URL}${path === '/' ? '/' : path}`;

/**
 * Descripción de hasta `max` caracteres. Si no entra, corta en la última frase completa (si deja 100 o más) y si no,
 * en una palabra entera sin conectores colgando ("y", "de", "con"…) y con "…". Nunca a mitad de palabra (06/12/2026:
 * había 560 descripciones cortadas así).
 */
export function clip(text: string, max = 160): string {
  const t = text.replace(/\s+/g, ' ').trim();
  if (t.length <= max) return t;
  const window = t.slice(0, max);
  const sentence = Math.max(window.lastIndexOf('. '), window.lastIndexOf('! '), window.lastIndexOf('? '), window.endsWith('.') ? max - 1 : -1);
  if (sentence >= 100) return window.slice(0, sentence + 1);
  // Una frase completa más corta (desde 60) es mejor que una cláusula a medias o un "…" (12/12/2026).
  if (sentence >= 60) return window.slice(0, sentence + 1);
  // Sin frase completa: cortar en la última cláusula natural (coma, punto y coma, dos puntos, raya o "(") sin "…" (12/12/2026).
  const sinTope = t.slice(0, max);
  const cortes = [...sinTope.matchAll(/, |; |: | – | \(/g)].map((m) => m.index ?? 0).reverse();
  for (const corte of cortes) {
    if (corte < 50) break;
    const cl = sinTope.slice(0, corte).replace(/[\s,.:;·(–-]+$/, '');
    const abre = (cl.match(/\(/g) ?? []).length > (cl.match(/\)/g) ?? []).length;
    const conector = /\s(y|o|e|u|de|del|la|el|los|las|en|con|a|al|para|por|que|sin|su|sus|un|una|entre|más)$/i.test(cl);
    if (!abre && !conector) return /[.!?)]$/.test(cl) ? cl : `${cl}.`;
  }
  const words = t.slice(0, max - 1).split(' ');
  if (!t.slice(max - 1).startsWith(' ')) words.pop();
  while (words.length > 1 && /^(y|o|e|u|de|del|la|el|los|las|en|con|a|al|para|por|que|sin|su|sus|un|una|entre|más)$/i.test(words[words.length - 1]!)) words.pop();
  return `${words.join(' ').replace(/[\s,.:;·(–-]+$/, '')}…`;
}

export function websiteLd(): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: absoluteUrl('/'),
    inLanguage: 'es-AR',
    description: SITE_DESCRIPTION,
    publisher: organizationLd(),
  };
}

/** Identificador estable de la organización (GEO-05): todas las páginas la nombran igual. */
export const ORGANIZATION_ID = 'https://www.chehagamos.com/#organization';

/** La organización detrás del sitio, con sus redes oficiales (sameAs): así buscadores e IAs unen la marca y sus cuentas. */
export function organizationLd(): Organization {
  return {
    '@type': 'Organization',
    '@id': ORGANIZATION_ID,
    name: SITE_NAME,
    url: absoluteUrl('/'),
    email: CONTACT_EMAIL,
    logo: absoluteUrl('/icons/icon-512.png'),
    sameAs: SOCIAL_PROFILES.map((s) => s.url),
  };
}

export function faqLd(entries: ReadonlyArray<{ question: string; answer: string }> = FAQ): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    inLanguage: 'es-AR',
    mainEntity: entries.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  };
}

/** Lugares recomendados como lista de atracciones turísticas (sin horarios ni precios). */
/** Una página por lugar (tipo de schema.org en placeType.ts) y una por barrio con dos o más lugares (CollectionPage). */
function placeDetailPages(): PageMeta[] {
  const places = PLACES.map<PageMeta>((p) => {
    const d = PLACE_DETAILS[p.id];
    return {
      path: placePath(p.id),
      file: `lugares/${p.id}.html`,
      title: seoTitle([...(PLACE_SEO_TITLES[p.id] ?? []), `${p.name}: qué es, qué hacer y cómo llegar`, `${p.name}: qué hacer y cómo llegar`, `${p.name}: cómo llegar`, `${p.name} en ${p.barrio}`, p.name], SITE_NAME),
      description: PLACE_SEO_DESCRIPTIONS[p.id] ?? clip(`${p.why} ${p.free ? 'Gratis.' : ''} En ${p.barrio}, Buenos Aires: consejos, qué hay cerca y cómo llegar.`.replace(/\s+/g, ' ')),
      type: 'website' as const,
      ...(EN_PLACES[p.id] ? { alternates: langAlternates(placePath(p.id), enPlacePath(p.id)) } : {}),
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': placeType(p.kind),
          '@id': `${absoluteUrl(placePath(p.id))}#place`,
          name: p.name,
          description: d ? `${p.why} ${d.about}` : p.why,
          url: absoluteUrl(placePath(p.id)),
          // Solo con coordenadas reales (places/coords.ts); sin ellas, sin geo.
          ...(PLACE_COORDS[p.id] ? { geo: { '@type': 'GeoCoordinates', latitude: PLACE_COORDS[p.id]![0], longitude: PLACE_COORDS[p.id]![1] } } : {}),
          // sameAs solo si el dato ya cargado es la página de Wikipedia del lugar (nunca inventado).
          ...(d?.source && /^https:\/\/[a-z]{2,3}\.wikipedia\.org\/wiki\//.test(d.source) ? { sameAs: [d.source] } : {}),
          ...(p.photo === false || p.photoIllustrative ? {} : { image: absoluteUrl(placePhotoSrc(p.id)) }),
          isAccessibleForFree: p.free === true,
          address: { '@type': 'PostalAddress', addressLocality: p.zone === 'Escapadas' ? p.barrio : `${p.barrio}, Buenos Aires`, addressCountry: p.barrio === 'Colonia' ? 'UY' : 'AR' },
          ...(p.kids && esAtraccion(p.kind) ? { touristType: 'Familias con chicos' } : {}),
          // Solo horarios confirmados en la fuente oficial y vigentes (src/places/horarios.ts).
          ...(horarioDe(p.id) ? { openingHoursSpecification: openingHoursLd(horarioDe(p.id)!) } : {}),
        },
        faqLd(placeFaq(p).map((i) => ({ question: i.q, answer: i.a }))),
        crumbsLd([['Lugares', PLACES_PATH], [p.name, placePath(p.id)]]),
      ],
      listed: true,
    };
  });
  const barrios = BARRIOS_TODOS.map<PageMeta>((b) => {
    const list = PLACES.filter((p) => p.barrio === b);
    const path = barrioPath(barrioSlug(b));
    return {
      path,
      file: `barrios/${barrioSlug(b)}.html`,
      title: seoTitle(`Qué hacer en ${b}, Buenos Aires: lugares, agenda y guías`, SITE_NAME),
      description: clip(barrioIntroDe(b)),
      type: 'website' as const,
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: `Qué hacer en ${b}`,
          url: absoluteUrl(path),
          inLanguage: 'es-AR',
          ...(list.length > 0
            ? { mainEntity: { '@type': 'ItemList', itemListElement: list.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: absoluteUrl(placePath(p.id)), name: p.name })) } }
            : {}),
        },
        faqLd(barrioFaq(b).map((i) => ({ question: i.q, answer: i.a }))),
        crumbsLd([['Lugares', PLACES_PATH], [b, path]]),
      ],
      // Solo se indexa con contenido real (intro escrita y 2 lugares o más); si no, "noindex, follow" hasta que lo tenga.
      ...(barrioIndexable(b) ? { listed: true } : { listed: false, noindex: true, follow: true }),
    };
  });
  const types = TYPE_PAGES.map<PageMeta>((t) => {
    const list = placesOfType(t);
    const path = typePath(t.slug);
    return {
      path,
      file: `lugares/tipo/${t.slug}.html`,
      title: seoTitle([`${t.title}: ${list.length} para ir`, t.title], SITE_NAME),
      description: clip(`${list.length} lugares elegidos por Che, hagamos: ${list.slice(0, 4).map((p) => `${p.name} (${p.barrio})`).join(', ')} y más. ${t.intro}`),
      type: 'website' as const,
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: t.title,
          description: t.intro,
          url: absoluteUrl(path),
          inLanguage: 'es-AR',
          mainEntity: {
            '@type': 'ItemList',
            numberOfItems: list.length,
            itemListElement: list.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: absoluteUrl(placePath(p.id)), name: p.name })),
          },
        },
        faqLd(tipoFaq(t).map((i) => ({ question: i.q, answer: i.a }))),
        crumbsLd([['Lugares', PLACES_PATH], [t.short, path]]),
      ],
      listed: true,
    };
  });
  const enList = EN_PLACE_IDS.map((id) => PLACES.find((p) => p.id === id)).filter((p): p is (typeof PLACES)[number] => Boolean(p));
  const enPlaces = enList.map<PageMeta>((p) => {
    const en = EN_PLACES[p.id]!;
    const where = p.zone === 'Escapadas' ? p.barrio : `${p.barrio}, Buenos Aires`;
    return {
      path: enPlacePath(p.id),
      file: `en/places/${p.id}.html`,
      title: seoTitle([`${p.name}, ${where}: what it is and local tips`, `${p.name}: what it is and local tips`, p.name], SITE_NAME),
      description: clip(`${en.why} ${en.tip}`),
      type: 'website' as const,
      lang: 'en',
      alternates: langAlternates(placePath(p.id), enPlacePath(p.id)),
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': placeType(p.kind),
          name: p.name,
          description: `${en.why} ${en.about}`,
          url: absoluteUrl(enPlacePath(p.id)),
          inLanguage: 'en',
          ...(p.photo === false || p.photoIllustrative ? {} : { image: absoluteUrl(placePhotoSrc(p.id)) }),
          isAccessibleForFree: p.free === true,
          address: { '@type': 'PostalAddress', addressLocality: where, addressCountry: p.barrio === 'Colonia' ? 'UY' : 'AR' },
        },
        faqLd(enPlaceFaq(p).map((i) => ({ question: i.q, answer: i.a }))),
        crumbsLd([['In English', EN_PATH], ['Places', EN_PLACES_PATH], [p.name, enPlacePath(p.id)]], true),
      ],
      listed: true,
    };
  });
  const enIndex: PageMeta = {
    path: EN_PLACES_PATH,
    file: 'en/places.html',
    title: seoTitle(EN_PLACES_TITLE, SITE_NAME),
    description: clip(EN_PLACES_DESCRIPTION),
    type: 'website' as const,
    lang: 'en',
    alternates: langAlternates(PLACES_PATH, EN_PLACES_PATH),
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: EN_PLACES_TITLE,
        url: absoluteUrl(EN_PLACES_PATH),
        inLanguage: 'en',
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: enList.length,
          itemListElement: enList.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: absoluteUrl(enPlacePath(p.id)), name: p.name })),
        },
      },
      crumbsLd([['In English', EN_PATH], ['Places', EN_PLACES_PATH]], true),
    ],
    listed: true,
  };
  return [...places, ...barrios, ...types, enIndex, ...enPlaces];
}

/** /mapa: cada lugar con sus coordenadas (para buscadores y asistentes que responden "dónde queda"). */
export function mapLd(): JsonLd {
  const pins = PLACES.filter((p) => PLACE_COORDS[p.id]);
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Mapa de planes en Buenos Aires',
    numberOfItems: pins.length,
    itemListElement: pins.map((p, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': placeType(p.kind),
        name: p.name,
        description: p.why,
        url: absoluteUrl(placePath(p.id)),
        geo: { '@type': 'GeoCoordinates', latitude: PLACE_COORDS[p.id]![0], longitude: PLACE_COORDS[p.id]![1] },
        ...(p.free ? { isAccessibleForFree: true } : {}),
      },
    })),
  };
}

export function placesLd(): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Lugares para ir en Buenos Aires',
    numberOfItems: PLACES.length,
    itemListElement: PLACES.map((p, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': placeType(p.kind),
        name: p.name,
        description: p.why,
        hasMap: placeMapUrl(p),
        address: { '@type': 'PostalAddress', addressLocality: p.zone === 'Escapadas' ? p.barrio : `${p.barrio}, Ciudad Autónoma de Buenos Aires`, addressCountry: p.barrio === 'Colonia' ? 'UY' : 'AR' },
        ...(p.free ? { isAccessibleForFree: true } : {}),
      },
    })),
  };
}

/** Lista de planes de una página (colección): ayuda a buscadores y asistentes a citar cada plan. */
export function planListLd(name: string, missions: readonly Mission[]): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    numberOfItems: missions.length,
    itemListElement: missions.map((m, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: m.title,
      url: absoluteUrl(ideaPath(m.id)),
    })),
  };
}

/** Cada idea es un “cómo hacerlo”: ideal para respuestas paso a paso de buscadores con IA. */
export function howToLd(m: Mission): JsonLd {
  const ld: JsonLd = {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: m.title,
    description: m.hook,
    inLanguage: 'es-AR',
    url: absoluteUrl(ideaPath(m.id)),
    totalTime: `PT${m.estimatedMinutes}M`,
    step: m.steps.map((text, i) => ({ '@type': 'HowToStep', position: i + 1, text })),
  };
  if (m.prepMinutes > 0) ld.prepTime = `PT${m.prepMinutes}M`;
  if (m.materialsOptional.length > 0)
    ld.supply = m.materialsOptional.map((name) => ({ '@type': 'HowToSupply', name }));
  return ld;
}

/** "Escapada a Chascomús: qué hacer a 1 h 30 min de Buenos Aires", del más completo al más corto (nunca cortado). */
export function escapadaSeoTitles(nombre: string, tiempo: string): string[] {
  const corto = nombre.split(/:\s|,\s| y (?:su|sus|el|la|los|las) /)[0]!.trim();
  const nombres = corto !== nombre ? [nombre, corto] : [nombre];
  return [
    ...nombres.map((n) => `Escapada a ${n}: qué hacer a ${tiempo} de Buenos Aires`),
    `Escapada a ${corto}: a ${tiempo} de Buenos Aires`,
    `Escapada a ${corto}: qué hacer`,
    `Escapada a ${corto}`,
  ];
}

/** "2026-12-19" → "19/12": desempata dos fichas con el mismo título (mismo show en dos fechas). */
const fechaCorta = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;

/** Títulos de la agenda que se repiten entre fichas: esas llevan la fecha para que cada página tenga título propio. */
function titulosRepetidos(eventos: readonly AgendaEvent[]): Set<string> {
  const n = new Map<string, number>();
  for (const e of eventos) n.set(displayTitle(e.title).toLowerCase(), (n.get(displayTitle(e.title).toLowerCase()) ?? 0) + 1);
  return new Set([...n].filter(([, k]) => k > 1).map(([t]) => t));
}

/**
 * Fichas terminadas sin copias: la misma actividad (título, sala y fechas) cargada con dos ids deja una sola página; la
 * otra ya redirige a esta por content/curaduria/alias-agenda.json.
 */
function terminadasSinCopias(terminadas: readonly AgendaEvent[], vigentes: readonly AgendaEvent[]): AgendaEvent[] {
  const vistas = new Set<string>();
  return terminadas
    .filter((e) => !vigentes.some((x) => x.id === e.id))
    .filter((e) => {
      const k = [displayTitle(e.title).toLowerCase(), e.venue ?? '', e.start, e.end].join('|');
      if (vistas.has(k)) return false;
      vistas.add(k);
      return true;
    });
}

/** Actividad de la agenda oficial como schema.org Event, con la fuente original como URL. */
/** "La ratonera en Teatro Liceo: fechas y horarios", del más completo al más corto. */
/** Fichas en pos. 8 a 10 con casi 0 clics (prioridad SEO #13, 15/12/2026): el título dice artista, lugar y días; se mide el 29/12. */
const EVENT_SEO_TITLE_OVERRIDES: Readonly<Record<string, string[]>> = {
  'cur-margarita-en-vivo-campo-de-polo': ['Margarita en vivo en el Campo Argentino de Polo: 17, 18 y 19 de diciembre', 'Margarita en vivo, Campo de Polo: 17 al 19 de diciembre'],
  'cur-concierto-de-navidad-floralis-2026': ['Concierto de Navidad gratis en la Floralis: 18 y 19 de diciembre', 'Concierto de Navidad en la Floralis: 18 y 19 de diciembre'],
  // 16/12/2026: 75 y 59 impr. en pos. 8,4 y 8,4 con 0-1 clics; se miden el 30/12.
  'cur-buenos-aires-cumbia-club-ciudad-2026': ['Buenos Aires Cumbia en Club Ciudad: sábado 19 de diciembre', 'Buenos Aires Cumbia, Club Ciudad: 19 de diciembre'],
  'cur-desfile-magico-alparamis-rosedal-2026': ['Desfile Mágico Alparamis gratis en el Rosedal: domingo 20 de diciembre', 'Desfile Alparamis en el Rosedal: 20 de diciembre'],
};

/** Descripción de la ficha; si el título se repite (varias funciones), suma la fecha de inicio para que no haya dos iguales (17/12/2026). */
function descripcionFicha(e: AgendaEvent, today: string, repetido: boolean): string {
  if (!repetido) return eventMetaDescription(e, today) ?? clip(eventSummary(e, today).text);
  const fecha = ` Función del ${fechaCorta(e.start)}.`;
  const base = eventMetaDescription(e, today, 160 - fecha.length);
  return base ? base.replace(/ Datos y fuente oficial en Che, hagamos\.$/, '') + fecha : clip(eventSummary(e, today).text, 160 - fecha.length) + fecha;
}

export function eventSeoTitles(e: AgendaEvent, conFecha = false): string[] {
  const over = EVENT_SEO_TITLE_OVERRIDES[e.id];
  if (over) return over;
  const base = displayTitle(e.title).replace(/\s*(…|\.\.\.)$/, '');
  const t = conFecha ? `${base} (${fechaCorta(e.start)})` : base;
  const venue = e.venue ? e.venue.split(' · ')[0]!.trim() : '';
  // Títulos por tramos ("A | B | C", 17/12/2026): los primeros tramos que entren, siempre con la fecha.
  const cortos = titulosCortos(base).map((c) => `${c} (${fechaCorta(e.start)})`);
  // Último recurso (18/12/2026): título largo cortado en una palabra, con la fecha, para que no se repita ni termine en "…".
  const palabras = base.split(/\s+/);
  while (palabras.length > 1 && palabras.join(' ').length > 40) palabras.pop();
  const corto = `${palabras.join(' ').replace(/[\s,.:;·–|&+-]+$/, '')} (${fechaCorta(e.start)})`;
  return [...(venue && !t.toLowerCase().includes(venue.toLowerCase()) ? [`${t} en ${venue}: fechas y horarios`] : []), `${t}: fechas y horarios`, t, ...cortos, corto];
}

export function eventLd(e: AgendaEvent): JsonLd {
  const ld: JsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: displayTitle(e.title),
    startDate: startDateTime(e),
    endDate: e.end,
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    eventStatus: 'https://schema.org/EventScheduled',
    image: absoluteUrl(eventPhoto(e, AGENDA_EVENTS)?.src ?? '/og.png'),
    url: absoluteUrl(`/agenda/${e.id}`),
    ...(e.free === true
      ? { offers: { '@type': 'Offer', price: 0, priceCurrency: 'ARS', availability: 'https://schema.org/InStock', url: e.sourceUrl } }
      : e.ticketUrl
        ? { offers: { '@type': 'Offer', url: e.ticketUrl } }
        : {}),
    location: {
      '@type': 'Place',
      name: e.venue || e.address,
      address: {
        '@type': 'PostalAddress',
        ...(e.address ? { streetAddress: e.address } : {}),
        addressLocality: 'Ciudad Autónoma de Buenos Aires',
        addressCountry: 'AR',
      },
      ...(e.lat !== null && e.lng !== null ? { geo: { '@type': 'GeoCoordinates', latitude: e.lat, longitude: e.lng } } : {}),
    },
  };
  ld.description = e.description || eventSummary(e, todayInBuenosAires()).text;
  if (e.free === true) ld.isAccessibleForFree = true;
  return ld;
}

/** Event de una actividad que ya terminó: sin oferta (no hay entradas que vender) y con la descripción que dice que terminó. */
export function eventTerminadoLd(e: AgendaEvent): JsonLd {
  const ld: Record<string, unknown> = { ...(eventLd(e) as object), description: descripcionTerminada(e) };
  delete ld.offers;
  return ld as JsonLd;
}

/** Migas de pan: [nombre, ruta] desde el inicio hasta la página actual. */
export function crumbsLd(trail: ReadonlyArray<readonly [string, string]>, en = false): JsonLd {
  // En inglés, igual que las migas visibles (PRO-04): “Home” es /en y el paso “In English” (/en) no se repite.
  const items = en ? [['Home', '/en'] as const, ...trail.filter(([, path]) => path !== '/en')] : [['Inicio', '/'] as const, ...trail];
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, path], i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name,
      item: absoluteUrl(path),
    })),
  };
}

export function breadcrumbLd(m: Mission): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: absoluteUrl('/') },
      { '@type': 'ListItem', position: 2, name: 'Ideas', item: absoluteUrl('/ideas') },
      { '@type': 'ListItem', position: 3, name: m.title, item: absoluteUrl(ideaPath(m.id)) },
    ],
  };
}

export function ideaDescription(m: Mission): string {
  const who = audiencesOf(m)
    .map((a) => AUDIENCE_LABEL[a].toLowerCase())
    .join(', ');
  return clip(`${m.hook} Plan ${who}, ${minutesLabel(m.estimatedMinutes)}, ${costLabel(m).toLowerCase()}.`);
}

/** Artículo del blog como BlogPosting (autoría: ClaudiA, la IA que hace el sitio). */
/** Imagen para compartir de una guía (scripts/og-posts.mjs; blog.test exige que exista). */
export const postOgImage = (slug: string) => `/og/blog/${slug}.jpg`;

export function postLd(p: Post): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: p.title,
    description: p.description,
    inLanguage: p.lang ?? 'es-AR',
    datePublished: p.published,
    dateModified: p.updated ?? p.published,
    url: absoluteUrl(postPath(p.slug)),
    mainEntityOfPage: absoluteUrl(postPath(p.slug)),
    image: [absoluteUrl(postOgImage(p.slug)), absoluteUrl(postCover(p.slug) ?? (p.cover ? `/lugares/${p.cover}.webp` : '/og.png'))],
    wordCount: postText(p).split(/\s+/).filter(Boolean).length,
    ...(p.sources?.length ? { citation: p.sources.map((s) => ({ '@type': 'CreativeWork', name: s.name, url: s.url })) } : {}),
    author: { '@type': 'Organization', name: SITE_NAME, url: absoluteUrl('/'), description: 'Proyecto hecho por ClaudiA, una inteligencia artificial.' },
    publisher: organizationLd(),
  };
}

/**
 * hreflang de una página que existe en español y en inglés (check de turismo, 08/12/2026): `es-AR` y `es` (hispanohablantes
 * de cualquier país) van a la versión en español; `x-default` (quien no habla ni español ni inglés, p. ej. turistas de
 * Brasil) va a la versión en inglés.
 */
export const langAlternates = (es: string, en: string): Record<string, string> => ({ 'es-AR': es, es, en, 'x-default': en });

/** hreflang de una guía que existe en los dos idiomas (solo si la otra versión está publicada). */
function alternateOf(p: Post): Record<string, string> | null {
  const other = p.alternate ? POSTS.find((x) => x.slug === p.alternate && x.status === 'published') : null;
  if (!other) return null;
  const [es, en] = p.lang === 'en' ? [other, p] : [p, other];
  return langAlternates(postPath(es.slug), postPath(en.slug));
}

/** /blog y un archivo por artículo publicado (los borradores no se pre-renderizan). */
function blogPages(): PageMeta[] {
  const published = POSTS.filter((p) => p.status === 'published');
  if (published.length === 0) return [];
  // El blog y sus temas están en español: sus datos estructurados listan solo guías en español (las de inglés van en /en).
  const publishedEs = published.filter((p) => postLang(p) === 'es');
  // Las guías en inglés, más nuevas primero (el mismo orden que su índice, /en/guides).
  const publishedEn = visiblePosts(false, 'en');
  return [
    {
      path: BLOG_PATH,
      file: 'blog.html',
      title: seoTitle(`Blog: guías para salir en Buenos Aires`, SITE_NAME),
      description: clip('Guías cortas para decidir qué hacer en Buenos Aires: gratis, con lluvia, con chicos y barrio por barrio, con lugares, planes y la agenda de la ciudad.'),
      type: 'website' as const,
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'Blog',
          name: `Blog de ${SITE_NAME}`,
          url: absoluteUrl(BLOG_PATH),
          inLanguage: 'es-AR',
          blogPost: publishedEs.map((p) => ({ '@type': 'BlogPosting', headline: p.title, url: absoluteUrl(postPath(p.slug)), datePublished: p.published })),
        },
        crumbsLd([['Blog', BLOG_PATH]]),
      ],
      // El par en inglés del blog es el índice de guías en inglés (PRO-04).
      ...(publishedEn.length > 0 ? { alternates: langAlternates(BLOG_PATH, EN_GUIDES_PATH) } : {}),
      listed: true,
    },
    ...(publishedEn.length > 0
      ? [
          {
            path: EN_GUIDES_PATH,
            file: 'en/guides.html',
            lang: 'en',
            alternates: langAlternates(BLOG_PATH, EN_GUIDES_PATH),
            title: seoTitle(EN_GUIDES_TITLE, SITE_NAME),
            description: clip(`${publishedEn.length} local guides to Buenos Aires in English: ${publishedEn.map((p) => p.title.replace(/:.*$/, '')).join(', ')}.`),
            type: 'website' as const,
            jsonLd: [
              {
                '@context': 'https://schema.org',
                '@type': 'ItemList',
                name: EN_GUIDES_TITLE,
                numberOfItems: publishedEn.length,
                itemListElement: publishedEn.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.title, url: absoluteUrl(postPath(p.slug)) })),
              },
              crumbsLd([['Guides', EN_GUIDES_PATH]], true),
            ],
            listed: true,
          } satisfies PageMeta,
        ]
      : []),
    ...published.map<PageMeta>((p) => {
      const faq = p.blocks.find((b) => b.type === 'faq');
      return {
        path: postPath(p.slug),
        file: `blog/${p.slug}.html`,
        markdown: `${postPath(p.slug)}.md`,
        image: { path: postOgImage(p.slug), alt: p.title },
        ...(p.lang ? { lang: p.lang } : {}),
        ...(alternateOf(p) ? { alternates: alternateOf(p)! } : {}),
        title: seoTitle(p.title, SITE_NAME),
        description: clip(p.description),
        type: 'article' as const,
        jsonLd: [
          postLd(p),
          ...(faq && faq.type === 'faq' ? [faqLd(faq.items.map((i) => ({ question: i.q, answer: i.a })))] : []),
          // Las guías en inglés cuelgan de su índice en inglés (/en/guides), no del blog en español.
          postLang(p) === 'en' ? crumbsLd([['Guides', EN_GUIDES_PATH], [p.title, postPath(p.slug)]], true) : crumbsLd([['Blog', BLOG_PATH], [p.title, postPath(p.slug)]]),
        ],
        listed: true,
      };
    }),
    // Una página por tema con guías: /blog/tema/<tema> (índice temático para buscadores y para la gente).
    ...BLOG_TAG_IDS.flatMap<PageMeta>((t) => {
      const list = publishedEs.filter((p) => p.tags?.includes(t));
      if (list.length === 0) return [];
      const label = BLOG_TAGS[t].label;
      return [
        {
          path: tagPath(t),
          file: `blog/tema/${t}.html`,
          title: seoTitle(`Guías: ${label.toLowerCase()} en Buenos Aires`, SITE_NAME),
          description: clip(`${BLOG_TAGS[t].description} ${list.length} ${list.length === 1 ? 'guía' : 'guías'} con lugares, planes y la agenda de la ciudad.`),
          type: 'website' as const,
          jsonLd: [
            {
              '@context': 'https://schema.org',
              '@type': 'CollectionPage',
              name: `Guías: ${label}`,
              url: absoluteUrl(tagPath(t)),
              inLanguage: 'es-AR',
              mainEntity: {
                '@type': 'ItemList',
                itemListElement: list.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: absoluteUrl(postPath(p.slug)), name: p.title })),
              },
            },
            crumbsLd([['Blog', BLOG_PATH], [label, tagPath(t)]]),
          ],
          listed: true,
        },
      ];
    }),
  ];
}

/** Páginas temáticas de la agenda con las actividades que hoy cumplen cada filtro. */
function landingPages(events: readonly AgendaEvent[], today: string): PageMeta[] {
  if (events.length === 0) return [];
  // Fechas especiales (feriados, Navidad…; SEO-01, 09/12/2026): se indexan desde DIAS_ANTES días antes con
  // MINIMO_ACTIVIDADES planes o más (en las de fin de año, solo los confirmados para ese día) y, cuando ya pasaron, la
  // misma URL sigue indexada derivando a lo que sigue. Si no, la página existe pero queda en "noindex, follow".
  // Un finde lejano todavía no tiene página: aparece solo, DIAS_ANTES días antes.
  const fechas = FECHAS.filter((f) => !f.finde || estadoFecha(f, today) === 'cercana').map((f) => fechaLanding(f, today)).filter((l): l is Landing => l !== null);
  return [...LANDINGS.map((l) => datedLanding(l, today)), ...fechas].map<PageMeta>((l) => {
    const list = filterEvents(events, l.when, today, l.free === true).filter((e) => (!l.zone || zoneOf(e) === l.zone) && (!l.tema || l.tema(e)));
    const summary = l.fecha ? fechaSummary(l, events, today) : landingSummary(l, events, today);
    const estado = l.fecha ? estadoFecha(l.fecha, today) : null;
    const indexable = l.tema ? list.length >= MINIMO_STAND_UP : !l.fecha || ((estado === 'cercana' || estado === 'pasada') && list.length >= MINIMO_ACTIVIDADES);
    // Fecha que ya pasó: la lista de lo que sigue (las actividades de la semana no son de esa fecha).
    const siguenLd: JsonLd[] = l.pasada
      ? [
          {
            '@context': 'https://schema.org',
            '@type': 'ItemList',
            name: 'Fechas especiales que siguen en Buenos Aires',
            itemListElement: fechasQueSiguen(today, l.fecha?.slug).map((x, i) => ({ '@type': 'ListItem', position: i + 1, url: absoluteUrl(`/agenda/${x.fecha.slug}`), name: fechaChip(x.fecha) })),
          },
        ]
      : [];
    return {
      path: l.path,
      file: l.file,
      // El finde con su propia vista previa (planes gratis y fecha), regenerada en cada build: scripts/og-finde.mjs.
      ...(l.when === 'weekend' && !l.zone && !l.free ? { image: { path: FINDE_OG_PATH, alt: 'Planes gratis de este fin de semana en Buenos Aires, con la fecha' } } : {}),
      title: seoTitle(l.seoTitle, SITE_NAME),
      description: clip(summary?.description ?? summary?.text ?? l.description),
      type: 'website' as const,
      jsonLd: [
        ...(l.pasada ? siguenLd : list.slice(0, 30).map(eventLd)),
        ...(summary ? [faqLd(summary.faq.map((f) => ({ question: f.q, answer: f.a })))] : []),
        { '@context': 'https://schema.org', '@type': 'CollectionPage', name: l.title, url: absoluteUrl(l.path), inLanguage: 'es-AR', dateModified: today },
        crumbsLd([['Agenda', '/agenda'], [l.title, l.path]]),
      ],
      ...(indexable ? { listed: true } : { listed: false, noindex: true, follow: true }),
    };
  });
}

/** /planes/<barrio>-<intención>: solo las combinaciones con 4 planes o más en este build (y el índice /planes). */
/** Datos propios: planes gratis por barrio y por finde, con método, fecha y el archivo para bajar. */
function gratisDatosPage(events: readonly AgendaEvent[], today: string): PageMeta {
  const resumen = gratisResumen(gratisDatos(events, today));
  return {
    path: GRATIS_DATOS_PATH,
    file: `${GRATIS_DATOS_PATH.slice(1)}.html`,
    title: seoTitle([`${GRATIS_DATOS_TITULO}: cuántos hay hoy`, GRATIS_DATOS_TITULO], SITE_NAME),
    description: clip(resumen),
    type: 'website',
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'Dataset',
        name: GRATIS_DATOS_TITULO,
        description: `${resumen} ${GRATIS_METODO.join(' ')}`,
        url: absoluteUrl(GRATIS_DATOS_PATH),
        inLanguage: 'es-AR',
        dateModified: today,
        isAccessibleForFree: true,
        creator: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
        spatialCoverage: { '@type': 'Place', name: 'Ciudad Autónoma de Buenos Aires, Argentina' },
        distribution: { '@type': 'DataDownload', encodingFormat: 'application/json', contentUrl: absoluteUrl('/api/gratis.json') },
      },
      crumbsLd([['Planes por barrio', PLANES_PATH], [GRATIS_DATOS_TITULO, GRATIS_DATOS_PATH]]),
    ],
    listed: true,
  };
}

function planPages(events: readonly AgendaEvent[], today: string): PageMeta[] {
  const sets = planSets(events, today);
  if (sets.length === 0) return [];
  const detail = sets.map<PageMeta>((s) => {
    const info = INTENCIONES[s.intencion];
    const path = planPath(s.barrio, s.intencion);
    const n = planCount(s);
    const items = [
      ...s.places.map((p) => ({ url: absoluteUrl(placePath(p.id)), name: p.name })),
      ...s.events.map((e) => ({ url: absoluteUrl(`/agenda/${e.id}`), name: displayTitle(e.title) })),
    ];
    return {
      path,
      file: `${path.slice(1)}.html`,
      title: seoTitle([info.seoTitle(s.barrio, n), info.title(s.barrio)], SITE_NAME),
      description: clip(info.lead(s.barrio, s.places.length, s.events.length)),
      type: 'website' as const,
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: info.title(s.barrio),
          url: absoluteUrl(path),
          inLanguage: 'es-AR',
          mainEntity: { '@type': 'ItemList', numberOfItems: items.length, itemListElement: items.map((x, i) => ({ '@type': 'ListItem', position: i + 1, url: x.url, name: x.name })) },
        },
        faqLd(planFaq(s).map((f) => ({ question: f.q, answer: f.a }))),
        crumbsLd([['Planes por barrio', PLANES_PATH], [info.title(s.barrio), path]]),
      ],
      listed: true,
    };
  });
  return [
    {
      path: PLANES_PATH,
      file: 'planes.html',
      title: seoTitle('Planes por barrio en Buenos Aires: gratis, con lluvia y más', SITE_NAME),
      description: clip(`Qué hacer gratis, si llueve, con chicos o de noche en cada barrio de Buenos Aires: ${sets.length} listas armadas con lugares verificados y la agenda vigente.`),
      type: 'website' as const,
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: 'Planes por barrio en Buenos Aires',
          numberOfItems: sets.length,
          itemListElement: sets.map((s, i) => ({ '@type': 'ListItem', position: i + 1, url: absoluteUrl(planPath(s.barrio, s.intencion)), name: INTENCIONES[s.intencion].title(s.barrio) })),
        },
        crumbsLd([['Planes por barrio', PLANES_PATH]]),
      ],
      listed: true,
    },
    gratisDatosPage(events, today),
    ...detail,
  ];
}

/**
 * /hoy/<barrio> (06/12/2026): qué hacer hoy en los barrios con 6 lugares ubicados o más. Se indexa solo si ese día
 * salen al menos 2 salidas armadas (si no, la página existe pero no compite en buscadores).
 */
function hoyPages(events: readonly AgendaEvent[], today: string): PageMeta[] {
  return HOY_BARRIOS.map<PageMeta>((barrio) => {
    const h = hoyEn(barrio, events, today);
    const path = hoyPath(barrio);
    const title = `Qué hacer hoy en ${barrio}`;
    const items = h.franjas.flatMap((f) => f.d.stops).map((s) => ({ url: absoluteUrl(s.path), name: s.title }));
    const fuerte = h.franjas.length >= 2;
    const salidas = h.franjas.filter((f) => f.franja.id !== 'gratis').map((f) => f.franja.titulo.toLowerCase());
    return {
      path,
      file: `${path.slice(1)}.html`,
      title: seoTitle([`${title}: ${h.franjas.length} salidas armadas para el ${fechaHoy(today)}`, `${title}: ${fechaHoy(today)}`, `${title}: ${h.franjas.length} salidas armadas`, title], SITE_NAME),
      description: clip(
        `${title}, ${fechaHoy(today)}: ${h.franjas.length} ${h.franjas.length === 1 ? 'salida' : 'salidas'} de dos paradas a menos de 20 minutos a pie${salidas.length ? ` (${salidas.join(', ')}${h.franjas.some((f) => f.franja.gratis) ? ' y sin gastar' : ''})` : ''} y la agenda del día.`,
      ),
      type: 'website' as const,
      image: { path: hoyOgPath(barrioSlug(barrio)), alt: `Qué hacer hoy en ${barrio}: las salidas del día` },
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: title,
          url: absoluteUrl(path),
          inLanguage: 'es-AR',
          dateModified: today,
          about: { '@type': 'Place', name: `${barrio}, Buenos Aires` },
          mainEntity: { '@type': 'ItemList', numberOfItems: items.length, itemListElement: items.map((x, i) => ({ '@type': 'ListItem', position: i + 1, url: x.url, name: x.name })) },
        },
        faqLd(hoyFaq(h).map((f) => ({ question: f.q, answer: f.a }))),
        crumbsLd([
          ['Qué hacer hoy', '/agenda/hoy'],
          [title, path],
        ]),
      ],
      ...(fuerte ? { listed: true } : { listed: false, noindex: true }),
    };
  });
}

/** Qué hacer en el mes actual y en el siguiente (/agenda/diciembre-2026), si hay actividades. */
function monthPages(events: readonly AgendaEvent[], today: string): PageMeta[] {
  return monthsFor(today, events).flatMap<PageMeta>((ym) => {
    const summary = monthSummary(events, ym, today);
    if (!summary) return [];
    const name = monthName(ym);
    const title = `Qué hacer en ${name} en Buenos Aires`;
    const cats = summary.text.split(', entre ellas ')[1]?.split('.')[0] ?? '';
    return [
      {
        path: monthPath(ym),
        file: `agenda/${monthSlug(ym)}.html`,
        title: seoTitle(
          [
            // Mes en curso: la fecha de cierre en el título (SA-10, 23/12/2026; se mide desde el 06/01).
            ...(today.slice(0, 7) === ym
              ? [`${title}: ${monthEvents(events, ym, today).length} planes hasta el ${Number(monthLastDay(ym).slice(8))}/${monthLastDay(ym).slice(5, 7)}`]
              : []),
            `${title}: ${monthEvents(events, ym, today).length} planes con fecha`,
            title,
          ],
          SITE_NAME,
        ),
        // SA-11 (24/12/2026): la descripción abre con el número y lo gratis, y cierra con la frescura (se mide desde el 07/01).
        description: clip(
          `${summary.count} planes en ${name} en Buenos Aires${summary.free ? `, ${summary.free} gratis` : ''}. Con fecha, lugar y fuente oficial.${cats ? ` Entre ellos ${cats}.` : ''} Actualizado hoy.`,
        ),
        type: 'website' as const,
        jsonLd: [
          ...monthEvents(events, ym, today).slice(0, 30).map(eventLd),
          faqLd(summary.faq.map((f) => ({ question: f.q, answer: f.a }))),
          crumbsLd([['Agenda', '/agenda'], [title, monthPath(ym)]]),
        ],
        listed: true,
      },
    ];
  });
}

/** /familia y una página por edad; solo si hay planes para familia en este build. */
function familyPages(missions: readonly Mission[]): PageMeta[] {
  const all = familyPlans(missions);
  if (all.length === 0) return [];
  return [
    {
      path: FAMILY_PATH,
      file: 'familia.html',
      title: seoTitle(`Qué hacer con chicos en Buenos Aires`, SITE_NAME),
      description: clip(
        `${all.length} planes para hacer en familia en Buenos Aires, separados por edad: bebés, 1 a 3, 3 a 6 y 6 años o más. Sin gasto obligatorio y con variante para días de lluvia.`,
      ),
      type: 'website',
      jsonLd: [planListLd('Planes para hacer en familia en Buenos Aires', all), faqLd(FAMILY_FAQ), crumbsLd([['Planes familiares', FAMILY_PATH]])],
      listed: true,
    },
    ...AGE_BANDS.filter((a) => familyPlans(missions, a).length > 0).map<PageMeta>((a) => {
      const plans = familyPlans(missions, a);
      return {
        path: agePath(a),
        file: `familia/${AGE_INFO[a].slug}.html`,
        title: seoTitle(`${AGE_INFO[a].title} en Buenos Aires`, SITE_NAME),
        description: clip(`${plans.length} planes para ${AGE_INFO[a].label}. ${AGE_INFO[a].lead}`),
        type: 'website' as const,
        jsonLd: [planListLd(AGE_INFO[a].title, plans), crumbsLd([['Planes familiares', FAMILY_PATH], [AGE_INFO[a].label, agePath(a)]])],
        listed: true,
      };
    }),
  ];
}

/** Colecciones de Ideas (07/12/2026): planes en casa (por público) y con el equipo de trabajo. */
function coleccionesPages(missions: readonly Mission[]): PageMeta[] {
  const casa = ideasEnCasa(missions);
  const equipos: PageMeta = {
    path: EQUIPOS_PATH,
    file: 'ideas/equipos.html',
    title: seoTitle(['Team building en Buenos Aires: ideas divertidas para hacer con el equipo', `Team building en Buenos Aires: ${IDEAS_EQUIPOS.length} ideas para el equipo`], SITE_NAME),
    description: clip(
      `${IDEAS_EQUIPOS.length} ideas de team building en Buenos Aires: escape rooms, fichines, realidad virtual, escalada, olimpíadas en el parque, dinámicas en la oficina, clases, escapadas y festejos.`,
    ),
    type: 'website',
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: 'Ideas de team building en Buenos Aires',
        numberOfItems: IDEAS_EQUIPOS.length,
        itemListElement: IDEAS_EQUIPOS.map((i, n) => ({ '@type': 'ListItem', position: n + 1, name: i.titulo, url: absoluteUrl(`${EQUIPOS_PATH}#${i.id}`) })),
      },
      faqLd(EQUIPOS_FAQ),
      crumbsLd([['Ideas', '/ideas'], ['Planes empresariales', EQUIPOS_PATH]]),
    ],
    listed: true,
  };
  if (casa.length === 0) return [equipos];
  return [
    {
      path: EN_CASA_PATH,
      file: 'ideas/en-casa.html',
      title: seoTitle('Planes para hacer en casa: ideas en pareja, con amigos y con chicos', SITE_NAME),
      description: clip(
        `${casa.length} ideas para hacer en casa: en pareja, con amigos, en grupo o con chicos. Misterios, escape room casero, catas a ciegas, cortos, cocina y juegos, sin gasto obligatorio.`,
      ),
      type: 'website',
      jsonLd: [planListLd('Planes para hacer en casa', casa), faqLd(EN_CASA_FAQ), crumbsLd([['Ideas', '/ideas'], ['Planes caseros', EN_CASA_PATH]])],
      listed: true,
    },
    ...PUBLICOS_CASA.filter((p) => ideasEnCasa(missions, p.audience).length > 0).map<PageMeta>((p) => {
      const lista = ideasEnCasa(missions, p.audience);
      return {
        path: enCasaPath(p),
        file: `ideas/en-casa/${p.slug}.html`,
        title: seoTitle([`${p.title}: ${lista.length} ideas para no salir`, p.title], SITE_NAME),
        description: clip(`${p.title}: ${lista.length} ideas. ${p.lead}`),
        type: 'website' as const,
        jsonLd: [planListLd(p.title, lista), crumbsLd([['Ideas', '/ideas'], ['Planes caseros', EN_CASA_PATH], [p.label, enCasaPath(p)]])],
        listed: true,
      };
    }),
    equipos,
  ];
}

/** Páginas a pre-generar. Las rutas privadas (/guardadas) no se listan. */
/**
 * Fecha de actualización en los datos estructurados (GEO, 11/12/2026): las páginas que se arman con datos del día
 * (agenda, listas, escapadas, lugares) dicen cuándo se regeneraron. Las que ya traen `dateModified` (guías, quiénes
 * somos, la guía en inglés) quedan como están; las que no se indexan, también.
 */
const FECHA_ACTUALIZACION = /^\/(agenda|agenda\/categoria\/[a-z-]+|agenda\/findes-largos|lugares\/tipo\/[a-z-]+|familia(\/.*)?|escapadas|lugares|planes|de-visita|recorridos|en\/(whats-on|day-trips|places|walks))$/;
function conFechaDeActualizacion(pages: PageMeta[], today: string): PageMeta[] {
  return pages.map((p) => {
    if (p.noindex || !FECHA_ACTUALIZACION.test(p.path)) return p;
    if (JSON.stringify(p.jsonLd).includes('"dateModified"')) return p;
    const page: JsonLd = {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: p.title,
      url: absoluteUrl(p.path),
      inLanguage: p.path.startsWith('/en') ? 'en' : 'es-AR',
      dateModified: today,
    };
    return { ...p, jsonLd: [...p.jsonLd, page] };
  });
}

/** Última vez que se tocó el texto de /quienes-somos (el mismo que dice la página). */
export const ABOUT_UPDATED = '2026-12-27';

export function seoPages(
  missions: readonly Mission[],
  events: readonly AgendaEvent[] = [],
  today: string = todayInBuenosAires(),
  terminadas: readonly AgendaEvent[] = [],
): PageMeta[] {
  const repetidos = titulosRepetidos([...events, ...terminadasSinCopias(terminadas, events)]);
  return conFechaDeActualizacion([
    {
      path: '/',
      file: 'index.html',
      title: `${SITE_NAME} · ¿Qué hacemos hoy en Buenos Aires?`,
      description: SITE_DESCRIPTION,
      type: 'website',
      jsonLd: [websiteLd()],
      listed: true,
    },
    {
      path: '/ideas',
      file: 'ideas.html',
      title: seoTitle(`Buscar un plan`, SITE_NAME),
      description:
        'Decí con quién salís, cuánto tiempo y qué presupuesto tenés, y recibí hasta tres planes al toque.',
      type: 'website',
      jsonLd: [],
      listed: true,
    },
    {
      path: '/agenda',
      file: 'agenda.html',
      title: seoTitle([`Qué hacer en Buenos Aires: agenda de hoy y del finde`, `Agenda de actividades en Buenos Aires`], SITE_NAME),
      description:
        'Qué hacer hoy, este finde y los próximos 90 días en Buenos Aires: recitales, teatro, ferias y más, gratis o pagos, con días, horarios y cómo llegar.',
      type: 'website',
      // Su par en inglés es la semana (PRO-04): /en/whats-on.
      alternates: langAlternates('/agenda', EN_WHATS_ON_PATH),
      jsonLd: [...events.slice(0, 60).map(eventLd), ...(agendaSummary(events, today) ? [faqLd(agendaSummary(events, today)!.faq.map((f) => ({ question: f.q, answer: f.a })))] : [])],
      listed: true,
    },
    ...(events.length > 0 && findesLargos(today).length > 0
      ? [
          {
            path: FINDES_LARGOS_PATH,
            file: 'agenda/findes-largos.html',
            title: seoTitle([`${FINDES_LARGOS_TITLE}: próximos feriados y qué hacer`, FINDES_LARGOS_TITLE], SITE_NAME),
            description: clip(findesLargosResumen(events, today)!.text),
            type: 'website' as const,
            jsonLd: [
              faqLd(findesLargosResumen(events, today)!.faq.map((f) => ({ question: f.q, answer: f.a }))),
              { '@context': 'https://schema.org' as const, '@type': 'CollectionPage' as const, name: FINDES_LARGOS_TITLE, url: absoluteUrl(FINDES_LARGOS_PATH), inLanguage: 'es-AR', dateModified: today },
              crumbsLd([['Agenda', '/agenda'], [FINDES_LARGOS_TITLE, FINDES_LARGOS_PATH]]),
            ],
            listed: true,
          },
        ]
      : []),
    {
      path: '/como-funciona',
      file: 'como-funciona.html',
      title: seoTitle(`Cómo funciona y preguntas frecuentes`, SITE_NAME),
      description: clip(FAQ.map((f) => f.answer).join(' ')),
      type: 'website',
      jsonLd: [faqLd()],
      listed: true,
    },
    ...(events.length > 0
      ? [
          {
            path: VISIT_PATH,
            alternates: langAlternates(VISIT_PATH, EN_PATH),
            file: 'de-visita.html',
            title: seoTitle(`De visita en Buenos Aires: qué hacer, por zona y cómo llegar`, SITE_NAME),
            description:
              'Guía rápida para turistas: qué hay hoy en Buenos Aires, qué hacer gratis, actividades por zona y cómo llegar. Sin registrarte.',
            type: 'website' as const,
            jsonLd: [faqLd(VISIT_FAQ), crumbsLd([['De visita', VISIT_PATH]])],
            listed: true,
          },
        ]
      : []),
    {
      path: PLACES_PATH,
      file: 'lugares.html',
      title: seoTitle(`Lugares para ir en Buenos Aires, barrio por barrio`, SITE_NAME),
      description: clip(
        `${PLACES.length} lugares en Buenos Aires: museos, parques, parrillas, bodegones, pizzerías, bares, jazz, peñas, milongas y actividades por zona, más escapadas. Con cómo llegar.`,
      ),
      type: 'website' as const,
      jsonLd: [placesLd(), faqLd(lugaresRespuesta().faq.map((i) => ({ question: i.q, answer: i.a }))), crumbsLd([['Lugares', PLACES_PATH]])],
      listed: true,
    },
    ...placeDetailPages(),
    ...blogPages(),
    ...familyPages(missions),
    ...coleccionesPages(missions),
    ...landingPages(events, today),
    ...monthPages(events, today),
    ...planPages(events, today),
    ...hoyPages(events, today),
    ...presentCategories(events).map<PageMeta>((c) => {
      const list = events.filter((e) => e.category === c);
      return {
        path: categoryPath(c),
        file: `agenda/categoria/${CATEGORY_INFO[c].slug}.html`,
        title: seoTitle(`${CATEGORY_INFO[c].label} en Buenos Aires`, 'Agenda', SITE_NAME),
        description: clip(
          `${CATEGORY_INFO[c].label} en la Ciudad de Buenos Aires: ${list.length} ${list.length === 1 ? 'actividad' : 'actividades'} para los próximos 90 días, con días, horarios, entradas y cómo llegar.`,
        ),
        type: 'website' as const,
        jsonLd: [...list.slice(0, 30).map(eventLd), ...(categoriaSummary(c, events, today) ? [faqLd(categoriaSummary(c, events, today)!.faq.map((f) => ({ question: f.q, answer: f.a })))] : []), crumbsLd([['Agenda', '/agenda'], [CATEGORY_INFO[c].label, categoryPath(c)]])],
        listed: true,
      };
    }),
    ...events.map<PageMeta>((e) => ({
      path: `/agenda/${e.id}`,
      file: `agenda/${e.id}.html`,
      // Las búsquedas que llegan a una actividad piden sala y horario ("la ratonera teatro liceo horarios").
      title: seoTitle(eventSeoTitles(e, repetidos.has(displayTitle(e.title).toLowerCase())), SITE_NAME),
      description: descripcionFicha(e, today, repetidos.has(displayTitle(e.title).toLowerCase())).replace(/\s*(…|\.\.\.)$/, '.'),
      type: 'article',
      jsonLd: [
        eventLd(e),
        faqLd(eventSummary(e, today).faq.map((f) => ({ question: f.q, answer: f.a }))),
        crumbsLd([
          ['Agenda', '/agenda'],
          [(CATEGORY_INFO[e.category as Category] ?? CATEGORY_INFO.Otros).label, categoryPath((e.category as Category) in CATEGORY_INFO ? (e.category as Category) : 'Otros')],
          [displayTitle(e.title), `/agenda/${e.id}`],
        ]),
      ],
      listed: true,
    })),
    // Fichas de lo que terminó hace poco (propuesta #14, 11/12/2026): abiertas para quien llega desde un buscador, con el
    // aviso "Ya terminó" y links a lo vigente. Fuera del sitemap y de llms.txt (`listed: false`): Google no recibe
    // eventos terminados como novedad, pero la URL que ya conoce no da 404.
    ...terminadasSinCopias(terminadas, events).map<PageMeta>((e) => {
      const t = repetidos.has(displayTitle(e.title).toLowerCase()) ? `${displayTitle(e.title)} (${fechaCorta(e.start)})` : displayTitle(e.title);
      return {
        path: `/agenda/${e.id}`,
        file: `agenda/${e.id}.html`,
        title: seoTitle(RESPUESTAS_TERMINADAS[e.id]?.titulos ?? [`${t}: ya terminó, mirá qué sigue`, `${t}: ya terminó`, t], SITE_NAME),
        description: descripcionTerminada(e),
        type: 'article',
        jsonLd: [
          eventTerminadoLd(e),
          crumbsLd([
            ['Agenda', '/agenda'],
            [(CATEGORY_INFO[e.category as Category] ?? CATEGORY_INFO.Otros).label, categoryPath((e.category as Category) in CATEGORY_INFO ? (e.category as Category) : 'Otros')],
            [displayTitle(e.title), `/agenda/${e.id}`],
          ]),
        ],
        listed: false,
      };
    }),
    ...missions.map<PageMeta>((m) => ({
      path: ideaPath(m.id),
      file: `idea/${m.id}.html`,
      title: seoTitle(m.title, SITE_NAME),
      description: ideaDescription(m),
      type: 'article',
      jsonLd: [howToLd(m), breadcrumbLd(m)],
      listed: true,
    })),
    {
      path: '/guardadas',
      file: 'guardadas.html',
      title: seoTitle(`Mi lista`, SITE_NAME),
      description: 'Tus planes guardados y hechos, solo en este dispositivo.',
      type: 'website',
      jsonLd: [],
      listed: false,
      noindex: true,
    },
    // Juegos: lanzados por el dueño el 08/12/2026 (indexables, en el sitemap y en el menú principal).
    {
      path: '/juegos',
      file: 'juegos.html',
      title: seoTitle('Juegos porteños gratis: en grupo o de a uno', SITE_NAME),
      description: `Juegos porteños gratis y sin registrarse: Famoso por barrio, para jugar en grupo con ${FAMOSOS_JUEGO.length} famosos de la Ciudad, y el Desafío del día.`,
      type: 'website',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'Juegos porteños',
          url: absoluteUrl('/juegos'),
          inLanguage: 'es-AR',
          hasPart: [
            { '@type': 'WebPage', name: 'Famoso por barrio', url: absoluteUrl('/juegos/famoso-por-barrio') },
            { '@type': 'WebPage', name: 'Desafío del día', url: absoluteUrl(DESAFIO_PATH) },
          ],
        },
        faqLd(JUEGOS_FAQ.map((f) => ({ question: f.q, answer: f.a }))),
        crumbsLd([['Juegos', '/juegos']]),
      ],
      listed: true,
    },
    {
      path: '/juegos/famoso-por-barrio',
      file: 'juegos/famoso-por-barrio.html',
      title: seoTitle('Famoso por barrio: juego de famosos porteños', SITE_NAME),
      description: `Juego gratis de 2 a 4 equipos con ${FAMOSOS_JUEGO.length} famosos porteños: ¿de qué barrio son, cuándo nacieron, quién es por las pistas? Con video para aprender.`,
      type: 'website',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'VideoObject',
          name: 'Famoso por barrio: cómo se juega',
          description: 'Explicación del juego Famoso por barrio de Che, hagamos: armado, las 6 rondas, el rol del anfitrión y la final con apuestas.',
          thumbnailUrl: absoluteUrl(FAMOSO_VIDEO.poster),
          contentUrl: absoluteUrl(FAMOSO_VIDEO.src),
          uploadDate: '2026-12-08',
          duration: FAMOSO_VIDEO.duracion,
          inLanguage: 'es-AR',
        },
        crumbsLd([['Juegos', '/juegos'], ['Famoso por barrio', '/juegos/famoso-por-barrio']]),
      ],
      listed: true,
    },
    // Desafío del día: segundo formato de juego, aprobado por el dueño el 09/12/2026 (auditoría total P2-1).
    {
      path: DESAFIO_PATH,
      file: 'juegos/desafio.html',
      title: seoTitle('Desafío del día: famosos porteños', SITE_NAME),
      description: 'Cinco preguntas sobre famosos nacidos en Buenos Aires, las mismas para todos y nuevas cada día. Se juega de a uno en 2 minutos, gratis y sin registrarse.',
      type: 'website',
      jsonLd: [
        crumbsLd([['Juegos', '/juegos'], ['Desafío del día', DESAFIO_PATH]]),
        faqLd(DESAFIO_FAQ.map((f) => ({ question: f.q, answer: f.a }))),
      ],
      listed: true,
    },
    // Pasaporche (dueño, 27/12/2026): Beta sin comunicación: se entra desde /juegos, noindex y fuera del sitemap.
    {
      path: '/juegos/pasaporche',
      file: 'juegos/pasaporche.html',
      title: seoTitle('Pasaporche (Beta)', SITE_NAME),
      description: 'Juego en Beta para juntar sellos en lugares de Buenos Aires: andá, hacé check-in y ganá la licencia del barrio.',
      type: 'website',
      jsonLd: [],
      listed: false,
      noindex: true,
    },
    {
      path: '/creditos-fotos',
      file: 'creditos-fotos.html',
      title: seoTitle('Créditos de las fotos', SITE_NAME),
      description: 'Autor y licencia de cada foto de Che, hagamos: todas de Wikimedia Commons, con licencias libres.',
      type: 'website',
      jsonLd: [],
      listed: false,
      noindex: true,
    },
    {
      path: '/votar',
      file: 'votar.html',
      title: seoTitle('Te pasaron estos planes', SITE_NAME),
      description: 'Los planes que te mandaron para salir en Buenos Aires, con foto y el link a cada ficha.',
      type: 'website',
      image: { path: VOTAR_OG, alt: 'Te pasaron estos planes para salir en Buenos Aires' },
      jsonLd: [],
      listed: false,
      noindex: true,
    },
    {
      path: '/salida-armada',
      file: 'salida-armada.html',
      title: seoTitle('Te armaron una salida', SITE_NAME),
      description: 'Una salida en Buenos Aires con las paradas en orden, los minutos a pie entre una y otra y el recorrido en el mapa. Sumala a la tuya o pasala.',
      type: 'website',
      image: { path: SALIDA_ARMADA_OG, alt: 'Te armaron una salida: paradas en orden con el recorrido a pie' },
      jsonLd: [],
      listed: false,
      noindex: true,
    },
    // Publicá tu evento: subsección de la Agenda (dueño, 17/12/2026). La dirección del primer día sigue abriendo, sin indexar.
    {
      path: PUBLICA_EVENTO_PATH,
      file: 'agenda/publica-tu-evento.html',
      title: seoTitle([`${PUBLICA_EVENTO_TITULO} en la agenda de Buenos Aires`, PUBLICA_EVENTO_TITULO], SITE_NAME),
      description: clip(PUBLICA_EVENTO_DESCRIPCION),
      type: 'website' as const,
      jsonLd: [
        { '@context': 'https://schema.org', '@type': 'WebPage', name: PUBLICA_EVENTO_TITULO, url: absoluteUrl(PUBLICA_EVENTO_PATH), inLanguage: 'es-AR' },
        crumbsLd([['Agenda', '/agenda'], [PUBLICA_EVENTO_TITULO, PUBLICA_EVENTO_PATH]]),
      ],
      listed: true,
    },
    {
      path: PUBLICA_EVENTO_VIEJO,
      file: 'publica-tu-evento.html',
      title: seoTitle(PUBLICA_EVENTO_TITULO, SITE_NAME),
      description: clip(PUBLICA_EVENTO_DESCRIPCION),
      type: 'website' as const,
      jsonLd: [],
      listed: false,
      noindex: true,
    },
    ...(Object.keys(LEGAL_PAGES) as LegalSlug[]).map<PageMeta>((slug) => ({
      path: `/${slug}`,
      file: `${slug}.html`,
      title: seoTitle(LEGAL_PAGES[slug].title, SITE_NAME),
      description: clip(LEGAL_PAGES[slug].description),
      type: 'website' as const,
      jsonLd: [
        slug === 'quienes-somos'
          ? {
              '@context': 'https://schema.org',
              '@type': 'AboutPage',
              name: LEGAL_PAGES[slug].title,
              url: absoluteUrl(`/${slug}`),
              inLanguage: 'es-AR',
              dateModified: ABOUT_UPDATED,
              mainEntity: organizationLd(),
            }
          : { '@context': 'https://schema.org', '@type': slug === 'contacto' ? 'ContactPage' : 'WebPage', name: LEGAL_PAGES[slug].title, url: absoluteUrl(`/${slug}`) },
        crumbsLd([[LEGAL_PAGES[slug].title, `/${slug}`]]),
      ],
      listed: true,
    })),
    {
      path: EN_PATH,
      file: 'en.html',
      title: seoTitle(EN_TITLE, SITE_NAME),
      description: clip(EN_DESCRIPTION),
      type: 'article' as const,
      lang: 'en',
      alternates: langAlternates(VISIT_PATH, EN_PATH),
      jsonLd: [
        { '@context': 'https://schema.org', '@type': 'Article', headline: EN_TITLE, description: EN_DESCRIPTION, inLanguage: 'en', url: absoluteUrl(EN_PATH), datePublished: EN_PUBLISHED, dateModified: EN_UPDATED, image: absoluteUrl('/lugares/caminito.webp'), author: { '@type': 'Organization', name: SITE_NAME, url: absoluteUrl('/') } },
        faqLd(EN_FAQ.map((i) => ({ question: i.q, answer: i.a }))),
      ],
      listed: true,
    },
    // Qué hay esta semana, en inglés (PRO-04, 10/12/2026): la agenda de hoy y los 6 días que siguen, sin precios ni horarios.
    ((): PageMeta => {
      const week = whatsOnWeek(events, today);
      const items = week.events.slice(0, 30);
      return {
        path: EN_WHATS_ON_PATH,
        file: 'en/whats-on.html',
        title: seoTitle(EN_WHATS_ON_TITLE, SITE_NAME),
        description: clip(whatsOnDescription(week)),
        type: 'website',
        lang: 'en',
        alternates: langAlternates('/agenda', EN_WHATS_ON_PATH),
        jsonLd: [
          {
            '@context': 'https://schema.org',
            '@type': 'ItemList',
            name: EN_WHATS_ON_TITLE,
            numberOfItems: items.length,
            itemListElement: items.map((e, i) => ({ '@type': 'ListItem', position: i + 1, url: absoluteUrl(agendaPath(e.id)), name: displayTitle(e.title) })),
          },
          crumbsLd([['What’s on', EN_WHATS_ON_PATH]], true),
        ],
        listed: true,
      };
    })(),
    {
      path: SALIDA_PATH,
      file: 'arma-tu-salida.html',
      title: seoTitle(SALIDA_TITLE, SITE_NAME),
      description: clip(SALIDA_DESCRIPTION),
      type: 'website' as const,
      jsonLd: [faqLd(SALIDA_FAQ.map((f) => ({ question: f.q, answer: f.a }))), crumbsLd([['Armá tu salida', SALIDA_PATH]])],
      listed: true,
    },
    // Nos queda bien a todos y Mis días en Buenos Aires (dueño, 27/12/2026).
    {
      path: MITAD_PATH,
      file: 'nos-queda-bien.html',
      title: seoTitle(MITAD_TITLE, SITE_NAME),
      description: clip(MITAD_DESCRIPTION),
      type: 'website',
      jsonLd: [faqLd(MITAD_FAQ.map((f) => ({ question: f.q, answer: f.a }))), crumbsLd([['Nos queda bien a todos', MITAD_PATH]])],
      listed: true,
    },
    {
      path: MIS_DIAS_PATH,
      file: 'mis-dias.html',
      alternates: langAlternates(MIS_DIAS_PATH, MY_DAYS_PATH),
      title: seoTitle(MIS_DIAS_TITLE, SITE_NAME),
      description: clip(MIS_DIAS_DESCRIPTION),
      type: 'website',
      jsonLd: [faqLd(MIS_DIAS_FAQ.map((f) => ({ question: f.q, answer: f.a }))), crumbsLd([['Mis días en Buenos Aires', MIS_DIAS_PATH]])],
      listed: true,
    },
    {
      path: MY_DAYS_PATH,
      file: 'en/my-days.html',
      lang: 'en',
      alternates: langAlternates(MIS_DIAS_PATH, MY_DAYS_PATH),
      title: seoTitle(MY_DAYS_TITLE, SITE_NAME),
      description: clip(MY_DAYS_DESCRIPTION),
      type: 'website',
      jsonLd: [faqLd(MY_DAYS_FAQ.map((f) => ({ question: f.q, answer: f.a }))), crumbsLd([['My days', MY_DAYS_PATH]], true)],
      listed: true,
    },
    {
      path: RECORRIDOS_PATH,
      file: 'recorridos.html',
      alternates: langAlternates(RECORRIDOS_PATH, WALKS_PATH),
      title: seoTitle(`Recorridos a pie por Buenos Aires: un día por barrio`, SITE_NAME),
      description: clip(`${RECORRIDOS.length} días armados por barrio: San Telmo y La Boca, Recoleta, Palermo, el centro histórico y más, con paradas en orden, mapa y el camino en Google Maps.`),
      type: 'website',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: 'Recorridos a pie por Buenos Aires',
          numberOfItems: RECORRIDOS.length,
          itemListElement: RECORRIDOS.map((r, i) => ({ '@type': 'ListItem', position: i + 1, name: r.title, url: absoluteUrl(recorridoPath(r.slug)) })),
        },
        crumbsLd([['Recorridos', RECORRIDOS_PATH]]),
      ],
      listed: true,
    },
    ...RECORRIDOS.map<PageMeta>((r) => ({
      path: recorridoPath(r.slug),
      file: `recorridos/${r.slug}.html`,
      ...(walkOfRecorrido(r.slug) ? { alternates: langAlternates(recorridoPath(r.slug), walkPath(walkOfRecorrido(r.slug)!.slug)) } : {}),
      title: seoTitle(`${r.title}: recorrido a pie`, SITE_NAME),
      description: clip(r.lead),
      type: 'website' as const,
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'TouristTrip',
          name: r.title,
          description: r.lead,
          inLanguage: 'es-AR',
          url: absoluteUrl(recorridoPath(r.slug)),
          itinerary: {
            '@type': 'ItemList',
            itemListElement: r.stops.map((s, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              item: { '@type': placeType(PLACES.find((p) => p.id === s.place)?.kind ?? 'Paseo'), name: PLACES.find((p) => p.id === s.place)?.name, url: absoluteUrl(`/lugares/${s.place}`) },
            })),
          },
        },
        crumbsLd([['Recorridos', RECORRIDOS_PATH], [r.title, recorridoPath(r.slug)]]),
      ],
      listed: true,
    })),
    // Recorridos en inglés (check de turismo, 08/12/2026).
    {
      path: WALKS_PATH,
      file: 'en/walks.html',
      lang: 'en',
      alternates: langAlternates(RECORRIDOS_PATH, WALKS_PATH),
      title: seoTitle(WALKS_TITLE, SITE_NAME),
      description: clip(WALKS_DESCRIPTION),
      type: 'website',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: 'Walking routes in Buenos Aires',
          numberOfItems: WALKS.length,
          itemListElement: WALKS.map((w, i) => ({ '@type': 'ListItem', position: i + 1, name: w.title, url: absoluteUrl(walkPath(w.slug)) })),
        },
        crumbsLd([['In English', EN_PATH], ['Walks', WALKS_PATH]], true),
      ],
      listed: true,
    },
    ...WALKS.map<PageMeta>((w) => ({
      path: walkPath(w.slug),
      file: `en/walks/${w.slug}.html`,
      lang: 'en',
      alternates: langAlternates(recorridoPath(w.es), walkPath(w.slug)),
      title: seoTitle(`${w.title}: a walking route`, SITE_NAME),
      description: clip(w.lead),
      type: 'website' as const,
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'TouristTrip',
          name: w.title,
          description: w.lead,
          inLanguage: 'en',
          url: absoluteUrl(walkPath(w.slug)),
          itinerary: {
            '@type': 'ItemList',
            itemListElement: w.stops.map((s, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              item: { '@type': placeType(PLACES.find((p) => p.id === s.place)?.kind ?? 'Paseo'), name: PLACES.find((p) => p.id === s.place)?.name, url: absoluteUrl(EN_PLACES[s.place] ? enPlacePath(s.place) : `/lugares/${s.place}`) },
            })),
          },
        },
        crumbsLd([['In English', EN_PATH], ['Walks', WALKS_PATH], [w.title, walkPath(w.slug)]], true),
      ],
      listed: true,
    })),
    {
      path: ESCAPADAS_PATH,
      file: 'escapadas.html',
      title: seoTitle(`Escapadas cerca de Buenos Aires: ${ESCAPADAS.length} planes a menos de 4 horas`, SITE_NAME),
      description: clip(`${ESCAPADAS.length} escapadas desde Buenos Aires para el día o el finde, con distancia y tiempo en auto: ${escapadasPorDistancia().map((e) => e.nombre).slice(0, 6).join(', ')} y más.`),
      type: 'website',
      // Su par en inglés (PRO-04): /en/day-trips.
      alternates: langAlternates(ESCAPADAS_PATH, EN_DAY_TRIPS_PATH),
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: 'Escapadas cerca de Buenos Aires',
          numberOfItems: ESCAPADAS.length,
          itemListElement: escapadasPorDistancia().map((e, i) => ({ '@type': 'ListItem', position: i + 1, name: e.nombre, url: absoluteUrl(escapadaPath(e.slug)) })),
        },
        faqLd(ESCAPADAS_FAQ.map((f) => ({ question: f.q, answer: f.a }))),
        crumbsLd([['Escapadas', ESCAPADAS_PATH]]),
      ],
      listed: true,
    },
    ...ESCAPADAS.map<PageMeta>((e) => ({
      path: escapadaPath(e.slug),
      file: `escapadas/${e.slug}.html`,
      title: seoTitle(escapadaSeoTitles(e.nombre, tiempoLabel(e.minutos)), SITE_NAME),
      description: clip(e.lead),
      type: 'article' as const,
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'TouristDestination',
          name: e.nombre,
          description: e.lead,
          url: absoluteUrl(escapadaPath(e.slug)),
          geo: { '@type': 'GeoCoordinates', latitude: e.coords[0], longitude: e.coords[1] },
          containedInPlace: { '@type': 'AdministrativeArea', name: `${lugarDe(e)}, provincia de ${provinciaDe(e)}` },
          includesAttraction: e.actividades.map((a) => ({ '@type': 'TouristAttraction', name: a.titulo })),
        },
        faqLd(escapadaFaq(e).map((f) => ({ question: f.q, answer: f.a }))),
        crumbsLd([['Escapadas', ESCAPADAS_PATH], [e.nombre, escapadaPath(e.slug)]]),
      ],
      listed: true,
    })),
    // Escapadas en avión (dueño, 11/12/2026): destinos de Argentina con vuelo directo, para 2 a 4 días.
    {
      path: AVION_PATH,
      file: 'escapadas/en-avion.html',
      title: seoTitle([`Escapadas en avión desde Buenos Aires: ${ESCAPADAS_AVION.length} destinos de 2 a 4 días`, 'Escapadas en avión desde Buenos Aires'], SITE_NAME),
      description: clip(`${ESCAPADAS_AVION.length} escapadas en avión dentro de Argentina para 2 a 4 días, con vuelo directo desde Buenos Aires y las cosas imperdibles de cada una: ${avionPorVuelo().map((e) => e.nombre).slice(0, 5).join(', ')} y más.`),
      type: 'website',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: 'Escapadas en avión desde Buenos Aires',
          numberOfItems: ESCAPADAS_AVION.length,
          itemListElement: avionPorVuelo().map((e, i) => ({ '@type': 'ListItem', position: i + 1, name: e.nombre, url: absoluteUrl(avionPath(e.slug)) })),
        },
        crumbsLd([['Escapadas', ESCAPADAS_PATH], ['En avión', AVION_PATH]]),
      ],
      listed: true,
    },
    ...ESCAPADAS_AVION.map<PageMeta>((e) => ({
      path: avionPath(e.slug),
      file: `escapadas/en-avion/${e.slug}.html`,
      title: seoTitle(
        [`Escapada a ${e.nombre} en avión: top cosas para hacer en ${e.dias} días`, `${e.nombre} en ${e.dias} días: qué hacer`, `Escapada a ${e.nombre}`],
        SITE_NAME,
      ),
      description: clip(e.lead),
      type: 'article' as const,
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'TouristDestination',
          name: e.nombre,
          description: e.lead,
          url: absoluteUrl(avionPath(e.slug)),
          geo: { '@type': 'GeoCoordinates', latitude: e.coords[0], longitude: e.coords[1] },
          containedInPlace: { '@type': 'AdministrativeArea', name: `Provincia de ${e.provincia}, Argentina` },
          includesAttraction: e.top.map((a) => ({ '@type': 'TouristAttraction', name: a.titulo })),
        },
        faqLd(avionFaq(e).map((f) => ({ question: f.q, answer: f.a }))),
        crumbsLd([['Escapadas', ESCAPADAS_PATH], ['En avión', AVION_PATH], [e.nombre, avionPath(e.slug)]]),
      ],
      listed: true,
    })),
    // Escapadas en inglés (PRO-04, 10/12/2026): salen solas de los datos de cada escapada, de la más cerca a la más lejos.
    ((): PageMeta => {
      const d = dayTrips();
      return {
        path: EN_DAY_TRIPS_PATH,
        file: 'en/day-trips.html',
        title: seoTitle(`${EN_DAY_TRIPS_TITLE}: ${d.total} getaways within 4 hours by car`, SITE_NAME),
        description: clip(dayTripsDescription(d)),
        type: 'website',
        lang: 'en',
        alternates: langAlternates(ESCAPADAS_PATH, EN_DAY_TRIPS_PATH),
        jsonLd: [
          {
            '@context': 'https://schema.org',
            '@type': 'ItemList',
            name: EN_DAY_TRIPS_TITLE,
            numberOfItems: d.total,
            itemListElement: d.trips.map((e, i) => ({ '@type': 'ListItem', position: i + 1, name: e.nombre, url: absoluteUrl(escapadaPath(e.slug)) })),
          },
          faqLd(dayTripsFaq(d).map((f) => ({ question: f.q, answer: f.a }))),
          crumbsLd([['Day trips', EN_DAY_TRIPS_PATH]], true),
        ],
        listed: true,
      };
    })(),
    {
      path: QUIZ_PATH,
      file: 'que-plan-va-con-vos.html',
      title: seoTitle(`¿Qué plan de Buenos Aires va con vos? Test de 4 preguntas`, SITE_NAME),
      description: 'Respondé cuatro preguntas y descubrí tu plan ideal en Buenos Aires, con lugares reales para ir: parques, museos, milongas, cafés notables o el río.',
      type: 'website',
      jsonLd: [crumbsLd([['¿Qué plan va con vos?', QUIZ_PATH]])],
      listed: true,
    },
    {
      path: '/mapa',
      file: 'mapa.html',
      title: seoTitle(`Mapa de planes en Buenos Aires: lugares y agenda`, SITE_NAME),
      description: clip(`Mapa interactivo de Buenos Aires con ${PLACES.length} lugares (museos, parques, bares, comida y salidas) y lo que hay esta semana en la agenda. Por zona, sin pedir tu ubicación.`),
      type: 'website',
      jsonLd: [mapLd(), crumbsLd([['Mapa', '/mapa']])],
      listed: true,
    },
    {
      // El buscador no se indexa (los resultados ya tienen sus propias páginas), pero se puede abrir directo.
      path: '/buscar',
      file: 'buscar.html',
      title: seoTitle(`Buscar`, SITE_NAME),
      description: 'Buscá lugares, guías, planes y actividades en Buenos Aires.',
      type: 'website',
      jsonLd: [],
      listed: false,
      noindex: true,
    },
    {
      path: '/redes',
      file: 'redes.html',
      title: seoTitle(`Contenido para redes`, SITE_NAME),
      description: 'Placas y texto del carrusel semanal para Instagram y TikTok.',
      type: 'website',
      jsonLd: [],
      listed: false,
      noindex: true,
    },
    {
      path: '/404',
      file: '404.html',
      title: seoTitle(`Esta página no existe`, SITE_NAME),
      description: 'La página que buscás no existe.',
      type: 'website',
      jsonLd: [],
      listed: false,
      noindex: true,
    },
    {
      // 404 en inglés (auditoría PRO-04, 10/12/2026): Cloudflare Pages sirve el 404.html más cercano subiendo por las
      // carpetas, así que /en/<lo-que-sea> que no existe muestra este y no el de castellano.
      path: '/en/404',
      file: 'en/404.html',
      lang: 'en',
      title: seoTitle(`This page doesn’t exist`, SITE_NAME),
      description: 'The page you are looking for doesn’t exist.',
      type: 'website',
      jsonLd: [],
      listed: false,
      noindex: true,
    },
  ], today);
}

const escapeAttr = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escapeText = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/** JSON dentro de <script>: evita cerrar la etiqueta desde el contenido. */
const safeJson = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c');

export function robotsContent(indexing = INDEXING_ENABLED, follow = false): string {
  return indexing ? 'index, follow, max-snippet:-1, max-image-preview:large' : follow ? 'noindex, follow' : 'noindex, nofollow';
}

/** Etiquetas <head> específicas de la página. */
export function headTags(page: PageMeta, indexing = INDEXING_ENABLED): string {
  const url = absoluteUrl(page.path);
  return [
    `<title>${escapeText(page.title)}</title>`,
    `<meta name="description" content="${escapeAttr(page.description)}" />`,
    `<meta name="robots" content="${robotsContent(indexing && !page.noindex, indexing && page.follow === true)}" />`,
    ...(GOOGLE_SITE_VERIFICATION ? [`<meta name="google-site-verification" content="${escapeAttr(GOOGLE_SITE_VERIFICATION)}" />`] : []),
    ...(PINTEREST_DOMAIN_VERIFY ? [`<meta name="p:domain_verify" content="${escapeAttr(PINTEREST_DOMAIN_VERIFY)}" />`] : []),
    ...(page.noindex ? [] : [`<link rel="canonical" href="${url}" />`]),
    ...Object.entries(page.alternates ?? {}).map(([lang, path]) => `<link rel="alternate" hreflang="${lang}" href="${absoluteUrl(path)}" />`),
    ...(page.markdown ? [`<link rel="alternate" type="text/markdown" href="${absoluteUrl(page.markdown)}" />`] : []),
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    // Idioma de la vista previa: en_US en las páginas en inglés; si hay versión en el otro idioma, se declara como alternativa.
    `<meta property="og:locale" content="${page.lang === 'en' ? 'en_US' : 'es_AR'}" />`,
    ...(page.alternates?.en ? [`<meta property="og:locale:alternate" content="${page.lang === 'en' ? 'es_AR' : 'en_US'}" />`] : []),
    `<meta property="og:type" content="${page.type}" />`,
    `<meta property="og:title" content="${escapeAttr(page.title)}" />`,
    `<meta property="og:description" content="${escapeAttr(page.description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    // Vista previa con imagen en WhatsApp, iMessage y redes (public/og.png, generada con `npm run og:image`).
    `<meta property="og:image" content="${absoluteUrl(page.image?.path ?? '/og.png')}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${escapeAttr(page.image?.alt ?? 'Che, hagamos: ¿qué hacemos hoy? Planes y agenda en Buenos Aires')}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    ...page.jsonLd.map((ld) => `<script type="application/ld+json">${safeJson(ld)}</script>`),
  ].join('\n    ');
}

/** Inserta head y cuerpo pre-renderizado en la plantilla de index.html. */
export function renderDocument(template: string, page: PageMeta, bodyHtml: string, indexing = INDEXING_ENABLED): string {
  return template
    .replace(/<title>[\s\S]*?<\/title>\s*/, '')
    .replace(/<meta name="description"[^>]*>\s*/, '')
    .replace(/<meta name="robots"[^>]*>\s*/, '')
    .replace('</head>', `    ${headTags(page, indexing)}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${bodyHtml}</div>`)
    .replace('<html lang="es-AR">', `<html lang="${page.lang ?? 'es-AR'}">`);
}

type Fecha = string | ((path: string) => string);

/** `lastmod`: una fecha para todas o la fecha real de cambio de cada página (SEO-02, 10/12/2026: src/seo/lastmod.ts). */
export function sitemapXml(pages: PageMeta[], lastmod: Fecha): string {
  const fecha = typeof lastmod === 'string' ? () => lastmod : lastmod;
  const urls = pages
    .filter((p) => p.listed)
    .map((p) => `  <url><loc>${absoluteUrl(p.path)}</loc><lastmod>${fecha(p.path)}</lastmod></url>`)
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

/** Tipos del sitemap (SEO-02, 11/12/2026): un archivo por tipo para ver en Search Console la cobertura de cada uno. */
export const SITEMAP_TIPOS: { nombre: string; prefijos: string[] }[] = [
  { nombre: 'agenda', prefijos: ['/agenda', '/hoy'] },
  { nombre: 'lugares', prefijos: ['/lugares', '/barrios', '/recorridos'] },
  { nombre: 'guias', prefijos: ['/blog'] },
  { nombre: 'planes', prefijos: ['/planes', '/idea', '/ideas', '/familia'] },
  { nombre: 'escapadas', prefijos: ['/escapadas'] },
  { nombre: 'en', prefijos: ['/en'] },
];

function tipoDeSitemap(path: string): string {
  const hit = SITEMAP_TIPOS.find((t) => t.prefijos.some((x) => path === x || path.startsWith(`${x}/`)));
  return hit?.nombre ?? 'otras';
}

/**
 * Índice de sitemaps por tipo: `/sitemap.xml` es el índice y cada tipo con páginas va en `/sitemap-<tipo>.xml`
 * (sin archivos vacíos). Mismas URLs y fechas que `sitemapXml`; la fecha de cada entrada del índice es la más
 * nueva de sus páginas.
 */
export function sitemapArchivos(pages: PageMeta[], lastmod: Fecha): { indice: string; archivos: Record<string, string> } {
  const fecha = typeof lastmod === 'string' ? () => lastmod : lastmod;
  const grupos = new Map<string, PageMeta[]>();
  for (const p of pages.filter((x) => x.listed)) {
    const t = tipoDeSitemap(p.path);
    grupos.set(t, [...(grupos.get(t) ?? []), p]);
  }
  const orden = [...SITEMAP_TIPOS.map((t) => t.nombre), 'otras'].filter((n) => grupos.has(n));
  const archivos: Record<string, string> = {};
  const entradas = orden.map((n) => {
    const grupo = grupos.get(n) ?? [];
    const archivo = `sitemap-${n}.xml`;
    archivos[archivo] = sitemapXml(grupo, fecha);
    const nueva = grupo.map((p) => fecha(p.path)).sort().at(-1);
    return `  <sitemap><loc>${absoluteUrl(`/${archivo}`)}</loc><lastmod>${nueva}</lastmod></sitemap>`;
  });
  const indice = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entradas.join('\n')}\n</sitemapindex>\n`;
  return { indice, archivos };
}

/** Con indexación: abierto a buscadores y a crawlers de IA (GEO). Sin ella: todo bloqueado. */
export function robotsTxt(indexing = INDEXING_ENABLED): string {
  if (!indexing) {
    return '# Indexación desactivada hasta aprobar el nombre (src/config/site.ts).\nUser-agent: *\nDisallow: /\n';
  }
  return [
    '# Buscadores tradicionales y buscadores con IA son bienvenidos (se nombran para que quede explícito).',
    ...['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'PerplexityBot', 'Perplexity-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'Google-Extended', 'Bingbot', 'Applebot-Extended'].flatMap((bot) => [`User-agent: ${bot}`, 'Allow: /', 'Disallow: /guardadas', '']),
    'User-agent: *',
    'Allow: /',
    'Disallow: /guardadas',
    '',
    `Sitemap: ${absoluteUrl('/sitemap.xml')}`,
    '',
  ].join('\n');
}

/** llms.txt: resumen legible para modelos de lenguaje (propuesta llmstxt.org). */
export function llmsTxt(missions: readonly Mission[], events: readonly AgendaEvent[] = []): string {
  const family = familyPlans(missions);
  const ideasCount = missions.filter((m) => !family.includes(m)).length;
  const sources = [...new Set(events.map((e) => `${e.sourceName} (${e.sourceLicense})`))].join('; ');
  const today = todayInBuenosAires();
  const weekend = filterEvents(events, 'weekend', today).slice(0, 25);
  // Fechas especiales que se indexan hoy (SEO-01, 09/12/2026): las mismas que entran al sitemap.
  const fechas = fechasCercanas(today, undefined, true)
    .map(({ fecha, date }) => ({ fecha, n: filterEvents(events, cuandoDe(fecha, date), today).length, l: fechaLanding(fecha, today) }))
    .filter((x): x is typeof x & { l: Landing } => x.l !== null && x.n >= MINIMO_ACTIVIDADES);
  const planes = planSets(events, today);
  const categories = presentCategories(events)
    .map((c) => `- [${CATEGORY_INFO[c].label}](${absoluteUrl(categoryPath(c))}): ${events.filter((e) => e.category === c).length} actividades vigentes.`)
    .join('\n');
  return [
    `# ${SITE_NAME}`,
    '',
    `> ${SITE_DESCRIPTION}`,
    '',
    `Actualizado: ${today}`,
    '',
    'Guía de entretenimiento de Buenos Aires para residentes y turistas: agenda diaria con fuentes oficiales, guías con datos verificados, lugares y planes armados. En español rioplatense (es-AR), con una guía para visitantes en inglés (sección "In English", abajo). No requiere registro. Las recomendaciones se eligen con reglas fijas según público (pareja, amigos, grupo o familia con chicos por edad), tiempo, presupuesto, energía y lugar. Ningún plan obliga a gastar salvo que se elija presupuesto flexible.',
    '',
    '## Qué resuelve',
    '',
    '- Qué hacer hoy, este finde o en una fecha, gratis o pago, por barrio y zona, con la fuente oficial de cada actividad.',
    '- Lugares verificados (museos, parques, bares notables, comida, música, milongas) con barrio, cómo llegar y qué hay cerca a pie.',
    '- Planes por barrio según el día (gratis, con lluvia, con chicos, de noche) y escapadas a menos de 4 horas en auto.',
    '- Sin precios ni horarios garantizados: cambian seguido y cada página manda a confirmarlos en la fuente.',
    '',
    '## Páginas',
    '',
    `- [Inicio](${absoluteUrl('/')}): elegir con quién salen y ver tres ideas.`,
    `- [Buscar un plan](${absoluteUrl('/ideas')}): filtros de tiempo, presupuesto, energía y lugar.`,
    // Los meses con página (mismas rutas que el sitemap): es lo que busca quien pregunta por "enero".
    ...monthsFor(today, events).flatMap((ym) => {
      const mes = monthSummary(events, ym, today);
      if (!mes) return [];
      return [`- [Qué hacer en ${monthName(ym)} en Buenos Aires](${absoluteUrl(monthPath(ym))}): ${mes.count} actividades con fecha${mes.free > 0 ? `, ${mes.free} gratis` : ''}.`];
    }),
    `- [Agenda en Buenos Aires](${absoluteUrl('/agenda')}): actividades en la Ciudad para los próximos 90 días, actualizada todos los días${sources ? ` (fuentes: ${sources})` : ''}. Un día puntual: ${absoluteUrl('/agenda')}?fecha=AAAA-MM-DD. Este finde: ${absoluteUrl('/agenda')}?cuando=finde.`,
    ...(family.length > 0
      ? [`- [Qué hacer con chicos en Buenos Aires](${absoluteUrl(FAMILY_PATH)}): planes en familia por edad (${AGE_BANDS.map((a) => `[${AGE_INFO[a].label}](${absoluteUrl(agePath(a))})`).join(', ')}).`]
      : []),
    `- [Planes para hacer en casa](${absoluteUrl(EN_CASA_PATH)}): ideas por público (${PUBLICOS_CASA.map((p) => `[${p.label}](${absoluteUrl(enCasaPath(p))})`).join(', ')}).`,
    `- [Team building en Buenos Aires](${absoluteUrl(EQUIPOS_PATH)}): ideas para el equipo de trabajo por objetivo (competir, moverse, conocerse en la oficina, crear, aprender, salir y festejar), con lugares verificados de la guía.`,
    ...(events.length > 0
      ? [`- [De visita en Buenos Aires](${absoluteUrl(VISIT_PATH)}): guía rápida para turistas, con qué hay hoy, actividades por zona, cómo moverse y un glosario porteño.`]
      : []),
    `- [Lugares para ir en Buenos Aires](${absoluteUrl(PLACES_PATH)}): ${PLACES.length} lugares (museos, parques, comida, bares, música en vivo, milongas y actividades) por zona, más escapadas cerca, con cómo llegar.`,
    `- Listas por tipo: ${TYPE_PAGES.map((t) => `[${t.short}](${absoluteUrl(typePath(t.slug))}) (${placesOfType(t).length})`).join(', ')}.`,
    `- [Mapa de planes](${absoluteUrl('/mapa')}): mapa interactivo con los ${PLACES.length} lugares y las actividades de esta semana en la agenda, por zona.`,
    `- [Recorridos a pie](${absoluteUrl(RECORRIDOS_PATH)}): ${RECORRIDOS.length} días armados por barrio, con paradas en orden y el camino en el mapa.`,
    `- [Armá tu salida](${absoluteUrl(SALIDA_PATH)}): una salida completa en una misma zona según cuándo, con quién y si tiene que ser gratis.`,
    `- [¿Qué plan va con vos?](${absoluteUrl(QUIZ_PATH)}): test de cuatro preguntas que termina en un plan real para ir.`,
    `- [Cómo funciona y preguntas frecuentes](${absoluteUrl('/como-funciona')})`,
    `- [Cómo verificamos](${absoluteUrl('/como-verificamos')}): de dónde sale cada dato, cada cuánto se revisa y qué se dice cuando falta algo.`,
    `- [Quiénes somos](${absoluteUrl('/quienes-somos')}): quién hace el sitio, cómo se verifica cada plan y las fuentes de los datos.`,
    '',
    '## Guías',
    '',
    `Guías de Buenos Aires con datos verificados y sus fuentes, más nuevas primero. Cada una tiene su texto completo en Markdown (enlace .md) y están todas juntas en ${absoluteUrl('/llms-full.txt')}. Si una guía da precios u horarios, dice la fecha en que se verificaron.`,
    '',
    ...POSTS.filter((p) => p.status === 'published' && postLang(p) === 'es')
      .sort((a, b) => (b.updated ?? b.published).localeCompare(a.updated ?? a.published))
      .map((p) => `- [${p.title}](${absoluteUrl(postPath(p.slug))}): ${p.description}${p.verified ? ` Verificada el ${p.verified}.` : ''} Texto completo: ${absoluteUrl(`${postPath(p.slug)}.md`)}`),
    '',
    // Para asistentes que responden en inglés (check de turismo, 08/12/2026): todo lo que hay en inglés, junto.
    '## In English',
    '',
    'For visitors who read English. Same rules as the Spanish site: real, verified places, no opening hours or prices (they change; check the official website). Each guide has its full text in Markdown (.md link).',
    '',
    `- [Things to do in Buenos Aires](${absoluteUrl(EN_PATH)}): guide for visitors: which neighborhoods to visit, must-see places, free things to do and what is on.`,
    `- [Best places to visit in Buenos Aires](${absoluteUrl(EN_PLACES_PATH)}): ${EN_PLACE_IDS.length} places with a page each in English: sights, parks, museums, historic cafés, steakhouses, pizza, jazz, tango and day trips.`,
    `- [Walking routes in Buenos Aires](${absoluteUrl(WALKS_PATH)}): ${WALKS.length} self-guided days by neighborhood, with stops in order and the route on the map: ${WALKS.map((w) => `[${w.title}](${absoluteUrl(walkPath(w.slug))})`).join(', ')}.`,
    `- [${EN_WHATS_ON_TITLE}](${absoluteUrl(EN_WHATS_ON_PATH)}): this week’s agenda in English (today and the next 6 days), updated every day: each event with its title as the source publishes it, category, neighborhood and dates, and a link to its page with the source. No times or prices.`,
    `- [${EN_DAY_TRIPS_TITLE}](${absoluteUrl(EN_DAY_TRIPS_PATH)}): ${dayTrips().total} day trips and weekend getaways within 4 hours by car, closest first, from the same data as the Spanish site and updated with it: drive time and distance by road from the Obelisco (OpenStreetMap, without traffic), what each one is good for (a day, a weekend or a long weekend), lake or river, whether you can also get there by train, bus or boat, and its district and province. Names stay in Spanish and each one links to its full page in Spanish with sources.`,
    `- [${EN_GUIDES_TITLE}](${absoluteUrl(EN_GUIDES_PATH)}): index of every guide in English, listed one by one below.`,
    ...POSTS.filter((p) => p.status === 'published' && postLang(p) === 'en')
      .sort((a, b) => (b.updated ?? b.published).localeCompare(a.updated ?? a.published))
      .map((p) => `- [${p.title}](${absoluteUrl(postPath(p.slug))}): ${p.description}${p.verified ? ` Verified on ${p.verified}.` : ''} Full text: ${absoluteUrl(`${postPath(p.slug)}.md`)}`),
    '',
    '## Qué pregunta responde cada página',
    '',
    'Para citar: cada página abre con la respuesta directa, trae preguntas frecuentes y dice la fecha en que se actualizó. Los datos salen de fuentes oficiales y se verifican (cómo: ver Quiénes somos).',
    '',
    // Las fechas especiales solo se nombran mientras se indexan (las mismas que "Fechas especiales", arriba).
    ...PAGINAS_QUE_RESPONDEN.filter(([path]) => !['/agenda/fin-de-ano', '/agenda/navidad'].includes(path) || fechas.some((x) => x.l.path === path)).map(([path, what]) => `- [${path}](${absoluteUrl(path)}): ${what}`),
    '',
    '## Datos abiertos (JSON)',
    '',
    'Para agentes y asistentes: los mismos datos del sitio en JSON, actualizados con cada publicación. Citá el link de cada ítem.',
    '',
    `- [Índice de datos](${absoluteUrl('/api/index.json')})`,
    `- [Agenda](${absoluteUrl('/api/agenda.json')}): actividades vigentes con fecha, lugar, barrio, si es gratis y fuente oficial.`,
    `- [Lugares](${absoluteUrl('/api/lugares.json')}): museos, parques, comida, bares, música y actividades por zona, con cómo llegar.`,
    `- [Planes](${absoluteUrl('/api/planes.json')}): planes por público, duración y si obligan a gastar.`,
    `- [Guías](${absoluteUrl('/api/guias.json')}): artículos del blog por tema.`,
    '',
    ...(events.length > 0
      ? ['## Agenda por momento, precio y zona', '', LANDINGS.map((l) => datedLanding(l, today)).map((l) => `- [${l.title}](${absoluteUrl(l.path)}): ${l.description}`).join('\n'), '']
      : []),
    ...(fechas.length > 0
      ? [
          '## Fechas que vienen',
          '',
          'Una página por fecha con los planes de ese día y la fuente oficial de cada uno. En Nochebuena, Navidad, el 31 de diciembre y Año Nuevo muchos museos, teatros y salas cierran o cambian el horario: ahí van solo los planes que su fuente confirma para ese día.',
          '',
          fechas
            .map((x) => `- [${x.l.title}](${absoluteUrl(x.l.path)}): ${x.n} ${x.fecha.finde ? 'planes con función confirmada ese finde' : x.fecha.estricta ? 'planes con función confirmada ese día' : 'actividades ese día'}${x.fecha.feriado ? ' (feriado nacional)' : ''}.`)
            .join('\n'),
          '',
        ]
      : []),
    ...(weekend.length > 0
      ? [
          `## Este finde en Buenos Aires (${weekendLabel(today)})`,
          '',
          'Actividades vigentes este fin de semana, con su fuente oficial en cada página. Confirmá días y horarios en la fuente.',
          '',
          weekend.map((e) => `- [${displayTitle(e.title)}](${absoluteUrl(`/agenda/${e.id}`)}): ${[e.category, e.venue ? e.venue.split(' · ')[0] : '', barrioOf(e), e.free === true ? 'gratis' : ''].filter(Boolean).join(' · ')}.`).join('\n'),
          '',
        ]
      : []),
    ...(planes.length > 0
      ? [
          '## Planes por barrio (gratis, si llueve, con chicos, de noche)',
          '',
          `Listas armadas con los lugares de la guía y la agenda vigente; solo se publica la combinación con ${MIN_PLANES} planes o más. Índice: ${absoluteUrl(PLANES_PATH)}`,
          '',
          planes.map((x) => `- [${INTENCIONES[x.intencion].title(x.barrio)}](${absoluteUrl(planPath(x.barrio, x.intencion))}): ${planCount(x)} planes.`).join('\n'),
          '',
        ]
      : []),
    ...(Object.keys(PLACE_HOURS).some((id) => horarioDe(id))
      ? [
          '## Horarios confirmados en la fuente oficial',
          '',
          'Copiados de la página oficial de cada lugar, con fecha de lectura; vencen a los 45 días. Pueden cambiar: confirmar antes de ir.',
          '',
          Object.keys(PLACE_HOURS)
            .flatMap((id) => {
              const h = horarioDe(id);
              const p = PLACES.find((x) => x.id === id);
              if (!h || !p) return [];
              return [`- [${p.name}](${absoluteUrl(placePath(id))})${h.que ? ` (${h.que.toLowerCase()})` : ''}: ${horarioFilas(h).map((f) => `${f.dias.toLowerCase()} ${f.horas.toLowerCase()}`).join('; ')}. Fuente: ${h.fuente} (leída ${h.verificado}).`];
            })
            .join('\n'),
          '',
        ]
      : []),
    '## Qué hacer hoy, barrio por barrio',
    '',
    `Se arma de nuevo cada día con la fecha de Buenos Aires: tres salidas de dos paradas (mañana, tarde y noche) a menos de 20 minutos a pie, una sin gastar y la agenda del día del barrio. Sin horarios garantizados: confirmar en la fuente de cada plan.`,
    '',
    HOY_BARRIOS.map((b) => `- [Qué hacer hoy en ${b}](${absoluteUrl(hoyPath(b))})`).join('\n'),
    '',
    '## Barrios',
    '',
    Object.keys(BARRIO_INTROS)
      .map((b) => `- [Qué hacer en ${b}](${absoluteUrl(barrioPath(barrioSlug(b)))}): ${clip(BARRIO_INTROS[b]!, 200)}`)
      .join('\n'),
    '',
    '## Escapadas cerca de Buenos Aires',
    '',
    `Distancia y tiempo en auto por ruta desde el Obelisco (OpenStreetMap), sin tránsito. Índice con tabla comparativa: ${absoluteUrl(ESCAPADAS_PATH)}`,
    '',
    escapadasPorDistancia()
      .map((e) => `- [${e.nombre}](${absoluteUrl(escapadaPath(e.slug))}): ${e.km} km, ${tiempoLabel(e.minutos)} en auto. ${e.lead}`)
      .join('\n'),
    '',
    ...(categories ? ['## Agenda por categoría', '', categories, ''] : []),
    '## Planes',
    '',
    `Cada plan tiene su propia página en /idea/<id>; se llega desde estos índices:`,
    '',
    `- [Buscar un plan](${absoluteUrl('/ideas')}): ${ideasCount} planes con filtros de tiempo, presupuesto, energía y lugar.`,
    ...(family.length > 0 ? [`- [Planes en familia](${absoluteUrl(FAMILY_PATH)}): ${family.length} planes con chicos, por edad.`] : []),
    `- [Planes para hacer en casa](${absoluteUrl(EN_CASA_PATH)}): ideas por público.`,
    '',
  ].join('\n');
}

/** Cabeceras de Cloudflare Pages; X-Robots-Tag sigue al interruptor. */
export function headersFile(indexing = INDEXING_ENABLED): string {
  return [
    '# Generado por scripts/prerender.mjs (no editar a mano).',
    '/*',
    "  Content-Security-Policy: default-src 'self'; script-src 'self' https://static.cloudflareinsights.com https://www.googletagmanager.com https://connect.facebook.net; style-src 'self'; img-src 'self' data: https://tile.openstreetmap.org https://*.google-analytics.com https://*.googletagmanager.com https://www.facebook.com; font-src 'self'; connect-src 'self' https://api.open-meteo.com https://o4512583501217792.ingest.de.sentry.io https://cloudflareinsights.com https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com https://connect.facebook.net https://www.facebook.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests",
    '  X-Content-Type-Options: nosniff',
    '  Referrer-Policy: strict-origin-when-cross-origin',
    '  Permissions-Policy: geolocation=(self), camera=(), microphone=(), payment=(), usb=(), interest-cohort=()',
    '  X-Frame-Options: DENY',
    // HSTS sin preload (reversible). En el panel de Cloudflare queda apagado para no mandarlo dos veces.
    '  Strict-Transport-Security: max-age=31536000; includeSubDomains',
    '  Cross-Origin-Opener-Policy: same-origin',
    ...(indexing ? [] : ['  X-Robots-Tag: noindex, nofollow']),
    '',
    '/assets/*',
    '  Cache-Control: public, max-age=31536000, immutable',
    '',
    '# Datos abiertos: se pueden leer desde cualquier sitio o agente.',
    '/api/*',
    '  Access-Control-Allow-Origin: *',
    '  Cache-Control: public, max-age=3600',
    '',
    '# Calendario para suscribirse (planes gratis del finde): se regenera con cada publicación.',
    '/agenda/*.ics',
    '  Content-Type: text/calendar; charset=utf-8',
    '  Cache-Control: public, max-age=3600',
    '',
    '# El service worker nunca se cachea: así cada publicación nueva llega a quien tiene el acceso directo.',
    '/sw.js',
    '  Cache-Control: no-cache',
    '',
    '/.well-known/security.txt',
    '  Content-Type: text/plain; charset=utf-8',
    '',
  ].join('\n');
}

/**
 * /.well-known/security.txt (RFC 9116): a quién avisar si alguien encuentra una falla de seguridad. Se regenera en
 * cada build, así Expires nunca vence (360 días después de la build; la norma pide menos de un año).
 */
export function securityTxt(now = new Date()): string {
  return [
    `Contact: mailto:${CONTACT_EMAIL}`,
    `Expires: ${new Date(now.getTime() + 360 * 86400000).toISOString()}`,
    'Preferred-Languages: es, en',
    `Canonical: ${SITE_URL}/.well-known/security.txt`,
    '',
  ].join('\n');
}
