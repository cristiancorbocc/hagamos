import type { Post } from '../posts';

const post: Post = {
  slug: 'que-hacer-gratis-en-buenos-aires',
  title: 'Qué hacer gratis en Buenos Aires: parques, paseos y planes sin gastar',
  description:
    'Una guía para disfrutar Buenos Aires sin gastar: espacios públicos que valen la pena, planes en casa o afuera y dónde ver lo gratis de esta semana.',
  published: '2026-11-30',
  updated: '2026-12-24',
  alternate: 'free-things-to-do-in-buenos-aires',
  status: 'published',
  query: 'qué hacer gratis en buenos aires',
  cover: 'reserva-costanera-sur',
  tags: ['gratis'],
  blocks: [
    { type: 'p', text: 'Buenos Aires tiene muchísimo para hacer sin pagar entrada: parques enormes, paseos con historia, ferias a cielo abierto y una agenda cultural pública que cambia todas las semanas. Esta guía junta lo mejor, ordenado para que elijas rápido.' },
    {
      type: 'table',
      caption: 'De un vistazo: lo gratis, por barrio',
      head: ['Plan', 'Barrio', 'Tipo', 'Cuándo conviene'],
      rows: [
        ['Plaza de Mayo y Avenida de Mayo', 'Monserrat', 'Paseo histórico', 'De día, se camina de punta a punta en media hora'],
        ['Bosques de Palermo y Rosedal', 'Palermo', 'Parque', 'A la mañana o al atardecer'],
        ['Jardín Botánico', 'Palermo', 'Jardín', 'Para una caminata lenta a la sombra'],
        ['Feria de San Telmo', 'San Telmo', 'Feria al aire libre', 'Domingos, antes del mediodía'],
        ['Caminito', 'La Boca', 'Paseo', 'De día'],
        ['Reserva Ecológica Costanera Sur', 'Puerto Madero', 'Reserva natural', 'Con gorra y agua, junto al río'],
      ],
    },
    { type: 'h2', text: '¿Qué espacios públicos valen la pena sin pagar entrada?' },
    { type: 'p', text: 'Los parques y paseos grandes no cobran entrada: los Bosques de Palermo con el Rosedal, la Reserva Ecológica Costanera Sur, el Jardín Botánico, Puerto Madero y Caminito se recorren gratis. La Feria de San Telmo, los domingos sobre la calle Defensa, también se pasea sin pagar. Llevá agua, mirá el pronóstico y listo.' },
    { type: 'placesWhere', free: true, limit: 8 },
    { type: 'h2', text: '¿Dónde veo lo gratis de esta semana?' },
    { type: 'p', text: 'La agenda de Che, hagamos se actualiza todos los días con actividades de fuentes oficiales de la ciudad y tiene un filtro Gratis. Muchas son con entrada libre: recitales, muestras, visitas guiadas y actividades para chicos. Solo marcamos como gratis lo que la fuente oficial informa así; confirmá horarios y condiciones en el enlace de cada actividad.' },
    { type: 'cta', to: '/agenda/gratis', label: 'Ver lo gratis en la agenda' },
    { type: 'h2', text: '¿Qué planes se pueden armar sin gastar?' },
    { type: 'p', text: 'Si preferís armar algo propio, estos planes están pensados para hacerse sin gasto obligatorio, en pareja, con amigos o en grupo. Cada uno dice cuánto dura y qué hace falta, y todos tienen una variante por si llueve. Si querés más ideas, la sección Ideas tiene planes para cada ocasión.' },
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
};

export default post;
