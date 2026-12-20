// Monetización APAGADA por defecto (decisión del dueño, 11/12/2026: "Monetización: las 3 decisiones").
// Para prender los links de Civitatis: pegá el código de afiliado entre las comillas de CIVITATIS_AFILIADO.
// Vacío = no se ve ningún link de afiliado ni etiqueta en el sitio.
export const CIVITATIS_AFILIADO = '';

/**
 * Nombre del parámetro con el que Civitatis identifica al afiliado.
 * A CONFIRMAR con el panel de afiliados del dueño (no se pudo verificar en una página pública).
 */
export const CIVITATIS_PARAM = 'aid';

const CIVITATIS_HOSTS = ['civitatis.com', 'www.civitatis.com'];

export const afiliadoActivo = (codigo: string = CIVITATIS_AFILIADO): boolean => codigo.trim() !== '';

/**
 * Devuelve el link de Civitatis etiquetado con el código de afiliado, o null si está apagado
 * o la URL no es de Civitatis (https). Nunca arma links hacia otros dominios.
 */
export function civitatisUrl(url: string, codigo: string = CIVITATIS_AFILIADO, param: string = CIVITATIS_PARAM): string | null {
  const c = codigo.trim();
  if (!c) return null;
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  if (u.protocol !== 'https:' || !CIVITATIS_HOSTS.includes(u.hostname)) return null;
  u.searchParams.set(param, c);
  return u.toString();
}

/**
 * GetYourGuide (dueño, 19/12/2026): segundo programa, para el público en inglés (/en). Partner ID tomado del link que
 * arma el panel del dueño (`?partner_id=…&utm_medium=online_publisher`). Vacío = no se ve ningún link.
 */
export const GETYOURGUIDE_AFILIADO = 'UC0C4VT';
const GETYOURGUIDE_HOSTS = ['getyourguide.com', 'www.getyourguide.com'];

/** Link de GetYourGuide con el Partner ID, o null si está apagado o la URL no es de getyourguide.com (https). */
export function getYourGuideUrl(url: string, codigo: string = GETYOURGUIDE_AFILIADO): string | null {
  const c = codigo.trim();
  if (!c) return null;
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  if (u.protocol !== 'https:' || !GETYOURGUIDE_HOSTS.includes(u.hostname)) return null;
  u.searchParams.set('partner_id', c);
  u.searchParams.set('utm_medium', 'online_publisher');
  return u.toString();
}

/** Páginas de GetYourGuide verificadas a mano el 19/12/2026 (listados de Buenos Aires, no tours sueltos que se caen). */
export const GYG_BA = 'https://www.getyourguide.com/buenos-aires-l1/';
export const GYG_BA_WALKING = 'https://www.getyourguide.com/buenos-aires-l1/walking-tours-tc3/';
export const GYG_BA_PROVINCE = 'https://www.getyourguide.com/buenos-aires-province-l2101/';

/**
 * Fichas en inglés con página propia de GetYourGuide (dueño, 19/12/2026: "arrancá"). URLs tomadas de los enlaces de
 * la página de Buenos Aires de GetYourGuide el 19/12/2026. Una sola línea por ficha, debajo del contenido propio.
 */
export const GYG_POR_LUGAR: Readonly<Record<string, { url: string; texto: string }>> = {
  'teatro-colon': { url: 'https://www.getyourguide.com/teatro-colon-l3887/', texto: 'Teatro Colón guided tours' },
  'cementerio-recoleta': { url: 'https://www.getyourguide.com/la-recoleta-cemetery-l3890/', texto: 'Recoleta Cemetery guided tours' },
  'palacio-barolo': { url: 'https://www.getyourguide.com/palacio-barolo-l24337/', texto: 'Palacio Barolo tours' },
  'museo-pasion-boquense': { url: 'https://www.getyourguide.com/la-bombonera-l3896/', texto: 'La Bombonera stadium tours' },
  'plaza-de-mayo': { url: 'https://www.getyourguide.com/casa-rosada-l3889/', texto: 'Casa Rosada and Plaza de Mayo tours' },
  'cafe-tortoni': { url: 'https://www.getyourguide.com/cafe-tortoni-buenos-aires-l181600/', texto: 'Tango shows at Café Tortoni' },
  malba: { url: 'https://www.getyourguide.com/museum-of-latin-american-art-of-buenos-aires-l3891/', texto: 'MALBA tickets and tours' },
  'jardin-japones': { url: 'https://www.getyourguide.com/japanese-gardens-buenos-aires-l24322/', texto: 'Japanese Garden tickets and tours' },
  tigre: { url: 'https://www.getyourguide.com/tigre-l34648/', texto: 'Tigre and Delta boat trips' },
  colonia: { url: 'https://www.getyourguide.com/colonia-del-sacramento-l1111/', texto: 'Colonia del Sacramento day trips' },
};

/** Ficha “Destacado”: datos de una sala o lugar que pagó. Vacía = no se muestra nada. */
export interface Destacado {
  nombre: string;
  texto: string;
  url: string;
}
export const DESTACADOS: readonly Destacado[] = [];

/**
 * Patrocinio de /juegos (dueño, 15/12/2026): tercera tarjeta debajo de los dos juegos, con el look del sitio.
 * El cupón CHEHAGAMOS es lo principal. UTMs para que el anunciante vea en su Analytics lo que le mandamos:
 * source = nosotros, medium = banner (GA4 lo cuenta en "Display"), campaign = el cupón, content = dónde estaba.
 * null = no se ve nada.
 */
export interface PatrocinioJuegos {
  marca: string;
  rubro: string;
  titulo: string;
  tituloAcento: string;
  cupon: string;
  descuento: string;
  texto: string;
  cta: string;
  url: string;
}
export const UTM_PATROCINIO = {
  utm_source: 'chehagamos',
  utm_medium: 'banner',
  utm_campaign: 'cupon_chehagamos',
  utm_content: 'juegos_tarjeta',
} as const;

/** Link del patrocinio con sus UTMs (solo https). */
export function urlConUtm(url: string, utm: Record<string, string> = UTM_PATROCINIO): string | null {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  if (u.protocol !== 'https:') return null;
  for (const [k, v] of Object.entries(utm)) u.searchParams.set(k, v);
  return u.toString();
}

export const PATROCINIO_JUEGOS: PatrocinioJuegos | null = {
  marca: 'Boardbuster',
  rubro: 'Alquiler y venta de juegos de mesa',
  cupon: 'CHEHAGAMOS',
  titulo: 'Alquilá',
  tituloAcento: 'juegos de mesa',
  descuento: '10% de descuento',
  texto: 'en el alquiler de juegos de mesa en CABA.',
  cta: 'Alquilá en Boardbuster',
  url: 'https://boardbusterar.com/catalogo/',
};
