import type { Post } from '../posts';

const post: Post = {
  slug: 'que-hacer-con-chicos-en-buenos-aires',
  title: 'Salir con chicos en Buenos Aires: parques y museos por edad',
  description:
    'Lugares, parques y museos para salir con chicos en Buenos Aires, de bebés a más de 6 años. Los planes completos por edad están en la sección En familia.',
  published: '2026-11-30',
  updated: '2026-12-29',
  status: 'published',
  query: 'qué hacer con chicos en buenos aires',
  cover: 'planetario',
  tags: ['familia'],
  blocks: [
    { type: 'p', text: 'Lo que funciona con un bebé no sirve para uno de 7, y al revés. Por eso esta guía separa los planes por edad y suma lugares de la ciudad pensados para ir con chicos. Si buscás todos los planes en familia, con filtros y una página por edad, mirá la sección En familia.' },
    {
      type: 'table',
      caption: 'De un vistazo: qué conviene con chicos según la edad',
      head: ['Edad o tipo de plan', 'Qué conviene', 'Dónde lo encontrás'],
      rows: [
        ['0 a 1 año', 'Planes cortos y tranquilos, a su ritmo', 'Planes de En familia, con notas de seguridad'],
        ['1 a 3 años', 'Planes cortos y simples', 'Planes de En familia'],
        ['3 a 6 años', 'Planes elegidos por edad', 'Planes de En familia'],
        ['6 años en adelante', 'Museo River y planes para más grandes', 'Monumental, en Núñez, y planes de En familia'],
        ['Parques y museos', 'Bosques de Palermo, Jardín Botánico, Planetario, Museo de Ciencias Naturales', 'Palermo y Caballito'],
      ],
    },
    { type: 'cta', to: '/familia', label: 'Ver todos los planes en familia' },
    { type: 'h2', text: '¿Qué hacer con bebés de 0 a 1 año?' },
    { type: 'p', text: 'Con bebés funcionan los planes cortos y tranquilos: explorar con las manos, mirar y escuchar, siempre a su ritmo. En la sección En familia hay planes pensados para 0 a 1 año, como la canasta de tesoros o el rato de piso con espejo, cada uno con sus notas de seguridad.' },
    { type: 'plans', audience: 'family', ages: 'baby', limit: 4 },
    { type: 'h2', text: '¿Qué hacer con chicos de 1 a 3 años?' },
    { type: 'p', text: 'Con chicos de 1 a 3 años conviene elegir planes cortos y simples. Estos son los que tenemos para esa edad: cada uno dice cuánto dura y qué hace falta, y trae sus notas de seguridad. En la sección En familia están todos, con filtros por edad, para que elijas rápido.' },
    { type: 'plans', audience: 'family', ages: 'toddler', limit: 4 },
    { type: 'h2', text: '¿Qué hacer con chicos de 3 a 6 años?' },
    { type: 'p', text: 'Con chicos de 3 a 6 años los planes también se eligen por edad. Estos son los que tenemos: cada uno dice cuánto dura y qué hace falta, y trae sus notas de seguridad. En la sección En familia están todos, con una página por edad y filtros.' },
    { type: 'plans', audience: 'family', ages: 'preschool', limit: 4 },
    { type: 'h2', text: '¿Qué hacer con chicos de 6 años en adelante?' },
    { type: 'p', text: 'A esta edad muchos chicos ya son futboleros: el Museo River, en el Monumental, tiene trofeos, camisetas, juegos interactivos y una visita guiada que termina saliendo al campo por el túnel, como los jugadores. Las opciones de visita cambian según partidos y recitales, así que confirmalas en el sitio oficial de River antes de ir.' },
    { type: 'places', ids: ['estadio-monumental-river'] },
    { type: 'plans', audience: 'family', ages: 'kid', limit: 4 },
    { type: 'cta', to: '/familia', label: 'Ver todos los planes en familia' },
    { type: 'h2', text: '¿Adónde ir con chicos en la ciudad?' },
    { type: 'p', text: 'Además de los planes, hay lugares de la ciudad pensados para ir con chicos: parques como los Bosques de Palermo, el Jardín Botánico o la Reserva Ecológica, y museos como el Planetario o el de Ciencias Naturales. Abajo están los que marcamos como aptos para chicos, con su barrio y el botón para llegar.' },
    { type: 'placesWhere', kids: true, limit: 8 },
    { type: 'p', text: 'Para que la salida salga bien, elegí un solo plan por jornada y dejá aire entre una cosa y la siguiente, sin apuro. Llevá agua, algo rico para comer, toallitas y una muda de ropa; en verano sumá gorra y protector, y con lluvia tené un museo como alternativa. Antes de ir a un lugar cerrado, confirmá en su sitio oficial si abre ese día y qué condiciones tiene la entrada, porque cambian.' },
    { type: 'cta', to: '/blog/piletas-en-buenos-aires-para-pasar-el-dia', label: 'Ver las piletas para pasar el día' },
    {
      type: 'faq',
      items: [
        { q: '¿Qué hacer con chicos en Buenos Aires?', a: 'Parques como los Bosques de Palermo, el Jardín Botánico o la Reserva Ecológica, museos como el Planetario o el de Ciencias Naturales, y planes en casa separados por edad, todos sin gasto obligatorio.' },
        { q: '¿Hay planes para bebés?', a: 'Sí. En “En familia” hay planes pensados para 0 a 1 año, como la canasta de tesoros o el rato de piso con espejo, cada uno con sus notas de seguridad.' },
        { q: '¿Cómo elegir un plan según la edad de los chicos?', a: 'Con bebés y chicos de 1 a 3 años, planes cortos y tranquilos; de 3 a 6, actividades pensadas para su edad; desde los 6, museos y recorridos más largos. En “En familia” están separados por edad y con sus notas de seguridad.' },
      ],
    },
  ],
};

export default post;
