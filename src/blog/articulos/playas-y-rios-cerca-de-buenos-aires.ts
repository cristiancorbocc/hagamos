import type { Post } from '../posts';

// Guía "playas cerca de Buenos Aires": responde primero que frente a la Ciudad no se puede bañar y ordena las opciones
// de agua a pocas horas. Todo sale de las fichas verificadas de src/escapadas/escapadas.ts (distancias de OSRM, sin
// tránsito; fuentes en cada ficha), de Meteored (veda de baño desde 1975, de Tigre a Berisso) y de La Nación (Mar del
// Plata, unos 415 km). No toca el territorio de las guías de piletas (clubes y Parque Norte) ni de "qué hacer en verano".
// Sin precios ni horarios: se confirman en la fuente. Verificado el 11/12/2026.
const post: Post = {
  slug: 'playas-y-rios-cerca-de-buenos-aires',
  title: 'Playas cerca de Buenos Aires: adónde ir por el día o el finde',
  description:
    'Playas cerca de Buenos Aires: 8 opciones de río y laguna, del Delta (25 minutos) a Colón (4 horas). Cuáles sirven para el día y dónde no se puede nadar.',
  published: '2026-12-11',
  updated: '2026-12-25',
  verified: '2026-12-29',
  sources: [
    { name: 'Meteored: por qué está prohibido bañarse en el Río de la Plata', url: 'https://www.meteored.com.ar/noticias/ciencia/por-que-esta-prohibido-banarse-rio-de-la-plata-costa-buenos-aires-san-isidro-quilmes-tigre-vicente-lopez.html' },
    { name: 'La Nación: veda de baño en el vial costero', url: 'https://www.lanacion.com.ar/seguridad/tragedia-en-el-vial-costero-rige-hace-50-anos-la-prohibicion-de-banarse-en-las-aguas-de-la-orilla-nid22122024/' },
    { name: 'Infobae: Parque Costero del Sur (Magdalena y Punta Indio)', url: 'https://www.infobae.com/sociedad/2026/10/02/tiene-25000-hectareas-alberga-a-200-especies-de-aves-y-playas-de-arena-y-barro-como-es-el-parque-costero-de-buenos-aires-reconocido-por-la-unesco/' },
    { name: 'Canal 26: Punta Indio, pueblo playero de costas tranquilas', url: 'https://www.canal26.com/turismo/2026/03/14/a-menos-de-3-horas-de-caba-el-pueblo-playero-que-destaca-por-sus-costas-tranquilas-y-su-reserva-reconocida-por-la-unesco/' },
    { name: 'Ámbito: San Pedro, barrancas y playa sobre el Paraná', url: 'https://www.ambito.com/lifestyle/la-escapada-cerca-buenos-aires-ideal-pasear-bote-y-disfrutar-la-naturaleza-n6304663' },
    { name: 'Complejo Termal de Colón', url: 'https://www.termasdecolon.com.ar/' },
    { name: 'Canal 26: Concepción del Uruguay y sus playas', url: 'https://www.canal26.com/turismo/la-historica-la-ciudad-sobre-el-rio-uruguay-que-mezcla-tradicion-y-naturaleza-para-una-escapada-inolvidable--409190' },
    { name: 'Ámbito: Laguna de Gómez, Junín', url: 'https://www.ambito.com/lifestyle/ni-chascomus-ni-lobos-la-escapada-cerca-buenos-aires-una-maravillosa-laguna-n6234386' },
    { name: 'La Nación: cómo llegar a la Costa Atlántica', url: 'https://www.lanacion.com.ar/lifestyle/verano-2023-como-ir-a-mar-del-plata-pinamar-villa-gesell-y-carilo-nid08012023/' },
  ],
  status: 'published',
  query: 'playas cerca de buenos aires',
  cover: 'tigre',
  tags: ['temporada', 'visita'],
  blocks: [
    {
      type: 'p',
      text: 'Frente a la Ciudad no hay playa para meterse al agua: bañarse en el Río de la Plata está prohibido desde 1975. Pero a una o dos horas hay playas de río con guardavidas, lagunas y costas del Paraná y del Uruguay para pasar el día. El mar de verdad queda a más de cuatro horas.',
    },
    { type: 'h2', text: '¿Se puede nadar en el río frente a la Ciudad de Buenos Aires?' },
    {
      type: 'p',
      text: 'No. La veda de 1975 cubre unos 100 kilómetros de costa, de Tigre a Berisso, e incluye la costanera de la Ciudad. Las razones son el fondo irregular con pozos, las corrientes y los cambios bruscos de nivel con las sudestadas, la falta de guardavidas y la contaminación del agua.',
    },
    {
      type: 'p',
      text: 'En la costa de Vicente López hay carteles que lo advierten. Caminar, andar en bici y mirar el atardecer sí; meterse al agua, no.',
    },
    {
      type: 'p',
      text: 'Un criterio práctico para todo lo que sigue: una playa de río no es un balneario habilitado por el solo hecho de tener arena. Antes de ir, confirmá en la fuente del municipio si hay guardavidas y si se puede entrar al agua ese día, y fijate si hay avisos por algas tóxicas (cianobacterias) en el semáforo de la Provincia.',
    },
    { type: 'h2', text: '¿Cuánto se tarda en llegar a cada playa o río?' },
    {
      type: 'p',
      text: 'Desde la Ciudad, Tigre queda a unos 26 minutos en auto, Magdalena a poco más de una hora y Chascomús a una hora y media. Punta Indio y San Pedro rondan las dos horas, y Laguna de Gómez, Concepción del Uruguay y Colón superan las tres. Los tiempos son estimados en auto, sin tránsito de salida del finde.',
    },
    {
      type: 'table',
      caption: 'Distancia y tiempo estimado en auto desde la Ciudad (según cada ficha de Escapadas)',
      head: ['Destino', 'Agua', 'Distancia', 'Tiempo estimado', 'Plan'],
      rows: [
        ['Tigre y el Delta', 'Río', '32 km', 'unos 26 min', 'Día'],
        ['Magdalena', 'Río', '104 km', 'unos 85 min', 'Día o finde'],
        ['Chascomús', 'Laguna', '126 km', 'unos 91 min', 'Día o finde'],
        ['Punta Indio', 'Río', '143 km', 'unos 118 min', 'Día o finde'],
        ['San Pedro', 'Río', '172 km', 'unos 118 min', 'Día o finde'],
        ['Villa Paranacito', 'Río (Delta entrerriano)', '174 km', 'unos 133 min', 'Finde'],
        ['Laguna de Gómez, Junín', 'Laguna', '290 km', 'unos 208 min', 'Finde'],
        ['Concepción del Uruguay', 'Río Uruguay', '294 km', 'unos 206 min', 'Finde'],
        ['Colón', 'Río Uruguay', '324 km', 'unos 227 min', 'Finde'],
      ],
    },
    {
      type: 'p',
      text: 'Con feriado largo, como Carnaval el 8 y 9 de febrero de 2027, las rutas se llenan: salí temprano y confirmá alojamiento antes. Si el calor es lo que te apura, la guía de un día de calor suma planes sin viajar.',
    },
    { type: 'cta', to: '/blog/que-hacer-un-dia-de-calor-en-buenos-aires', label: 'Qué hacer un día de calor en Buenos Aires' },
    { type: 'cta', to: '/blog/que-hacer-en-carnaval-en-buenos-aires', label: 'Qué hacer en Carnaval en Buenos Aires' },
    { type: 'h2', text: '¿Dónde hay playas de río a una o dos horas de la Ciudad?' },
    {
      type: 'p',
      text: 'La opción más parecida a “ir a la playa” sin salir de la provincia está en la costa del Río de la Plata, más al sur. Punta Indio, a unas dos horas, tiene playas tranquilas dentro del Parque Costero del Sur, Reserva de Biosfera de la UNESCO: El Pericón, la principal, con guardavidas y parador, y La Escondida, más agreste.',
    },
    {
      type: 'p',
      text: 'Magdalena, a poco más de una hora y cuarto, es la puerta al mismo parque, con sus senderos y más de 200 especies de aves. Son planes de naturaleza: poca señal de celular, último tramo de tierra y pocos servicios, así que llevá agua y comida.',
    },
    { type: 'cta', to: '/escapadas/punta-indio', label: 'Punta Indio: playas del Parque Costero del Sur' },
    { type: 'cta', to: '/escapadas/magdalena', label: 'Magdalena y la costa del Río de la Plata' },
    {
      type: 'p',
      text: 'Hacia el norte, sobre el Paraná, San Pedro (a unas dos horas) tiene barrancas con miradores, una playa pública sobre el río, kayak en verano y la reserva de Vuelta de Obligado. Baradero, a una hora y cuarenta, suma costa con paradores y zonas de pesca, y Zárate, a poco más de una hora, tiene una costanera larga para caminar y la Isla Botija, que se cruza para el asado y el kayak.',
    },
    {
      type: 'table',
      caption: 'Agua cerca de Buenos Aires: cuánto se tarda y para qué sirve',
      head: ['Lugar', 'Tiempo en auto desde el Obelisco', 'Para qué'],
      rows: [
        ['Tigre y el Delta', 'Unos 25 a 30 minutos', 'Día: lancha, kayak y almuerzo en la isla'],
        ['Zárate (costanera e Isla Botija)', 'Poco más de 1 hora', 'Día: caminata junto al Paraná y cruce a la isla'],
        ['Magdalena (Parque Costero del Sur)', 'Poco más de 1 h 15 min', 'Día: naturaleza, senderos y aves'],
        ['Baradero', 'Unas 1 h 40 min', 'Día: costa, paradores y mirador'],
        ['Punta Indio (playa El Pericón)', 'Unas 2 horas', 'Día o finde: playa de río y kitesurf'],
        ['San Pedro', 'Unas 2 horas', 'Finde: barrancas, playa y kayak'],
        ['Laguna de Gómez (Junín)', 'Más de 3 horas', 'Finde: playas de arena y deportes náuticos'],
        ['Concepción del Uruguay y Colón (Entre Ríos)', 'Entre 3 h 30 min y 4 horas', 'Finde largo: playas del río Uruguay y termas'],
      ],
    },
    { type: 'h2', text: '¿Adónde ir por el día si lo que buscás es agua y sombra?' },
    {
      type: 'p',
      text: 'Si lo que buscás es agua, sombra y un día tranquilo más que nadar, el Delta de Tigre es la salida más cercana: paseos en lancha entre islas y canales, kayak y almuerzo en la isla. San Isidro, más cerca todavía, tiene la ribera para caminar o pedalear.',
    },
    {
      type: 'p',
      text: 'Chascomús, a una hora y media, gira alrededor de su laguna: se pasea, se navega y se pesca, pero la fuente no recomienda nadar. Villa Paranacito, el “Delta entrerriano”, queda a poco más de dos horas, sin la multitud de Tigre.',
    },
    {
      type: 'places',
      ids: ['tigre', 'kayak-delta', 'san-isidro', 'chascomus'],
    },
    { type: 'cta', to: '/escapadas/tigre', label: 'Tigre y el Delta' },
    { type: 'cta', to: '/escapadas/villa-paranacito', label: 'Villa Paranacito y el Delta entrerriano' },
    { type: 'h2', text: 'Playas más lejos: finde o finde largo' },
    {
      type: 'p',
      text: 'Pasando las tres horas, la oferta cambia. En Junín, la Laguna de Gómez es un parque con tres playas de arena, kayak, kitesurf y un espigón para el atardecer; conviene dormir. En Entre Ríos, sobre el río Uruguay, Concepción del Uruguay tiene balnearios y campings como Banco Pelay o Itapé, además del Palacio San José, y Colón combina playas de arena con un complejo termal de piletas frente al río. Son viajes para dos noches, no para ir y volver en el día.',
    },
    { type: 'cta', to: '/escapadas/laguna-de-gomez', label: 'Laguna de Gómez, Junín' },
    { type: 'cta', to: '/escapadas/concepcion-del-uruguay', label: 'Concepción del Uruguay y sus playas' },
    { type: 'cta', to: '/escapadas/colon', label: 'Colón y sus termas' },
    {
      type: 'p',
      text: 'Para el mar, la Costa Atlántica queda lejos: según La Nación, Mar del Plata está a unos 415 kilómetros por la Autovía 2, unas cuatro horas y media en condiciones normales, y en temporada la ruta se llena. Es el viaje de un finde largo con alojamiento, no una escapada de un día.',
    },
    { type: 'h2', text: 'Si lo que querés es meterte al agua sin viajar' },
    {
      type: 'p',
      text: 'Si lo que buscás es mirar el río y no tanto nadar, dentro de la Ciudad hay buenos lugares: la Reserva Ecológica Costanera Sur y los diques de Puerto Madero, para caminar al atardecer.',
    },
    { type: 'places', ids: ['reserva-costanera-sur', 'puerto-madero'] },
    {
      type: 'p',
      text: 'Para nadar sin salir de la zona, la respuesta sigue siendo una pileta. En la guía de piletas están Parque Norte, que tiene temporada hasta fines de febrero, y las de clubes y de la Ciudad. Y si el calor es el tema pero no necesariamente el agua, la guía de verano reúne parques con sombra, museos para el mediodía y planes para cuando baja el sol.',
    },
    { type: 'cta', to: '/blog/piletas-en-buenos-aires-para-pasar-el-dia', label: 'Piletas para pasar el día' },
    { type: 'cta', to: '/blog/que-hacer-en-verano-en-buenos-aires', label: 'Qué hacer en verano en la ciudad' },
    { type: 'cta', to: '/escapadas', label: 'Ver todas las escapadas' },
    {
      type: 'faq',
      items: [
        {
          q: '¿Hay playa en la Ciudad de Buenos Aires?',
          a: 'No para bañarse. Bañarse en el Río de la Plata frente a la Ciudad está prohibido desde 1975, entre Tigre y Berisso. Se puede caminar por la costanera, pero para nadar hay que ir a una pileta o viajar.',
        },
        {
          q: '¿Cuál es la playa de río más cercana a Buenos Aires?',
          a: 'Hacia el sur, Punta Indio (a unas dos horas) y Magdalena (poco más de una hora) dan acceso a las playas del Parque Costero del Sur. Hacia el norte, San Pedro (unas dos horas) tiene una playa pública sobre el Paraná. Confirmá guardavidas y avisos antes de entrar al agua.',
        },
        {
          q: '¿A cuántas horas queda el mar desde Buenos Aires?',
          a: 'Mar del Plata está a unos 415 kilómetros, unas cuatro horas y media por la Autovía 2 según La Nación. Es un viaje para un finde largo, no para ir y volver en el día.',
        },
        {
          q: '¿Qué playas hay cerca de Buenos Aires para ir con chicos?',
          a: 'Para el día, Tigre y el Delta se hacen sin armar valija; para el finde, la Laguna de Gómez tiene playas de arena con fogones y juegos infantiles dentro de un parque. Mirá la ficha de cada escapada para ver si es apta para chicos.',
        },
      ],
    },
  ],
};

export default post;
