import type { Post } from '../posts';

// Guía de San Valentín 2027 (domingo 14 de febrero; src/events/fechas.ts). Sin precios ni horarios garantizados.
// Los espectáculos y menús especiales de 2027 todavía no están publicados casi en ningún lado (búsqueda del 23/12/2026):
// la guía da planes que existen todo el año en la Ciudad y manda a confirmar lo puntual en cada fuente oficial.
const post: Post = {
  slug: 'que-hacer-en-san-valentin-en-buenos-aires',
  title: 'Qué hacer en San Valentín 2027 en Buenos Aires: planes en pareja',
  description:
    'Qué hacer el 14 de febrero de 2027 en Buenos Aires: planes en pareja, paseos, cultura, escapadas y qué hacer si llueve en el Día de los Enamorados.',
  published: '2026-12-23',
  verified: '2026-12-23',
  sources: [
    { name: 'Argentina.gob.ar: feriados nacionales', url: 'https://www.argentina.gob.ar/feriados' },
    { name: 'Time Out Buenos Aires: San Valentín, dónde festejar el Día de los Enamorados', url: 'https://www.timeout.com/es/buenos-aires/san-valentin-2026-donde-festejar-dia-enamorados-restaurantes-bares-cultura' },
    { name: 'Time Out Buenos Aires: San Valentín, planes originales', url: 'https://www.timeout.com/es/buenos-aires/san-valentin-planes-originales-para-celebrar-dia-de-los-enamorados-spa-de-cerveza-cine-al-aire-libre' },
    { name: 'Ámbito: San Valentín en CABA, planes creativos y alternativos', url: 'https://www.ambito.com/lifestyle/dia-los-enamorados-alternativo-planes-romantizar-la-vida-la-ciudad-n6112824' },
    { name: 'Turismo Buenos Aires: sitio oficial de la Ciudad', url: 'https://turismo.buenosaires.gob.ar' },
  ],
  status: 'published',
  query: 'qué hacer en san valentín en buenos aires',
  cover: 'rosedal',
  tags: ['pareja', 'temporada'],
  blocks: [
    {
      type: 'p',
      text: 'San Valentín 2027 cae un domingo, el 14 de febrero, y no es feriado: el finde largo de Carnaval es la semana anterior. En Buenos Aires conviene reservar las cenas con anticipación y tener un plan que no dependa de una mesa: un paseo al atardecer, un museo o una escapada corta. Acá van ideas por tipo de salida.',
    },
    { type: 'h2', text: '¿Cuándo es San Valentín 2027 y cómo se organiza el día?' },
    {
      type: 'p',
      text: 'El 14 de febrero de 2027 es domingo. No es feriado, y el lunes 8 y el martes 9 son los feriados de Carnaval, así que el finde largo ya pasó. Eso suma ventaja: el domingo es el día natural para salir de día y cenar temprano, y muchos lugares tienen propuestas especiales que se anuncian pocas semanas antes.',
    },
    {
      type: 'table',
      caption: 'Cómo armar el domingo 14 de febrero de 2027',
      head: ['Momento', 'Idea', 'Para qué sirve'],
      rows: [
        ['Mañana o mediodía', 'Parque o jardín abierto', 'Caminar sin apuro y evitar el calor fuerte de la tarde.'],
        ['Tarde', 'Museo, librería o café con historia', 'Plan bajo techo si llueve o hace mucho calor.'],
        ['Atardecer', 'Costanera, Puerto Madero o reserva', 'El momento más lindo del paseo junto al agua.'],
        ['Noche', 'Show, stand-up o cena temprana', 'Reservá antes: es una de las noches con más demanda del verano.'],
      ],
    },
    { type: 'h2', text: '¿Qué paseos hacer en pareja el Día de los Enamorados?' },
    {
      type: 'p',
      text: 'Los espacios verdes y el agua son el plan más fácil de resolver: no piden reserva y funcionan igual para una primera cita que para festejar años juntos. En febrero hace calor, así que elegí la mañana temprano o el atardecer, llevá agua y, si querés, un picnic simple para compartir.',
    },
    {
      type: 'places',
      ids: ['rosedal', 'jardin-japones', 'puerto-madero', 'reserva-costanera-sur'],
      notes: {
        rosedal: 'Rosas y glorietas en Palermo, un clásico para caminar de la mano a la tarde.',
        'jardin-japones': 'Jardín con lagos y puentes en Palermo: confirmá días y horarios de apertura en su sitio oficial.',
        'puerto-madero': 'Diques y puentes para caminar al atardecer; después hay donde cenar sin apuro.',
        'reserva-costanera-sur': 'Naturaleza a pasos del centro, con senderos junto al río; ideal con mañana fresca.',
      },
    },
    { type: 'h2', text: '¿Qué plan cultural o bajo techo sirve para dos?' },
    {
      type: 'p',
      text: 'Un museo o una librería sirve para descubrir qué le gusta al otro y funciona si llueve o aprieta el calor. Recorran por separado una sala y después cuéntense qué se llevarían a casa. Algunos lugares arman propuestas especiales para el 14: se anuncian cerca de la fecha, así que mirá cada sitio oficial.',
    },
    {
      type: 'places',
      ids: ['malba', 'ateneo-grand-splendid', 'cafe-tortoni', 'planetario'],
      notes: {
        malba: 'Arte latinoamericano en Palermo; en ediciones anteriores hubo propuestas con gastronomía, mirá si repiten.',
        'ateneo-grand-splendid': 'Librería en un teatro de 1919: un café entre libros es plan de pareja que no falla.',
        'cafe-tortoni': 'Café notable de la Avenida de Mayo, con tango y mucha historia.',
        planetario: 'Funciones en la cúpula, un plan fresco y distinto para una cita.',
      },
    },
    { type: 'cta', to: '/agenda/san-valentin', label: 'Ver la agenda de San Valentín' },
    { type: 'cta', to: '/blog/que-hacer-en-pareja-en-buenos-aires', label: 'Más planes en pareja' },
    { type: 'h2', text: '¿Hay shows y noche para el 14 de febrero?' },
    {
      type: 'p',
      text: 'Sí, y suelen agotarse. Según guías de Time Out y de clubes de stand-up, cada año hay funciones especiales de humor, música y teatro, y para 2027 ya se anuncian cuatro funciones de un stand-up de parejas ese domingo. Mirá la agenda del sitio y confirmá fecha y entradas en el sitio oficial de cada sala, porque sale y se agota rápido.',
    },
    { type: 'cta', to: '/agenda/stand-up', label: 'Ver stand-up en la agenda' },
    { type: 'cta', to: '/agenda/este-finde', label: 'Ver qué hay este finde' },
    { type: 'h2', text: '¿Qué escapada corta conviene en pareja?' },
    {
      type: 'p',
      text: 'Si querés cambiar de aire, Tigre y el Delta quedan a media hora de la ciudad y ofrecen paseos en lancha, islas y comidas junto al agua. Para pasar una noche, sumá una escapada de fin de semana: la agenda de Escapadas tiene destinos a menos de cuatro horas en auto.',
    },
    {
      type: 'places',
      ids: ['tigre'],
      notes: { tigre: 'Ríos e islas del Delta del Paraná a media hora de la ciudad, con paseos en lancha.' },
    },
    { type: 'cta', to: '/escapadas', label: 'Ver todas las escapadas' },
    { type: 'h2', text: '¿Qué hacer si llueve o hace mucho calor?' },
    {
      type: 'p',
      text: 'Febrero trae tormentas de tarde y días de mucho calor. Tené un plan B bajo techo: museo, cine, librería o café. Reservá con tiempo si querés mesa y, si no, llegá temprano. Y recordá que con alerta por calor conviene evitar las horas de más sol.',
    },
    { type: 'cta', to: '/blog/que-hacer-en-buenos-aires-con-lluvia', label: 'Ver qué hacer si llueve' },
    { type: 'cta', to: '/blog/que-hacer-un-dia-de-calor-en-buenos-aires', label: 'Qué hacer un día de calor' },
    { type: 'cta', to: '/blog/que-hacer-en-carnaval-en-buenos-aires', label: 'Antes: el finde largo de Carnaval' },
    {
      type: 'faq',
      items: [
        {
          q: '¿Cuándo es San Valentín 2027?',
          a: 'El domingo 14 de febrero de 2027. No es feriado: el finde largo de Carnaval es una semana antes, el lunes 8 y el martes 9.',
        },
        {
          q: '¿Qué hacer en San Valentín sin gastar mucho?',
          a: 'Caminar por el Rosedal, el Jardín Japonés o Puerto Madero, hacer un picnic y mirar la agenda gratuita del sitio. Son planes sin reserva y no piden una cena cara.',
        },
        {
          q: '¿Hay que reservar para el 14 de febrero?',
          a: 'Para cenas y espectáculos, sí: son de las noches con más demanda. Confirmá disponibilidad en el sitio oficial de cada lugar.',
        },
        {
          q: '¿Qué hacer si llueve en San Valentín?',
          a: 'Museos, librerías con café, cine o teatro. El Planetario, el MALBA y el Ateneo Grand Splendid son opciones bajo techo.',
        },
      ],
    },
  ],
};

export default post;
