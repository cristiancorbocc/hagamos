import type { Post } from '../posts';

// Guía de febrero de 2027: la ancla de las guías de fechas del mes (Carnaval lun 8 y mar 9, San Valentín dom 14;
// content/feriados-ar.json). Reusa datos ya verificados en las guías de enero y Carnaval: Parque Norte con pileta
// hasta el 28/02/2027, Carnaval del País en Gualeguaychú y la prohibición de bañarse en el Río de la Plata.
// Verificado el 29/12/2026 en parquenorte.com (temporada 28/11/26 al 28/02/27) y carnavaldelpais.com.ar (noches de febrero).
// Sin precios ni horarios, sin cifras de temperatura: se confirman en la fuente.
const post: Post = {
  slug: 'que-hacer-en-buenos-aires-en-febrero',
  title: 'Qué hacer en Buenos Aires en febrero 2027: Carnaval y calor',
  description:
    'Qué hacer en Buenos Aires en febrero 2027: Carnaval el 8 y 9, San Valentín el 14, cómo esquivar el calor, piletas, museos y escapadas, con lugares reales.',
  published: '2026-12-29',
  verified: '2026-12-29',
  sources: [
    { name: 'Argentina.gob.ar: feriados nacionales', url: 'https://www.argentina.gob.ar/feriados' },
    { name: 'Buenos Aires Ciudad: Carnaval Porteño', url: 'https://buenosaires.gob.ar/noticias/carnaval-porteno' },
    { name: 'Parque Norte: temporada de piletas', url: 'https://parquenorte.com/' },
    { name: 'Carnaval del País, Gualeguaychú: fechas 2027', url: 'https://www.carnavaldelpais.com.ar/' },
    { name: 'Meteored: por qué está prohibido bañarse en el Río de la Plata', url: 'https://www.meteored.com.ar/noticias/ciencia/por-que-esta-prohibido-banarse-rio-de-la-plata-costa-buenos-aires-san-isidro-quilmes-tigre-vicente-lopez.html' },
    { name: 'Servicio Meteorológico Nacional: pronóstico', url: 'https://www.smn.gob.ar/' },
  ],
  status: 'published',
  query: 'qué hacer en buenos aires en febrero',
  cover: 'parque-norte',
  tags: ['temporada'],
  blocks: [
    {
      type: 'p',
      text: 'Febrero en Buenos Aires es verano pleno y trae dos fechas fuertes: el Carnaval, con feriado el lunes 8 y el martes 9, y San Valentín, el domingo 14. Hace calor y humedad, así que lo que más rinde es repartir el día: aire libre temprano, pileta o museo con aire al mediodía y salidas al atardecer. Acá va cómo armarlo con lugares reales.',
    },
    { type: 'h2', text: '¿Qué fechas marcan febrero de 2027?' },
    {
      type: 'p',
      text: 'Febrero de 2027 tiene dos fechas fuertes: el Carnaval, con feriados el lunes 8 y el martes 9 de febrero, que arma un fin de semana largo de cuatro días, y San Valentín, el domingo 14. El resto del mes es verano pleno, con calor, humedad y menos gente en la ciudad.',
    },
    {
      type: 'table',
      caption: 'Fechas para tener en cuenta, febrero 2027',
      head: ['Fecha', 'Qué es', 'Qué significa para tu plan'],
      rows: [
        ['Sábado 6 al martes 9', 'Fin de semana largo de Carnaval (feriados lunes 8 y martes 9)', 'Cuatro días: corsos de barrio en la ciudad o escapada; confirmá el cronograma de corsos.'],
        ['Domingo 14', 'San Valentín', 'Cae domingo: reservá con tiempo cenas y paseos al atardecer.'],
        ['Todo el mes', 'Verano y vacaciones', 'Menos gente en la ciudad; algunos lugares chicos cierran unas semanas.'],
        ['Hasta el 28', 'Temporada de piletas de Parque Norte (según su sitio al 29/12/2026)', 'Confirmá días y condiciones antes de ir.'],
      ],
    },
    {
      type: 'p',
      text: 'Los feriados salen del calendario oficial de Argentina.gob.ar. Si el Gobierno suma algún día no laborable más, se confirma ahí.',
    },
    { type: 'h2', text: '¿Qué hacer en el fin de semana largo de Carnaval?' },
    {
      type: 'p',
      text: 'El plan central de la ciudad son los corsos de barrio: murgas que bailan y cantan en la calle, gratis y en distintos barrios. El Gobierno de la Ciudad define cuándo y dónde sale cada uno y lo publica cerca de la fecha, así que mirá su sitio oficial antes de salir.',
    },
    { type: 'cta', to: '/blog/que-hacer-en-carnaval-en-buenos-aires', label: 'Guía de Carnaval 2027' },
    { type: 'cta', to: '/agenda/carnaval', label: 'Ver la agenda de Carnaval' },
    { type: 'h2', text: '¿Dónde hay pileta y aire libre cuando aprieta el calor?' },
    {
      type: 'p',
      text: 'Arrancá temprano, antes de que el sol pegue fuerte. Parque Norte tiene piletas y espacios verdes frente al río, el Rosedal y los Bosques de Palermo dan sombra y lagos, y el Parque Lezama sirve para una tarde tranquila. Ojo: en la costa de la Ciudad está prohibido bañarse en el Río de la Plata, así que para nadar usá piletas.',
    },
    {
      type: 'places',
      ids: ['parque-norte', 'rosedal', 'parque-lezama'],
      notes: {
        'parque-norte': 'Parque con tres piletas grandes y sector para chicos en Belgrano; confirmá la temporada y las condiciones en su sitio.',
        rosedal: 'Los Bosques de Palermo: lagos, rosedal y mucha sombra para una mañana o un picnic.',
        'parque-lezama': 'Parque histórico de San Telmo con barrancas y sombra, bueno para una tarde sin apuro.',
      },
    },
    { type: 'cta', to: '/blog/piletas-en-buenos-aires-para-pasar-el-dia', label: 'Piletas para pasar el día' },
    { type: 'cta', to: '/blog/que-hacer-un-dia-de-calor-en-buenos-aires', label: 'Qué hacer un día de calor' },
    { type: 'h2', text: '¿Qué hacer bajo techo en las horas de más calor?' },
    {
      type: 'p',
      text: 'Del mediodía a media tarde conviene un museo, un cine, un planetario o una librería, que son planes cómodos cuando el calor aprieta. Muchos lugares tienen aire acondicionado, pero los horarios cambian en feriado, así que confirmalos en el sitio oficial de cada uno.',
    },
    {
      type: 'places',
      ids: ['malba', 'planetario', 'ateneo-grand-splendid', 'usina-del-arte'],
      notes: {
        malba: 'Arte latinoamericano en Palermo, un plan de tarde para escapar del sol.',
        planetario: 'Funciones en la cúpula, un plan fresco y para todas las edades.',
        'ateneo-grand-splendid': 'Una librería dentro de un antiguo teatro: se recorre en una hora, con o sin calor.',
        'usina-del-arte': 'Ex usina eléctrica de La Boca con conciertos y muestras; mirá su programación del mes.',
      },
    },
    { type: 'h2', text: '¿Qué hacer para San Valentín el domingo 14?' },
    {
      type: 'p',
      text: 'Como el 14 de febrero cae domingo, los planes de día rinden mucho: un paseo por el río o por el delta, un picnic en un parque y una cena temprana. Armamos una guía aparte con ideas en pareja, con y sin gasto, para ese día.',
    },
    { type: 'cta', to: '/blog/que-hacer-en-san-valentin-en-buenos-aires', label: 'Guía de San Valentín 2027' },
    { type: 'h2', text: '¿Qué escapadas convienen en febrero?' },
    {
      type: 'p',
      text: 'Con el calor y el finde largo de Carnaval, rinden las escapadas con agua: Tigre y el Delta están a media hora en auto o una hora en tren y se recorren en lancha o remando. Más lejos, en Entre Ríos, el Carnaval del País de Gualeguaychú desfila el 6, 7, 8, 13, 20 y 27 de febrero.',
    },
    {
      type: 'places',
      ids: ['tigre', 'kayak-delta'],
      notes: {
        tigre: 'Ríos e islas del Delta del Paraná a media hora en auto o una hora en tren, con paseos en lancha.',
        'kayak-delta': 'Remar por los canales es una forma de escaparse sin viajar lejos.',
      },
    },
    { type: 'cta', to: '/escapadas', label: 'Ver todas las escapadas' },
    { type: 'cta', to: '/agenda/febrero-2027', label: 'Ver todos los planes de febrero 2027' },
    { type: 'cta', to: '/agenda/este-finde', label: 'Ver qué hay este finde' },
    {
      type: 'faq',
      items: [
        {
          q: '¿Cuándo es el Carnaval 2027 en Argentina?',
          a: 'Los feriados son el lunes 8 y el martes 9 de febrero de 2027, así que el fin de semana largo va del sábado 6 al martes 9.',
        },
        {
          q: '¿Qué hacer en Buenos Aires en febrero si hace mucho calor?',
          a: 'Dejá el aire libre para la mañana, usá pileta o un museo con aire al mediodía y salí de nuevo al atardecer. En la costa de la Ciudad está prohibido bañarse en el Río de la Plata: usá piletas.',
        },
        {
          q: '¿San Valentín 2027 cae en fin de semana?',
          a: 'Sí, el 14 de febrero de 2027 es domingo. Conviene reservar cenas con tiempo y sumar un plan de día.',
        },
        {
          q: '¿Está todo abierto en Buenos Aires en febrero?',
          a: 'Museos, atracciones, hoteles y restaurantes céntricos suelen seguir abiertos. Algunos bodegones y comercios chicos cierran unas semanas; en feriado los horarios cambian, así que confirmalos en cada sitio.',
        },
      ],
    },
  ],
};

export default post;
