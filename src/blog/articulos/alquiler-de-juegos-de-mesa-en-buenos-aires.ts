import type { Post } from '../posts';

const post: Post = {
  slug: 'alquiler-de-juegos-de-mesa-en-buenos-aires',
  title: 'Alquiler de juegos de mesa en Buenos Aires: guía',
  description:
    'Cómo alquilar juegos de mesa en Buenos Aires: cómo funciona, qué juego elegir según el plan (pareja, amigos, familia, grupo), tips y bares donde jugar.',
  published: '2026-12-20',
  verified: '2026-12-20',
  sources: [
    { name: 'Boardbuster: cómo funciona el alquiler', url: 'https://boardbusterar.com/como-funciona/' },
    { name: 'Boardbuster: catálogo de juegos', url: 'https://boardbusterar.com/catalogo/' },
  ],
  status: 'published',
  query: 'alquiler de juegos de mesa en buenos aires',
  cover: 'doda',
  tags: ['amigos', 'bajo-techo', 'familia'],
  blocks: [
    {
      type: 'p',
      text: 'Para alquilar juegos de mesa en Buenos Aires lo más práctico es un servicio con entrega a domicilio: elegís el juego y las fechas en su sitio, te lo llevan a tu casa en la Ciudad y lo devolvés en el mismo lugar. Si preferís jugar afuera, hay bares y cafés con cientos de títulos.',
    },
    {
      type: 'p',
      text: 'Si alquilás en Boardbuster, con el cupón CHEHAGAMOS tenés 10 % de descuento (patrocinado). Boardbuster es patrocinador de Che, hagamos: lo marcamos siempre y no cambia lo que recomendamos ni el orden de esta guía.',
    },
    { type: 'h2', text: '¿Cómo funciona alquilar juegos de mesa en CABA?' },
    {
      type: 'p',
      text: 'Según el sitio de Boardbuster, te registrás, elegís el juego y el período, cargás tus datos de envío y pagás el alquiler. Además se hace una pre-autorización por el valor del juego, como una reserva de hotel, que solo se usa si el juego vuelve inutilizable o con piezas perdidas.',
    },
    {
      type: 'list',
      items: [
        'Zona: según su sitio, por ahora entregan únicamente en Capital Federal.',
        'Modalidades: alquiler por día o por semana. Al 20/12/2026, en la semana entregan el lunes y retiran el jueves por la tarde.',
        'Horarios de entrega y retiro: de lunes a viernes por la tarde-noche y los sábados a la mañana; los domingos no hay entregas ni retiros.',
        'Devolución: en el mismo domicilio donde te lo entregaron. Si falta una pieza te avisan por WhatsApp y tenés 24 horas para encontrarla.',
        'Envío: gratis a partir de un monto de alquiler y con costo por debajo de ese monto. Precios, montos y plazos pueden cambiar: confirmalos en su sitio antes de reservar.',
      ],
    },
    { type: 'patrocinio' },
    { type: 'h2', text: '¿Qué juego de mesa elegir según el plan?' },
    {
      type: 'p',
      text: 'Elegí por la cantidad de jugadores y por la experiencia del grupo, no por el título de moda. Para dos, un juego pensado para dos; con amigos, uno de fiesta o cooperativo; con chicos, uno familiar o infantil. El catálogo de Boardbuster se filtra por tipo, cantidad de jugadores y dificultad.',
    },
    {
      type: 'table',
      caption: 'Qué alquilar según el plan (referencia general; confirmá la ficha de cada juego)',
      head: ['Plan', 'Tipo de juego', 'Jugadores', 'Duración aproximada'],
      rows: [
        ['Pareja en casa', 'Para 2, abstractos o cartas', '2', '20 a 45 minutos'],
        ['Amigos, noche tranquila', 'Party o de palabras', '4 a 8', '20 a 40 minutos'],
        ['Amigos, noche de desafío', 'Cooperativo o estrategia liviana', '3 a 5', '1 a 2 horas'],
        ['Familia con chicos', 'Familiar o infantil', '2 a 6', '15 a 40 minutos'],
        ['Grupo grande o previa', 'Party con reglas simples', '6 o más', '20 a 30 minutos'],
        ['Fanáticos de la estrategia', 'Estrategia o Experta', '2 a 4', '2 horas o más'],
      ],
    },
    { type: 'h2', text: '¿Cuántos jugadores y cuánto dura una partida?' },
    {
      type: 'p',
      text: 'La caja de cada juego indica los jugadores y la duración, y es lo primero que conviene mirar. Una partida de fiesta ronda la media hora, un familiar entre media hora y una hora, y uno de estrategia profunda puede pasar las dos horas, sobre todo la primera vez que se juega.',
    },
    {
      type: 'list',
      items: [
        'Pareja: elegí algo que se explique en cinco minutos. Los juegos "Para 2" del catálogo están pensados para eso.',
        'Amigos: sumá una ronda de un juego de fiesta para entrar en clima y después uno más largo, cooperativo o de cartas.',
        'Familia con chicos: mirá la categoría Infantil o Familiar y la dificultad Fácil; si hay edades mezcladas, un cooperativo evita las peleas por ganar.',
        'Grupo grande o previa: reglas cortas y turnos rápidos. Si son más de seis, revisá que el juego admita "7 o más".',
      ],
    },
    { type: 'h2', text: '¿Cómo armar una noche de juegos en casa?' },
    {
      type: 'p',
      text: 'Reservá con unos días de anticipación, elegí uno o dos juegos y no tres. Leé las reglas antes de que lleguen los invitados, despejá una mesa grande con buena luz y tené a mano lápiz, papel y algo para picar que no ensucie las cartas.',
    },
    {
      type: 'list',
      items: [
        'Empezá por el juego más corto y liviano; el pesado, después de comer.',
        'Quien conoce las reglas las explica en dos minutos y se arranca: se aprende jugando.',
        'Chequeá las piezas al abrir la caja y antes de devolverla, y sacales una foto. Evita sorpresas con el faltante.',
        'Coordiná quién está en casa en el horario de entrega y de retiro.',
      ],
    },
    { type: 'plans', setting: 'home', audience: 'friends', limit: 4 },
    {
      type: 'cta',
      to: '/ideas/en-casa',
      label: 'Ver más planes para hacer en casa',
    },
    { type: 'h2', text: '¿Dónde jugar juegos de mesa en Buenos Aires sin alquilar?' },
    {
      type: 'p',
      text: 'Si preferís salir, hay bares y cafés de juegos de mesa en la Ciudad: pedís algo para tomar y te prestan el juego en el lugar. Muchos tienen personal que explica las reglas. Pedí mesa antes de ir, porque algunos tienen turnos y los fines de semana se llenan.',
    },
    { type: 'places', ids: ['doda', 'la-board-game-house', 'jobs-boedo'] },
    {
      type: 'cta',
      to: '/juegos',
      label: 'Jugar en Che, hagamos',
    },
    { type: 'h2', text: '¿Qué mirar al comparar servicios de alquiler?' },
    {
      type: 'p',
      text: 'Compará siempre los mismos puntos: zonas de entrega, horarios de entrega y retiro, qué pasa si falta una pieza, si piden garantía o pre-autorización y si cobran el envío. En esta guía solo contamos lo que pudimos verificar en el sitio de Boardbuster; si encontrás otro servicio, pasalo por esta lista.',
    },
    {
      type: 'faq',
      items: [
        {
          q: '¿Se puede alquilar juegos de mesa en Buenos Aires?',
          a: 'Sí. Boardbuster alquila juegos de mesa con entrega en Capital Federal, por día o por semana. Elegís el juego en su catálogo, reservás las fechas y lo devolvés en tu domicilio. Con el cupón CHEHAGAMOS hay 10 % de descuento (patrocinado). Confirmá precios y condiciones en su sitio.',
        },
        {
          q: '¿Cómo se devuelve un juego alquilado?',
          a: 'Según Boardbuster, se retira en el mismo domicilio donde se entregó, dentro del horario indicado. Si no se puede retirar, cobran un día de alquiler más. Después revisan el juego y, si falta una pieza, te avisan por WhatsApp para que la busques.',
        },
        {
          q: '¿Qué juego alquilar para una noche con amigos?',
          a: 'Uno de fiesta o cooperativo, de reglas cortas, para cuatro a ocho personas, y uno de cartas más largo para después. Evitá los de estrategia pesada si hay quien nunca jugó: se explican en mucho más tiempo.',
        },
        {
          q: '¿Dónde jugar juegos de mesa sin alquilar?',
          a: 'En bares y cafés de juegos como Doda, en Palermo, o La Board Game House, en Villa Crespo, donde pedís algo para tomar y jugás en el lugar. Confirmá horarios y reservas en la fuente de cada uno.',
        },
      ],
    },
  ],
};

export default post;
