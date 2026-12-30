import type { Post } from '../posts';

// Datos: fichas de src/places/places.ts y details.ts (cada una con su fuente y fecha de verificación).
const post: Post = {
  slug: 'planes-distintos-en-buenos-aires',
  title: 'Planes distintos en Buenos Aires: karting, escape rooms y más',
  description:
    'Planes distintos en Buenos Aires para salir de lo de siempre: karting, escape rooms, escalada, realidad virtual, simuladores, bowling y juegos con amigos.',
  published: '2026-12-12',
  updated: '2026-12-24',
  status: 'published',
  query: 'planes distintos en buenos aires',
  cover: 'kartodromo-villa-riachuelo',
  tags: ['amigos', 'bajo-techo'],
  blocks: [
    {
      type: 'p',
      text: 'Para salir de lo de siempre en Buenos Aires hay karting, escape rooms, escalada de boulder, parques aéreos, realidad virtual, simuladores de carrera, bowling y bares de juegos. Casi todos son para ir en grupo y varios son bajo techo, así que sirven también cuando llueve. Acá están los de nuestra guía, por tipo de plan.',
    },
    { type: 'h2', text: '¿Qué planes distintos hay en Buenos Aires?' },
    {
      type: 'p',
      text: 'Esta tabla ayuda a decidir rápido según el plan que busques. Más abajo está el detalle de cada uno, con enlace a su ficha para ver la dirección y la fuente.',
    },
    {
      type: 'table',
      caption: 'Planes distintos de Buenos Aires, de un vistazo',
      head: ['Plan', 'Dónde', 'Ideal para'],
      rows: [
        ['Karting', 'Villa Riachuelo y San Cristóbal', 'Amigos que quieren competir'],
        ['Escape rooms', 'Palermo, Colegiales y Recoleta', 'Equipos de 3 o más, también con chicos'],
        ['Escalada', 'V_ONCE, en Balvanera', 'Probar boulder sin cuerdas ni arnés'],
        ['Parques aéreos', 'Aeropark (Flores) y Trepark (Núñez)', 'Desafíos en altura bajo techo'],
        ['Realidad virtual', 'VR Parque, MetaPark', 'Grupos que quieren jugar juntos'],
        ['Simuladores de carrera', 'Palermo, Devoto y Saavedra', 'Fanáticos de los fierros'],
        ['Juegos y pinball', 'Palermo, La Paternal, Núñez', 'Salir de noche sin ir a bailar'],
      ],
    },
    { type: 'h2', text: '¿Dónde hacer karting en Buenos Aires?' },
    {
      type: 'p',
      text: 'El Kartódromo de Villa Riachuelo, dentro del Autódromo, alquila karts en una pista provisoria al aire libre mientras se construye la nueva; se corre desde los 15 años. Go Karts, en San Cristóbal, tiene una pista totalmente techada, con pool y bar para ir con amigos. Es un plan que sirve con lluvia solo en el segundo caso; confirmalo en la fuente.',
    },
    { type: 'places', ids: ['kartodromo-villa-riachuelo', 'go-karts-san-cristobal'] },
    { type: 'h2', text: '¿Qué escape rooms hay en Buenos Aires?' },
    {
      type: 'p',
      text: 'Los más conocidos de nuestra guía están en Palermo: Eureka, Escape Games y Club del Escape, que reúne diez salas entre Palermo y Colegiales. En Recoleta, Game House suma salas con escenografía, efectos y actores en vivo. En todos se juega en equipo, con tiempo límite, y varios aceptan chicos.',
    },
    { type: 'places', ids: ['eureka-escape', 'escape-games', 'club-del-escape', 'game-house'] },
    { type: 'h2', text: '¿Dónde probar escalada y desafíos en altura?' },
    {
      type: 'p',
      text: 'V_ONCE Escalada, en Once, tiene un muro de boulder para probar sin cuerdas ni arnés: alcanza con ropa cómoda. Si preferís circuitos de puentes y redes, Aeropark en Flores tiene 43 desafíos en altura bajo techo y Trepark en Núñez, seis circuitos con tirolesas. Altitude Trampoline Park suma una pared de escalada entre sus trampolines.',
    },
    { type: 'places', ids: ['v-once-escalada', 'aeropark', 'trepark', 'altitude-trampoline'] },
    { type: 'h2', text: '¿Dónde jugar con realidad virtual o simuladores?' },
    {
      type: 'p',
      text: 'VR Parque, frente al Abasto, tiene arenas de realidad virtual sin cables donde juega todo el grupo junto. MetaPark ofrece lo mismo en Almagro y Villa Urquiza. Para manejar, A Racing en Palermo alquila simuladores por hora e IronDriver tiene sedes en Palermo, Villa Devoto y Saavedra.',
    },
    { type: 'places', ids: ['vr-parque', 'metapark-almagro', 'a-racing-palermo', 'irondriver-palermo', 'irondriver-devoto'] },
    { type: 'h2', text: '¿Qué plan distinto hay para una noche con amigos?' },
    {
      type: 'p',
      text: 'Pinbar10, en La Paternal, tiene más de veinte flippers clásicos. El Destello, en Palermo, es un bar de fichines de los 80 y 90. Doda reúne más de dos mil juegos de mesa y Jobs Núñez junta bowling, minigolf y una pista de Scalextric. Para algo más raro, Teatro Ciego propone cenas y obras en oscuridad total.',
    },
    { type: 'places', ids: ['pinbar10', 'el-destello', 'doda', 'jobs-nunez', 'teatro-ciego'] },
    { type: 'cta', to: '/blog/bowling-en-buenos-aires', label: 'Bowling en Buenos Aires: dónde jugar' },
    {
      type: 'list',
      items: [
        'Reservá con anticipación los escape rooms, los simuladores y los karts: suelen trabajar con turnos.',
        'Mirá la edad mínima y las condiciones de cada lugar en su fuente antes de ir con chicos.',
        'Llevá ropa cómoda y zapatillas: casi todos estos planes son activos.',
        'Horarios y precios cambian: confirmalos en el sitio oficial de cada lugar.',
      ],
    },
    { type: 'placesWhere', kinds: ['Juegos'], limit: 8 },
    { type: 'cta', to: '/blog/bares-tematicos-y-ocultos-en-buenos-aires', label: 'Bares temáticos y ocultos, por barrio' },
    { type: 'cta', to: '/blog/vermuterias-en-buenos-aires', label: 'Vermuterías: dónde tomar vermut con picada' },
    { type: 'cta', to: '/lugares', label: 'Ver todos los lugares y experiencias' },
    { type: 'cta', to: '/agenda', label: 'Ver qué hay esta semana en la ciudad' },
    { type: 'cta', to: '/ideas', label: 'Armar un plan con amigos' },
    {
      type: 'faq',
      items: [
        {
          q: '¿Qué hacer en Buenos Aires con amigos que no sea ir a un bar?',
          a: 'Karting, escape rooms, bowling, realidad virtual, simuladores de carrera o un bar de juegos como Pinbar10 o Doda. Casi todos se juegan en grupo.',
        },
        {
          q: '¿Dónde hay karting en Buenos Aires?',
          a: 'En el Kartódromo de Villa Riachuelo, con una pista provisoria al aire libre, y en Go Karts, en San Cristóbal, con pista techada.',
        },
        {
          q: '¿Se puede probar escalada sin experiencia?',
          a: 'Sí. V_ONCE Escalada, en Once, tiene un muro de boulder sin cuerdas ni arnés, pensado para quien quiere probar. Confirmá las condiciones en su fuente.',
        },
        {
          q: '¿Qué planes distintos sirven si llueve?',
          a: 'Los escape rooms, la realidad virtual, los parques aéreos bajo techo como Aeropark y Trepark, el bowling y los bares de juegos.',
        },
      ],
    },
  ],
};

export default post;
