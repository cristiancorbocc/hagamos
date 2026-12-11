import type { Post } from '../posts';

const post: Post = {
  slug: 'que-hacer-con-chicos-en-buenos-aires',
  title: 'Salir con chicos en Buenos Aires: lugares, parques y museos por edad',
  description:
    'Lugares, parques y museos para salir con chicos en Buenos Aires, de bebés a más de 6 años. Los planes completos por edad están en la sección En familia.',
  published: '2026-11-30',
  status: 'published',
  query: 'qué hacer con chicos en buenos aires',
  cover: 'planetario',
  tags: ['familia'],
  blocks: [
    { type: 'p', text: 'Lo que funciona con un bebé no sirve para uno de 7, y al revés. Por eso esta guía separa los planes por edad y suma lugares de la ciudad pensados para ir con chicos. Si buscás todos los planes en familia, con filtros y una página por edad, mirá la sección En familia.' },
    { type: 'cta', to: '/familia', label: 'Ver todos los planes en familia' },
    { type: 'h2', text: 'Con bebés (0 a 1 año)' },
    { type: 'p', text: 'Planes cortos y tranquilos: explorar con las manos, mirar y escuchar, siempre a su ritmo.' },
    { type: 'plans', audience: 'family', ages: 'baby', limit: 4 },
    { type: 'h2', text: 'De 1 a 3 años' },
    { type: 'plans', audience: 'family', ages: 'toddler', limit: 4 },
    { type: 'h2', text: 'De 3 a 6 años' },
    { type: 'plans', audience: 'family', ages: 'preschool', limit: 4 },
    { type: 'h2', text: 'De 6 años en adelante' },
    { type: 'p', text: 'A esta edad muchos chicos ya son futboleros: el Museo River, en el Monumental, tiene trofeos, camisetas, juegos interactivos y una visita guiada que termina saliendo al campo por el túnel, como los jugadores.' },
    { type: 'places', ids: ['estadio-monumental-river'] },
    { type: 'plans', audience: 'family', ages: 'kid', limit: 4 },
    { type: 'cta', to: '/familia', label: 'Ver todos los planes en familia' },
    { type: 'h2', text: 'Lugares para ir con chicos' },
    { type: 'placesWhere', kids: true, limit: 8 },
    { type: 'cta', to: '/blog/piletas-en-buenos-aires-para-pasar-el-dia', label: 'Ver las piletas para pasar el día' },
    {
      type: 'faq',
      items: [
        { q: '¿Qué hacer con chicos en Buenos Aires?', a: 'Parques como los Bosques de Palermo, el Jardín Botánico o la Reserva Ecológica, museos como el Planetario o el de Ciencias Naturales, y planes en casa separados por edad, todos sin gasto obligatorio.' },
        { q: '¿Hay planes para bebés?', a: 'Sí. En “En familia” hay planes pensados para 0 a 1 año, como la canasta de tesoros o el rato de piso con espejo, cada uno con sus notas de seguridad.' },
      ],
    },
  ],
};

export default post;
