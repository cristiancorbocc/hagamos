import type { Post } from '../posts';

// Guía de River Plate (pedido del dueño, 08/12/2026): que la visita a River aparezca con la misma fuerza que La Boca.
// Datos verificados el 08/12/2026 en Turismo BA y en las notas sobre el Bodegón 1901. Sin precios ni horarios.
const post: Post = {
  slug: 'visitar-river-plate-museo-y-monumental',
  title: 'Visitar River Plate: Museo River, tour del Monumental y bodegón',
  description:
    'Cómo visitar River Plate en Núñez: qué tiene el Museo River, cómo es el tour del Monumental, dónde comer en el estadio, cómo llegar y qué hacer cerca.',
  published: '2026-12-08',
  verified: '2026-12-08',
  alternate: 'river-plate-stadium-tour-and-museum',
  status: 'published',
  query: 'visitar el monumental de river',
  cover: 'estadio-monumental-river',
  tags: ['visita', 'barrios', 'amigos'],
  blocks: [
    {
      type: 'p',
      text: 'Visitar River Plate es uno de los grandes planes futboleros de Buenos Aires. En el Monumental, en Núñez, se recorre el Museo River, se hace la visita guiada al estadio más grande de Sudamérica, con salida al campo por el túnel, y se come en el bodegón del club con vista a la cancha.',
    },
    { type: 'places', ids: ['estadio-monumental-river', 'bodegon-1901'] },
    { type: 'h2', text: '¿Qué es el Monumental y por qué vale la visita?' },
    {
      type: 'p',
      text: 'El Monumental es la cancha del Club Atlético River Plate desde 1938. Ahí se jugó la final del Mundial 78, la que Argentina ganó por primera vez, y ahí juega la Selección muchos de sus partidos. Después de las últimas reformas, el sitio de turismo de la Ciudad lo describe como el recinto deportivo más grande de Sudamérica.',
    },
    {
      type: 'p',
      text: 'Hoy lleva el nombre Mâs Monumental por un acuerdo de patrocinio, pero para todo el mundo sigue siendo el Monumental, la casa del Millonario.',
    },
    {
      type: 'p',
      text: 'River no es solo fútbol: el club es una ciudad deportiva junto a la avenida Figueroa Alcorta, con canchas, piletas, gimnasios y escuelas, y el estadio es también el escenario de los recitales más grandes que pasan por el país. Para quien viene de visita, el plan es el museo y el tour; para el hincha, es volver a casa.',
    },
    { type: 'h2', text: '¿Qué hay en el Museo River?' },
    {
      type: 'p',
      text: 'El Museo River abrió en 2009 y ocupa unos 3.500 metros cuadrados dentro del estadio. Está armado por áreas temáticas que siguen fechas emblemáticas del club: los orígenes en La Boca, los primeros pasos en el profesionalismo, los títulos y los ídolos.',
    },
    {
      type: 'p',
      text: 'Tiene una sala de trofeos, un sector de camisetas históricas, el túnel River Infinito y un espacio dedicado a la Copa Libertadores 2018, la final ganada en Madrid.',
    },
    {
      type: 'list',
      items: [
        'Sala de trofeos, con las copas nacionales e internacionales del club.',
        'Camisetas históricas del club.',
        'El túnel River Infinito y el sector de la Libertadores 2018.',
        'Un cine con un espectáculo inmersivo sobre la pasión de los hinchas.',
        'Un muro interactivo, juegos de preguntas digitales y una cabina para sacarte una foto con los jugadores del plantel.',
      ],
    },
    {
      type: 'table',
      caption: 'Visitar River Plate en un vistazo',
      head: ['Parte de la visita', 'Qué es', 'Ideal para'],
      rows: [
        ['Museo River', 'La historia del club, los trofeos y las camisetas', 'Hinchas, familias y curiosos del fútbol'],
        ['Visita guiada al Monumental', 'Recorrido por el estadio que termina con la salida al campo por el túnel', 'La foto que todos quieren'],
        ['Bodegón 1901', 'Restaurante de bodegón dentro del estadio, con vista a la cancha', 'Almuerzo o cena después de la visita'],
        ['Parque de los Niños', 'Parque frente al río, a pocas cuadras', 'Bajar el almuerzo al aire libre'],
      ],
    },
    { type: 'h2', text: '¿Cómo es el tour por el Monumental?' },
    {
      type: 'p',
      text: 'La entrada al museo incluye o permite sumar la visita guiada al estadio, según la opción que elijas. El recorrido pasa por las tribunas y termina con la experiencia que más se fotografía: salir al campo de juego por el túnel, como un jugador.',
    },
    {
      type: 'p',
      text: 'Las opciones de visita, los días y los horarios cambian según los entrenamientos, los partidos y los recitales, así que confirmalos en el sitio oficial de River antes de ir. Los días de partido la visita al estadio puede pasarse a otro día.',
    },
    { type: 'h2', text: '¿Dónde comer en River?' },
    {
      type: 'p',
      text: 'Sin salir del estadio está el Bodegón 1901, que River abrió en febrero de 2026 debajo de la tribuna Belgrano. Tiene ventanales hacia el campo, una explanada al aire libre y lugar para más de 240 personas. La carta es de bodegón porteño: milanesas, carnes, pastas, empanadas, tortilla y postres, con vinos, cervezas y tragos.',
    },
    {
      type: 'p',
      text: 'Se entra por la avenida Udaondo, frente al Parque de la Innovación, y conviene reservar por su Instagram. Los días de partido o recital no abre al público. El club tiene además otros dos espacios gastronómicos, Banda y Glorias.',
    },
    {
      type: 'p',
      text: 'Si preferís salir del estadio, Núñez y Belgrano tienen bodegones, pizzerías y bares de barrio a pocas cuadras. Para cerrar el día, La Escuela es un bar notable de Núñez donde van los vecinos, y Al Fondo Bar es un bar escondido al fondo de un restaurante.',
    },
    { type: 'places', ids: ['la-escuela-nunez', 'al-fondo-bar'] },
    { type: 'h2', text: '¿Cómo llegar al Monumental?' },
    {
      type: 'p',
      text: 'El museo está en la avenida Presidente Figueroa Alcorta 7597. El estadio queda técnicamente en Belgrano, sobre el límite con Núñez, pero todos lo ubican en Núñez. Llegan varias líneas de colectivo por Figueroa Alcorta, Libertador y Lugones, y el tren Mitre y el Belgrano Norte tienen estaciones en la zona; el planificador de viajes de la Ciudad te da la combinación desde donde estés. Si vas en auto, el bodegón ofrece estacionamiento en el playón del estadio sobre Figueroa Alcorta.',
    },
    { type: 'h2', text: '¿Qué hacer cerca de River?' },
    {
      type: 'p',
      text: 'La zona norte junto al río da para completar el día. El Parque de los Niños, frente al río, tiene costanera y bicisenda. El Museo Sitio de Memoria ESMA, Patrimonio Mundial de la UNESCO, queda sobre la avenida del Libertador y es una visita dura y necesaria. El Parque de la Memoria está sobre la Costanera Norte. Y si querés seguir con juegos, Jobs Núñez tiene bowling, minigolf y una pista de autitos enorme.',
    },
    { type: 'placesWhere', zone: 'Norte', limit: 6 },
    { type: 'cta', to: '/recorridos/river-plate-y-nunez', label: 'Ver el recorrido de un día de River en Núñez' },
    { type: 'cta', to: '/lugares/estadio-monumental-river', label: 'Ver la ficha del Monumental y el Museo River' },
    {
      type: 'faq',
      items: [
        {
          q: '¿Se puede visitar el estadio de River?',
          a: 'Sí. El Museo River ofrece la visita guiada al Monumental, que recorre el estadio y termina con la salida al campo por el túnel. Las opciones y los horarios cambian por partidos, entrenamientos y recitales: confirmalos en el sitio oficial de River.',
        },
        {
          q: '¿Dónde queda el Museo River?',
          a: 'En el estadio Monumental, avenida Presidente Figueroa Alcorta 7597, en el límite entre Belgrano y Núñez, en el norte de la Ciudad de Buenos Aires.',
        },
        {
          q: '¿Se puede comer dentro del Monumental?',
          a: 'Sí. El Bodegón 1901 está debajo de la tribuna Belgrano, con vista al campo, y tiene entrada propia por la avenida Udaondo. Conviene reservar, y los días de partido o recital no abre al público.',
        },
        {
          q: '¿Cuánto tiempo lleva visitar River?',
          a: 'Para el museo y la visita guiada sin apuro, calculá media jornada. Si sumás el almuerzo en el bodegón y un paseo por el río, es un día entero.',
        },
        {
          q: '¿Qué conviene más, visitar River o La Boca?',
          a: 'Son dos planes distintos y se pueden hacer los dos. River combina el estadio más grande de Sudamérica con un museo moderno y el río cerca; La Boca suma Caminito y el arte del barrio. Si sos futbolero, hacé los dos.',
        },
      ],
    },
  ],
  sources: [
    { name: 'Museo River, Turismo Buenos Aires', url: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/museo-river' },
    { name: 'River Plate Stadium and Museum, Turismo Buenos Aires', url: 'https://turismo.buenosaires.gob.ar/en/article/river-plate-stadium-and-museum' },
    { name: 'Bodegón 1901, El Cronista (10/02/2026)', url: 'https://www.cronista.com/clase/break/como-es-el-nuevo-restaurante-con-vistas-panoramicas-al-campo-de-juego-del-estadio-monumental' },
    { name: 'Bodegón 1901, La Página Millonaria (06/03/2026)', url: 'https://lapaginamillonaria.com/river-plate/precios-el-menu-y-como-reservar-para-ir-a-comer-al-bodegon-1901-de-river' },
  ],
};

export default post;
