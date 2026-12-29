import type { Post } from '../posts';

// Guía de bowling (29/12/2026). Demanda: "memphis bowling" (475 impr. en pos. 10,6 en las fichas) y la tarea fija 7 del
// dueño (entretenimiento pago y noche). Solo datos ya verificados en las fichas de src/places; sin precios ni horarios.
const post: Post = {
  slug: 'bowling-en-buenos-aires',
  title: 'Bowling en Buenos Aires: dónde jugar con amigos',
  description:
    'Dónde jugar al bowling en Buenos Aires: pistas en Saavedra, Núñez, Colegiales, Caballito y el Gran Buenos Aires, con pool, minigolf y tragos para sumar.',
  published: '2026-12-29',
  verified: '2026-12-29',
  sources: [
    { name: 'Baires Secreta: dónde jugar al bowling en Buenos Aires', url: 'https://bairessecreta.com/donde-jugar-bowling-buenos-aires/' },
    { name: 'Snack Bowling (sitio oficial)', url: 'https://snackbowling.com.ar/' },
    { name: 'Canal 26: Ronda, el multiespacio del shopping DOT', url: 'https://canal26.com/general/2025/06/26/mini-golf-bowling-y-comida-de-primera-el-multi-espacio-dentro-de-un-shopping-que-es-furor-en-buenos-aires/' },
    { name: 'La Nación Qué Sale: planes para adultos, Jobs Núñez', url: 'https://www.lanacion.com.ar/que-sale/cinco-actividades-para-que-los-adultos-disfruten-como-ninos-en-el-mes-de-las-infancias-nid05082026/' },
    { name: 'Sobek Bowling (Instagram oficial)', url: 'https://www.instagram.com/sobekcaballito/' },
    { name: 'Memphis Social Bowling (Instagram oficial)', url: 'https://www.instagram.com/memphis.bowling/' },
    { name: 'E\'Star Bowling (Instagram oficial)', url: 'https://www.instagram.com/estarbowling/' },
  ],
  status: 'published',
  query: 'bowling en buenos aires',
  cover: 'ronda-dot-baires',
  tags: ['amigos', 'bajo-techo', 'familia'],
  blocks: [
    {
      type: 'p',
      text: 'Para jugar al bowling en Buenos Aires las opciones más cómodas son Ronda, en el shopping DOT de Saavedra, Jobs en Núñez, Paloko en Colegiales y Sobek en Caballito. Si no te importa salir de la Ciudad, Snack Bowling en Martínez, Memphis en Sarandí y E\'Star en San Justo completan el mapa. Casi todos suman pool, comida y tragos.',
    },
    { type: 'h2', text: '¿Dónde jugar al bowling en la Ciudad de Buenos Aires?' },
    {
      type: 'p',
      text: 'Dentro de la Ciudad hay cuatro lugares con pistas, repartidos entre el norte, el oeste y Palermo. Ronda, en Saavedra, es el más grande, con once pistas dentro de un shopping. Jobs Núñez es un bar de juegos con bowling. Paloko queda sobre la avenida Cabildo y Sobek, en Caballito, mezcla pistas, pool y bar.',
    },
    {
      type: 'table',
      caption: 'Bowling en la Ciudad y alrededores: qué ofrece cada lugar (datos de cada ficha; confirmá en su fuente)',
      head: ['Lugar', 'Barrio', 'Qué más hay', 'Ideal para'],
      rows: [
        ['Ronda (DOT Baires)', 'Saavedra', 'Once pistas, minigolf temático, teatro breve, bares y restaurantes', 'Grupos y una salida larga bajo un mismo techo'],
        ['Jobs Núñez', 'Núñez', 'Minigolf, pool, tejo y una pista de Scalextric', 'Cumpleaños y amigos con ganas de jugar a todo'],
        ['Paloko', 'Colegiales', 'Muchas pistas y equipo liviano para chicos', 'Familias y planes con chicos'],
        ['Sobek Bowling', 'Caballito', 'Pool, bar y carta de comidas', 'Salida de amigos o cita informal'],
        ['Snack Bowling', 'Martínez (zona norte)', 'Seis pistas desde 1967, pool, restaurante y pelotero', 'Familias y festejos'],
        ['Memphis Social Bowling', 'Sarandí (zona sur)', 'Coctelería de autor, comida y juegos', 'Noche con amigos'],
        ['E\'Star Bowling', 'San Justo (oeste)', 'Pool, comidas, snacks y tragos', 'Cumpleaños y grupos'],
      ],
    },
    { type: 'places', ids: ['ronda-dot-baires', 'jobs-nunez', 'paloko-bowling', 'sobek-bowling'] },
    { type: 'h2', text: '¿Qué bowling conviene según el plan?' },
    {
      type: 'p',
      text: 'Elegí por el grupo y por lo que quieran hacer después de jugar. Con chicos, Paloko y Snack Bowling son los más pensados para ellos. Para una noche entre amigos, Memphis y Sobek suman tragos. Si buscás que la salida no termine en la última pista, Ronda y Jobs juntan minigolf, pool y comida en el mismo lugar.',
    },
    {
      type: 'list',
      items: [
        'Con chicos: Paloko, en Colegiales, tiene equipo liviano para los más chicos; Snack Bowling, en Martínez, tiene pelotero.',
        'Cumpleaños: Jobs Núñez, Snack Bowling y E\'Star organizan festejos; consultá en cada sitio cómo reservar.',
        'Cita o salida informal: Sobek, en Caballito, o Ronda, donde después del bowling se puede cenar o ver una obra breve.',
        'Noche con amigos: Memphis Social Bowling combina pistas con coctelería de autor.',
        'Día de lluvia o de calor fuerte: son planes bajo techo, ideales cuando no se puede estar afuera.',
      ],
    },
    { type: 'h2', text: '¿Hay que reservar la pista de bowling?' },
    {
      type: 'p',
      text: 'Depende del lugar. Según sus fichas, Paloko y Snack Bowling dan las pistas por orden de llegada, sin reserva, así que los fines de semana conviene ir temprano. En Jobs Núñez recomiendan reservar el bowling si van en grupo un viernes o un sábado. Ante la duda, escribí por Instagram antes de ir.',
    },
    {
      type: 'list',
      items: [
        'Grupos grandes: reservá siempre que el lugar lo permita y llegá unos minutos antes.',
        'Horarios y promociones cambian: Sobek publica las promociones de entre semana en su Instagram.',
        'Edad de ingreso: en los lugares con coctelería, como Memphis, confirmá en su Instagram los días y la edad mínima.',
        'Precios y turnos: no los fijamos acá porque cambian; confirmalos en la fuente de cada lugar.',
      ],
    },
    { type: 'h2', text: '¿Hay bowling fuera de la Ciudad?' },
    {
      type: 'p',
      text: 'Sí, en el Gran Buenos Aires hay tres opciones conocidas. Snack Bowling, en Martínez, abrió en 1967 y tiene seis pistas con puntaje digital. Memphis Social Bowling funciona dentro del Parque Avellaneda Shopping, en Sarandí, y E\'Star Bowling está en San Justo. Se llega en auto o transporte público y conviene confirmar horarios antes de salir.',
    },
    { type: 'places', ids: ['snack-bowling', 'memphis-social-bowling', 'estar-bowling'] },
    { type: 'h2', text: '¿Qué otros planes de juegos hay después del bowling?' },
    {
      type: 'p',
      text: 'Si el grupo quiere seguir, hay karting, laser tag, escape rooms, trampolines y bares con flippers. Muchos son bajo techo y en grupo, como el bowling. Armamos una guía aparte con alternativas para salir de lo de siempre, y un recorrido de bares de juegos con pool, pinball y arcades.',
    },
    { type: 'plans', audience: 'friends', setting: 'out', limit: 4 },
    {
      type: 'cta',
      to: '/blog/planes-distintos-en-buenos-aires',
      label: 'Ver planes distintos: karting, escape rooms y más',
    },
    {
      type: 'faq',
      items: [
        {
          q: '¿Dónde jugar al bowling en Buenos Aires?',
          a: 'En la Ciudad, en Ronda (shopping DOT, Saavedra), Jobs Núñez, Paloko (Colegiales) y Sobek (Caballito). Fuera de la Ciudad, en Snack Bowling (Martínez), Memphis Social Bowling (Sarandí) y E\'Star Bowling (San Justo). Confirmá días y horarios en la fuente de cada uno antes de ir.',
        },
        {
          q: '¿Qué bowling sirve para ir con chicos?',
          a: 'Paloko, en Colegiales, tiene equipo liviano pensado para chicos, y Snack Bowling, en Martínez, tiene pelotero y festejos de cumpleaños. Ronda y Jobs Núñez también reciben familias, pero son más de bar y de grupos.',
        },
        {
          q: '¿Hay que reservar para jugar al bowling?',
          a: 'En Paloko y Snack Bowling las pistas se dan por orden de llegada y conviene ir temprano los fines de semana. En Jobs Núñez recomiendan reservar si van en grupo un viernes o sábado. Para el resto, consultá por su Instagram o su sitio.',
        },
        {
          q: '¿Se puede jugar al bowling si llueve?',
          a: 'Sí: todos son lugares cerrados, así que el bowling es un buen plan de lluvia o de calor fuerte. Ronda suma minigolf, bares y restaurantes bajo el mismo techo, lo que ayuda cuando no querés salir a la calle.',
        },
      ],
    },
  ],
};

export default post;
