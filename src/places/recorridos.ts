// Recorridos: un día armado por barrio, a pie, con lugares reales del sitio en orden (dueño, 03/12/2026: “me
// encantaron todas”). Se mandan por WhatsApp con un toque y abren el camino en Google Maps. Datos estables: nunca
// horarios ni precios (se confirman en el sitio oficial de cada lugar). Escrito por Claude el 03/12/2026.

export interface Parada {
  /** id de src/places/places.ts */
  place: string;
  /** Mañana, mediodía, tarde, noche. */
  when: string;
  /** Qué hacer ahí y cómo seguir: una o dos frases. */
  tip: string;
}

export interface Recorrido {
  slug: string;
  title: string;
  /** Respuesta primero: para quién es y qué incluye (25 a 60 palabras). */
  lead: string;
  /** Cuánto lleva, a ritmo tranquilo. */
  length: string;
  /** El mejor día para hacerlo. */
  bestDay: string;
  stops: Parada[];
  /** Consejos prácticos. */
  tips: string[];
}

export const RECORRIDOS_PATH = '/recorridos';
export const recorridoPath = (slug: string) => `${RECORRIDOS_PATH}/${slug}`;

export const RECORRIDOS: readonly Recorrido[] = [
  {
    slug: 'san-telmo-y-la-boca',
    title: 'Un día en San Telmo y La Boca',
    lead: 'El sur porteño en un día a pie: la feria y el mercado de San Telmo, el Parque Lezama y Caminito, con una muestra en la Fundación Proa para cerrar. Es el recorrido más típico de Buenos Aires y conviene hacerlo un domingo.',
    length: 'Un día entero, unos 4 km a pie',
    bestDay: 'Domingo, por la feria de la calle Defensa',
    stops: [
      { place: 'feria-san-telmo', when: 'Mañana', tip: 'Arrancá en la Plaza Dorrego y caminá la calle Defensa entre puestos de antigüedades, músicos y bailarines de tango.' },
      { place: 'mercado-san-telmo', when: 'Mediodía', tip: 'Una estructura de hierro del siglo XIX con anticuarios, verdulerías de barrio y lugares para comer algo.' },
      { place: 'parque-lezama', when: 'Primera tarde', tip: 'Bajá por Defensa hasta la barranca del parque: sombra, bancos y la vista del Museo Histórico Nacional.' },
      { place: 'caminito', when: 'Tarde', tip: 'Seguí hacia La Boca: el pasaje de chapas de colores y el puerto del Riachuelo. Por la zona, mejor caminar por las calles con gente.' },
      { place: 'proa', when: 'Atardecer', tip: 'Cerrá con una muestra en la Fundación Proa; desde su terraza se ve la Vuelta de Rocha.' },
    ],
    tips: ['Calzado cómodo: San Telmo es todo adoquín.', 'Para volver desde La Boca, tomá un colectivo o un taxi desde la zona de Caminito.', 'Confirmá días de la feria y de la muestra en sus sitios oficiales.'],
  },
  {
    slug: 'recoleta',
    title: 'Un día en Recoleta',
    lead: 'Recoleta a pie: el Cementerio, la Basílica del Pilar y el Centro Cultural, el Museo Nacional de Bellas Artes y la Floralis Genérica, con un café en La Biela. Se hace en media jornada y suma la feria de Plaza Francia los fines de semana.',
    length: 'Medio día, unos 2 km a pie',
    bestDay: 'Sábado o domingo, por la feria de Plaza Francia',
    stops: [
      { place: 'cementerio-recoleta', when: 'Mañana', tip: 'Entrá temprano, con menos gente y menos sol. La bóveda de la familia Duarte, donde está Eva Perón, es la más buscada.' },
      { place: 'centro-cultural-recoleta', when: 'Media mañana', tip: 'Al lado del cementerio: un ex convento con muestras, patios y terrazas. Los fines de semana, enfrente está la feria artesanal.' },
      { place: 'bellas-artes', when: 'Mediodía', tip: 'Cruzá la avenida hacia el museo con la colección de arte más importante del país. Bueno para las horas de más calor.' },
      { place: 'floralis', when: 'Tarde', tip: 'Seguí por la avenida del Libertador hasta la flor gigante de metal, en la Plaza de las Naciones Unidas.' },
    ],
    tips: ['Volvé hacia la plaza para un café: La Biela está frente al cementerio.', 'Si te quedan ganas, seguí caminando por los parques hasta Palermo.'],
  },
  {
    slug: 'palermo-verde',
    title: 'Un día en los parques de Palermo',
    lead: 'Palermo verde de punta a punta: el Jardín Botánico, el Jardín Japonés, el MALBA, el Planetario y el Rosedal. Es el plan ideal para un día lindo, a pie o en bici, y sirve tanto en pareja como con chicos.',
    length: 'Un día entero, unos 5 km a pie',
    bestDay: 'Cualquier día lindo; el fin de semana hay más movimiento en los lagos',
    stops: [
      { place: 'jardin-botanico', when: 'Mañana', tip: 'Senderos a la sombra, invernaderos y miles de especies. Es el lugar más fresco de la zona.' },
      { place: 'jardin-japones', when: 'Media mañana', tip: 'Estanques con carpas, puentes rojos y un paseo tranquilo.' },
      { place: 'malba', when: 'Mediodía', tip: 'Arte latinoamericano moderno y contemporáneo; el bar del museo es una buena pausa.' },
      { place: 'planetario', when: 'Tarde', tip: 'El edificio con forma de nave espacial. Con chicos, mirá en su sitio si hay función en la cúpula.' },
      { place: 'rosedal', when: 'Atardecer', tip: 'Terminá entre rosas y lagos: el atardecer en los Bosques de Palermo es de lo mejor de la ciudad.' },
    ],
    tips: ['Llevá agua y protector: entre parque y parque hay tramos al sol.', 'Para el tramo largo, las bicis públicas de la Ciudad tienen estaciones en la zona.'],
  },
  {
    slug: 'centro-historico',
    title: 'Un día en el centro histórico',
    lead: 'El centro donde nació la ciudad: Plaza de Mayo, la Manzana de las Luces, el Café Tortoni, el Palacio Barolo y el Teatro Colón. Un recorrido de historia y arquitectura por la Avenida de Mayo, ideal para quien visita Buenos Aires por primera vez.',
    length: 'Un día, unos 3 km a pie',
    bestDay: 'De lunes a sábado, cuando el centro está vivo',
    stops: [
      { place: 'plaza-de-mayo', when: 'Mañana', tip: 'La Casa Rosada, el Cabildo y la Catedral, alrededor de la plaza fundacional.' },
      { place: 'manzana-de-las-luces', when: 'Media mañana', tip: 'A dos cuadras: túneles y edificios coloniales de los jesuitas, con visitas guiadas.' },
      { place: 'cafe-tortoni', when: 'Mediodía', tip: 'El café notable más famoso, sobre la Avenida de Mayo. Si hay fila, se mueve rápido.' },
      { place: 'palacio-barolo', when: 'Tarde', tip: 'Seguí por la avenida hasta el edificio inspirado en la Divina Comedia; las visitas suben hasta el faro.' },
      { place: 'teatro-colon', when: 'Atardecer', tip: 'Cerrá en el Colón: la visita guiada muestra la sala, y si hay función, mejor todavía.' },
    ],
    tips: ['Las visitas guiadas del Barolo y del Colón se reservan antes: miralo en sus sitios oficiales.', 'El subte A va por debajo de la Avenida de Mayo.'],
  },
  {
    slug: 'puerto-madero-y-costanera-sur',
    title: 'Una tarde en Puerto Madero y la Costanera Sur',
    lead: 'La ciudad junto al río: los diques de Puerto Madero, el Puente de la Mujer y la Reserva Ecológica Costanera Sur, con sus lagunas y pastizales. Un plan gratis y al aire libre para una tarde, en pareja, con amigos o con chicos.',
    length: 'Media tarde, unos 5 km a pie',
    bestDay: 'Una tarde de sol; el atardecer sobre los diques es el mejor momento',
    stops: [
      { place: 'puerto-madero', when: 'Tarde', tip: 'Caminá los diques entre los viejos docks de ladrillo y cruzá el Puente de la Mujer.' },
      { place: 'reserva-costanera-sur', when: 'Atardecer', tip: 'Entrá a la Reserva por la Costanera: senderos entre lagunas, aves y la vista del río.' },
    ],
    tips: ['La Reserva tiene tramos sin sombra: gorra y agua.', 'Confirmá en el sitio oficial los días y horarios de la Reserva antes de ir.'],
  },
  {
    slug: 'belgrano',
    title: 'Una tarde en Belgrano',
    lead: 'Belgrano en una tarde: las Barrancas con su glorieta, el Barrio Chino con sus almacenes y el Museo Larreta, una casona con jardín andaluz. Un paseo tranquilo de barrio, lejos de lo más turístico.',
    length: 'Media tarde, unos 2 km a pie',
    bestDay: 'Fin de semana, cuando el Barrio Chino está más animado',
    stops: [
      { place: 'barrancas-belgrano', when: 'Tarde', tip: 'Arrancá en la barranca, con árboles enormes y la glorieta donde a veces se baila tango.' },
      { place: 'barrio-chino', when: 'Media tarde', tip: 'Cruzá las vías hacia Arribeños: almacenes, puestos y comida de Asia.' },
      { place: 'museo-larreta', when: 'Atardecer', tip: 'Volvé hacia Juramento para el museo y su jardín, uno de los más lindos de la ciudad.' },
    ],
    tips: ['El tren Mitre y el subte D llegan a la zona.', 'Confirmá el horario del museo en su sitio oficial.'],
  },
  {
    slug: 'river-plate-y-nunez',
    title: 'Un día de River en Núñez',
    lead: 'El plan para futboleros y curiosos: el Museo River y la visita guiada al Monumental, el estadio más grande de Sudamérica, almuerzo en el bodegón del club con vista a la cancha, tarde frente al río y un bar notable del barrio para cerrar.',
    length: 'Un día entero, con el museo y el tour sin apuro',
    bestDay: 'Un día sin partido ni recital en el estadio',
    stops: [
      { place: 'estadio-monumental-river', when: 'Mañana', tip: 'Entrá por la avenida Figueroa Alcorta: primero el museo, con los trofeos y las camisetas históricas, y después la visita guiada que termina en el campo de juego.' },
      { place: 'bodegon-1901', when: 'Mediodía', tip: 'Sin salir del estadio, almorzá en el bodegón de River, debajo de la tribuna Belgrano. Conviene reservar.' },
      { place: 'parque-de-los-ninos', when: 'Tarde', tip: 'Seguí hacia el río: un parque grande con costanera y bicisenda para bajar el almuerzo.' },
      { place: 'la-escuela-nunez', when: 'Noche', tip: 'Cerrá en La Escuela, bar notable de Núñez, donde van los vecinos.' },
    ],
    tips: ['Los días de partido o recital la zona se llena y la visita al estadio cambia: elegí otro día.', 'Confirmá horarios del museo y del tour en el sitio oficial de River antes de ir.'],
  },
];

export const recorridoBySlug = (slug: string) => RECORRIDOS.find((r) => r.slug === slug) ?? null;
