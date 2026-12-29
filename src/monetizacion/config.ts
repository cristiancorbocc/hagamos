// Civitatis prendido el 28/12/2026 (alta confirmada por ellos el 22/12): número de afiliado del dueño, que es público
// (viaja en cada link). Vacío = no se ve ningún link de Civitatis en el sitio.
export const CIVITATIS_AFILIADO = '117587';

/** Parámetro del afiliado (`?aid=`), según la página de afiliados de Civitatis. */
export const CIVITATIS_PARAM = 'aid';
/** Parámetro de campaña de Civitatis: ahí va la ubicación, para cruzar su panel con nuestro Analytics. */
export const CIVITATIS_CAMPANIA = 'cmp';

const CIVITATIS_HOSTS = ['civitatis.com', 'www.civitatis.com'];

export const afiliadoActivo = (codigo: string = CIVITATIS_AFILIADO): boolean => codigo.trim() !== '';

/**
 * Devuelve el link de Civitatis etiquetado con el código de afiliado, o null si está apagado
 * o la URL no es de Civitatis (https). Nunca arma links hacia otros dominios.
 */
export function civitatisUrl(url: string, codigo: string = CIVITATIS_AFILIADO, campania?: string): string | null {
  const c = codigo.trim();
  if (!c) return null;
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  if (u.protocol !== 'https:' || !CIVITATIS_HOSTS.includes(u.hostname)) return null;
  u.searchParams.set(CIVITATIS_PARAM, c);
  if (campania) u.searchParams.set(CIVITATIS_CAMPANIA, campania);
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
export const GYG_POR_LUGAR: Readonly<Record<string, TourGygDato>> = {
  'teatro-colon': { url: 'https://www.getyourguide.com/teatro-colon-l3887/', titulo: 'See the Colón with a guide', gancho: 'Guided visits take you through the halls of one of the world’s great opera houses and the stories behind them.', cta: 'See Teatro Colón tours' },
  'cementerio-recoleta': { url: 'https://www.getyourguide.com/la-recoleta-cemetery-l3890/', titulo: 'Find Evita’s tomb with a local', gancho: 'A guide leads you through the maze of mausoleums and tells the stories of the people buried there.', cta: 'See Recoleta tours' },
  'palacio-barolo': { url: 'https://www.getyourguide.com/palacio-barolo-l24337/', titulo: 'Climb Palacio Barolo to its lighthouse', gancho: 'Tours go up the building inspired by Dante’s Divine Comedy, with a view over Avenida de Mayo.', cta: 'See Palacio Barolo tours' },
  'museo-pasion-boquense': { url: 'https://www.getyourguide.com/la-bombonera-l3896/', titulo: 'Step inside La Bombonera', gancho: 'Stadium tours take you into the home of Boca Juniors, one of the most famous football grounds on earth.', cta: 'See La Bombonera tours' },
  'plaza-de-mayo': { url: 'https://www.getyourguide.com/casa-rosada-l3889/', titulo: 'Where Argentina’s history happened', gancho: 'Tours around Casa Rosada and Plaza de Mayo, with a guide who tells you what happened on that balcony.', cta: 'See Plaza de Mayo tours' },
  'cafe-tortoni': { url: 'https://www.getyourguide.com/cafe-tortoni-buenos-aires-l181600/', titulo: 'Tango at a café open since 1858', gancho: 'Book a tango show at Café Tortoni, the classic café on Avenida de Mayo.', cta: 'See Café Tortoni shows' },
  malba: { url: 'https://www.getyourguide.com/museum-of-latin-american-art-of-buenos-aires-l3891/', titulo: 'Latin American art, made easy', gancho: 'Tickets and guided visits to MALBA, the museum of Latin American art in Palermo.', cta: 'See MALBA tickets' },
  'jardin-japones': { url: 'https://www.getyourguide.com/japanese-gardens-buenos-aires-l24322/', titulo: 'A calm hour in Palermo', gancho: 'Tickets and tours for the Japanese Garden, with koi ponds and bridges in the middle of the city.', cta: 'See Japanese Garden tours' },
  tigre: { url: 'https://www.getyourguide.com/tigre-l34648/', titulo: 'See the Delta from the water', gancho: 'Boat trips through the rivers and islands of the Paraná Delta, about an hour from the city.', cta: 'See Tigre boat trips' },
  colonia: { url: 'https://www.getyourguide.com/colonia-del-sacramento-l1111/', titulo: 'Uruguay in a day', gancho: 'Ferry day trips across the river to the old town of Colonia del Sacramento, a UNESCO World Heritage Site.', cta: 'See Colonia day trips' },
};

/** Tarjeta de un socio de tours: la arma `ToursGuiados` o `ToursCivitatis` (Afiliado.tsx). */
export interface TourGygDato {
  url: string;
  titulo: string;
  gancho: string;
  cta: string;
}

export const GYG_TOUR_BA: TourGygDato = {
  url: GYG_BA,
  titulo: 'Prefer a local guide?',
  gancho: 'City tours, tango shows, food tours and day trips in Buenos Aires, all in one place.',
  cta: 'See tours in Buenos Aires',
};
export const GYG_TOUR_WALKING: TourGygDato = {
  url: GYG_BA_WALKING,
  titulo: 'Walk it with a local guide',
  gancho: 'Guided walking tours through San Telmo, La Boca, Recoleta and more, with the stories you would miss on your own.',
  cta: 'See walking tours',
};
export const GYG_TOUR_PROVINCE: TourGygDato = {
  url: GYG_BA_PROVINCE,
  titulo: 'No car? Go with a tour',
  gancho: 'Day trips with transport to Tigre, estancias and towns around Buenos Aires.',
  cta: 'See day trips',
};

/**
 * Civitatis en las páginas en español (28/12/2026): páginas abiertas y verificadas ese día, una por lugar. Los ganchos
 * dicen solo lo que figura en cada página, sin precios ni horarios.
 */
const CIV = 'https://www.civitatis.com/ar/';
const CIV_TIGRE: TourGygDato = { url: `${CIV}tigre/`, titulo: 'Recorré el Delta en barco', gancho: 'Paseos en barco y excursiones a Tigre, con salidas desde Buenos Aires.', cta: 'Ver paseos en Tigre' };
const CIV_ARECO: TourGygDato = { url: `${CIV}san-antonio-de-areco/`, titulo: 'Un día de campo en Areco', gancho: 'Tours por el pueblo, visitas a estancias y paseos a caballo.', cta: 'Ver tours en Areco' };
export const CIVITATIS_POR_LUGAR: Readonly<Record<string, TourGygDato>> = {
  'teatro-colon': { url: `${CIV}buenos-aires/teatro-colon/`, titulo: 'Conocé el Colón por dentro', gancho: 'Entradas y visitas guiadas por uno de los teatros más famosos del mundo.', cta: 'Ver visitas al Teatro Colón' },
  'cementerio-recoleta': { url: `${CIV}buenos-aires/free-tour-cementerio-recoleta/`, titulo: 'Recorrelo con un guía', gancho: 'Un free tour por las tumbas más célebres de Recoleta y sus historias.', cta: 'Ver el tour por Recoleta' },
  'cementerio-chacarita': { url: `${CIV}buenos-aires/tour-cementerio-chacarita/`, titulo: 'Las historias de la Chacarita', gancho: 'Un tour en español por el cementerio donde está la tumba de Carlos Gardel.', cta: 'Ver el tour por la Chacarita' },
  'museo-pasion-boquense': { url: `${CIV}buenos-aires/entradas-bombonera-museo-pasion-boquense/`, titulo: 'Entrá al mundo Boca', gancho: 'Entradas al Museo de la Pasión Boquense, el museo del club.', cta: 'Ver entradas al museo' },
  'estadio-monumental-river': { url: `${CIV}buenos-aires/entrada-museo-river-estadio-monumental/`, titulo: 'Viví el Monumental por dentro', gancho: 'Entrada al Museo River, que podés completar con la visita al estadio.', cta: 'Ver entradas al Museo River' },
  caminito: { url: `${CIV}buenos-aires/free-tour-boca/`, titulo: 'La Boca con un guía', gancho: 'Un free tour por las calles de La Boca, entre fútbol y tango.', cta: 'Ver el tour por La Boca' },
  tigre: CIV_TIGRE,
  colonia: { url: `${CIV}colonia-sacramento/`, titulo: 'Colonia con un guía', gancho: 'Paseos guiados y actividades en la ciudad colonial a orillas del Río de la Plata.', cta: 'Ver tours en Colonia' },
  'san-antonio-de-areco': CIV_ARECO,
};
export const CIVITATIS_POR_ESCAPADA: Readonly<Record<string, TourGygDato>> = {
  tigre: CIV_TIGRE,
  campanopolis: { url: `${CIV}buenos-aires/excursion-campanopolis/`, titulo: '¿Sin auto? Andá en excursión', gancho: 'Una excursión desde Buenos Aires a la aldea de estilo medieval.', cta: 'Ver la excursión' },
  'san-antonio-de-areco': CIV_ARECO,
};
export const CIVITATIS_BA: TourGygDato = { url: `${CIV}buenos-aires/`, titulo: '¿Preferís ir con un guía?', gancho: 'Tours por los barrios, bus turístico, shows de tango y excursiones, todo en español.', cta: 'Ver tours en Buenos Aires' };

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
