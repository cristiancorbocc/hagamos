import type { Post } from '../posts';

// Guía en español para enero de 2027, par de la inglesa `things-to-do-in-buenos-aires-in-january`. Datos verificados el
// 11/12/2026 (ver `sources`) y reusados acá: 1/1 feriado, Parque Norte (pileta hasta el 28/02/2027), Carnaval del País en
// Gualeguaychú desde el 9/1 (src/escapadas/escapadas.ts) y la prohibición de bañarse en el Río de la Plata desde 1975.
// Sin precios ni horarios: se confirman en la fuente. Sin cifras de temperatura (no hay serie oficial abierta a mano).
const post: Post = {
  slug: 'que-hacer-en-buenos-aires-en-enero',
  title: 'Qué hacer en Buenos Aires en enero 2027: plan para el calor',
  description:
    'Qué hacer en Buenos Aires en enero 2027: qué abre, cómo esquivar el calor, piletas, museos con aire, escapadas y tres días armados con lugares reales.',
  published: '2026-12-20',
  updated: '2026-12-31',
  verified: '2026-12-31',
  alternate: 'things-to-do-in-buenos-aires-in-january',
  sources: [
    { name: 'Argentina.gob.ar: feriados nacionales', url: 'https://www.argentina.gob.ar/feriados' },
    { name: 'Parque Norte: temporada de piletas', url: 'https://parquenorte.com/tarifas/' },
    { name: 'Municipalidad de Gualeguaychú: temporada 2026/2027 y Carnaval del País', url: 'https://gualeguaychu.gov.ar/noticia/32689-gualeguaychu-abrira-la-temporada-turistica-2026/2027-con-musica-y-carnaval' },
    { name: 'Meteored: por qué está prohibido bañarse en el Río de la Plata', url: 'https://www.meteored.com.ar/noticias/ciencia/por-que-esta-prohibido-banarse-rio-de-la-plata-costa-buenos-aires-san-isidro-quilmes-tigre-vicente-lopez.html' },
    { name: 'Servicio Meteorológico Nacional: pronóstico', url: 'https://www.smn.gob.ar/' },
    { name: 'Movistar Arena: Rush, 15 de enero de 2027', url: 'https://www.movistararena.com.ar/show/ca784f55-cd9c-43d0-9c2d-6009849007bf' },
    { name: 'Movistar Arena: Chapeaux, 21 de enero de 2027', url: 'https://www.movistararena.com.ar/show/0c6b0624-7278-425a-bc94-7eabb23a8f14' },
    { name: 'AllAccess: Geoff Tate en el Teatro Vorterix', url: 'https://www.allaccess.com.ar/event/geoff-tate--operation-mindcrime--the-final-chapter-tour' },
    { name: 'Bebop Club: agenda de enero', url: 'https://ticketera.bebopclub.com.ar/evento/b34a656c-4045-489a-9263-c58213742951' },
    { name: 'Gobierno de la Ciudad: Colonia Deportiva de Verano, Parque Roca', url: 'https://buenosaires.gob.ar/jefatura-de-gabinete/deportes/parque-roca' },
  ],
  status: 'published',
  query: 'qué hacer en buenos aires en enero',
  cover: 'reserva-costanera-sur',
  tags: ['temporada', 'gratis'],
  blocks: [
    {
      type: 'p',
      text: 'Enero en Buenos Aires es pleno verano: calor, humedad, noches largas y una ciudad más vacía porque muchos porteños se van de vacaciones. Lo importante sigue abierto. La regla es simple: parques y río temprano, museos y pileta al mediodía, terrazas y caminatas cuando baja el sol. Acá va un plan para cada momento del día.',
    },
    { type: 'h2', text: '¿Cómo es Buenos Aires en enero y qué está abierto?' },
    {
      type: 'p',
      text: 'En enero hace calor húmedo, con alguna tormenta de tarde. No damos una temperatura porque cambia mucho de una semana a otra: mirá el pronóstico del Servicio Meteorológico Nacional unos días antes y dejá lo que sea al aire libre para la mañana. Algunos bodegones de barrio y comercios chicos cierran unas semanas; museos, atracciones y hoteles céntricos suelen seguir abiertos.',
    },
    {
      type: 'table',
      caption: 'Fechas para tener en cuenta, enero 2027',
      head: ['Fecha', 'Qué es', 'Qué significa para tu plan'],
      rows: [
        ['Viernes 1 de enero', 'Año Nuevo (feriado nacional)', 'Día tranquilo: confirmá horarios antes de salir y elegí parques o el río.'],
        ['Miércoles 6 de enero', 'Día de Reyes', 'No se descansa, pero las familias lo festejan: fecha para chicos.'],
        ['Sábado 9 de enero', 'Empieza el Carnaval del País en Gualeguaychú', 'Escapada larga a Entre Ríos: mirá las escapadas más abajo.'],
        ['Todo el mes', 'Vacaciones de verano', 'Hay menos gente en la ciudad: se circula mejor, pero algunos lugares chicos cierran.'],
      ],
    },
    { type: 'h2', text: '¿Dónde hay sombra y aire libre para las primeras horas?' },
    {
      type: 'p',
      text: 'Arrancá temprano, antes de que el sol pegue fuerte. La Reserva Ecológica Costanera Sur es un humedal enorme pegado a los edificios, los Bosques de Palermo y el Rosedal tienen lagos y mucha sombra, y el Jardín Botánico es un refugio verde en el medio de la ciudad. Llevá agua, gorra y protector solar.',
    },
    {
      type: 'places',
      ids: ['reserva-costanera-sur', 'rosedal', 'jardin-botanico', 'puerto-madero'],
      notes: {
        'reserva-costanera-sur': 'Reserva junto al río con senderos para caminar o ir en bici, a pocas cuadras del centro; conviene ir temprano.',
        rosedal: 'Los Bosques de Palermo: lagos, rosedal y el espacio verde más grande para un picnic.',
        'jardin-botanico': 'Jardín con sombra y invernaderos en Palermo, ideal cuando el sol aprieta.',
        'puerto-madero': 'Diques de ladrillo convertidos en paseo junto al agua; mejor al atardecer, cuando refresca.',
      },
    },
    {
      type: 'p',
      text: 'Ojo con el río: desde 1975 está prohibido bañarse en el Río de la Plata en la costa de la Ciudad, por las corrientes, el fondo irregular y la contaminación. Podés caminar o andar en bici por la costanera, pero no entrar al agua. Para nadar, usá una pileta.',
    },
    { type: 'h2', text: '¿Dónde conviene meterse en una pileta en enero?' },
    {
      type: 'p',
      text: 'Parque Norte, sobre la avenida Cantilo frente a la Ciudad Universitaria, abrió su temporada de piletas el 28 de noviembre de 2026 y la mantiene hasta el 28 de febrero de 2027, así que está disponible todo enero. Se puede ir por el día sin ser socio; confirmá condiciones y valores en su sitio oficial antes de salir.',
    },
    { type: 'cta', to: '/blog/piletas-en-buenos-aires-para-pasar-el-dia', label: 'Ver las piletas para pasar el día' },
    { type: 'h2', text: '¿Qué hacer bajo techo en las horas de más calor?' },
    {
      type: 'p',
      text: 'Al mediodía, adentro. El MALBA y el Bellas Artes sirven para dos o tres horas tranquilas, y el Teatro Colón tiene visitas guiadas; confirmá horarios y disponibilidad en cada sitio oficial porque en enero cambian. El Planetario también es buen plan si hay chicos.',
    },
    {
      type: 'places',
      ids: ['malba', 'bellas-artes', 'teatro-colon', 'planetario'],
      notes: {
        malba: 'Arte latinoamericano moderno y contemporáneo en Palermo, se recorre bien en un par de horas.',
        'bellas-artes': 'El museo nacional de arte en Recoleta; confirmá las condiciones de entrada vigentes en su sitio.',
        'teatro-colon': 'La casa de ópera más famosa de la ciudad; las visitas guiadas recorren la sala y lo que hay detrás.',
        planetario: 'El planetario con forma de nave en Palermo, con funciones en la cúpula y noches de telescopio.',
      },
    },
    { type: 'h2', text: 'Noches de verano: ferias, tango y planes al aire libre' },
    {
      type: 'p',
      text: 'Las noches son lo mejor del día. San Telmo tiene su feria de antigüedades los domingos y el mercado cubierto, La Boca tiene Caminito para una visita de día, y muchos lugares dejan las terrazas abiertas hasta tarde. La agenda del mes junta las actividades con fecha: shows, ferias y planes gratis.',
    },
    {
      type: 'places',
      ids: ['feria-san-telmo', 'mercado-san-telmo', 'caminito', 'feria-mataderos'],
      notes: {
        'feria-san-telmo': 'Feria de antigüedades y artistas callejeros por la calle Defensa, siempre llena y siempre un clásico.',
        'mercado-san-telmo': 'Mercado de hierro del siglo XIX con antigüedades, cafés y puestos de comida.',
        caminito: 'La calle museo de La Boca: ir a la mañana y quedarse en la cuadra principal.',
        'feria-mataderos': 'Feria de fin de semana con folklore, comida regional y artesanías en el oeste; confirmá los días de verano.',
      },
    },
    { type: 'cta', to: '/agenda/enero-2027', label: 'Ver la agenda de enero 2027' },
    { type: 'cta', to: '/agenda/este-finde', label: 'Ver qué hay este finde' },
    { type: 'h2', text: '¿A dónde escaparse por el día en pleno verano?' },
    {
      type: 'p',
      text: 'Enero es buen mes para salir de la ciudad. Tigre y el Delta quedan a media hora en auto o una hora en tren, con paseos en lancha, kayak y almuerzos en las islas; San Isidro tiene un casco histórico sobre el río. Para un fin de semana, Gualeguaychú arranca su Carnaval del País el 9 de enero. Confirmá fechas y cómo llegar en cada fuente oficial.',
    },
    {
      type: 'places',
      ids: ['tigre', 'kayak-delta', 'san-isidro', 'chascomus'],
      notes: {
        tigre: 'Ríos e islas del Delta del Paraná a media hora en auto o una hora en tren: conviene hacer un paseo en lancha.',
        'kayak-delta': 'Remar por los canales del Delta, una forma más fresca de pasar la mañana.',
        'san-isidro': 'Casco histórico en lo alto, sobre el río, con una costanera larga para caminar.',
        chascomus: 'Una laguna grande a más o menos una hora y media: kayak, pesca y una tarde junto al agua.',
      },
    },
    { type: 'cta', to: '/escapadas', label: 'Ver todas las escapadas' },
    { type: 'h2', text: '¿Qué recitales y shows hay en Buenos Aires en enero de 2027?' },
    {
      type: 'p',
      text: 'En enero de 2027 hay recitales grandes en el Movistar Arena, con Rush el 15 y Chapeaux el 21, Geoff Tate en el Teatro Vorterix el 14, jazz en Bebop Club en casi todas las fechas y stand up en Paseo La Plaza y La Silla. Para los chicos, la Colonia Deportiva de Verano de la Ciudad arranca el 4 de enero.',
    },
    {
      type: 'table',
      caption: 'Fechas de enero 2027 con fuente oficial (confirmá entradas y horarios en cada fuente)',
      head: ['Fecha', 'Qué es', 'Dónde'],
      rows: [
        ['Lunes 4 al viernes 29 de enero', 'Colonia Deportiva de Verano 2027 (Gobierno de la Ciudad)', 'Parque Roca y otros polideportivos'],
        ['Jueves 7 al lunes 25 de enero', 'Dominic Miller presenta DIANA, su disco para ECM', 'Bebop Club, Palermo'],
        ['Jueves 14 de enero', 'Geoff Tate: Operation Mindcrime, The Final Chapter', 'Teatro Vorterix, Colegiales'],
        ['Viernes 15 de enero', 'Rush: Fifty Something Tour', 'Movistar Arena, Villa Crespo'],
        ['Viernes 15 y sábado 16 de enero', 'Stanley Jordan en solitario: Magic Touch', 'Bebop Club, Palermo'],
        ['Jueves 21 de enero', 'Chapeaux: primer show en vivo', 'Movistar Arena, Villa Crespo'],
      ],
    },
    {
      type: 'p',
      text: 'Si vas al Movistar Arena, mirá antes cómo llegar, qué ingresos hay y qué objetos están prohibidos. Para ver todo lo que hay día por día, la agenda de enero se actualiza todos los días.',
    },
    { type: 'cta', to: '/blog/como-ir-a-un-recital-en-el-movistar-arena', label: 'Cómo ir a un recital en el Movistar Arena' },
    { type: 'cta', to: '/blog/jazz-en-vivo-en-buenos-aires', label: 'Jazz en vivo en Buenos Aires' },
    { type: 'h2', text: 'Tres días de enero armados' },
    {
      type: 'table',
      caption: 'Un plan tranquilo de tres días para enero en Buenos Aires',
      head: ['Día', 'Mañana', 'Mediodía', 'Noche'],
      rows: [
        ['Día 1', 'Reserva Ecológica Costanera Sur', 'MALBA o Bellas Artes', 'Caminata al atardecer por Puerto Madero'],
        ['Día 2', 'Tigre y el Delta en lancha', 'Almuerzo junto al agua', 'Vuelta a la ciudad y cena en una terraza'],
        ['Día 3', 'Bosques de Palermo y Jardín Botánico', 'Pileta en Parque Norte', 'San Telmo o una milonga'],
      ],
    },
    {
      type: 'p',
      text: 'Para llevar: ropa liviana y que respire, gorra, protector solar, una botella reutilizable, una campera finita para las tormentas de verano y calzado cómodo. Si llueve, la guía de lluvia tiene un plan completo para el día.',
    },
    { type: 'cta', to: '/blog/que-hacer-en-buenos-aires-con-lluvia', label: 'Ver qué hacer si llueve' },
    { type: 'cta', to: '/blog/que-hacer-gratis-en-buenos-aires', label: 'Ver planes gratis' },
    { type: 'cta', to: '/blog/que-hacer-en-verano-en-buenos-aires', label: 'Más planes para el verano' },
    { type: 'cta', to: '/blog/que-hacer-en-buenos-aires-en-febrero', label: 'Qué hacer en febrero 2027' },
    {
      type: 'faq',
      items: [
        {
          q: '¿Es buena época para visitar Buenos Aires en enero?',
          a: 'Sí, si te gusta el verano. Hace calor y humedad, las noches son largas y hay muchos planes al aire libre; la ciudad está más tranquila porque muchos porteños viajan. Dejá el aire libre para la mañana y el atardecer, y museos o pileta para el mediodía.',
        },
        {
          q: '¿Está todo cerrado en Buenos Aires en enero?',
          a: 'No. Algunos bodegones de barrio y comercios chicos cierran unas semanas, pero museos, grandes atracciones, hoteles y restaurantes céntricos suelen seguir abiertos. El 1 de enero es feriado nacional: confirmá los horarios ese día.',
        },
        {
          q: '¿Se puede nadar en el río en Buenos Aires?',
          a: 'No. Desde 1975 está prohibido bañarse en el Río de la Plata en la costa de la Ciudad. Usá una pileta, como la de Parque Norte, que tiene temporada del 28 de noviembre de 2026 al 28 de febrero de 2027.',
        },
        {
          q: '¿Qué escapadas se pueden hacer en enero desde Buenos Aires?',
          a: 'Tigre y el Delta, San Isidro y Chascomús para el día, y Gualeguaychú para un fin de semana durante el Carnaval del País, que va del 9 de enero al 27 de febrero de 2027.',
        },
        {
          q: '¿Qué recitales hay en Buenos Aires en enero de 2027?',
          a: 'Rush toca el 15 de enero y Chapeaux el 21 en el Movistar Arena, y Geoff Tate el 14 en el Teatro Vorterix. Además, Bebop Club tiene jazz y blues casi todos los días. Confirmá entradas y horarios en la fuente de cada show.',
        },
      ],
    },
  ],
};

export default post;
