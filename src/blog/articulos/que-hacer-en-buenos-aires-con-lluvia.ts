import type { Post } from '../posts';

const post: Post = {
  slug: 'que-hacer-en-buenos-aires-con-lluvia',
  title: 'Qué hacer en Buenos Aires un día de lluvia',
  description:
    'Museos, centros culturales, mercados y planes en casa para cuando llueve en Buenos Aires, con chicos, en pareja o con amigos.',
  published: '2026-11-30',
  updated: '2026-12-27',
  verified: '2026-12-25',
  sources: [
    { name: 'Turismo Buenos Aires: museos y qué hacer en la Ciudad', url: 'https://turismo.buenosaires.gob.ar/es' },
    { name: 'Servicio Meteorológico Nacional: pronóstico', url: 'https://www.smn.gob.ar/' },
  ],
  alternate: 'what-to-do-in-buenos-aires-when-it-rains',
  status: 'published',
  query: 'qué hacer en buenos aires con lluvia',
  cover: 'malba',
  tags: ['bajo-techo', 'familia'],
  blocks: [
    { type: 'p', text: 'Que llueva no es excusa para quedarse sin plan. Buenos Aires tiene museos, centros culturales, mercados, teatros, cines y librerías bajo techo en casi todos los barrios, y muchos planes que funcionan igual de bien en el living. Elegí según cuánto dura la lluvia y con quién salís: la tabla de abajo lo resume.' },
    {
      type: 'table',
      caption: 'Qué plan elegir según el tipo de lluvia',
      head: ['Situación', 'Plan que conviene', 'Lugares del sitio'],
      rows: [
        ['Llovizna que pasa rápido', 'Mercado techado o café notable, y salís cuando para', 'Mercado de San Telmo, Café Tortoni'],
        ['Tarde entera de lluvia', 'Museo grande: se recorre sin apuro y sin mojarse', 'Bellas Artes, MALBA, Colección Fortabat'],
        ['Tormenta fuerte', 'Algo cerca de casa o un plan en el living', 'Planes en casa de Che, hagamos'],
        ['Con chicos', 'Planetario, ciencias naturales o teatro de tarde', 'Planetario, Museo de Ciencias Naturales'],
        ['Noche de lluvia', 'Teatro, cine o un bar con música', 'Teatro Colón, Gran Rex, Cinema Devoto'],
      ],
    },
    { type: 'h2', text: '¿Qué museos y espacios culturales sirven para un día de lluvia?' },
    { type: 'p', text: 'Para pasar la tarde a resguardo, los museos y centros culturales son lo más seguro: el Bellas Artes, el MALBA, el Planetario, el Museo de Ciencias Naturales y la Usina del Arte. Varios tienen actividades pensadas para chicos. Mirá el horario en el sitio oficial de cada uno antes de ir.' },
    { type: 'placesWhere', kinds: ['Museo', 'Cultura'], limit: 8 },
    { type: 'p', text: 'Para futboleros, el Museo River, dentro del Monumental, es un plan bajo techo para toda la familia: trofeos, camisetas históricas y un cine inmersivo. La visita guiada al estadio es al aire libre, así que con lluvia fuerte confirmá antes si se hace.' },
    { type: 'places', ids: ['estadio-monumental-river'] },
    { type: 'p', text: 'Si querés algo menos obvio, hay museos chicos que se recorren en una hora: el de Xul Solar, el Museo Evita o la Casa Carlos Gardel, y las muestras temporales del Centro Cultural Recoleta o de la Fundación PROA. En casi todos conviene mirar antes el sitio oficial, porque cierran algún día de la semana.' },
    { type: 'places', ids: ['museo-xul-solar', 'museo-evita', 'museo-casa-gardel', 'centro-cultural-recoleta', 'proa', 'coleccion-fortabat'] },
    { type: 'h2', text: '¿Qué hacer con lluvia a la noche: teatro, cine o una librería?' },
    { type: 'p', text: 'De noche, la lluvia tiene su encanto si el plan es con techo. El Teatro Colón y los teatros de la calle Corrientes tienen funciones casi todos los días, el Ateneo Grand Splendid es una librería dentro de un teatro que se recorre en una hora, y el Cinema Devoto y el Cine Gaumont son opciones de cine. Confirmá cartelera y horarios en cada sitio.' },
    { type: 'places', ids: ['teatro-colon', 'ateneo-grand-splendid', 'cinema-devoto', 'cine-gaumont'] },
    { type: 'h2', text: '¿Dónde refugiarse en un mercado o en un café notable?' },
    { type: 'p', text: 'Un mercado techado o un café notable son buenos refugios cuando llueve: el Mercado de San Telmo y el Mercado del Progreso, en Caballito, para recorrer, y el Café Tortoni, sobre la Avenida de Mayo, o la Esquina Homero Manzi, en Boedo, para quedarse esperando que pare. Confirmá los horarios en la fuente antes de ir.' },
    { type: 'places', ids: ['mercado-san-telmo', 'mercado-progreso', 'cafe-tortoni', 'homero-manzi'] },
    { type: 'h2', text: '¿Qué hacer en casa si llueve?' },
    { type: 'p', text: 'Si no querés salir, cada plan de Che, hagamos trae su variante para un día de lluvia. Estos se hacen sin salir y están pensados para distintos grupos: en pareja, con amigos o en familia. Elegí el que mejor encaje con la cantidad de gente y la edad de los que están.' },
    { type: 'plans', setting: 'home', limit: 6 },
    { type: 'h2', text: '¿Qué hay para ver hoy cuando llueve?' },
    { type: 'p', text: 'Teatro, cine y muestras son el clásico de los días de lluvia. En la agenda de Che, hagamos podés filtrar por día y por categoría, y cada actividad lleva el enlace a su fuente oficial, donde conviene confirmar horarios y condiciones antes de salir. Si llueve fuerte, confirmá también que la actividad se haga.' },
    { type: 'cta', to: '/agenda/hoy', label: 'Ver qué hay hoy' },
    { type: 'cta', to: '/blog/que-hacer-gratis-en-buenos-aires', label: 'Planes gratis para cualquier clima' },
    { type: 'cta', to: '/blog/que-hacer-con-chicos-en-buenos-aires', label: 'Qué hacer con chicos' },
    {
      type: 'faq',
      items: [
        { q: '¿Qué hacer en Buenos Aires cuando llueve?', a: 'Ir a un museo o centro cultural (el Bellas Artes, el MALBA, el Planetario, la Usina del Arte), refugiarse en un mercado techado o un café notable, ver teatro o cine, o hacer un plan en casa.' },
        { q: '¿Qué hacer con chicos un día de lluvia?', a: 'El Planetario, el Museo de Ciencias Naturales y la Usina del Arte son buenas opciones bajo techo. En casa, los planes en familia de Che, hagamos están separados por edad y todos tienen variante para lluvia.' },
        { q: '¿Qué hacer en Buenos Aires con lluvia a la noche?', a: 'Teatro, cine, una librería como el Ateneo Grand Splendid o un bar con música. Confirmá cartelera y horarios en el sitio de cada lugar.' },
        { q: '¿Se pueden hacer planes gratis cuando llueve?', a: 'Sí: varios centros culturales y museos tienen días o muestras sin cargo, y en la agenda de Che, hagamos podés filtrar los planes gratis. Confirmá en la fuente oficial qué días corresponde.' },
        { q: '¿Dónde miro si va a llover?', a: 'En el pronóstico del Servicio Meteorológico Nacional (smn.gob.ar). Antes de ir a un plan al aire libre, confirmá que se haga con lluvia.' },
      ],
    },
  ],
};

export default post;
