// Cloudflare Pages Functions: una sola dirección para el sitio (bueno para Google y para quien comparte links).
// hagamos.pages.dev (la dirección vieja) y chehagamos.com (sin www) redirigen con 301 a https://www.chehagamos.com,
// conservando la ruta y los filtros. Las vistas previas (<algo>.hagamos.pages.dev) no se tocan.
//
// Planes repetidos (dueño, 09/12/2026): de dos copias de un mismo plan, el sitio muestra la que dura más y la otra no
// tiene página. Quien abre /agenda/<copia oculta> (un link compartido, una red, un buscador) va con 301 a la copia que
// se ve, con los mismos filtros y UTM. La lista la escribe el build (scripts/prerender.mjs, `agendaConPagina` en
// src/events/importer.ts) y se lee solo cuando esa ficha no existe (404) o viene de una copia vieja: el resto
// del sitio no paga nada.
// Copias viejas (dueño, 28/12/2026: «Corregilo»): Cloudflare sigue sirviendo varios días páginas que ya no están en el
// sitio, con 200 y la cabecera Age (las publicadas no la traen). Una ficha con Age que está en la lista también redirige.
// Seguridad (skill appsec-hardening-guardian): el destino sale de esa lista cerrada, nunca de la URL; los dos ids se
// validan contra un patrón y la redirección va siempre a /agenda/<id> del mismo sitio (sin redirección abierta).
//
// Links cortos de las bios (dueño, 09/12/2026: «quedan horribles las utms en el link de las bios»): la bio muestra
// chehagamos.com/ig y la visita igual llega a GA4 con la red de origen, porque /ig va con 302 a la portada con su UTM
// (302: si algún día cambia la UTM, el navegador no se queda con la vieja). Seguridad: la ruta se busca en la lista
// cerrada LINKS_BIO y el destino sale de ahí, nunca de la URL (sin redirección abierta).

export const CANONICAL_HOST = 'www.chehagamos.com';

/** Link corto de cada bio → portada con la UTM de esa red (las mismas UTM que tenían los links largos). */
export const LINKS_BIO: Readonly<Record<string, string>> = {
  '/ig': '/?utm_source=instagram&utm_medium=bio',
  '/tt': '/?utm_source=tiktok&utm_medium=bio',
  '/yt': '/?utm_source=youtube&utm_medium=canal',
  '/fb': '/?utm_source=facebook&utm_medium=pagina',
  '/th': '/?utm_source=threads&utm_medium=bio',
};

// Bio de fiestas (orquestador 19/12/2026, regla de `hagamos-redes-alcance` §4): las piezas de Instagram y TikTok dicen
// «link en el perfil», así que esos días la bio lleva a la página de la fecha y no a la portada. Lista cerrada con
// fecha de fin (hora de Buenos Aires, inclusive): Navidad hasta el 25/12, el 31 del 26 al 31/12 y Año Nuevo el 1/1.
// Después vuelve sola a la portada. La UTM de cada red no cambia. Solo Instagram y TikTok: en las demás el link de
// cada post se puede tocar.
export const REDES_BIO_DE_FIESTAS: ReadonlySet<string> = new Set(['/ig', '/tt']);
export const BIO_DE_FIESTAS: ReadonlyArray<{ readonly hasta: string; readonly ruta: string }> = [
  { hasta: '2026-12-25', ruta: '/agenda/navidad' },
  { hasta: '2026-12-31', ruta: '/agenda/fin-de-ano' },
  { hasta: '2027-01-01', ruta: '/agenda/ano-nuevo' },
];
/** Ruta interna permitida como destino de la bio de fiestas: /agenda/<fecha>. */
const RUTA_BIO_FIESTAS = /^\/agenda\/[a-z0-9][a-z0-9-]{0,59}$/;

