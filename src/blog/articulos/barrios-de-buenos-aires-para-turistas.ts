import type { Post } from '../posts';

const post: Post = {
  slug: 'barrios-de-buenos-aires-para-turistas',
  title: 'Barrios de Buenos Aires: qué hay en cada zona si estás de visita',
  description:
    'Qué barrio de Buenos Aires visitar según lo que buscás: historia en el Centro y San Telmo, parques en Palermo, arte en Recoleta, tango en La Boca y escapadas.',
  published: '2026-11-30',
  updated: '2026-12-27',
  status: 'published',
  query: 'barrios de buenos aires para turistas',
  cover: 'caminito',
  tags: ['visita', 'barrios'],
  blocks: [
    {
      type: 'p',
      text: 'Para una primera visita a Buenos Aires, los barrios clave son cinco: el Centro (Plaza de Mayo y Avenida de Mayo), San Telmo y La Boca para la ciudad antigua y el tango, Recoleta para arte y arquitectura, y Palermo para parques, diseño y bares. Con tres días alcanza para recorrerlos sin correr.',
    },
    { type: 'h2', text: '¿Qué barrio elegir según lo que buscás?' },
    {
      type: 'p',
      text: 'Buenos Aires se entiende por zonas, y cada una resuelve un tipo de día distinto. Esta tabla sirve para decidir rápido; más abajo está el detalle de cada una con los lugares de nuestra guía.',
    },
    {
      type: 'table',
      caption: 'Los barrios de Buenos Aires, de un vistazo',
      head: ['Zona', 'Ideal para', 'Imperdibles', 'Plan gratis'],
      rows: [
        ['Centro', 'Primer día, historia', 'Plaza de Mayo, Teatro Colón, Palacio Barolo', 'Caminar la Avenida de Mayo'],
        ['San Telmo', 'Domingos, antigüedades', 'Feria de San Telmo, Mercado, Parque Lezama', 'La feria de la calle Defensa'],
        ['La Boca', 'Fotos, arte, fútbol', 'Caminito, Fundación Proa, La Bombonera', 'Caminito y la Vuelta de Rocha'],
        ['Núñez', 'Fútbol y río', 'El Monumental y el Museo River, Museo Sitio ESMA', 'Parque de los Niños frente al río'],
        ['Recoleta', 'Arte y arquitectura', 'Cementerio, Bellas Artes, Floralis Genérica', 'Plaza de las Naciones Unidas'],
        ['Palermo', 'Parques, bares, diseño', 'Rosedal, Jardín Japonés, MALBA', 'Bosques de Palermo y Rosedal'],
        ['Puerto Madero', 'Atardecer, caminata', 'Puente de la Mujer, Reserva Ecológica', 'La Reserva Costanera Sur'],
      ],
    },
    { type: 'h2', text: '¿Qué ver en el Centro el primer día?' },
    {
      type: 'p',
      text: 'El Centro es el mejor lugar para empezar porque ordena todo lo demás. Arrancá en Plaza de Mayo, con el Cabildo, la Catedral y la Casa Rosada alrededor, y caminá la Avenida de Mayo hasta el Congreso: en el camino quedan el Café Tortoni y el Palacio Barolo. Si te queda energía, el Teatro Colón tiene visitas guiadas y Puerto Madero está a pocas cuadras para ver caer el sol junto al agua.',
    },
    { type: 'placesWhere', zone: 'Centro', limit: 6 },
    { type: 'h2', text: '¿Por qué ir a San Telmo y La Boca?' },
    {
      type: 'p',
      text: 'Son la Buenos Aires más antigua y la más fotografiada. San Telmo tiene calles de adoquines, anticuarios y, los domingos, la feria que convierte la calle Defensa en un paseo enorme. La Boca suma el color de Caminito, el arte de la Fundación Proa y la cancha de Boca. Se combinan bien en un mismo día: San Telmo a la mañana, almuerzo en el Mercado y La Boca a la tarde.',
    },
    {
      type: 'list',
      items: [
        'Consejo: en La Boca quedate en el circuito de Caminito, la Vuelta de Rocha y Proa, y movete de día.',
        'Si vas un domingo, llegá temprano a San Telmo: a media tarde la feria se llena.',
        'Barracas, al lado, tiene el Pasaje Lanín: una cuadra entera de mosaicos, ideal para una parada rápida.',
      ],
    },
    { type: 'placesWhere', zone: 'Sur', limit: 6 },
    { type: 'h2', text: '¿Qué hacer en Recoleta y Belgrano?' },
    {
      type: 'p',
      text: 'Recoleta es la zona de los palacios y del arte. El Cementerio de la Recoleta, con la tumba de Evita, se recorre como un museo al aire libre; al lado están el Centro Cultural Recoleta y, a pocas cuadras, el Museo Nacional de Bellas Artes y la Floralis Genérica. Más al norte, Belgrano mezcla las Barrancas, el Museo Larreta y el Barrio Chino, que vale la pena para comer algo distinto, y en el límite con Núñez está el Monumental de River, con el Museo River y la visita guiada al estadio.',
    },
    { type: 'placesWhere', zone: 'Norte', limit: 6 },
    { type: 'h2', text: '¿Qué tiene Palermo para un día entero?' },
    {
      type: 'p',
      text: 'Palermo es el barrio más grande y el más verde. A la mañana, los Bosques de Palermo con el Rosedal y el Jardín Japonés; al mediodía, el MALBA o el Planetario; a la tarde, Palermo Soho, alrededor de Plaza Serrano, para caminar entre diseño, murales y bares. Es la zona más cómoda para quedarse a dormir si querés salir de noche.',
    },
    { type: 'placesWhere', zone: 'Palermo y Chacarita', limit: 6 },
    { type: 'h2', text: '¿Vale la pena el Oeste si es tu primera vez?' },
    {
      type: 'p',
      text: 'Si querés ver la ciudad de barrio, sí. Caballito, Boedo y Mataderos muestran cómo vive el porteño lejos del circuito turístico: el Parque Centenario y el Museo de Ciencias Naturales, la esquina de Homero Manzi en Boedo y la Feria de Mataderos, con comida y música criolla.',
    },
    { type: 'placesWhere', zone: 'Oeste', limit: 4 },
    { type: 'h2', text: '¿Qué escapadas se pueden hacer en el día?' },
    {
      type: 'p',
      text: 'Con un día libre, el Delta de Tigre es la salida clásica: islas, canales y lanchas a media hora en auto o una hora en tren. San Isidro tiene un casco histórico con vista al río, La Plata suma su catedral y su museo, y cruzando el río en ferry está Colonia del Sacramento, en Uruguay.',
    },
    { type: 'placesWhere', zone: 'Escapadas', limit: 4 },
    { type: 'cta', to: '/agenda', label: 'Ver qué hay esta semana en la ciudad' },
    { type: 'cta', to: '/de-visita', label: 'Guía completa para quien está de visita' },
    {
      type: 'faq',
      items: [
        {
          q: '¿Qué barrios visitar en Buenos Aires por primera vez?',
          a: 'El Centro, San Telmo, La Boca, Recoleta y Palermo. Juntos muestran la historia, el tango, el arte y los parques de la ciudad, y se recorren en tres días.',
        },
        {
          q: '¿Cuál es el mejor barrio para alojarse en Buenos Aires?',
          a: 'Palermo y Recoleta son los más cómodos para moverse y salir de noche; San Telmo es más bohemio y queda cerca del Centro. Elegí según lo que vas a hacer más.',
        },
        {
          q: '¿Qué barrio visitar un domingo?',
          a: 'San Telmo, por su feria en la calle Defensa. Se combina bien con La Boca a la tarde o con la Reserva Ecológica Costanera Sur.',
        },
        {
          q: '¿Qué hacer cerca de Buenos Aires en un día?',
          a: 'El Delta de Tigre, el casco histórico de San Isidro, La Plata o, cruzando el río en ferry, Colonia del Sacramento en Uruguay.',
        },
      ],
    },
  ],
};

export default post;
