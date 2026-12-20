import type { Post } from '../posts';

const post: Post = {
  slug: 'que-hacer-un-dia-de-calor-en-buenos-aires',
  title: 'Qué hacer un día de calor en Buenos Aires: planes hora por hora',
  description:
    'Qué hacer un día de calor en Buenos Aires: sombra a la mañana, museos y planes bajo techo al mediodía, agua cerca y salidas cuando baja el sol.',
  published: '2026-12-03',
  updated: '2026-12-20',
  verified: '2026-12-20',
  sources: [
    { name: 'Parque Norte: temporada de piletas', url: 'https://parquenorte.com/tarifas/' },
    { name: 'Meteored: por qué está prohibido bañarse en el Río de la Plata', url: 'https://www.meteored.com.ar/noticias/ciencia/por-que-esta-prohibido-banarse-rio-de-la-plata-costa-buenos-aires-san-isidro-quilmes-tigre-vicente-lopez.html' },
    { name: 'Servicio Meteorológico Nacional: pronóstico y alertas', url: 'https://www.smn.gob.ar/' },
  ],
  status: 'published',
  query: 'qué hacer un día de calor en buenos aires',
  cover: 'jardin-japones',
  tags: ['bajo-techo', 'temporada', 'familia'],
  blocks: [
    {
      type: 'p',
      text: 'Un día de calor en Buenos Aires se planifica por horario: afuera temprano a la mañana y después de que baja el sol, bajo techo entre el mediodía y la media tarde. Lo que mejor funciona es un parque con sombra antes de las once, un museo o un plan cerrado en las horas pesadas, y la noche al aire libre.',
    },
    { type: 'h2', text: '¿A qué hora conviene salir cuando hace calor?' },
    {
      type: 'p',
      text: 'La regla porteña del verano es simple: el sol fuerte va más o menos del mediodía a las cinco de la tarde, y ahí conviene estar a la sombra o adentro. La mañana temprano y el atardecer son los mejores momentos para caminar.',
    },
    {
      type: 'p',
      text: 'Si el pronóstico anuncia una ola de calor, armá el día al revés de lo habitual: madrugá, pasá la siesta en un lugar fresco y dejá lo más largo para la noche.',
    },
    {
      type: 'table',
      caption: 'Un día de calor, hora por hora',
      head: ['Momento', 'Qué hacer', 'Dónde'],
      rows: [
        ['Mañana temprano', 'Caminar con sombra, desayunar afuera', 'Jardín Botánico, Rosedal, Reserva Ecológica'],
        ['Mediodía', 'Museo o centro cultural', 'MALBA, Bellas Artes, Planetario, Usina del Arte'],
        ['Primera tarde', 'Plan bajo techo o agua', 'Escape rooms, bowling, piletas, Delta de Tigre'],
        ['Atardecer', 'Volver al aire libre', 'Puerto Madero, Barrancas de Belgrano, Costanera'],
        ['Noche', 'Música, tango o terraza', 'Milongas, clubes de jazz, agenda del día'],
      ],
    },
    { type: 'h2', text: '¿Dónde hay sombra y verde a la mañana?' },
    {
      type: 'p',
      text: 'Los parques con árboles grandes son el refugio de las primeras horas. El Jardín Botánico, en Palermo, es el más fresco: senderos angostos y mucha sombra en plena ciudad. El Jardín Japonés tiene agua, puentes y un ritmo tranquilo. Los Bosques de Palermo y el Rosedal son más abiertos, así que conviene ir temprano.',
    },
    {
      type: 'p',
      text: 'La Reserva Ecológica Costanera Sur suma la brisa del río, pero tiene tramos sin sombra: andá con gorra y agua.',
    },
    { type: 'places', ids: ['jardin-botanico', 'jardin-japones', 'rosedal', 'reserva-costanera-sur'] },
    { type: 'h2', text: '¿Qué hacer bajo techo en las horas de más calor?' },
    {
      type: 'p',
      text: 'El mediodía es para museos y centros culturales. El MALBA y el Museo Nacional de Bellas Artes son para recorrer sin apuro; el Planetario y el Museo de Ciencias Naturales funcionan muy bien con chicos; la Usina del Arte y la Fundación Proa, en La Boca, combinan muestra y paseo por el barrio cuando baja el sol.',
    },
    {
      type: 'p',
      text: 'Si el plan es con amigos o con chicos más grandes, los escape rooms, el bowling y los parques de camas elásticas son de los pocos planes de acción que se hacen adentro.',
    },
    { type: 'placesWhere', kinds: ['Museo', 'Cultura'], limit: 6 },
    { type: 'places', ids: ['eureka-escape', 'paloko-bowling', 'altitude-trampoline', 'laser-games'] },
    { type: 'h2', text: '¿Dónde refrescarse con agua cerca de la ciudad?' },
    {
      type: 'p',
      text: 'Si el cuerpo pide agua, hay dos caminos. Dentro de la ciudad, las piletas de los parques y polideportivos permiten pasar el día; en Che, hagamos hay una guía aparte con cuáles son y qué tener en cuenta. Fuera de la ciudad, el Delta de Tigre es el clásico: lancha entre islas, kayak en los canales y la brisa del río. Se va y se vuelve en el día.',
    },
    { type: 'places', ids: ['tigre', 'kayak-delta', 'parque-de-la-costa'] },
    { type: 'cta', to: '/blog/piletas-en-buenos-aires-para-pasar-el-dia', label: 'Ver la guía de piletas para pasar el día' },
    { type: 'h2', text: '¿Se puede entrar al río para refrescarse?' },
    {
      type: 'p',
      text: 'No. Desde 1975 está prohibido bañarse en el Río de la Plata en la costa de la Ciudad, por las corrientes, el fondo irregular y la contaminación. Podés caminar por la costanera, pero para nadar hace falta una pileta, como la de Parque Norte, que está abierta desde el 28 de noviembre de 2026 hasta el 28 de febrero de 2027.',
    },
    { type: 'h2', text: '¿Qué hacer si hay alerta por calor?' },
    {
      type: 'p',
      text: 'Si el Servicio Meteorológico Nacional emite una alerta por temperaturas extremas, cambiá el plan: nada de caminatas largas ni esfuerzo entre el mediodía y las cinco, mucha agua y un lugar fresco desde la mañana. Los museos, los cines y los centros culturales son la salida más simple. Mirá el aviso oficial el mismo día, porque cambia de una hora a otra.',
    },
    { type: 'h2', text: '¿Qué hacer una noche de calor?' },
    {
      type: 'p',
      text: 'Cuando cae el sol, la ciudad se despierta. Puerto Madero y la Costanera Sur son ideales para caminar con brisa; las Barrancas de Belgrano tienen pasto y aire de barrio. Para quedarse hasta tarde, las milongas y los clubes de jazz arrancan cuando el calor afloja, y en la agenda aparecen recitales y cine al aire libre de cada semana.',
    },
    { type: 'cta', to: '/agenda/hoy', label: 'Ver qué hay hoy' },
    { type: 'cta', to: '/blog/que-hacer-en-buenos-aires-en-enero', label: 'Ver qué hacer en Buenos Aires en enero' },
    { type: 'h2', text: 'Consejos para el calor en Buenos Aires' },
    {
      type: 'list',
      items: [
        'Tomá agua aunque no tengas sed y llevá una botella recargable.',
        'Usá protector solar y gorra, también en la ciudad: el sol del mediodía pega fuerte.',
        'Con chicos y personas mayores, evitá caminatas largas entre el mediodía y las cinco.',
        'Si hay alerta por calor extremo, seguí las indicaciones oficiales y priorizá planes bajo techo.',
        'Antes de ir a un museo o a una pileta, confirmá días y horarios en su sitio oficial: en verano a veces cambian.',
      ],
    },
    { type: 'plans', setting: 'home', limit: 3 },
    {
      type: 'faq',
      items: [
        {
          q: '¿Qué hacer en Buenos Aires cuando hace mucho calor?',
          a: 'Salir temprano a un parque con sombra como el Jardín Botánico, pasar el mediodía en un museo o en un plan bajo techo y volver a salir al atardecer, por ejemplo a Puerto Madero. Para refrescarse con agua, las piletas de la ciudad o el Delta de Tigre.',
        },
        {
          q: '¿Qué hacer con chicos un día de calor en Buenos Aires?',
          a: 'El Planetario y el Museo de Ciencias Naturales al mediodía, un parque con sombra temprano y, si son más grandes, un parque de camas elásticas o un escape room. Evitá las caminatas largas en las horas de más sol.',
        },
        {
          q: '¿Se puede nadar en el río en Buenos Aires?',
          a: 'No. Desde 1975 está prohibido bañarse en el Río de la Plata en la costa de la Ciudad. Para nadar usá una pileta; Parque Norte tiene temporada del 28 de noviembre de 2026 al 28 de febrero de 2027.',
        },
        {
          q: '¿Dónde refrescarse en Buenos Aires sin salir de la ciudad?',
          a: 'En las piletas de parques y polideportivos, en los museos y centros culturales, y a la sombra del Jardín Botánico o del Jardín Japonés. Al atardecer, la costanera de Puerto Madero suele tener brisa.',
        },
      ],
    },
  ],
};

export default post;
