import type { Post } from '../posts';

// Fuentes: agenda de Turismo BA y sitios oficiales de cada actividad, semana del 30/11 al 08/12/2026
// (content/events.json: tba-pf0un Mirador Obelisco, tba-11hvkvz telescopio del Planetario, tba-brjr4g La Bomba de Tiempo,
// tba-1y37pqt Milonga de campeones, tba-ixvw79 Microteatro, tba-60p67f y tba-gce70f Teatro Ciego, tba-v25mh8 Fuerza Bruta,
// tba-prccep La ratonera, tba-jleq1z La función que sale mal, tba-6on4oe Cuando Frank conoció a Carlitos, tba-qjggum Die Walküre).
// Bares, clubes y milongas: src/places/places.ts.
const post: Post = {
  slug: 'que-hacer-en-buenos-aires-de-noche',
  title: 'Qué hacer en Buenos Aires de noche: planes con día y horario',
  description:
    'Qué hacer de noche en Buenos Aires: miradores, teatro en Corrientes, tango, jazz, bares notables, coctelerías y planes gratis, con días y horarios reales.',
  published: '2026-12-02',
  verified: '2026-12-02',
  sources: [
    { name: 'Turismo BA: eventos en la Ciudad', url: 'https://turismo.buenosaires.gob.ar/es/eventos' },
    { name: 'Mirador Obelisco (Turismo BA)', url: 'https://turismo.buenosaires.gob.ar/es/article/mirador-obelisco' },
    { name: 'Planetario Galileo Galilei: observación por telescopio', url: 'https://planetario.buenosaires.gob.ar/telescopios' },
    { name: 'Ciudad Cultural Konex: La Bomba de Tiempo', url: 'https://www.cckonex.org/espectaculo/la-bomba-de-tiempo/' },
    { name: 'Casa de la Cultura: Milonga de campeones', url: 'https://casadelaculturaba.org/actividad/milonga-de-campeones/' },
    { name: 'Microteatro Buenos Aires', url: 'https://www.microteatro.com.ar/' },
    { name: 'Teatro Ciego: A ciegas gourmet', url: 'https://teatrociego.org/a-ciegas-gourmet/' },
    { name: 'Fuerza Bruta (Turismo BA)', url: 'https://turismo.buenosaires.gob.ar/es/article/fuerza-bruta' },
    { name: 'Teatro Colón: Die Walküre', url: 'https://teatrocolon.org.ar/produccion/die-walkure/' },
  ],
  alternate: 'buenos-aires-nightlife-guide',
  status: 'published',
  query: 'qué hacer en buenos aires de noche',
  cover: 'puerto-madero',
  tags: ['amigos', 'pareja', 'visita'],
  blocks: [
    {
      type: 'p',
      text: 'De noche, Buenos Aires ofrece teatro sobre la avenida Corrientes, tango en milongas que terminan de madrugada, jazz en Palermo, bares notables con más de un siglo, coctelerías de nivel mundial y planes gratis como mirar el cielo con telescopio en el Planetario. Acá están ordenados por tipo de salida, con días y horarios.',
    },
    { type: 'h2', text: 'Planes de noche según el día' },
    {
      type: 'table',
      caption: 'Planes nocturnos con día y horario (programación publicada para diciembre de 2026)',
      head: ['Plan', 'Dónde', 'Días y horario', 'Entrada'],
      rows: [
        ['La Bomba de Tiempo (percusión)', 'Ciudad Cultural Konex, Balvanera', 'Lunes, 20 h', 'Con entrada'],
        ['Milonga de campeones (tango)', 'Casa de la Cultura, Monserrat', 'Lunes, 18 a 21 h', 'Gratis'],
        ['Microteatro (obras cortas)', 'Microteatro Buenos Aires, Palermo', 'Martes a domingo, desde las 20 h', 'Con entrada'],
        ['Mirador del Obelisco', 'Obelisco, San Nicolás', 'Domingo a miércoles hasta las 21 h; jueves a sábado hasta las 23:45', 'Con entrada'],
        ['Fuerza Bruta Aven', 'Sala SinPiso, Palermo', 'Jueves y viernes 21 h, sábados 20 h, domingos 19 h', 'Con entrada'],
        ['Teatro Ciego: A ciegas gourmet', 'Teatro Ciego, Palermo', 'Jueves 21:30, viernes 21 h, sábados 22 h, domingos 20 h', 'Con entrada'],
        ['Observación por telescopio', 'Planetario Galileo Galilei, Palermo', 'Sábados y domingos, 20 h (si el cielo está despejado)', 'Gratis'],
      ],
    },
    {
      type: 'p',
      text: 'Los horarios son los que publicó cada organizador para la primera semana de diciembre de 2026 y pueden cambiar en feriados. La agenda del sitio se actualiza todos los días con lo que pasa en la semana.',
    },
    { type: 'h2', text: '¿Qué espectáculos hay en la avenida Corrientes?' },
    {
      type: 'p',
      text: 'La calle Corrientes, entre el Obelisco y el Abasto, concentra la mayor cantidad de salas de la ciudad. Casi todas tienen función de miércoles a domingo a partir de las 20 h y doble función los sábados. En diciembre de 2026 sigue en cartel la comedia La función que sale mal en el Multiteatro Comafi.',
    },
    {
      type: 'p',
      text: 'Siguen también el clásico policial La ratonera en el Teatro Liceo y Cuando Frank conoció a Carlitos en el Multitabarís.',
    },
    {
      type: 'p',
      text: 'Para algo distinto, Teatro Ciego propone obras y cenas en oscuridad total, y Fuerza Bruta Aven es un espectáculo aéreo donde el público está de pie en medio de la acción. En el Teatro Colón, la ópera Die Walküre tiene funciones hasta el sábado 5 a las 20 h y cierra el domingo 6 a las 17 h.',
    },
    { type: 'h2', text: '¿Dónde bailar tango y escuchar música en vivo de noche?' },
    {
      type: 'p',
      text: 'Las milongas son el plan nocturno más porteño: se baila hasta tarde y varias dan clase para principiantes antes de empezar, así que no hace falta saber. Salón Canning y La Viruta, en Palermo, son de las más conocidas; La Catedral Club, en un galpón de Almagro, tiene un aire más bohemio.',
    },
    {
      type: 'p',
      text: 'Los lunes, La Bomba de Tiempo llena el Konex con su show de percusión improvisada.',
    },
    { type: 'places', ids: ['salon-canning', 'la-viruta', 'la-catedral-club', 'konex'] },
    {
      type: 'p',
      text: 'Si preferís escuchar sentado, Palermo tiene dos clubes de jazz con funciones casi todas las noches: Thelonious Club y Borges 1975, una librería y bar en una casona de Palermo Soho. Para recitales y fiestas, Niceto Club es un clásico de la noche de la ciudad.',
    },
    { type: 'places', ids: ['thelonious', 'borges-1975', 'niceto-club'] },
    { type: 'h2', text: '¿Qué bares notables y coctelerías conviene probar de noche?' },
    {
      type: 'p',
      text: 'Para una noche tranquila con historia, los bares notables son únicos de Buenos Aires: 36 Billares, sobre la Avenida de Mayo, tiene mesas de billar y tango; el Bar El Federal, en San Telmo, funciona en un edificio del siglo XIX con comida de bodegón.',
    },
    {
      type: 'p',
      text: 'Para un trago de autor, Florería Atlántico, escondida debajo de una florería en Retiro, figura entre los mejores bares de América Latina.',
    },
    { type: 'places', ids: ['36-billares', 'bar-el-federal', 'floreria-atlantico', 'palermo-soho'] },
    { type: 'h2', text: 'Planes de noche gratis' },
    {
      type: 'list',
      items: [
        'Observación por telescopio en el Planetario: sábados y domingos a las 20 h, si el cielo está despejado.',
        'Milonga de campeones en la Casa de la Cultura: los lunes de 18 a 21 h, con entrada libre.',
        'Caminar Puerto Madero de noche, cruzar el Puente de la Mujer y seguir por los diques iluminados.',
        'Dar una vuelta por Plaza Serrano y las calles de Palermo Soho, que a la noche se llenan de gente.',
      ],
    },
    { type: 'h2', text: 'Para salir con amigos o en pareja' },
    {
      type: 'p',
      text: 'Estos planes del sitio están pensados para una salida de noche; cada uno dice cuánto cuesta más o menos y qué hace falta.',
    },
    { type: 'plans', audience: 'friends', setting: 'out', limit: 3 },
    { type: 'plans', audience: 'couple', setting: 'out', limit: 3 },
    { type: 'cta', to: '/blog/bares-tematicos-y-ocultos-en-buenos-aires', label: 'Bares temáticos y ocultos, por barrio' },
    { type: 'cta', to: '/agenda', label: 'Ver qué hay esta noche en la agenda' },
    {
      type: 'faq',
      items: [
        {
          q: '¿Qué se puede hacer gratis de noche en Buenos Aires?',
          a: 'Mirar el cielo con telescopio en el Planetario los sábados y domingos a las 20 h, ir a la Milonga de campeones de la Casa de la Cultura los lunes de 18 a 21 h y caminar Puerto Madero o Palermo Soho.',
        },
        {
          q: '¿Qué hacer un lunes a la noche en Buenos Aires?',
          a: 'El lunes es el día de La Bomba de Tiempo, el show de percusión del Konex a las 20 h. También está la Milonga de campeones, gratis, de 18 a 21 h en la Casa de la Cultura.',
        },
        {
          q: '¿A qué hora se sale de noche en Buenos Aires?',
          a: 'Tarde: el teatro empieza alrededor de las 20 h, se cena después de las 21 h y las milongas y los clubes recién se llenan pasada la medianoche.',
        },
        {
          q: '¿Dónde ver la ciudad de noche desde arriba?',
          a: 'En el mirador del Obelisco, que de jueves a sábado abre hasta las 23:45 y de domingo a miércoles hasta las 21 h. Hay que sacar entrada.',
        },
      ],
    },
  ],
};

export default post;
