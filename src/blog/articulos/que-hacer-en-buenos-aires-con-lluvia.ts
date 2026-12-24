import type { Post } from '../posts';

const post: Post = {
  slug: 'que-hacer-en-buenos-aires-con-lluvia',
  title: 'Qué hacer en Buenos Aires un día de lluvia',
  description:
    'Museos, centros culturales, mercados y planes en casa para cuando llueve en Buenos Aires, con chicos, en pareja o con amigos.',
  published: '2026-11-30',
  updated: '2026-12-24',
  alternate: 'what-to-do-in-buenos-aires-when-it-rains',
  status: 'published',
  query: 'qué hacer en buenos aires con lluvia',
  cover: 'malba',
  tags: ['bajo-techo', 'familia'],
  blocks: [
    { type: 'p', text: 'Que llueva no es excusa para quedarse sin plan. Buenos Aires tiene museos, centros culturales y mercados bajo techo en casi todos los barrios, y muchos planes que funcionan igual de bien en el living.' },
    { type: 'h2', text: '¿Qué museos y espacios culturales sirven para un día de lluvia?' },
    { type: 'p', text: 'Para pasar la tarde a resguardo, los museos y centros culturales son lo más seguro: el Bellas Artes, el MALBA, el Planetario, el Museo de Ciencias Naturales y la Usina del Arte. Varios tienen actividades pensadas para chicos. Mirá el horario en el sitio oficial de cada uno antes de ir.' },
    { type: 'placesWhere', kinds: ['Museo', 'Cultura'], limit: 8 },
    { type: 'p', text: 'Para futboleros, el Museo River, dentro del Monumental, es un plan bajo techo para toda la familia: trofeos, camisetas históricas y un cine inmersivo. La visita guiada al estadio es al aire libre, así que con lluvia fuerte confirmá antes si se hace.' },
    { type: 'places', ids: ['estadio-monumental-river'] },
    { type: 'h2', text: '¿Dónde refugiarse en un mercado o en un café notable?' },
    { type: 'p', text: 'Un mercado techado o un café notable son buenos refugios cuando llueve: el Mercado de San Telmo y el Mercado del Progreso, en Caballito, para recorrer, y el Café Tortoni, sobre la Avenida de Mayo, o la Esquina Homero Manzi, en Boedo, para quedarse esperando que pare. Confirmá los horarios en la fuente antes de ir.' },
    { type: 'places', ids: ['mercado-san-telmo', 'mercado-progreso', 'cafe-tortoni', 'homero-manzi'] },
    { type: 'h2', text: '¿Qué hacer en casa si llueve?' },
    { type: 'p', text: 'Si no querés salir, cada plan de Che, hagamos trae su variante para un día de lluvia. Estos se hacen sin salir y están pensados para distintos grupos: en pareja, con amigos o en familia. Elegí el que mejor encaje con la cantidad de gente y la edad de los que están.' },
    { type: 'plans', setting: 'home', limit: 6 },
    { type: 'h2', text: '¿Qué hay para ver hoy cuando llueve?' },
    { type: 'p', text: 'Teatro, cine y muestras son el clásico de los días de lluvia. En la agenda de Che, hagamos podés filtrar por día y por categoría, y cada actividad lleva el enlace a su fuente oficial, donde conviene confirmar horarios y condiciones antes de salir. Si llueve fuerte, confirmá también que la actividad se haga.' },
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
