// Blog de Che, hagamos: guías que responden búsquedas reales ("qué hacer gratis en Buenos Aires", "con lluvia",
// "con chicos", "barrios para turistas"). Regla: cada guía aporta algo propio (lugares, planes y agenda del sitio,
// que se actualizan solos) y nunca afirma horarios ni precios. Un artículo nuevo nace como borrador y lo aprueba una persona.
import type { AgeBand } from '../domain/types';
import type { PlaceZone } from '../places/places';

export type Block =
  | { type: 'p'; text: string }
  | { type: 'h2'; text: string }
  | { type: 'list'; items: string[] }
  /** Tarjetas de lugares de la guía (por id, en ese orden). */
  | { type: 'places'; ids: string[] }
  /** Lugares de una zona, o los marcados gratis / para chicos. */
  | { type: 'placesWhere'; zone?: PlaceZone; free?: boolean; kids?: boolean; kinds?: string[]; limit?: number }
  /** Planes del catálogo que cumplen el filtro. */
  | { type: 'plans'; audience?: 'couple' | 'friends' | 'group' | 'family'; ages?: AgeBand; freeOnly?: boolean; setting?: 'home' | 'out'; limit?: number }
  /** Botón a otra parte del sitio. */
  | { type: 'cta'; to: string; label: string }
  | { type: 'faq'; items: Array<{ q: string; a: string }> };

export interface Post {
  slug: string;
  title: string;
  /** Una o dos frases: lo que la guía responde (también es la descripción para buscadores). */
  description: string;
  /** AAAA-MM-DD */
  published: string;
  updated?: string;
  status: 'draft' | 'published';
  blocks: Block[];
}

export const BLOG_PATH = '/blog';
export const postPath = (slug: string) => `${BLOG_PATH}/${slug}`;