/** Día de hoy en Buenos Aires (UTC-3 todo el año), como AAAA-MM-DD. */
function diaEnBuenosAires(ahora: Date): string {
  return new Date(ahora.getTime() - 3 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

/** Página de fiestas que toca hoy para la bio de esa red, o null (entonces va a la portada). */
export function paginaDeFiestas(ruta: string, ahora: Date, lista: ReadonlyArray<{ hasta: string; ruta: string }> = BIO_DE_FIESTAS): string | null {
  if (!REDES_BIO_DE_FIESTAS.has(ruta) || Number.isNaN(ahora.getTime())) return null;
  const hoy = diaEnBuenosAires(ahora);
  const tramo = lista.find((t) => hoy <= t.hasta);
  return tramo && RUTA_BIO_FIESTAS.test(tramo.ruta) ? tramo.ruta : null;
}

/** Adónde va un link corto de bio (/ig, /ig/ o /IG), en el mismo sitio; null si la ruta no es uno de esos links. */
export function linkDeBio(href: string, ahora: Date = new Date()): string | null {
  const url = new URL(href);
  const ruta = url.pathname.toLowerCase().replace(/\/+$/, '');
  const destino = Object.hasOwn(LINKS_BIO, ruta) ? LINKS_BIO[ruta] : undefined;
  if (!destino) return null;
  const fiestas = paginaDeFiestas(ruta, ahora);
  const final = fiestas ? destino.replace(/^\/\?/, `${fiestas}?`) : destino;
  const nueva = new URL(final, url.origin);
  return nueva.origin === url.origin ? nueva.toString() : null;
}
const OLD_HOSTS = new Set(['hagamos.pages.dev', 'chehagamos.com']);

/** Dónde publica el build las copias ocultas de la agenda: { "<id oculto>": "<id de la copia que se ve>" }. */
export const AGENDA_REDIRECCIONES_PATH = '/api/agenda-redirecciones.json';
/** Id de una actividad (cur-, tba-, ct-, pl-…): minúsculas, números y guiones; nada de barras, puntos, % ni mayúsculas. */
const ID_FICHA = /^[a-z0-9][a-z0-9-]{0,159}$/;
/** Ficha de una actividad: /agenda/<id>, con o sin barra final. */
const RUTA_FICHA = /^\/agenda\/([a-z0-9][a-z0-9-]{0,159})\/?$/;
/** El navegador recuerda la redirección una hora: si la copia que se ve sale de la agenda, la oculta vuelve sola. */
const CACHE_REDIRECCION = 'public, max-age=3600';

// Eventos que ya terminaron y que Google seguía mostrando (Search Console del 11/11 al 09/12/2026): cuando la ficha da
// 404, la dirección va con 301 a la ficha del lugar o a la zona de la agenda, así quien llega desde un buscador encuentra
// un plan y no un error. Propuesta del 11/12/2026, a la espera del OK del dueño.
// Seguridad (skill appsec-hardening-guardian): lista cerrada; el destino sale de acá, nunca de la URL, y tiene que ser
// una ruta interna de /lugares o /agenda (sin redirección abierta). Se usa solo si la ficha da 404.
export const AGENDA_TERMINADAS: Readonly<Record<string, string>> = {
  'cur-cine-bajo-las-estrellas-parque-memoria-2026': '/lugares/parque-memoria',
  'cur-don-olimpio-parque-centenario': '/lugares/parque-centenario',
  // Corrientes 24 hs tenía dos copias (las dos con apariciones en Google): las dos van al mismo lugar.
  'cur-corrientes-24hs-diciembre-2026': '/agenda/zona/centro',
  'tba-xwtlhs': '/agenda/zona/centro',
};
/** Ruta interna permitida como destino de un evento terminado: /lugares/… o /agenda/…, de 1 a 3 tramos. */
const RUTA_DESTINO_TERMINADA = /^\/(?:lugares|agenda)(?:\/[a-z0-9][a-z0-9-]{0,119}){1,3}$/;

/**
 * Adónde va la ficha de un evento terminado de la lista: la ruta de AGENDA_TERMINADAS en el mismo sitio (o vista
 * previa), con los mismos parámetros. null si la ruta no es una ficha de la lista o si el destino no es una ruta válida.
 */
export function eventoTerminado(href: string, terminadas: unknown = AGENDA_TERMINADAS): string | null {
  const url = new URL(href);
  const id = RUTA_FICHA.exec(url.pathname)?.[1];
  if (!id || typeof terminadas !== 'object' || terminadas === null || !Object.hasOwn(terminadas, id)) return null;
  const destino: unknown = (terminadas as Record<string, unknown>)[id];
  if (typeof destino !== 'string' || !RUTA_DESTINO_TERMINADA.test(destino)) return null;
  const nueva = new URL(destino, url.origin);
  if (nueva.origin !== url.origin) return null;
  nueva.search = url.search;
  return nueva.toString();
}

/**
 * Guías del blog que se fusionaron con otra página que ya competía por la misma búsqueda (SEO, 11/12/2026:
 * content/seo/canibalizacion.md): /blog/<slug viejo> → destino, con 301. Lista cerrada: el destino sale de acá, nunca
 * de la URL (sin redirección abierta). Se consulta solo cuando la guía ya no existe (404).
 */
export const BLOG_REDIRECCIONES: Readonly<Record<string, string>> = {
  '/blog/que-hacer-el-fin-de-semana-largo-de-diciembre-en-buenos-aires': '/agenda/feriado-8-de-diciembre',
};

/** Adónde va una guía fusionada del blog (con o sin barra final y en cualquier mayúscula), en el mismo sitio; null si no es una. */
export function guiaFusionada(href: string): string | null {
  const url = new URL(href);
  const ruta = url.pathname.toLowerCase().replace(/\/+$/, '');
  const destino = Object.hasOwn(BLOG_REDIRECCIONES, ruta) ? BLOG_REDIRECCIONES[ruta] : undefined;
  return destino ? new URL(destino, url.origin).toString() : null;
}

/**
 * Lugares que tenían dos fichas y se unieron en una (29/12/2026): id viejo → id que queda, con 301. Seguridad (skill
 * appsec-hardening-guardian): lista cerrada; el destino sale de acá, nunca de la URL, y va siempre a /lugares/<id> del
 * mismo sitio (sin redirección abierta). Se mira antes de buscar la página, así una copia vieja guardada en Cloudflare
 * no sigue mostrando la ficha que ya no está. src/seo/redirect.test.ts controla que el viejo no exista y el nuevo sí.
 */
export const LUGARES_UNIDOS: Readonly<Record<string, string>> = {
  // Don Victoriano es el otro nombre de El Gato Negro: mismo local, Corrientes 1669.
  'don-victoriano': 'el-gato-negro',
};
/** Ficha de un lugar: /lugares/<id>, con o sin barra final. */
const RUTA_LUGAR = /^\/lugares\/([a-z0-9][a-z0-9-]{0,159})\/?$/;

/** Adónde va la ficha de un lugar que se unió con otra, con los mismos parámetros; null si no es una de la lista. */
export function lugarUnido(href: string, unidos: Readonly<Record<string, unknown>> = LUGARES_UNIDOS): string | null {
  const url = new URL(href);
  const id = RUTA_LUGAR.exec(url.pathname)?.[1];
  if (!id || !Object.hasOwn(unidos, id)) return null;
  const destino = unidos[id];
  if (typeof destino !== 'string' || !ID_FICHA.test(destino) || destino === id) return null;
  url.pathname = `/lugares/${destino}`;
  url.hash = '';
  return url.toString();
}

/** Adónde redirigir (o null si la dirección ya es la buena o es una vista previa). */
export function canonicalRedirect(href: string): string | null {
  const url = new URL(href);
  if (!OLD_HOSTS.has(url.hostname)) return null;
  url.protocol = 'https:';
  url.hostname = CANONICAL_HOST;
  url.port = '';
  return url.toString();
}

/**
 * Adónde va la ficha de una copia oculta: /agenda/<id de la copia que se ve>, en el mismo sitio (o vista previa) y con
 * los mismos parámetros. null si la ruta no es una ficha, si el id no está en la lista o si el destino no es un id válido.
 */
export function copiaVisible(href: string, redirecciones: unknown): string | null {
  const url = new URL(href);
  const id = RUTA_FICHA.exec(url.pathname)?.[1];
  if (!id || typeof redirecciones !== 'object' || redirecciones === null || !Object.hasOwn(redirecciones, id)) return null;
  const destino: unknown = (redirecciones as Record<string, unknown>)[id];
  if (typeof destino !== 'string' || !ID_FICHA.test(destino) || destino === id) return null;
  url.pathname = `/agenda/${destino}`;
  url.hash = '';
  return url.toString();
}

// Links de los posts de Facebook, Threads y YouTube (dueño, 09/12/2026: «quedan horribles las utms»): el post muestra
// www.chehagamos.com/fb/<ruta> (o /th/<ruta>, o /yt/<ruta> en la descripción del Short) y la visita igual llega a GA4
// con su red, porque el sitio la lleva con 302 a /<ruta> con la UTM de esa red: las mismas UTM que tenían los links
// largos, así los informes siguen comparando.
// Los arma scripts/social/link-medido.mjs; src/social/link-medido.test.ts controla que los dos lados coincidan.
// Seguridad (skill appsec-hardening-guardian): la red sale de esta lista cerrada y la UTM también, nunca de la URL. La
// ruta tiene que ser interna: tramos de minúsculas, números y guiones separados por una sola barra (nada de //, %,
// puntos ni \), y el destino se arma sobre el origen del pedido (sin redirección abierta).

/** UTM de los links de los posts, por prefijo (las mismas de REDES_MEDIDAS en scripts/social/link-medido.mjs). */
export const UTM_POSTS: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  fb: { utm_source: 'facebook', utm_medium: 'social', utm_campaign: 'pagina' },
  th: { utm_source: 'threads', utm_medium: 'social', utm_campaign: 'perfil' },
  yt: { utm_source: 'youtube', utm_medium: 'social', utm_campaign: 'shorts' },
};
/** /fb/<ruta>, /th/<ruta> o /yt/<ruta>: de 1 a 6 tramos de [a-z0-9-] que empiezan con letra o número, con o sin barra
 * final. */
const RUTA_POST = /^\/(fb|th|yt)((?:\/[a-z0-9][a-z0-9-]{0,119}){1,6})\/?$/;

/**
 * Adónde va el link de un post: /<ruta> en el mismo sitio (o vista previa), con los parámetros que traiga (filtros,
 * fbclid) y la UTM de la red en lugar de cualquier otra. null si la ruta no es un link de post.
 */
export function linkDePost(href: string): string | null {
  const url = new URL(href);
  const [, red, ruta] = RUTA_POST.exec(url.pathname) ?? [];
  const utm = red !== undefined && Object.hasOwn(UTM_POSTS, red) ? UTM_POSTS[red] : undefined;
  if (!utm || !ruta) return null;
  const destino = new URL(ruta, url.origin);
  if (destino.origin !== url.origin) return null;
  destino.search = url.search;
  for (const clave of [...destino.searchParams.keys()]) if (clave.startsWith('utm_')) destino.searchParams.delete(clave);
  for (const [clave, valor] of Object.entries(utm)) destino.searchParams.set(clave, valor);
  return destino.toString();
}

/** Lo que Cloudflare le pasa al middleware (solo lo que se usa). ASSETS: los archivos publicados del sitio. */
export interface ContextoPages {
  request: Request;
  next: () => Promise<Response>;
  env?: { ASSETS?: { fetch: (input: string) => Promise<Response> } };
}

/** La lista que publicó el build; null si falta o no se puede leer (entonces la ficha queda en 404, como antes). */
async function leerRedirecciones(context: ContextoPages): Promise<unknown> {
  const assets = context.env?.ASSETS;
  if (!assets) return null;
  try {
    const res = await assets.fetch(new URL(AGENDA_REDIRECCIONES_PATH, context.request.url).toString());
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

export const onRequest = async (context: ContextoPages): Promise<Response> => {
  const target = canonicalRedirect(context.request.url);
  if (target) return Response.redirect(target, 301);
  const { method, url } = context.request;
  // Links cortos de las bios (/ig, /fb…) y de los posts (/fb/<ruta>, /th/<ruta>, /yt/<ruta>): 302 sin caché, así
  // un cambio de UTM no queda guardado en el navegador.
  const corto = method === 'GET' || method === 'HEAD' ? (linkDeBio(url) ?? linkDePost(url)) : null;
  if (corto) return new Response(null, { status: 302, headers: { Location: corto, 'Cache-Control': 'no-store' } });
  const unido = method === 'GET' || method === 'HEAD' ? lugarUnido(url) : null;
  if (unido) return new Response(null, { status: 301, headers: { Location: unido, 'Cache-Control': CACHE_REDIRECCION } });
  const res = await context.next();
  if (res.status === 404 && (method === 'GET' || method === 'HEAD')) {
    const fusionada = guiaFusionada(url);
    if (fusionada) {
      await res.body?.cancel().catch(() => undefined);
      return new Response(null, { status: 301, headers: { Location: fusionada, 'Cache-Control': CACHE_REDIRECCION } });
    }
  }
  const copiaVieja = res.status !== 404 && res.headers.has('Age');
  if ((res.status !== 404 && !copiaVieja) || (method !== 'GET' && method !== 'HEAD') || !RUTA_FICHA.test(new URL(url).pathname)) return res;
  // Con una copia vieja manda la lista del build: si la ficha no está ahí, sigue publicada y se muestra tal cual.
  const terminado = eventoTerminado(url);
  const enLista = copiaVieja || !terminado ? copiaVisible(url, await leerRedirecciones(context)) : null;
  const destino = copiaVieja && !enLista ? null : (terminado ?? enLista);
  if (!destino) return res;
  await res.body?.cancel().catch(() => undefined);
  return new Response(null, { status: 301, headers: { Location: destino, 'Cache-Control': CACHE_REDIRECCION } });
};
