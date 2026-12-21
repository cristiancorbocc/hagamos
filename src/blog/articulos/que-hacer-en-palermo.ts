import type { Post } from '../posts';

const post: Post = {
  slug: 'que-hacer-en-palermo',
  title: 'Qué hacer en Palermo: parques, museos y calles para caminar',
  description:
    'Guía de Palermo para visitantes y vecinos: el Rosedal, el Jardín Japonés, el MALBA, Palermo Soho y más lugares para recorrer, con la agenda de la zona.',
  published: '2026-12-01',
  updated: '2026-12-21',
  verified: '2026-12-21',
  sources: [
    { name: 'Buenos Aires Ciudad: Jardín Japonés', url: 'https://jardinjapones.org.ar/' },
    { name: 'MALBA: horarios y visitas', url: 'https://www.malba.org.ar/' },
    { name: 'Planetario Galileo Galilei', url: 'https://buenosaires.gob.ar/planetario' },
    { name: 'Museo Evita', url: 'https://www.museoevita.org/' },
  ],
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
    { type: 'h2', text: '¿Cómo armar un día en Palermo según el tiempo que tengas?' },
    { type: 'p', text: 'Con medio día alcanza el Rosedal y Palermo Soho; con un día completo se suma un museo, y con dos días Palermo se reparte entre parques, arte y salidas de noche. Esta tabla ordena la zona según el tiempo y el clima, y los horarios se confirman siempre en cada sitio oficial porque cambian en feriados.' },
    {
      type: 'table',
      caption: 'Plan para Palermo según el tiempo disponible',
      head: ['Tiempo', 'Plan', 'Para quién'],
      rows: [
        ['Media mañana', 'Rosedal y Jardín Japonés', 'Quien quiere aire libre y fotos sin apuro.'],
        ['Un día', 'Parque por la mañana, Palermo Soho al mediodía y MALBA a la tarde', 'Primera visita a la ciudad.'],
        ['Día de calor', 'Museos con techo (MALBA, Museo Evita) y Jardín Botánico temprano', 'Verano: dejá el aire libre para las primeras horas.'],
        ['Día de lluvia', 'MALBA, Planetario y los cafés de Palermo Soho', 'Todos; confirmá horarios del día.'],
      ],
    },
    { type: 'places', ids: ['museo-evita', 'museo-sivori', 'ecoparque'], notes: { 'museo-evita': 'Museo sobre la vida de Eva Perón, en una casona de Palermo: plan cubierto para un día de calor o de lluvia.', 'museo-sivori': 'Museo de arte argentino en el Rosedal: se combina con un paseo por el parque.', ecoparque: 'Antiguo zoológico convertido en espacio de conservación; confirmá condiciones de entrada en su sitio oficial.' } },
    { type: 'cta', to: '/blog/que-hacer-un-dia-de-calor-en-buenos-aires', label: 'Ver qué hacer un día de calor' },
    { type: 'cta', to: '/blog/que-hacer-en-buenos-aires-con-lluvia', label: 'Ver qué hacer si llueve' },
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
        { q: '¿Qué hacer en Palermo si llueve o hace calor?', a: 'Elegí planes bajo techo: el MALBA, el Museo Evita y el Planetario sirven para dos o tres horas. Si hace calor, dejá el Rosedal o el Jardín Botánico para la mañana temprano y confirmá horarios en cada sitio oficial.' },
        { q: '¿Hay planes gratis en Palermo?', a: 'Sí: el Rosedal, el Jardín Botánico y las calles de Palermo Soho se recorren sin entrada. En la agenda también hay actividades gratuitas, que podés filtrar.' },
      ],
    },
  ],
};

export default post;
