import type { Post } from '../posts';

const post: Post = {
  slug: 'que-hacer-gratis-en-buenos-aires',
  title: 'Qué hacer gratis en Buenos Aires: parques, paseos y planes sin gastar',
  description:
    'Una guía para disfrutar Buenos Aires sin gastar: espacios públicos que valen la pena, planes en casa o afuera y dónde ver lo gratis de esta semana.',
  published: '2026-11-30',
  alternate: 'free-things-to-do-in-buenos-aires',
  status: 'published',
  query: 'qué hacer gratis en buenos aires',
  cover: 'reserva-costanera-sur',
  tags: ['gratis'],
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
};

export default post;
