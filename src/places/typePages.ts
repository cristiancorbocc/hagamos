// Páginas por tipo de plan (/lugares/tipo/pizzerias): una lista curada por tipo, con intro, mapa y preguntas.
// Pensadas para quien busca “pizzerías en Buenos Aires” en Google o le pregunta a una IA (dueño, 04/12/2026).
// Regla: solo tipos con 5 lugares o más (si no, es una página flaca). Sin horarios ni precios: cambian seguido.
import { PLACES, groupOf, type Place, type PlaceGroup, type PlaceKind } from './places';
import { sellosDe, type SelloId } from './gastronomia';

export interface TypePage {
  slug: string;
  /** Título de la página (h1). */
  title: string;
  /** Nombre corto para chips y migas (“Pizzerías”). */
  short: string;
  /** Qué es y cómo elegir: dos o tres frases, sin horarios ni precios. */
  intro: string;
  /** La pregunta principal, como la buscaría alguien (“¿Dónde comer pizza en Buenos Aires?”). */
  question: string;
  /** Qué lugares entran: los de esos tipos, esos ids y los que tienen ese sello (src/places/gastronomia.ts). */
  kinds?: readonly PlaceKind[];
  ids?: readonly string[];
  sello?: SelloId;
}

export const TYPE_PAGES: readonly TypePage[] = [
  {
    slug: 'pizzerias',
    title: 'Pizzerías clásicas de Buenos Aires',
    short: 'Pizzerías',
    intro:
      'La pizza porteña es otra cosa: al molde, alta y con mucho queso, o a la piedra, finita. Las clásicas se juntan sobre la avenida Corrientes, donde se come de parado en la barra con una porción de fainá encima, pero cada barrio tiene la suya. Acá están las históricas, con la fugazzeta rellena y la muzza como pruebas de fuego.',
    question: '¿Dónde comer pizza en Buenos Aires?',
    kinds: ['Pizzería'],
  },
  {
    slug: 'bodegones',
    title: 'Bodegones de Buenos Aires',
    short: 'Bodegones',
    intro:
      'El bodegón es la cantina de barrio porteña: porciones para compartir, milanesas enormes, pastas caseras, flan con dulce de leche y mozos de toda la vida. Muchos funcionan en clubes de barrio, con banderines en las paredes. Son ideales para ir en grupo y con hambre.',
    question: '¿Cuáles son los bodegones para ir en Buenos Aires?',
    kinds: ['Bodegón'],
  },
  {
    slug: 'parrillas',
    title: 'Parrillas de Buenos Aires',
    short: 'Parrillas',
    intro:
      'Comer un asado en una parrilla es casi obligatorio en Buenos Aires. Hay de todo: las clásicas de San Telmo con mozos de oficio, las de barrio con porciones gigantes y las de Palermo que se llenan de visitantes. Para pedir como un porteño: provoleta, chorizo o morcilla para arrancar, y después un corte para compartir.',
    question: '¿Dónde comer asado en Buenos Aires?',
    kinds: ['Parrilla'],
  },
  {
    slug: 'heladerias',
    title: 'Heladerías artesanales de Buenos Aires',
    short: 'Heladerías',
    intro:
      'Buenos Aires es una ciudad de helado artesanal, herencia de los inmigrantes italianos. El sabor que hay que probar es el dulce de leche, en todas sus versiones. Estas son heladerías con historia y de familia, algunas con más de cien años, repartidas por distintos barrios.',
    question: '¿Dónde tomar helado artesanal en Buenos Aires?',
    kinds: ['Heladería'],
  },
  {
    slug: 'cafes-de-especialidad',
    title: 'Cafés de especialidad en Buenos Aires',
    short: 'Cafés de especialidad',
    intro:
      'Además de los cafés históricos, Buenos Aires tiene una escena de café de especialidad que crece cada año: lugares que tuestan su propio grano, con baristas y pastelería de autor. Varios de estos figuran en rankings internacionales de cafeterías. Buenos para un desayuno largo, un brunch o trabajar un rato.',
    question: '¿Dónde tomar buen café de especialidad en Buenos Aires?',
    kinds: ['Café de especialidad'],
  },
  {
    slug: 'bares-notables',
    title: 'Bares notables de Buenos Aires',
    short: 'Bares notables',
    intro:
      'Los Bares Notables son cafés y bares que la Ciudad de Buenos Aires reconoce por su historia, su arquitectura o su valor para el barrio. Son el lugar para un café con medialunas, una merienda o un vermut en un salón de otra época. Algunos son famosos y turísticos; otros, joyas de barrio lejos del centro.',
    question: '¿Qué son los Bares Notables de Buenos Aires y cuáles visitar?',
    // Por el sello, no por el tipo (09/12/2026): entran los del catálogo oficial aunque en la guía sean bodegón o café.
    sello: 'notable',
  },
  {
    slug: 'coctelerias',
    title: 'Coctelerías de Buenos Aires',
    short: 'Coctelerías',
    intro:
      'Buenos Aires tiene algunas de las mejores barras de América Latina, y varias aparecen en los rankings internacionales de bares. Hay bares ocultos detrás de una florería o de una heladera, barras clásicas y lugares con tragos hechos con ingredientes argentinos. Conviene reservar, sobre todo de jueves a sábado.',
    question: '¿Cuáles son las mejores coctelerías de Buenos Aires?',
    kinds: ['Coctelería'],
  },
  {
    slug: 'cervecerias',
    title: 'Cervecerías artesanales de Buenos Aires',
    short: 'Cervecerías',
    intro:
      'La cerveza artesanal es parte de la noche porteña: bares con muchas canillas que rotan, cervecerías con producción propia y lugares para un after office con algo para picar. Estas son algunas con historia o con algo especial, de Palermo a Puerto Madero.',
    question: '¿Dónde tomar cerveza artesanal en Buenos Aires?',
    kinds: ['Cervecería'],
  },
  {
    slug: 'bares-de-jazz',
    title: 'Bares y clubes de jazz en Buenos Aires',
    short: 'Jazz',
    intro:
      'Buenos Aires tiene una escena de jazz con mucho nivel y salas chicas donde se escucha de cerca: sótanos, casonas y clubes con funciones casi todas las noches. La mayoría tiene entrada y conviene reservar. Para escuchar en serio, mejor ir a la primera función.',
    question: '¿Dónde escuchar jazz en vivo en Buenos Aires?',
    ids: ['thelonious', 'borges-1975', 'bebop-club', 'virasoro-bar', 'jazz-voyeur', 'prez-jazz-club', 'swing-city'],
  },
  {
    slug: 'karaokes',
    title: 'Karaokes en Buenos Aires para cantar con amigos',
    short: 'Karaokes',
    intro:
      'Hay dos formas de cantar en Buenos Aires. En los karaokes coreanos, casi todos en Flores, reservás una sala privada y solo te escucha tu grupo. En los cantobares, subís al escenario y el salón entero hace coro. Algunos restaurantes y bares también tienen su sala o sus noches de karaoke. En todos conviene reservar, sobre todo si van varios.',
    question: '¿Dónde cantar karaoke en Buenos Aires?',
    ids: ['w-karaoke', 'mp3-norebang', 'mastropueblo-karaoke', 'kenis-bar', 'kronopios-cantobar', 'orno-pizzeria', 'la-uat', 'kona-corner'],
  },
  {
    slug: 'milongas',
    title: 'Milongas de Buenos Aires para bailar tango',
    short: 'Milongas',
    intro:
      'La milonga es donde se baila tango de verdad, entre porteños y visitantes. Muchas tienen una clase para principiantes antes del baile, así que no hace falta saber. Hay salones tradicionales con códigos clásicos y clubes de barrio más relajados.',
    question: '¿Dónde bailar tango en Buenos Aires?',
    kinds: ['Milonga'],
  },
  {
    slug: 'juegos-y-escape-rooms',
    title: 'Bares de juegos, escape rooms y realidad virtual en Buenos Aires',
    short: 'Juegos y escape rooms',
    intro:
      'Para salir con amigos y hacer algo distinto: bares de fichines y pinball, juegos de mesa, bowling, salas de escape y realidad virtual. Funcionan bien para grupos, cumpleaños y días de lluvia. La mayoría pide reserva para las salas.',
    question: '¿Qué hacer con amigos en Buenos Aires además de ir a un bar?',
    kinds: ['Juegos'],
    ids: ['eureka-escape', 'escape-games', 'club-del-escape', 'laser-games', 'paloko-bowling'],
  },
  {
    slug: 'teatros',
    title: 'Teatros de Corrientes y el Obelisco',
    short: 'Teatros',
    intro:
      'La avenida Corrientes es la calle de los teatros: desde el Obelisco se suceden salas históricas como el Gran Rex, el Ópera, el Lola Membrives o el Astral, y alrededor están el Maipo, el Avenida y el Cervantes. Hay musicales, comedias, revistas y el circuito oficial del Complejo Teatral. Mirá la cartelera de cada sala en su sitio oficial y combiná la función con una pizza de parado en la misma cuadra.',
    question: '¿Cuáles son los teatros de la avenida Corrientes y del Obelisco?',
    kinds: ['Teatro'],
  },
  {
    slug: 'museos',
    title: 'Museos de Buenos Aires',
    short: 'Museos',
    intro:
      'Buenos Aires tiene museos para todos los gustos: arte argentino y latinoamericano, bellas artes, historia, ciencia y casas de artistas. Varios son gratis o tienen un día gratis por semana. Antes de ir, confirmá en el sitio oficial de cada museo qué días abre.',
    question: '¿Qué museos visitar en Buenos Aires?',
    kinds: ['Museo'],
  },
  {
    slug: 'ferias-y-mercados',
    title: 'Ferias y mercados de Buenos Aires',
    short: 'Ferias y mercados',
    intro:
      'Las ferias y los mercados son una buena forma de conocer los barrios: antigüedades en San Telmo, artesanías en Recoleta, comida criolla en Mataderos y puestos de comida en mercados de más de cien años. Varias ferias funcionan solo algunos días: confirmá antes de ir.',
    question: '¿Qué ferias y mercados visitar en Buenos Aires?',
    kinds: ['Feria y mercado'],
  },
];

