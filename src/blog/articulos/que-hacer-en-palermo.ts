import type { Post } from '../posts';

const post: Post = {
  slug: 'que-hacer-en-palermo',
  title: 'Qué hacer en Palermo: parques, museos y calles para caminar',
  description:
    'Guía de Palermo para visitantes y vecinos: el Rosedal, el Jardín Japonés, el MALBA, Palermo Soho y más lugares para recorrer, con la agenda de la zona.',
  published: '2026-12-01',
  alternate: 'things-to-do-in-palermo',
  status: 'published',
  query: 'qué hacer en palermo buenos aires',
  cover: 'jardin-japones',
  tags: ['barrios', 'visita'],
  blocks: [
    { type: 'p', text: 'Palermo es el barrio más grande y más variado para salir en Buenos Aires: tiene los parques más amplios de la ciudad, museos de primer nivel y calles empedradas llenas de bares, diseño y murales. Se puede dedicar un día entero solo a caminarlo. Esta guía junta lugares reales de la zona, ordenados por tipo de plan.' },
    { type: 'h2', text: '¿Dónde pasar la tarde al aire libre en Palermo?' },
    { type: 'p', text: 'El Rosedal y los Bosques de Palermo son el punto de encuentro para pasar la tarde al aire libre, con lagos y senderos. Muy cerca están el Jardín Japonés y el Jardín Botánico, más tranquilos y buenos para una caminata lenta. Son opciones para ir en pareja, con amigos o con chicos.' },
    { type: 'places', ids: ['rosedal', 'jardin-japones', 'jardin-botanico'] },
    { type: 'h2', text: '¿Qué museos y cosas para ver hay en Palermo?' },
    { type: 'p', text: 'Si querés algo cubierto, el MALBA reúne arte latinoamericano moderno y contemporáneo y tiene cine propio. Para ir con chicos o con curiosos del espacio, el Planetario Galileo Galilei es un edificio que ya vale la visita por fuera. Revisá en cada sitio oficial qué muestras o funciones hay antes de ir.' },
    { type: 'places', ids: ['malba', 'planetario'] },
    { type: 'h2', text: '¿Dónde caminar entre calles, ferias y barrios vecinos?' },
    { type: 'p', text: 'Plaza Serrano y Palermo Soho son para caminar sin rumbo: bares, tiendas de diseño y murales en cada esquina. Hacia Colegiales queda el Mercado de Pulgas, ideal para revolver objetos antiguos, y hacia Chacarita el cementerio más grande de la ciudad, un paseo distinto para quienes disfrutan del patrimonio.' },
    { type: 'places', ids: ['palermo-soho', 'mercado-de-pulgas', 'cementerio-chacarita'] },
    { type: 'h2', text: 'Más lugares de la zona' },
    { type: 'p', text: 'Todos los lugares de Palermo y Chacarita que tenemos cargados, en la misma lista y con el botón para llegar.' },
    { type: 'placesWhere', zone: 'Palermo y Chacarita', limit: 8 },
    { type: 'cta', to: '/lugares', label: 'Ver todos los lugares' },
    { type: 'h2', text: 'Actividades de la agenda en Palermo' },
    { type: 'p', text: 'Además de los lugares fijos, la agenda de Che, hagamos muestra actividades de fuentes oficiales y se puede filtrar por barrio. Elegí Palermo para ver qué hay en los próximos días, y confirmá siempre horarios en el enlace de la fuente.' },
    { type: 'cta', to: '/agenda?barrio=palermo', label: 'Ver la agenda de Palermo' },
    {
      type: 'faq',
      items: [
        { q: '¿Qué hacer en Palermo en un día?', a: 'Una combinación simple: mañana en el Rosedal o el Jardín Japonés, almuerzo y caminata por Palermo Soho, y la tarde en el MALBA. Confirmá horarios en cada sitio oficial.' },
        { q: '¿Qué hacer en Palermo con chicos?', a: 'El Rosedal, el Jardín Botánico y el Planetario son los más pensados para ir con chicos. Hay espacio para correr y cosas para mirar.' },
        { q: '¿Hay planes gratis en Palermo?', a: 'Sí: el Rosedal, el Jardín Botánico y las calles de Palermo Soho se recorren sin entrada. En la agenda también hay actividades gratuitas, que podés filtrar.' },
      ],
    },
  ],
};

export default post;
