// Medición con Google Analytics 4 (decisión del dueño, 01/12/2026: sin aviso que interrumpa).
// - Sin ID configurado (GA_MEASUREMENT_ID vacío) no se carga nada.
// - Con ID: se carga sola, salvo que la persona la desactive en Cómo funciona. Nunca publicidad ni señales de Google;
//   en la UE, Reino Unido y Suiza, sin cookies (modo de consentimiento).
// - Nunca se manda lo que alguien escribe ni datos personales: páginas vistas y eventos con valores cerrados.
import { GA_MEASUREMENT_ID } from '../config/site';
import { metaConversion, metaPageview, type Conversion } from './meta';

export type Consent = 'granted' | 'denied';
export const CONSENT_KEY = 'hagamos:medicion';
/** Dispositivos del equipo (dueño, 08/12/2026): sus visitas van marcadas como tráfico interno y GA las descarta. */
export const EQUIPO_KEY = 'hagamos:equipo';

export const analyticsEnabled = () => GA_MEASUREMENT_ID.trim() !== '';

/** Dominios donde se mide. Las pruebas automáticas (Lighthouse y Playwright en GitHub, en localhost) no cuentan. */
const PROD_HOSTS = new Set(['www.chehagamos.com', 'chehagamos.com']);
/** Pantallas del lector de links de Meta (Android 412×915 desde el 25/11, iOS 440×956 desde el 12/12/2026). */
const PANTALLAS_LECTOR_META = new Set(['412x915', '440x956']);

/**
 * ¿Es una visita de una persona en el sitio publicado? (05/12/2026: el 4/12 unas 190 sesiones eran Lighthouse en
 * GitHub Actions —Des Moines, Boydton, pantalla 412×823— y inflaban Analytics.) Fuera del dominio, con el navegador
 * manejado por un programa o con Lighthouse / Chrome sin pantalla, no se carga ni Analytics ni el píxel de Meta.
 */
export function esVisitaReal(
  loc: (Pick<Location, 'hostname'> & Partial<Pick<Location, 'search'>>) | undefined = typeof location === 'undefined' ? undefined : location,
  nav: (Pick<Navigator, 'userAgent' | 'webdriver'> & Partial<Pick<Navigator, 'language'>>) | undefined = typeof navigator === 'undefined' ? undefined : navigator,
  scr: Pick<Screen, 'width' | 'height'> | undefined = typeof screen === 'undefined' ? undefined : screen,
  referrer: string = typeof document === 'undefined' ? '' : document.referrer,
): boolean {
  if (!loc || !nav) return false;
  if (!PROD_HOSTS.has(loc.hostname)) return false;
  if (nav.webdriver) return false;
  const params = new URLSearchParams(loc.search ?? '');
  // Links de prueba de Claude (utm_source=prueba-claude, fbclid=prueba-…): 11/12/2026, se colaban en GA como visitas.
  if (/^prueba/i.test(params.get('utm_source') ?? '') || /^prueba/i.test(params.get('fbclid') ?? '')) return false;
  // Pantalla de 2000×2000: la firma del lector de Meta (69 sesiones de "redes" en 14 días, todas desde centros de
  // datos de EE. UU., Irlanda y Suecia, en el minuto en que salía cada publicación). Ninguna pantalla real mide eso.
  if (scr && scr.width === 2000 && scr.height === 2000) return false;
  // Pantalla de 0×0 (20/12/2026): 4 sesiones de Buenos Aires de ~18 min en 14 días. Ninguna persona tiene una pantalla
  // sin tamaño: es un navegador automático o escondido (como el navegador interno de las revisiones de Claude).
  if (scr && (scr.width === 0 || scr.height === 0)) return false;
  // Firma nueva del lector de Meta (11/12/2026, GA4 desde el 25/11): 88 "visitas" de Facebook y Threads con Android,
  // pantalla de 412×915 e idioma inglés, todas desde centros de datos de Meta (Luleå, Prineville, Forest City, Altoona,
  // Fort Worth, Dublín). Con esa pantalla la gente real llega en castellano y desde Google: solo se frena la combinación.
  // 19/12/2026: desde el 12/12 el lector cambió a iOS con pantalla de 440×956 (61 sesiones de Facebook y Threads en una
  // semana, 1 con interacción, todas desde esos centros de datos). Misma regla: solo la combinación con inglés y Meta.
  if (scr && PANTALLAS_LECTOR_META.has(`${scr.width}x${scr.height}`) && /^en\b/i.test(nav.language ?? '') && llegaDeMeta(params, referrer)) return false;
  // Lectores de links de Meta (08/12/2026): cuando una publicación sale, Meta abre el link desde sus centros de datos.
  return !/Chrome-Lighthouse|HeadlessChrome|PageSpeed|facebookexternalhit|facebookcatalog|meta-externalagent|meta-externalfetcher|Facebot/i.test(nav.userAgent);
}