export const POSTS: Post[] = [
  {
    slug: 'que-hacer-gratis-en-buenos-aires',
    title: 'Qué hacer gratis en Buenos Aires: parques, paseos y planes sin gastar',
    description:
      'Una guía para disfrutar Buenos Aires sin gastar: espacios públicos que valen la pena, planes en casa o afuera y dónde ver lo gratis de esta semana.',
    published: '2026-11-30',
    status: 'published',
    blocks: [
      { type: 'p', text: 'Buenos Aires tiene muchísimo para hacer sin pagar entrada: parques enormes, paseos con historia, ferias a cielo abierto y una agenda cultural pública que cambia todas las semanas. Esta guía junta lo mejor, ordenado para que elijas rápido.' },
      { type: 'h2', text: 'Espacios públicos que valen la pena' },
      { type: 'p', text: 'Plazas, parques y paseos donde no se paga para entrar. Llevá agua, mirá el pronóstico y listo.' },
      { type: 'placesWhere', free: true, limit: 8 },
      { type: 'h2', text: 'Lo gratis de esta semana' },
      { type: 'p', text: 'La agenda de la ciudad se actualiza lunes, miércoles y viernes con actividades de fuentes oficiales. Muchas son con entrada libre: recitales, muestras, visitas guiadas y actividades para chicos.' },
      { type: 'cta', to: '/agenda/gratis', label: 'Ver lo gratis en la agenda' },
      { type: 'h2', text: 'Planes que no obligan a gastar' },
      { type: 'p', text: 'Si preferís armar algo propio, estos planes están pensados para hacerse sin gasto obligatorio, en pareja, con amigos o en grupo.' },
      { type: 'plans', freeOnly: true, limit: 6 },
      { type: 'cta', to: '/ideas', label: 'Buscar más planes' },
      {
        type: 'faq',
        items: [
          { q: '¿Qué se puede hacer gratis en Buenos Aires?', a: 'Recorrer parques como los Bosques de Palermo o la Reserva Ecológica Costanera Sur, caminar por Caminito, San Telmo o Puerto Madero, y aprovechar la agenda cultural de la Ciudad, que tiene muchas actividades con entrada libre cada semana.' },
          { q: '¿Dónde veo las actividades gratis de esta semana?', a: 'En la agenda de Che, hagamos, con el filtro “Gratis”. Solo marcamos como gratis lo que la fuente oficial informa así.' },
          { q: '¿Los museos son gratis?', a: 'Depende de cada museo y del día. No publicamos precios porque cambian seguido: antes de ir, confirmalo en el sitio oficial del lugar.' },
        ],
      },
    ],
  },
  {
    slug: 'que-hacer-en-buenos-aires-con-lluvia',
    title: 'Qué hacer en Buenos Aires un día de lluvia',
    description:
      'Museos, centros culturales, mercados y planes en casa para cuando llueve en Buenos Aires, con chicos, en pareja o con amigos.',
    published: '2026-11-30',
    status: 'published',
    blocks: [
      { type: 'p', text: 'Que llueva no es excusa para quedarse sin plan. Buenos Aires tiene museos, centros culturales y mercados bajo techo en casi todos los barrios, y muchos planes que funcionan igual de bien en el living.' },
      { type: 'h2', text: 'Bajo techo, afuera de casa' },
      { type: 'p', text: 'Museos y espacios culturales para pasar la tarde a resguardo. Varios tienen actividades pensadas para chicos.' },
      { type: 'placesWhere', kinds: ['Museo', 'Cultura'], limit: 8 },
      { type: 'h2', text: 'Mercados y cafés para refugiarse' },
      { type: 'places', ids: ['mercado-san-telmo', 'mercado-progreso', 'cafe-tortoni', 'homero-manzi'] },
      { type: 'h2', text: 'Planes para hacer en casa' },
      { type: 'p', text: 'Cada plan de Che, hagamos trae su variante para un día de lluvia. Estos se hacen sin salir:' },
      { type: 'plans', setting: 'home', limit: 6 },
      { type: 'h2', text: 'Lo que hay hoy' },
      { type: 'p', text: 'Teatro, cine y muestras son el clásico de los días de lluvia. En la agenda podés filtrar por día y por categoría.' },
      { type: 'cta', to: '/agenda/hoy', label: 'Ver qué hay hoy' },
      {
        type: 'faq',
        items: [
          { q: '¿Qué hacer en Buenos Aires cuando llueve?', a: 'Ir a un museo o centro cultural (el Bellas Artes, el MALBA, el Planetario, la Usina del Arte), refugiarse en un mercado techado o un café notable, ver teatro o cine, o hacer un plan en casa.' },
          { q: '¿Qué hacer con chicos un día de lluvia?', a: 'El Planetario, el Museo de Ciencias Naturales y la Usina del Arte son buenas opciones bajo techo. En casa, los planes en familia de Che, hagamos están separados por edad y todos tienen variante para lluvia.' },
        ],
      },
    ],
  },
  {
    slug: 'que-hacer-con-chicos-en-buenos-aires',
    title: 'Qué hacer con chicos en Buenos Aires, según la edad',
    description:
      'Planes y lugares para salir con chicos en Buenos Aires: de bebés a más de 6 años, en casa y afuera, sin gasto obligatorio.',
    published: '2026-11-30',
    status: 'published',
    blocks: [
      { type: 'p', text: 'Lo que funciona con un bebé no sirve para uno de 7, y al revés. Por eso esta guía separa los planes por edad y suma lugares de la ciudad pensados para ir con chicos.' },
      { type: 'h2', text: 'Con bebés (0 a 1 año)' },
      { type: 'p', text: 'Planes cortos y tranquilos: explorar con las manos, mirar y escuchar, siempre a su ritmo.' },
      { type: 'plans', audience: 'family', ages: 'baby', limit: 4 },
      { type: 'h2', text: 'De 1 a 3 años' },
      { type: 'plans', audience: 'family', ages: 'toddler', limit: 4 },
      { type: 'h2', text: 'De 3 a 6 años' },
      { type: 'plans', audience: 'family', ages: 'preschool', limit: 4 },
      { type: 'h2', text: 'De 6 años en adelante' },
      { type: 'plans', audience: 'family', ages: 'kid', limit: 4 },
      { type: 'cta', to: '/familia', label: 'Ver todos los planes en familia' },
      { type: 'h2', text: 'Lugares para ir con chicos' },
      { type: 'placesWhere', kids: true, limit: 8 },
      {
        type: 'faq',
        items: [
          { q: '¿Qué hacer con chicos en Buenos Aires?', a: 'Parques como los Bosques de Palermo, el Jardín Botánico o la Reserva Ecológica, museos como el Planetario o el de Ciencias Naturales, y planes en casa separados por edad, todos sin gasto obligatorio.' },
          { q: '¿Hay planes para bebés?', a: 'Sí. En “En familia” hay planes pensados para 0 a 1 año, como la canasta de tesoros o el rato de piso con espejo, cada uno con sus notas de seguridad.' },
        ],
      },
    ],
  },
  {
    slug: 'barrios-de-buenos-aires-para-turistas',
    title: 'Barrios de Buenos Aires: qué hay en cada zona si estás de visita',
    description:
      'Una guía rápida de los barrios de Buenos Aires para turistas: qué ver en el Centro, Palermo, Recoleta, San Telmo, La Boca y más, y escapadas cerca.',
    published: '2026-11-30',
    status: 'published',
    blocks: [
      { type: 'p', text: 'Buenos Aires se entiende por barrios. Cada uno tiene su personalidad, y elegir bien dónde pasar la tarde cambia el viaje. Esta guía resume cada zona con los lugares que no te podés perder.' },
      { type: 'h2', text: 'Centro: la historia y los grandes edificios' },
      { type: 'p', text: 'Plaza de Mayo, la Avenida de Mayo, el Teatro Colón y Puerto Madero. Es la zona para empezar el primer día.' },
      { type: 'placesWhere', zone: 'Centro', limit: 6 },
      { type: 'h2', text: 'Palermo y Chacarita: parques, museos y bares' },
      { type: 'placesWhere', zone: 'Palermo y Chacarita', limit: 6 },
      { type: 'h2', text: 'Zona Norte: Recoleta y Belgrano' },
      { type: 'placesWhere', zone: 'Norte', limit: 6 },
      { type: 'h2', text: 'Zona Sur: San Telmo, La Boca y Barracas' },
      { type: 'p', text: 'El tango, el puerto y la ciudad más antigua. Los domingos, la feria de San Telmo es un clásico.' },
      { type: 'placesWhere', zone: 'Sur', limit: 6 },
      { type: 'h2', text: 'Zona Oeste: la ciudad de barrio' },
      { type: 'placesWhere', zone: 'Oeste', limit: 6 },
      { type: 'h2', text: 'Escapadas cerca' },
      { type: 'placesWhere', zone: 'Escapadas', limit: 4 },
      { type: 'cta', to: '/de-visita', label: 'Guía para quien está de visita' },
      {
        type: 'faq',
        items: [
          { q: '¿Qué barrios visitar en Buenos Aires?', a: 'Para una primera visita: el Centro (Plaza de Mayo, Avenida de Mayo), San Telmo y La Boca para el tango y la historia, Recoleta por su cementerio y museos, y Palermo por sus parques, bares y diseño.' },
          { q: '¿Qué hacer cerca de Buenos Aires en un día?', a: 'El Delta de Tigre, el casco histórico de San Isidro, La Plata o, cruzando el río en ferry, Colonia del Sacramento en Uruguay.' },
        ],
      },
    ],
  },
];

/** Solo lo publicado; los borradores se ven en la beta con etiqueta (igual que los planes). */
export const visiblePosts = (includeDrafts: boolean) =>
  POSTS.filter((p) => includeDrafts || p.status === 'published').sort((a, b) => b.published.localeCompare(a.published));

export const postBySlug = (slug: string) => POSTS.find((p) => p.slug === slug) ?? null;

/** Texto plano del artículo (para el tiempo de lectura y para el resumen de buscadores). */
export function postText(p: Post): string {
  return p.blocks
    .map((b) => (b.type === 'p' || b.type === 'h2' ? b.text : b.type === 'list' ? b.items.join(' ') : b.type === 'faq' ? b.items.map((i) => `${i.q} ${i.a}`).join(' ') : ''))
    .join(' ');
}
