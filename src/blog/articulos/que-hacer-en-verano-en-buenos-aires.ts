import type { Post } from '../posts';

const post: Post = {
  slug: 'que-hacer-en-verano-en-buenos-aires',
  title: 'Qué hacer en verano en Buenos Aires si te quedás en la ciudad',
  description:
    'Planes para el verano en Buenos Aires: parques y agua, escapadas cerca, museos con aire y salidas al aire libre cuando baja el sol.',
  published: '2026-11-30',
  status: 'published',
  query: 'qué hacer en verano en buenos aires',
  cover: 'rosedal',
  tags: ['temporada', 'gratis'],
  blocks: [
    { type: 'p', text: 'Quedarse en Buenos Aires en verano tiene lo suyo: la ciudad se vacía un poco, hay más actividades al aire libre y las noches son largas. La regla es simple: a la mañana temprano y al atardecer, afuera; al mediodía, bajo techo. Con eso en mente, acá van planes para el calor, solos, en pareja, con amigos o con chicos.' },
    { type: 'h2', text: '¿Dónde buscar verde y sombra en las primeras horas?' },
    { type: 'p', text: 'Los parques grandes son el mejor plan de la mañana, cuando todavía no pega el sol. Los Bosques de Palermo tienen lagos y mucha sombra, la Reserva Ecológica Costanera Sur se recorre junto al río y el Jardín Botánico es un refugio fresco en medio de la ciudad. Llevá agua, gorra y protector.' },
    { type: 'places', ids: ['rosedal', 'reserva-costanera-sur', 'jardin-botanico', 'parque-centenario'] },
    { type: 'h2', text: '¿Adónde escaparse cerca para un día de río?' },
    { type: 'p', text: 'Si el calor aprieta, el agua llama. El Delta de Tigre se recorre en lancha entre islas y canales, y San Isidro tiene un casco histórico con vista al río. Para ir y volver en el día, sin armar valija.' },
    { type: 'placesWhere', zone: 'Escapadas', limit: 4 },
    { type: 'h2', text: 'Bajo techo al mediodía' },
    { type: 'p', text: 'Las horas de más calor son ideales para un museo o un centro cultural. El Planetario y el Museo de Ciencias Naturales funcionan muy bien con chicos; el MALBA y el Bellas Artes, para una tarde tranquila.' },
    { type: 'placesWhere', kinds: ['Museo'], limit: 6 },
    { type: 'h2', text: 'Cuando baja el sol' },
    { type: 'p', text: 'Las noches de verano son para estar afuera: una caminata por Puerto Madero, un recital al aire libre o un plan con amigos en una terraza. En la agenda aparecen las actividades con fecha de cada semana, muchas gratis.' },
    { type: 'cta', to: '/agenda/este-finde', label: 'Ver qué hay este finde' },
    { type: 'cta', to: '/blog/piletas-en-buenos-aires-para-pasar-el-dia', label: 'Ver las piletas para pasar el día' },
    { type: 'h2', text: 'Planes para hacer al aire libre' },
    { type: 'p', text: 'Si preferís armar algo propio, estos planes se hacen afuera y no obligan a gastar. Cada uno dice cuánto dura y qué hace falta.' },
    { type: 'plans', setting: 'out', freeOnly: true, limit: 6 },
    {
      type: 'faq',
      items: [
        { q: '¿Qué hacer en Buenos Aires en verano con calor?', a: 'Aprovechar parques como los Bosques de Palermo o la Reserva Ecológica temprano a la mañana, refugiarse en un museo al mediodía y salir de nuevo al atardecer. Para un día de río, el Delta de Tigre queda cerca.' },
        { q: '¿Qué hacer en verano en Buenos Aires con chicos?', a: 'El Planetario, el Museo de Ciencias Naturales y los parques con sombra, como el Jardín Botánico. En Che, hagamos hay planes en familia separados por edad.' },
        { q: '¿Hay actividades gratis en verano en Buenos Aires?', a: 'Sí: los parques y paseos públicos no cobran entrada, y la agenda de la Ciudad tiene muchas actividades gratis cada semana. En Che, hagamos se filtran con “Gratis”.' },
      ],
    },
  ],
};

export default post;