/** ¿Llegó desde una red de Meta? (fbclid, utm_source de Facebook/Instagram/Threads o la página de donde vino). */
function llegaDeMeta(params: URLSearchParams, referrer: string): boolean {
  if (params.has('fbclid')) return true;
  if (/^(facebook|fb|ig|instagram|threads)$/i.test(params.get('utm_source') ?? '')) return true;
  try {
    return /(^|\.)(facebook\.com|instagram\.com|threads\.net|threads\.com)$/i.test(referrer ? new URL(referrer).hostname : '');
  } catch {
    return false;
  }
}

type Gtag = (...args: unknown[]) => void;
interface AnalyticsWindow {
  dataLayer?: unknown[];
  gtag?: Gtag;
}

export function readConsent(store: Pick<Storage, 'getItem'> | null): Consent | null {
  try {
    const v = store?.getItem(CONSENT_KEY);
    return v === 'granted' || v === 'denied' ? v : null;
  } catch {
    return null;
  }
}

export function saveConsent(store: Pick<Storage, 'setItem'> | null, consent: Consent): void {
  try {
    store?.setItem(CONSENT_KEY, consent);
  } catch {
    // Sin almacenamiento: la elección vale solo para esta visita.
  }
}

/**
 * ¿Este navegador es del equipo? Abrir una vez el sitio con el parámetro de equipo lo marca; con el valor opuesto lo desmarca.
 * Marcado: no se cargan ni GA ni el píxel de Meta (11/12/2026: con traffic_type=internal las visitas marcadas seguían
 * contando en GA). Así no cuentan las visitas del dueño ni las revisiones de Claude en producción.
 */
export function esEquipo(
  loc: Pick<Location, 'search'> | undefined = typeof location === 'undefined' ? undefined : location,
  store: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> | null = null,
): boolean {
  try {
    const pedido = new URLSearchParams(loc?.search ?? '').get('equipo');
    if (pedido === '1') store?.setItem(EQUIPO_KEY, '1');
    if (pedido === '0') store?.removeItem(EQUIPO_KEY);
    return pedido === '1' || (pedido !== '0' && store?.getItem(EQUIPO_KEY) === '1');
  } catch {
    return false;
  }
}

/** Espacio Económico Europeo, Reino Unido y Suiza: ahí la medición va sin cookies. */
export const STRICT_REGIONS = ['AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE', 'IS', 'LI', 'NO', 'GB', 'CH'];

let loaded = false;

