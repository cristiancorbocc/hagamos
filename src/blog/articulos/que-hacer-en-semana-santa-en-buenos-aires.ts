import type { Post } from '../posts';

// Guía de Semana Santa 2027 (content/feriados-ar.json: miércoles 24/03 Día de la Memoria, jueves 25 no laborable,
// viernes 26 Viernes Santo; Pascua el domingo 28). Los días no laborables con fines turísticos de 2027 todavía no
// tienen decreto (búsqueda del 25/12/2026): la guía lo avisa. Sin precios ni horarios; solo lugares reales del sitio.
const post: Post = {
  slug: 'que-hacer-en-semana-santa-en-buenos-aires',
  title: 'Qué hacer en Semana Santa 2027 en Buenos Aires: finde largo',
  description:
    'Qué hacer en Semana Santa 2027 en Buenos Aires (24 al 28 de marzo): cómo se arma el fin de semana largo, planes en la ciudad, lugares reales y escapadas.',
  published: '2026-12-26',
  verified: '2026-12-26',
  sources: [
    { name: 'Argentina.gob.ar: feriados nacionales', url: 'https://www.argentina.gob.ar/feriados' },
    { name: 'Rankia Argentina: calendario de feriados 2027 y fines de semana largos', url: 'https://www.rankia.com.ar/blog/mejores-opiniones-argentina/7549122-calendario-feriados-2027-argentina-fines-semana-largos-dias-no-laborables' },
    { name: 'El Economista: feriados 2027 y mejores fechas para viajar', url: 'https://eleconomista.com.ar/actualidad/feriados-2027-cuantos-fines-semana-largos-habra-cuales-seran-mejores-fechas-para-viajar-n100341' },
    { name: 'Turismo Buenos Aires: qué hacer en la Ciudad', url: 'https://turismo.buenosaires.gob.ar/es' },
  ],
  status: 'published',
  query: 'qué hacer en semana santa en buenos aires',
  cover: 'cementerio-recoleta',
  tags: ['temporada'],
  blocks: [
    {
      type: 'p',
      text: 'En 2027 la Semana Santa arma uno de los fines de semana más largos del año: el miércoles 24 de marzo es feriado, el jueves 25 es día no laborable y el viernes 26 es feriado por Viernes Santo. Si te tomás el jueves, son cinco días seguidos, del 24 al 28. Acá van planes en la ciudad, lugares reales y escapadas.'
    },
    { type: 'h2', text: '¿Cómo se arma el fin de semana largo de Semana Santa 2027?' },
    {
      type: 'p',
      text: 'El miércoles 24 de marzo es feriado nacional por el Día de la Memoria y el viernes 26 es feriado por Viernes Santo. El jueves 25 es día no laborable: lo toma quien su empleador lo permite. Con eso, el descanso va del miércoles 24 al domingo 28, Domingo de Pascua. Algunos medios cuentan solo el viernes a domingo.',
    },
    {
      type: 'table',
      caption: 'Los días de Semana Santa 2027',
      head: ['Día', 'Qué es', 'Para qué sirve'],
      rows: [
        ['Miércoles 24 de marzo', 'Feriado nacional (Día de la Memoria)', 'Día de museos y sitios de memoria; confirmá horarios, cambian en feriado.'],
        ['Jueves 25 de marzo', 'Día no laborable (Jueves Santo)', 'Puente para escaparse: lo toma quien su trabajo lo permite.'],
        ['Viernes 26 de marzo', 'Feriado nacional (Viernes Santo)', 'Día más tranquilo de la ciudad: calles con poco tránsito.'],
        ['Sábado 27 y domingo 28', 'Fin de semana (Pascua el domingo)', 'Ferias, parques y escapadas de regreso.'],
      ],
    },
    {
      type: 'p',
      text: 'Ojo: el Gobierno puede sumar días no laborables con fines turísticos para 2027 y, al 25 de diciembre de 2026, no hay decreto. Antes de reservar una escapada, confirmá el calendario oficial en argentina.gob.ar/feriados.',
    },
    { type: 'h2', text: '¿Qué hacer en Buenos Aires si te quedás en el feriado?' },
    {
      type: 'p',
      text: 'Con menos tránsito y más calma, la ciudad se disfruta a pie: elegí un barrio por día y combiná aire libre con un plan bajo techo. En marzo todavía hace calor, así que los parques y las ferias andan bien. Estos lugares sirven para armar el recorrido, pero confirmá días y horarios en cada sitio oficial.',
    },
    {
      type: 'places',
      ids: ['cementerio-recoleta', 'feria-san-telmo', 'jardin-japones', 'caminito'],
      notes: {
        'cementerio-recoleta': 'Un clásico para caminar sin apuro entre mausoleos; combinalo con la feria y los cafés de Recoleta.',
        'feria-san-telmo': 'La feria de domingo de San Telmo: antigüedades, música en la calle y mucha gente, así que andá temprano.',
        'jardin-japones': 'Un paseo tranquilo en Palermo, ideal si buscás algo calmo entre feriados.',
        caminito: 'La calle colorida de La Boca: mejor a la mañana, cuando hay menos gente.',
      },
    },
    { type: 'h2', text: '¿Qué planes hay bajo techo si llueve o hace calor?' },
    {
      type: 'p',
      text: 'En marzo puede haber tormentas de tarde. Para esos días guardá un museo, un teatro o una librería. La mayoría cambia horarios en feriado, así que mirá el sitio oficial antes de salir. Si querés más ideas, mirá nuestra guía de qué hacer en Buenos Aires con lluvia.',
    },
    {
      type: 'places',
      ids: ['malba', 'bellas-artes', 'teatro-colon', 'ateneo-grand-splendid', 'planetario'],
      notes: {
        malba: 'Arte latinoamericano en Palermo, un buen plan de tarde cuando refresca o llueve.',
        'bellas-artes': 'Museo nacional de arte en Recoleta con colecciones permanentes.',
        'teatro-colon': 'Visitas guiadas a la sala principal; confirmá disponibilidad en feriado.',
        'ateneo-grand-splendid': 'Una librería dentro de un antiguo teatro: se recorre en una hora y sirve para cualquier clima.',
        planetario: 'Funciones en la cúpula, un plan fresco y para todas las edades.',
      },
    },
    { type: 'cta', to: '/agenda/semana-santa', label: 'Ver la agenda de Semana Santa' },
    { type: 'cta', to: '/agenda/este-finde', label: 'Ver qué hay este finde' },
    { type: 'h2', text: '¿Qué escapadas convienen para Semana Santa?' },
    {
      type: 'p',
      text: 'Con cinco días de descanso, las escapadas rinden más. Tigre y el Delta están a media hora en auto o una hora en tren y sirven para el día; San Antonio de Areco y La Plata son salidas clásicas por tierra; Colonia del Sacramento, en Uruguay, pide cruzar el río. En fines de semana largos las rutas y los barcos se llenan: reservá con tiempo.',
    },
    {
      type: 'places',
      ids: ['tigre', 'kayak-delta', 'colonia'],
      notes: {
        tigre: 'Ríos e islas del Delta del Paraná a media hora en auto o una hora en tren, con paseos en lancha.',
        'kayak-delta': 'Remar por los canales es una forma de escaparse sin viajar lejos.',
        colonia: 'Ciudad histórica de Uruguay: confirmá los documentos de viaje y los horarios del barco.',
      },
    },
    { type: 'cta', to: '/escapadas/san-antonio-de-areco', label: 'Ver la escapada a San Antonio de Areco' },
    { type: 'cta', to: '/escapadas/la-plata', label: 'Ver la escapada a La Plata' },
    { type: 'cta', to: '/escapadas', label: 'Ver todas las escapadas' },
    { type: 'h2', text: 'Cómo moverte y qué tener en cuenta' },
    {
      type: 'p',
      text: 'El Viernes Santo la ciudad queda muy tranquila y varios comercios cierran o acortan el horario; el transporte público corre con frecuencia de feriado. Llevá una campera liviana para la noche, porque en marzo ya refresca. Si salís de viaje, evitá la tarde del miércoles 24 y la noche del domingo 28: son los momentos de más tránsito.',
    },
    { type: 'cta', to: '/blog/que-hacer-en-buenos-aires-con-lluvia', label: 'Ver qué hacer si llueve' },
    { type: 'cta', to: '/blog/que-hacer-gratis-en-buenos-aires', label: 'Planes gratis en Buenos Aires' },
    {
      type: 'faq',
      items: [
        {
          q: '¿Cuándo es la Semana Santa 2027 en Argentina?',
          a: 'El Viernes Santo es el 26 de marzo de 2027 y el Domingo de Pascua, el 28. El jueves 25 es día no laborable y el miércoles 24 es feriado por el Día de la Memoria.',
        },
        {
          q: '¿Cuántos días dura el fin de semana largo de Semana Santa 2027?',
          a: 'Son cinco días seguidos, del miércoles 24 al domingo 28 de marzo, si tomás el jueves 25, que es no laborable. Si no, el fin de semana largo va del viernes 26 al domingo 28.',
        },
        {
          q: '¿Qué abre en Buenos Aires el Viernes Santo?',
          a: 'Cambia según el lugar: muchos museos y teatros abren con horario de feriado y otros cierran. Confirmalo en el sitio oficial de cada uno antes de salir.',
        },
        {
          q: '¿Hay más días no laborables en 2027?',
          a: 'El Gobierno puede definir días no laborables con fines turísticos. Al 25 de diciembre de 2026 no hay decreto para 2027; se confirma en argentina.gob.ar/feriados.',
        },
      ],
    },
  ],
};

export default post;
