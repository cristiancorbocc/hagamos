import type { Post } from '../posts';

// Datos: fichas de src/places/places.ts y details.ts (cada una con su fuente y fecha de verificación).
const post: Post = {
  slug: 'bodegones-de-buenos-aires',
  title: 'Bodegones de Buenos Aires: los clásicos y los de club de barrio',
  description:
    'Bodegones de Buenos Aires para comer milanesas gigantes, pastas caseras y cocina de barrio: los más antiguos, los de club y los que tienen Bib Gourmand.',
  published: '2026-12-12',
  updated: '2026-12-12',
  status: 'published',
  query: 'bodegones de buenos aires',
  cover: 'el-puentecito',
  tags: ['amigos', 'visita'],
  blocks: [
    {
      type: 'p',
      text: 'Un bodegón es el lugar de Buenos Aires para comer cocina casera en porciones grandes y para compartir: milanesas gigantes, pastas, parrilla y postres de toda la vida. Los hay clásicos con más de cien años, bodegones de club de barrio y versiones modernas con reconocimiento de la Guía Michelin. Acá están los de nuestra guía, ordenados por qué buscás.',
    },
    { type: 'h2', text: '¿Qué es un bodegón y en qué se diferencia de un restaurante?' },
    {
      type: 'p',
      text: 'Un bodegón es un comedor de barrio con cocina de tradición española e italiana, platos abundantes y trato sin vueltas. No hay carta de autor ni mesas silenciosas: hay mucha gente, mucho ruido y fuentes pensadas para dos o tres. Por eso funciona tan bien para ir en grupo, con la familia o con visitas que quieren probar cómo come el porteño.',
    },
    {
      type: 'table',
      caption: 'Bodegones de Buenos Aires de un vistazo',
      head: ['Bodegón', 'Barrio', 'Qué lo distingue'],
      rows: [
        ['El Puentecito', 'Barracas', 'Uno de los más antiguos, con parrilla y cocina española'],
        ['El Imparcial', 'Monserrat', 'Fundado en 1860, considerado el restaurante más antiguo de la ciudad'],
        ['Zum Edelweiss', 'San Nicolás', 'De origen suizo-alemán, nacido en 1907'],
        ['El Globito', 'Parque Patricios', 'Milanesas gigantes en doce versiones, en la sede de Huracán'],
        ['Club Eros', 'Palermo', 'Bodegón de club con mesas compartidas'],
        ['Albamonte', 'Chacarita', 'Pastas caseras y un flan muy elogiado'],
        ['MN Santa Inés', 'La Paternal', 'Bodegón gourmet con Bib Gourmand'],
        ['El Faro', 'Parque Chas', 'Almacén de 1931 con tango en vivo'],
      ],
    },
    { type: 'h2', text: '¿Cuáles son los bodegones más antiguos de Buenos Aires?' },
    {
      type: 'p',
      text: 'El Imparcial, en Monserrat, se fundó en 1860 y se lo considera el restaurante más antiguo de la ciudad. Zum Edelweiss nació en 1907, Chiquilín en 1927 y Miramar en 1950. El Puentecito, en Barracas, también figura entre los más viejos. Todos conservan la cocina de raíz española, suiza o alemana con la que empezaron.',
    },
    { type: 'places', ids: ['el-imparcial', 'zum-edelweiss', 'chiquilin', 'miramar', 'el-puentecito', 'bar-aleman'] },
    { type: 'h2', text: '¿Dónde comer en un bodegón de club de barrio?' },
    {
      type: 'p',
      text: 'En Buenos Aires hay una movida de bodegones dentro de clubes, abiertos a quien no es socio. Club Eros en Palermo, El Globito en la sede de Huracán, Los Bohemios en el Club Atlanta, el del Club Chacabuco y el Bodegón 17 de Agosto son ejemplos. Se come entre banderines y fotos del club, con porciones pensadas para compartir.',
    },
    { type: 'places', ids: ['club-eros', 'el-globito', 'los-bohemios', 'club-chacabuco', 'bodegon-17-de-agosto', 'lacade', 'el-tabano'] },
    { type: 'h2', text: '¿Qué bodegón elegir para comer milanesas gigantes?' },
    {
      type: 'p',
      text: 'Para milanesas grandes, mirá El Globito (doce versiones), Los Bohemios en Villa Crespo, Bar Alemán en Villa Devoto, El Bodegón de Villa Luro y El Nuevo Castel’s en Constitución, que las sirve napolitanas. Pedí una para dos y sumá una entrada: en estos lugares la porción rinde más de lo que parece.',
    },
    { type: 'places', ids: ['bodegon-de-villa-luro', 'el-nuevo-castels', 'albamonte', 'corrales'] },
    { type: 'h2', text: '¿Hay bodegones con Bib Gourmand o con tango?' },
    {
      type: 'p',
      text: 'Sí. MN Santa Inés, en La Paternal, y Mengano, en Palermo, son bodegones modernos con Bib Gourmand de la Guía Michelin. Para sumar música, El Faro tiene un ciclo de tango en vivo y Olivera, en Parque Avellaneda, también ofrece tango. La Capitana, en Almagro, suma vermut y ambientación de los años 40 y 50.',
    },
    { type: 'places', ids: ['mn-santa-ines', 'mengano', 'el-faro', 'olivera-parque-avellaneda', 'la-capitana'] },
    { type: 'h2', text: '¿Cómo combinar un bodegón con un paseo?' },
    {
      type: 'p',
      text: 'Elegí el bodegón por la zona. En La Boca, El Obrero queda cerca de Caminito. En Núñez, el Bodegón 1901 está dentro del Monumental, y se combina con el museo y la visita al estadio; reservá por su Instagram, porque los días de partido o recital no abre al público. En Barracas, El Puentecito queda a metros del Riachuelo. Llegá con hambre y sin otro plan pesado después.',
    },
    {
      type: 'list',
      items: [
        'Reservá cuando puedas: los bodegones famosos se llenan, sobre todo los fines de semana.',
        'Los de club suelen tener su propia entrada o acceso: confirmalo en la fuente de cada lugar antes de ir.',
        'Compartí: pedir una porción por persona suele ser de más.',
        'Horarios y precios cambian: confirmalos siempre en el sitio oficial o en las redes del bodegón.',
      ],
    },
    { type: 'placesWhere', kinds: ['Bodegón'], limit: 8 },
    { type: 'cta', to: '/lugares', label: 'Ver todos los lugares para comer' },
    { type: 'cta', to: '/agenda', label: 'Ver qué hay esta semana en la ciudad' },
    {
      type: 'faq',
      items: [
        {
          q: '¿Qué es un bodegón en Buenos Aires?',
          a: 'Es un comedor de barrio con cocina casera de tradición española e italiana, porciones grandes y platos para compartir, con un ambiente informal y ruidoso.',
        },
        {
          q: '¿Cuál es el bodegón más antiguo de Buenos Aires?',
          a: 'El Imparcial, en Monserrat, fundado en 1860 y considerado el restaurante más antiguo de la ciudad. Zum Edelweiss (1907) y Chiquilín (1927) también tienen más de un siglo.',
        },
        {
          q: '¿Se puede comer en un bodegón de club sin ser socio?',
          a: 'En los de nuestra guía sí, como Club Eros, El Globito o el Bodegón 17 de Agosto. Confirmalo en la fuente de cada lugar antes de ir.',
        },
        {
          q: '¿Hay bodegones con reconocimiento de la Guía Michelin?',
          a: 'Sí: MN Santa Inés (La Paternal) y Mengano (Palermo) tienen Bib Gourmand. La lista cambia en cada edición, así que mirala en la fuente oficial.',
        },
      ],
    },
  ],
};

export default post;