/** Carga gtag.js una sola vez. Las páginas se mandan a mano (es una app de una sola página). */
export function loadAnalytics(id = GA_MEASUREMENT_ID, w: Window & AnalyticsWindow = window as Window & AnalyticsWindow, opciones: { equipo?: boolean } = {}): boolean {
  if (loaded || !id || typeof document === 'undefined') return false;
  loaded = true;
  w.dataLayer = w.dataLayer ?? [];
  const gtag: Gtag = function gtag() {
    // gtag.js espera el objeto `arguments`, no un array.
    // eslint-disable-next-line prefer-rest-params
    w.dataLayer!.push(arguments);
  };
  w.gtag = gtag;
  // Modo de consentimiento: nunca publicidad; en la UE, Reino Unido y Suiza, medición sin cookies.
  const noAds = { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' };
  gtag('consent', 'default', { ...noAds, analytics_storage: 'denied', region: STRICT_REGIONS });
  gtag('consent', 'default', { ...noAds, analytics_storage: 'granted' });
  gtag('js', new Date());
  // La primera página la manda el propio `config` (08/12/2026): GA la mandaba igual aunque dijera send_page_view:false
  // y cada entrada contaba doble. Va con la URL de entrada (utm, fbclid: así sabe de qué red vino), sin la búsqueda.
  const entrada = urlSinBusqueda(w.location);
  gtag('config', id, {
    ...(entrada ? { page_location: entrada } : {}),
    ...(opciones.equipo ? { traffic_type: 'internal' } : {}),
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });
  // La página que contó el config (la que está abierta al cargar, que puede no ser la de llegada si GA esperó al
  // primer toque). '*' = sin ubicación conocida: se saltea el primer aviso, sea cual sea.
  paginaDelConfig = w.location?.pathname ?? '*';
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.appendChild(script);
  return true;
}

/** La URL de entrada sin lo que la persona escribió (?q=); el resto (utm_*, fbclid, gclid) queda para el origen. */
export function urlSinBusqueda(loc: Pick<Location, 'href'> | undefined): string | undefined {
  if (!loc?.href) return undefined;
  try {
    const u = new URL(loc.href);
    u.searchParams.delete('q');
    u.searchParams.delete('equipo');
    u.hash = '';
    return u.toString();
  } catch {
    return undefined;
  }
}

/** La página que ya contó el `config` de GA (null = ya se consumió): acá se saltea para no contarla dos veces. */
let paginaDelConfig: string | null = null;

/**
 * Una página vista. Solo la ruta, sin la búsqueda (?q=) para no mandar lo que la persona escribió. La de entrada ya
 * la mandó `config` (ver loadAnalytics): acá se cuentan las que siguen, al navegar dentro del sitio.
 */
export function trackPageview(path: string, title: string, w: AnalyticsWindow = window as AnalyticsWindow): void {
  if (!loaded || !w.gtag) return;
  const yaContada = paginaDelConfig !== null && (paginaDelConfig === '*' || paginaDelConfig === path);
  paginaDelConfig = null;
  if (!yaContada) w.gtag('event', 'page_view', { page_path: path, page_title: title, page_location: `${window.location.origin}${path}` });
  metaPageview();
}

/**
 * Eventos que medimos. Solo valores cerrados (ids del catálogo, categorías, opciones de filtros): nunca texto que
 * alguien escribió, ubicación ni datos personales. La lista vive en docs/ANALYTICS_EVENTOS.md.
 */
export type EventName =
  | 'generate_plans' // pidió planes en Ideas
  | 'no_results' // una búsqueda de planes o de agenda quedó vacía (señal de UX)
  | 'save_plan' // guardó un plan para después
  | 'share' // compartió (WhatsApp, copiar, hoja del celular o red; label = canal; el link va con utm_source/utm_medium=share/utm_campaign: shareLinks.ts)
  | 'ticket_click' // fue a entradas o a la fuente de una actividad (clave)
  | 'add_to_calendar' // agendó una actividad (clave)
  | 'directions_click' // tocó Cómo llegar (clave)
  | 'mejorar_ficha' // formulario "¿Es tu lugar? Mejorar mi ficha": abrir, enviado o error_<código> (item_id = lugar)
  | 'publica_evento' // formulario "Publicá tu evento gratis": enviado o error_<código>
  | 'destacado_pedido' // pidió "Quiero destacarlo" al mandar el evento (sin datos personales ni montos)
  | 'filtro' // cambió un filtro en agenda, lugares, mapa o escapadas (content_type = página; when, momento, where, tipo, free, abierto, results)
  | 'blog_cta' // desde un artículo, fue a otra parte del sitio
  | 'blog_read_50' // leyó la mitad de una guía (item_id = guía, label = temas)
  | 'blog_read_100' // llegó al final de una guía
  | 'blog_filter' // eligió un tema del blog (label = tema)
  | 'toc_click' // usó el índice de una guía
  | 'blog_related' // fue a otra guía desde “Seguí leyendo”
  | 'site_search' // buscó en el buscador general y hubo resultados (nunca el texto)
  | 'install_app' // agregó el acceso directo a la pantalla de inicio
  | 'affiliate_click' // tocó un link de afiliado, un Destacado o un patrocinio (type = civitatis, getyourguide, destacado o patrocinio)
  | 'reportar_horario' // avisó un dato mal en una ficha (item_id; la página dice cuál): entra primero en la revisión diaria
  | 'reportar_costo'
  | 'reportar_lugar'
  | 'reportar_cerrado'
  | 'opinion_1' // "¿Fuiste? ¿Valió la pena?": un evento por nota, con la página de la ficha (scripts/ga-report.mjs → content/producto/opiniones.json)
  | 'opinion_2'
  | 'opinion_3'
  | 'opinion_4'
  | 'opinion_5'
  | 'contact_click' // tocó un link de contacto
  | 'juego' // juegos en grupo (item_id = juego; label = inicio, ronda_N o fin; equipos, preguntas, tiempo; nunca nombres de equipo)
  | 'desafio_inicio' // empezó el Desafío del día (item_id = desafio-del-dia; fecha)
  | 'desafio_fin' // terminó el Desafío del día (fecha, aciertos de 0 a 5, segundos, racha; nunca las respuestas)
  | 'quiz' // usó el test “¿Qué plan va con vos?” (label = respuesta o resultado; nunca datos personales)
  | 'weather_pick' // usó el bloque del clima de la portada (label = tipo de día; type = chip, place o guide)
  | 'cerca' // planes a menos de 2 km, en el Mapa (label = permitido, denegado, error, resultados; results = cuántos; nunca la ubicación)
  | 'explore' // tocó una tarjeta de “Explorá Buenos Aires” (item_id = mapa, recorridos, escapadas, test, mes, en-casa o equipos; label = dónde estaba)
  | 'select_content' // abrió una ficha desde una tarjeta (paso 2 del embudo; type = event o place, label = de dónde)
  | 'albus' // Albus compañero (label = aparece, toque o festeja; item_id = escena: paseo, pelota, tarjeta, come, huellas, siesta, guardar)
  | 'nav' // tocó un link del menú, de la cabecera o del pie (item_id = sección: inicio, ideas, agenda…; label = menu o pie). PRO-02: el menú se decide con datos
  | 'map_pick' // abrió una ficha desde un pop-up del mapa (item_id = lugar o actividad; type = place o event)
  | 'salida_toggle' // sumó o quitó una parada de Mi salida (content_type = lugar, evento o escapada; label = sumar, quitar o salida_armada)
  | 'salida_open' // abrió el panel Mi salida (label = cantidad de paradas, volver, ver_guardadas o desde_guardadas)
  | 'vote' // "Voto por esta" en /votar (content_type, item_id; clave)
  | 'decisor' // "Elegí por mí" (label = barrio o cualquiera)
  | 'decisor_sumar' // sumó las dos paradas que eligió "Elegí por mí" (label = hoy_<franja> si viene de /hoy)
  | 'decisor_otra' // pidió otra opción en "Elegí por mí"
  | 'load_more' // "Mostrar más lugares" (label = lugares)
  | 'gallery_open' // abrió una foto de la galería de un lugar (item_id = lugar)
  | 'sello_copiado' // copió el código del sello "Recomendado en Che, hagamos" (item_id = lugar; label = claro u oscuro)
  | 'calendar_subscribe' // se suscribió al calendario de la agenda (label = google o webcal)
  // Publicidad directa (17/12/2026; item_id = anuncio, content_type = formato, label = espacio, where = sección):
  | 'anuncio_impresion' // el anuncio se dibujó en la página
  | 'anuncio_visible' // ≥ 50 % en pantalla 1 s seguido (video 2 s; anuncios grandes 30 %), estándar IAB/MRC
  | 'anuncio_clic' // tocó el anuncio
  | 'anuncio_video'; // video: tipo = inicio, 25, 50, 75 o 100

export type EventParams = Record<string, string | number | boolean | undefined>;

/**
 * Las tres conversiones del dueño (04/12/2026), con el mismo nombre en GA4 y en el píxel de Meta. Salen además del
 * evento de siempre (share, save_plan, install_app), así los informes viejos no se cortan.
 */
export function conversionDe(name: EventName, params: EventParams): Conversion | null {
  // Todo WhatsApp cuenta: el botón de cada ficha ("whatsapp"), el de la barra fija ("whatsapp_barra") y el de mandar a
  // votar desde Mi salida ("votar_whatsapp", 06/12/2026).
  if (name === 'share' && typeof params.label === 'string' && params.label.includes('whatsapp')) return 'compartir_whatsapp';
  if (name === 'save_plan') return 'guardar';
  if (name === 'install_app') return 'agregar_pantalla_inicio';
  return null;
}

/** Manda un evento si la persona dio permiso y GA está cargado. Si no, no hace nada. */
export function trackEvent(name: EventName, params: EventParams = {}, w: AnalyticsWindow = (typeof window === 'undefined' ? {} : window) as AnalyticsWindow): void {
  if (!loaded || !w.gtag) return;
  const clean: Record<string, string | number | boolean> = {};
  for (const [k, v] of Object.entries(params)) if (v !== undefined) clean[k] = typeof v === 'string' ? v.slice(0, 100) : v;
  w.gtag('event', name, clean);
  const conv = conversionDe(name, params);
  if (conv) {
    w.gtag('event', conv, clean);
    const meta: Record<string, string> = {};
    for (const k of ['content_type', 'item_id'] as const) if (typeof clean[k] === 'string') meta[k] = clean[k] as string;
    metaConversion(conv, meta);
  }
}

/** ¿Un evento mandado ahora llega? No, con la medición apagada o bloqueada. */
export const medicionLista = (w: AnalyticsWindow = window as AnalyticsWindow) => loaded && typeof w.gtag === 'function';

/**
 * Clicks medidos por atributo, para no llenar los componentes de código: un link con data-ev="ticket_click"
 * (y opcionales data-ev-type, data-ev-id, data-ev-label) manda ese evento al tocarlo.
 */
export function eventFromElement(target: EventTarget | null): { name: EventName; params: EventParams } | null {
  const el = target instanceof Element ? target.closest<HTMLElement>('[data-ev]') : null;
  if (!el) return null;
  const { ev, evType, evId, evLabel, evDestacado } = el.dataset;
  // data-ev-destacado: el clic fue en una tarjeta marcada «Destacado» (20/12/2026).
  return { name: ev as EventName, params: { content_type: evType, item_id: evId, label: evLabel, ...(evDestacado === 'true' ? { destacado: true } : {}) } };
}

let clicksInstalled = false;
export function installClickTracking(doc: Document = document): void {
  if (clicksInstalled) return;
  clicksInstalled = true;
  doc.addEventListener(
    'click',
    (e) => {
      const found = eventFromElement(e.target);
      if (found) trackEvent(found.name, found.params);
    },
    { capture: true },
  );
}

/** Para tests. */
export function resetAnalyticsForTests(): void {
  loaded = false;
  paginaDelConfig = null;
}