export const typePath = (slug: string) => `/lugares/tipo/${slug}`;

export const typePageBySlug = (slug: string) => TYPE_PAGES.find((t) => t.slug === slug) ?? null;

/** Lugares de una página por tipo. */
const entra = (t: TypePage, p: Place) => Boolean(t.kinds?.includes(p.kind) || t.ids?.includes(p.id) || (t.sello && sellosDe(p).some((s) => s.sello === t.sello)));

export function placesOfType(t: TypePage): Place[] {
  return PLACES.filter((p) => entra(t, p));
}

/** La página por tipo de un lugar (si tiene). */
export const typePageOf = (p: Place) => TYPE_PAGES.find((t) => entra(t, p)) ?? null;

/** Grupo del mapa para “Ver en el mapa” (todas las de una página caen en el mismo). */
export const typeGroup = (t: TypePage): PlaceGroup => groupOf(placesOfType(t)[0]!.kind);

/** Preguntas frecuentes de una página por tipo, armadas con la guía (para personas y para buscadores). */
export function typeFaq(t: TypePage): Array<{ q: string; a: string }> {
  const list = placesOfType(t);
  const barrios = [...new Set(list.map((p) => p.barrio))];
  return [
    { q: t.question, a: `${list.map((p) => `${p.name} (${p.barrio})`).join(', ')}. Cada uno tiene su ficha con qué es, un consejo y cómo llegar.` },
    { q: `¿En qué barrios hay ${t.short.toLowerCase()}?`, a: `En nuestra guía: ${barrios.join(', ')}. En el mapa los ves todos juntos, por zona.` },
    {
      q: '¿Qué horarios tienen y cuánto sale?',
      a: 'No publicamos horarios ni precios porque cambian seguido. Antes de ir, confirmá en el sitio oficial de cada lugar: lo enlazamos en su ficha.',
    },
    {
      q: '¿Cómo los eligen?',
      a: 'Los elige Che, hagamos: lugares con historia o con algo especial, chequeados en su fuente oficial. Los bares y restaurantes se vuelven a verificar seguido (la fecha está en cada ficha) y salen los que cierran.',
    },
  ];
}
