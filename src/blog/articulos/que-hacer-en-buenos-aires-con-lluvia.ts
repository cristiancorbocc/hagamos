import type { Post } from '../posts';

const post: Post = {
  slug: 'que-hacer-en-buenos-aires-con-lluvia',
  title: 'Qué hacer en Buenos Aires un día de lluvia',
  description:
    'Museos, centros culturales, mercados y planes en casa para cuando llueve en Buenos Aires, con chicos, en pareja o con amigos.',
  published: '2026-11-30',
  alternate: 'what-to-do-in-buenos-aires-when-it-rains',
  status: 'published',
  query: 'qué hacer en buenos aires con lluvia',
  cover: 'malba',
  tags: ['bajo-techo', 'familia'],
  blocks: [
    { type: 'p', text: 'Que llueva no es excusa para quedarse sin plan. Buenos Aires tiene museos, centros culturales y mercados bajo techo en casi todos los barrios, y muchos planes que funcionan igual de bien en el living.' },
    { type: 'h2', text: 'Bajo techo, afuera de casa' },
    { type: 'p', text: 'Museos y espacios culturales para pasar la tarde a resguardo. Varios tienen actividades pensadas para chicos.' },
    { type: 'placesWhere', kinds: ['Museo', 'Cultura'], limit: 8 },
    { type: 'p', text: 'Para futboleros, el Museo River, dentro del Monumental, es un plan bajo techo para toda la familia: trofeos, camisetas históricas y un cine inmersivo. La visita guiada al estadio es al aire libre, así que con lluvia fuerte confirmá antes si se hace.' },
    { type: 'places', ids: ['estadio-monumental-river'] },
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
};

export default post;
