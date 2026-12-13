import type { Post } from '../posts';

// Datos: fichas de src/places/places.ts y details.ts (cada una con su fuente y fecha de verificación).
const post: Post = {
  slug: 'jazz-en-vivo-en-buenos-aires',
  title: 'Jazz en vivo en Buenos Aires: clubes para una noche',
  description:
    'Dónde escuchar jazz en vivo en Buenos Aires: clubes de Palermo y Recoleta, big bands para bailar swing y cómo elegir según el estilo que te guste.',
  published: '2026-12-13',
  updated: '2026-12-13',
  status: 'published',
  query: 'jazz en vivo en buenos aires',
  cover: 'thelonious',
  tags: ['pareja', 'amigos'],
  blocks: [
    {
      type: 'p',
      text: 'Para escuchar jazz en vivo en Buenos Aires, la mayoría de los clubes están en Palermo y Recoleta: Thelonious Club, Bebop Club, Virasoro Bar, Borges 1975, Jazz Voyeur y Prez Jazz Club. Son salas chicas, de mesas cerca del escenario, donde la música es la protagonista. Elegí según el estilo y mirá la cartelera de cada club.',
    },
    { type: 'h2', text: '¿Qué club de jazz elegir según lo que buscás?' },
    {
      type: 'p',
      text: 'Cada club tiene su personalidad: algunos programan jazz moderno, otros hard bop o swing para bailar. Esta tabla resume lo que dicen las fichas de nuestra guía para que decidas rápido. El estilo cambia de noche a noche, así que la cartelera de cada sala manda.',
    },
    {
      type: 'table',
      caption: 'Los clubes de jazz de Buenos Aires, de un vistazo',
      head: ['Club', 'Barrio', 'Ideal para', 'Lo que lo distingue'],
      rows: [
        ['Thelonious Club', 'Palermo', 'Escuchar de cerca', 'Funciones casi todas las noches y muy buena acústica'],
        ['Bebop Club', 'Palermo', 'Pareja o amigos', 'Sótano con piano de cola, big bands, soul y blues'],
        ['Virasoro Bar', 'Palermo', 'Escuchar con atención', 'Casona de los años 20, jazz moderno y pocas mesas'],
        ['Borges 1975', 'Palermo Soho', 'Salida tranquila', 'Librería, bar y club de jazz en una casona'],
        ['Jazz Voyeur Club', 'Recoleta', 'Swing, bossa y jazz actual', 'Subsuelo de un hotel, con músicos locales'],
        ['Prez Jazz Club', 'Recoleta', 'Jazz clásico', 'Hard bop y barra de cócteles'],
        ['Swing City', 'Villa Crespo', 'Bailar', 'Big bands y pista de lindy hop'],
      ],
    },
    { type: 'h2', text: '¿Dónde escuchar jazz en Palermo?' },
    {
      type: 'p',
      text: 'Palermo concentra la mayor parte de la escena y es el barrio más fácil para combinar música con cena y una caminata después. Thelonious y Bebop tienen funciones casi todas las noches, Virasoro apuesta al jazz moderno y Borges 1975 suma librería y bar en una casona de Palermo Soho.',
    },
    {
      type: 'places',
      ids: ['thelonious', 'bebop-club', 'virasoro-bar', 'borges-1975'],
      notes: {
        'bebop-club': 'Mirá la cartelera y sacá entrada antes: varios shows se agotan.',
        'virasoro-bar': 'Suele haber dos funciones por noche; reservá por la web.',
      },
    },
    { type: 'h2', text: '¿Hay clubes de jazz en Recoleta?' },
    {
      type: 'p',
      text: 'Sí, y los dos funcionan en subsuelos de hoteles de la zona. Jazz Voyeur Club tiene unos veinte años de historia y una grilla que va del swing a la bossa; Prez Jazz Club abrió en 2022 y tira más al hard bop. Quedan cerca uno del otro, así que se puede combinar con una cena en el barrio.',
    },
    { type: 'places', ids: ['jazz-voyeur', 'prez-jazz-club'] },
    { type: 'h2', text: '¿Dónde se puede bailar al ritmo del jazz?' },
    {
      type: 'p',
      text: 'En Swing City, en Villa Crespo. Empezó como escuela de baile y desde 2023 funciona también como club, con big bands al estilo de los años 30. Cuando arranca la música, la pista se llena de bailarines de lindy hop. Llevá calzado cómodo y animate, aunque no sepas bailar.',
    },
    { type: 'places', ids: ['swing-city', 'torquato-tasso'], notes: { 'torquato-tasso': 'Sala de San Telmo ligada al tango, con ciclos de jazz y folklore.' } },
    { type: 'h2', text: '¿Cómo armar una noche de jazz sin errores?' },
    {
      type: 'p',
      text: 'Lo que más suma es mirar quién toca antes de salir: el estilo cambia mucho de una noche a otra y de un club a otro. Reservá o sacá entrada con tiempo en los shows más pedidos, y confirmá días y funciones en el sitio oficial de cada sala.',
    },
    {
      type: 'list',
      items: [
        'Si querés cenar tranquilo, elegí la primera función de la noche.',
        'Para una primera vez, las noches de big band son un buen plan.',
        'En pareja, Borges 1975 o Virasoro; en grupo, Bebop o Swing City.',
        'Después del show, Plaza Serrano y Palermo Soho quedan a mano para seguir la noche.',
      ],
    },
    { type: 'cta', to: '/lugares', label: 'Ver todos los lugares para salir de noche' },
    { type: 'cta', to: '/agenda', label: 'Ver qué conciertos hay esta semana' },
    {
      type: 'faq',
      items: [
        {
          q: '¿Dónde escuchar jazz en vivo en Buenos Aires?',
          a: 'En clubes de Palermo como Thelonious, Bebop Club, Virasoro Bar y Borges 1975, y en Recoleta, en Jazz Voyeur y Prez Jazz Club. Mirá la cartelera de cada uno.',
        },
        {
          q: '¿Qué club de jazz conviene para una primera vez?',
          a: 'Bebop Club, por sus noches de big band, o Thelonious, por su buena acústica y sus funciones casi todas las noches. Los dos tienen la mesa cerca de los músicos.',
        },
        {
          q: '¿Hay jazz para bailar en Buenos Aires?',
          a: 'Sí. Swing City, en Villa Crespo, tiene big bands y una pista donde se baila lindy hop. Es el plan para quien quiere moverse además de escuchar.',
        },
        {
          q: '¿Hace falta reservar en los clubes de jazz?',
          a: 'Conviene. En varios clubes los shows se agotan y algunos piden reservar por su web. Confirmá siempre en el sitio oficial de cada sala.',
        },
      ],
    },
  ],
};

export default post;
