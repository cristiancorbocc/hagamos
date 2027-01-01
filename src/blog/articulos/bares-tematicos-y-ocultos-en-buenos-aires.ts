import type { Post } from '../posts';

// Datos: fichas de src/places/places.ts y details.ts (cada una con su fuente y fecha de verificación).
const post: Post = {
  slug: 'bares-tematicos-y-ocultos-en-buenos-aires',
  title: 'Bares temáticos y ocultos en Buenos Aires: guía por barrio',
  description:
    'Bares temáticos y ocultos en Buenos Aires: speakeasies detrás de una florería o un vagón, un bar vikingo, cafés con gatos y cenas distintas, por barrio.',
  published: '2026-12-22',
  updated: '2027-01-01',
  verified: '2027-01-01',
  sources: [
    { name: 'Time Out Buenos Aires: los mejores bares', url: 'https://www.timeout.com/es/buenos-aires/bares/mejores-bares' },
    { name: 'Forbes Argentina: bares argentinos entre los 50 mejores del mundo', url: 'https://www.forbesargentina.com/lifestyle/dos-bares-argentinos-50-mejores-mundo-n99748' },
    { name: 'Buenos Aires Ciudad: Doppelgänger', url: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/doppelg%C3%A4nger' },
    { name: 'Buenos Aires Ciudad: Sky Bar del Hotel Pulitzer', url: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/sky-bar-%E2%80%93-hotel-pulitzer' },
    { name: 'Presidente Bar (sitio oficial)', url: 'https://www.presidentebar.com.ar/' },
  ],
  status: 'published',
  query: 'bares tematicos en buenos aires',
  cover: 'puerta-uno',
  tags: ['amigos', 'pareja', 'bajo-techo'],
  blocks: [
    {
      type: 'p',
      text: 'En Buenos Aires hay bares ocultos detrás de una florería, de las heladeras de una cervecería o de un vagón de subte, y bares temáticos de vikingos, de aviones, de Alicia y de los 80. La mayoría está en Palermo, pero también hay en Retiro, Belgrano, Núñez, San Telmo y Liniers. Acá están los de nuestra guía, según la noche que busques.',
    },
    { type: 'h2', text: '¿Qué bar temático u oculto elegir?' },
    {
      type: 'p',
      text: 'Depende de con quién vas. Para una cita, sirven los de luz baja, como Puerta Uno o The Rouge. Para un grupo ruidoso, La Uat, con karaoke, o The Hole, ambientado en una cárcel. Para sorprender a alguien, los que se esconden bien: Uptown, SESH o Florería Atlántico. Esta tabla los compara rápido.',
    },
    {
      type: 'table',
      caption: 'Bares temáticos y ocultos de Buenos Aires, de un vistazo',
      head: ['Bar', 'Barrio', 'Qué tiene de distinto', 'Ideal para'],
      rows: [
        ['Florería Atlántico', 'Retiro', 'Está debajo de una florería', 'Probar coctelería premiada'],
        ['Uptown & The Bronx', 'Palermo', 'Se entra por una boca de subte y un vagón', 'Sorprender a alguien'],
        ['SESH Bar', 'Palermo', 'Se entra por las heladeras de una cervecería', 'Tragos de autor'],
        ['J.W. Bradley', 'Palermo', 'Inspirado en el Orient Express', 'Una cita'],
        ['Airport Bar', 'Palermo', 'Check-in, tripulación y un avión en la terraza', 'Un festejo'],
        ['La Uat', 'Palermo', 'Detrás de una panchería, con karaoke', 'Grupos de amigos'],
        ['Puerta Uno', 'Belgrano', 'Una puerta negra, arañas y velas', 'Una charla tranquila'],
        ['Valhalla', 'San Telmo', 'Hidromiel y tragos servidos en cuernos', 'Amigos y fanáticos de las sagas'],
        ['El bar de la Tía Polly', 'Liniers', 'Un pub inspirado en Peaky Blinders', 'Salir lejos de Palermo'],
      ],
    },
    { type: 'h2', text: '¿Dónde hay bares ocultos en Palermo?' },
    {
      type: 'p',
      text: 'Palermo reúne la mayoría de los bares ocultos de nuestra guía. A Uptown se baja por una boca de subte, a SESH se entra por las heladeras de Bros & Hops y a La Calle, por una pizzería La Guitarrita. Frank’s pide una clave que pasa por sus redes, y Harrison se esconde detrás del restaurante Nicky.',
    },
    { type: 'places', ids: ['uptown', 'sesh-bar', 'jw-bradley', 'la-calle-bar', 'franks-bar', 'harrison', 'la-uat', 'victoria-brown'] },
    { type: 'h2', text: '¿Qué bares secretos hay fuera de Palermo?' },
    {
      type: 'p',
      text: 'En Retiro, Florería Atlántico funciona debajo de un local de flores y figura en la lista World’s 50 Best Bars. En Belgrano, Puerta Uno está detrás de una puerta negra. En Núñez, Al Fondo Bar queda al fondo del restaurante Piedra Pasillo. Y en Villa Crespo, el 878 no tiene cartel: se toca el timbre.',
    },
    { type: 'places', ids: ['floreria-atlantico', 'puerta-uno', 'al-fondo-bar', 'bar-878'] },
    { type: 'h2', text: '¿Cuáles son los bares temáticos más originales?' },
    {
      type: 'p',
      text: 'Airport Bar te recibe con check-in y tiene un avión real en la terraza. The Hole está ambientado en Alcatraz, con mesas en celdas. Valhalla sirve hidromiel en San Telmo y Sigue al Conejo Blanco lleva a Palermo el mundo de Alicia. Cocktail 80 suma teléfonos públicos que funcionan, casetes y televisores viejos.',
    },
    {
      type: 'places',
      ids: ['airport-bar', 'the-hole', 'valhalla-bar-vikingo', 'the-rouge', 'sigue-al-conejo-blanco', 'cocktail-80', 'bar-de-la-tia-polly', 'boticario'],
    },
    { type: 'h2', text: '¿Qué cafés temáticos hay para ir de día?' },
    {
      type: 'p',
      text: 'No todo pasa de noche. En Cat Café, cerca del Abasto, viven once gatos y se entra por turnos. Momo Manga, en San Nicolás, es un café para leer historietas japonesas. Los dos trabajan con reserva por Instagram. Rebelión, en Palermo, es una cantina de esquina que arma encuentros cuando hay luna llena.',
    },
    { type: 'places', ids: ['cat-cafe-buenos-aires', 'momo-manga', 'bar-rebelion'] },
    { type: 'h2', text: '¿Dónde cenar en un lugar distinto?' },
    {
      type: 'p',
      text: 'Bocabajo se esconde detrás de una lavandería del Centro y sirve un menú por pasos a la luz de las velas. Albur es una cena con tango y jazz en un teatro subterráneo sobre Callao. En Puerto Madero, Frenessi rodea la mesa con proyecciones, y en Constitución, Bar Mágico combina tragos y magia.',
    },
    { type: 'places', ids: ['bocabajo', 'albur', 'frenessi', 'bar-magico', 'arte-de-mafia', 'peron-peron'] },
    { type: 'h2', text: '¿Dónde tomar buena coctelería sin buscar un bar escondido?' },
    {
      type: 'p',
      text: 'No hace falta un bar con clave para tomar un buen trago. Tres Monos, en Palermo, quedó en el puesto 21 de The World\'s 50 Best Bars 2026 según Forbes Argentina. Doppelgänger, en San Telmo, sirve solo cócteles. Cochinchina, en Palermo, y Kōnā Corner, en Belgrano, figuran en la lista de bares de Time Out; Kōnā ofrece un omakase de siete cócteles. Presidente Bar, en Recoleta, es de salón clásico, y el Sky Bar del Pulitzer, en Retiro, tiene vista desde el piso 13.',
    },
    { type: 'places', ids: ['tres-monos', 'doppelganger', 'cochinchina', 'kona-corner', 'presidente-bar', 'sky-bar-pulitzer'] },
    {
      type: 'p',
      text: 'Si lo tuyo es el aperitivo y no la coctelería, mirá la guía de vermuterías: vermut de la casa con tapas, en Chacarita, Belgrano o Almagro.',
    },
    { type: 'cta', to: '/blog/vermuterias-en-buenos-aires', label: 'Vermuterías: dónde tomar vermut con picada' },
    { type: 'h2', text: 'Cómo armar la noche' },
    {
      type: 'list',
      items: [
        'Dos en una misma salida: J.W. Bradley y The Rouge están uno al lado del otro, en Palermo.',
        'Desde Retiro: Florería Atlántico y Le Club Bacán, el bar del hotel Casa Lucía, quedan a metros sobre la calle Arroyo.',
        'En Belgrano: cena en el Barrio Chino y después un trago en Puerta Uno, que queda cerca.',
        'Reservá, sobre todo el fin de semana: los más buscados se llenan.',
        'Mirá las redes del bar el mismo día: ahí avisan claves de entrada, noches especiales y cambios.',
        'Si vas a tomar alcohol, no manejes: volvé en taxi, en colectivo o con alguien que no tomó.',
      ],
    },
    { type: 'cta', to: '/lugares/tipo/coctelerias', label: 'Ver todas las coctelerías' },
    { type: 'cta', to: '/blog/que-hacer-en-buenos-aires-de-noche', label: 'Más planes de noche en Buenos Aires' },
    { type: 'cta', to: '/blog/planes-distintos-en-buenos-aires', label: 'Planes distintos: karting, escape rooms y más' },
    {
      type: 'faq',
      items: [
        {
          q: '¿Cuál es el mejor bar de Buenos Aires según los rankings?',
          a: 'Tres Monos, en Palermo, quedó en el puesto 21 de The World\'s 50 Best Bars 2026, según Forbes Argentina. Time Out suma Cochinchina y Kōnā Corner en su lista de mejores bares de la ciudad. Los rankings cambian cada año: confirmá la lista vigente.',
        },
        {
          q: '¿Qué es un speakeasy?',
          a: 'Es un bar escondido, inspirado en los que vendían alcohol a escondidas durante la Ley Seca de Estados Unidos, en los años 20. Hoy es un juego: la entrada se disimula detrás de otro local, sin cartel o con una clave.',
        },
        {
          q: '¿Cuál fue el primer speakeasy de Buenos Aires?',
          a: 'Frank’s, en Palermo, está considerado el primero. Sigue ambientado en la Chicago de los años 20 y para entrar hay que conocer una clave que se pasa por sus redes.',
        },
        {
          q: '¿Hay que reservar para ir a un bar oculto?',
          a: 'Conviene, sobre todo de jueves a sábado. Uptown es de los más buscados y suele haber espera. Cat Café, Momo Manga y Bocabajo funcionan directamente con reserva. Confirmá días y condiciones en la fuente de cada lugar.',
        },
        {
          q: '¿Dónde queda Al Fondo Bar y cómo se entra?',
          a: 'Al Fondo Bar está en Núñez, en Campos Salles 2145, al fondo del restaurante Piedra Pasillo. Se entra por el restaurante: una escalera lleva a un espacio minimalista y conviene preguntar por el bar. Es una salida de noche lejos del circuito de Palermo. Confirmá días y horarios en la fuente (Time Out Buenos Aires).',
        },
        {
          q: '¿Cómo se entra a los bares ocultos de Palermo?',
          a: 'Cada uno tiene su truco: a Uptown se baja por una boca de subte y un vagón, a SESH se entra por las heladeras de la cervecería Bros & Hops, a La Uat por una panchería y a Frank’s hay que conocer una clave que se pasa por sus redes. Mirá las redes del bar el mismo día por si cambió algo.',
        },
        {
          q: '¿Hay bares temáticos fuera de Palermo?',
          a: 'Sí. Valhalla, el bar vikingo, está en San Telmo, y El bar de la Tía Polly, inspirado en Peaky Blinders, en Liniers. Entre los ocultos, Puerta Uno está en Belgrano, Al Fondo Bar en Núñez y Florería Atlántico en Retiro.',
        },
      ],
    },
  ],
};

export default post;
