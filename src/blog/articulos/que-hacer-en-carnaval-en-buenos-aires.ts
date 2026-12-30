import type { Post } from '../posts';

// Guía de Carnaval 2027 (feriados lunes 8 y martes 9 de febrero, content/feriados-ar.json; decreto confirmado).
// El programa 2027 de corsos de la Ciudad todavía no está publicado (búsqueda del 21/12/2026): la guía describe cómo
// funciona el Carnaval Porteño según la edición 2026 (fuentes abajo) y manda a confirmar el cronograma. Sin precios ni horarios.
const post: Post = {
  slug: 'que-hacer-en-carnaval-en-buenos-aires',
  title: 'Qué hacer en Carnaval 2027 en Buenos Aires: corsos y planes',
  description:
    'Qué hacer en el finde largo de Carnaval 2027 en Buenos Aires (6 al 9 de febrero): cómo son los corsos y las murgas, lugares reales, planes y escapadas.',
  published: '2026-12-21',
  verified: '2026-12-21',
  sources: [
    { name: 'Argentina.gob.ar: feriados nacionales', url: 'https://www.argentina.gob.ar/feriados' },
    { name: 'Buenos Aires Ciudad: Carnaval Porteño', url: 'https://buenosaires.gob.ar/noticias/carnaval-porteno' },
    { name: 'Turismo Buenos Aires: Carnaval Porteño', url: 'https://turismo.buenosaires.gob.ar/es/article/carnaval-porteno' },
    { name: 'Time Out Buenos Aires: Carnaval 2026, corsos, murgas y comparsas', url: 'https://www.timeout.com/es/buenos-aires/carnaval-2026-corsos-murgas-comparsas-barrios-visit-bue' },
    { name: 'Municipalidad de Gualeguaychú: temporada 2026/2027 y Carnaval del País', url: 'https://gualeguaychu.gov.ar/noticia/32689-gualeguaychu-abrira-la-temporada-turistica-2026/2027-con-musica-y-carnaval' },
  ],
  status: 'published',
  query: 'qué hacer en carnaval en buenos aires',
  cover: 'parque-centenario',
  tags: ['temporada', 'gratis'],
  blocks: [
    {
      type: 'p',
      text: 'En 2027 el Carnaval cae el lunes 8 y el martes 9 de febrero, así que hay fin de semana largo de cuatro días, del sábado 6 al martes 9. En Buenos Aires el plan central son los corsos de barrio, con murgas que bailan y cantan en la calle, y son gratis. Acá van cómo funcionan, qué confirmar y planes de respaldo.',
    },
    { type: 'h2', text: '¿Cuándo es el Carnaval 2027 y qué pasa en la Ciudad?' },
    {
      type: 'p',
      text: 'Los feriados son el lunes 8 y el martes 9 de febrero, inamovibles, y arman un finde largo del sábado 6 al martes 9. La Ciudad organiza el Carnaval Porteño: en 2026 hubo más de 100 murgas y unos 20 corsos en más de veinte barrios. El cronograma 2027 todavía no está publicado al 21 de diciembre de 2026.',
    },
    {
      type: 'table',
      caption: 'Fechas del finde largo de Carnaval 2027',
      head: ['Día', 'Qué es', 'Qué conviene hacer'],
      rows: [
        ['Sábado 6 de febrero', 'Primer día del finde largo', 'Corsos de barrio a la tarde y noche, si el cronograma los incluye.'],
        ['Domingo 7 de febrero', 'Día del medio', 'Feria, parque o escapada corta; confirmá qué corsos hay.'],
        ['Lunes 8 de febrero', 'Carnaval (feriado nacional)', 'Día fuerte de corsos y murgas; los museos cambian horarios.'],
        ['Martes 9 de febrero', 'Carnaval (feriado nacional)', 'Último día: corsos, o escapada de regreso a la ciudad.'],
      ],
    },
    { type: 'h2', text: '¿Cómo son los corsos y las murgas porteñas?' },
    {
      type: 'p',
      text: 'Un corso es un desfile en una calle cortada al tránsito: pasan murgas con bombos, platillos, bailarines y trajes de colores, y los vecinos miran desde la vereda. En 2026 fueron por la tarde y la noche, y las murgas son Patrimonio Cultural de la Ciudad desde 1997. Llegá con tiempo y llevá agua.',
    },
    {
      type: 'places',
      ids: ['parque-lezama', 'parque-centenario', 'plaza-de-mayo', 'feria-mataderos'],
      notes: {
        'parque-lezama': 'Parque grande de San Telmo y Barracas, buen punto de encuentro antes o después de un corso del sur.',
        'parque-centenario': 'Parque de Caballito con feria y mucho espacio para llevar mate mientras esperás el desfile.',
        'plaza-de-mayo': 'La plaza histórica del centro: en feriado se recorre tranquila, con pocos autos.',
        'feria-mataderos': 'Feria con folklore y artesanías en el oeste; confirmá si abre el finde largo.',
      },
    },
    { type: 'h2', text: '¿Qué hacer cuando no hay corso o si llueve?' },
    {
      type: 'p',
      text: 'Febrero es verano: puede haber tormentas de tarde. Si no hay corso cerca o el clima no ayuda, guardá un plan bajo techo. El Teatro Colón y el Gran Rex siguen con propuestas, y el Planetario es buen plan con chicos; confirmá días y horarios en cada sitio oficial porque en feriado cambian.',
    },
    {
      type: 'places',
      ids: ['teatro-colon', 'gran-rex', 'planetario', 'teatro-maipo'],
      notes: {
        'teatro-colon': 'Visitas guiadas a la sala y a lo que hay detrás del escenario; confirmá disponibilidad en el feriado.',
        'gran-rex': 'Teatro de la avenida Corrientes con espectáculos de verano: mirá la cartelera del finde.',
        planetario: 'Funciones en la cúpula y noches de telescopio en Palermo, un plan fresco y para todas las edades.',
        'teatro-maipo': 'Clásico de la calle Esmeralda con propuestas de revista y música.',
      },
    },
    { type: 'cta', to: '/agenda/carnaval', label: 'Ver la agenda de Carnaval' },
    { type: 'cta', to: '/agenda/este-finde', label: 'Ver qué hay este finde' },
    { type: 'h2', text: '¿Hay escapadas para el finde largo de Carnaval?' },
    {
      type: 'p',
      text: 'Sí. Gualeguaychú, en Entre Ríos, tiene el Carnaval del País: comparsas en el Corsódromo todos los sábados de enero y febrero, con una edición 2027 que va del 9 de enero al 27 de febrero, según la municipalidad. Queda a menos de tres horas por el puente Zárate-Brazo Largo. Para algo más cerca, Tigre y el Delta están a media hora en auto o una hora en tren.',
    },
    {
      type: 'places',
      ids: ['tigre', 'kayak-delta'],
      notes: {
        tigre: 'Ríos e islas del Delta del Paraná a media hora en auto o una hora en tren, con paseos en lancha.',
        'kayak-delta': 'Remar por los canales es una forma de escaparse sin viajar lejos.',
      },
    },
    { type: 'cta', to: '/escapadas/gualeguaychu', label: 'Ver la escapada a Gualeguaychú' },
    { type: 'cta', to: '/escapadas', label: 'Ver todas las escapadas' },
    { type: 'h2', text: 'Qué llevar y cómo moverse' },
    {
      type: 'p',
      text: 'Ropa liviana, protector solar, agua y una campera finita por si refresca de noche. En los feriados el transporte cambia de frecuencia y las calles de los corsos están cortadas: mirá los cortes que publica la Ciudad antes de salir. Si vas con chicos, elegí la primera parte de la tarde, cuando hay menos gente.',
    },
    { type: 'cta', to: '/blog/que-hacer-en-buenos-aires-en-enero', label: 'Más planes de verano: enero' },
    { type: 'cta', to: '/blog/que-hacer-en-buenos-aires-con-lluvia', label: 'Ver qué hacer si llueve' },
    { type: 'cta', to: '/blog/que-hacer-en-semana-santa-en-buenos-aires', label: 'Lo que sigue: Semana Santa 2027' },
    {
      type: 'faq',
      items: [
        {
          q: '¿Cuándo es el Carnaval 2027 en Argentina?',
          a: 'Los feriados son el lunes 8 y el martes 9 de febrero de 2027. Con el sábado y el domingo, el fin de semana largo va del 6 al 9 de febrero.',
        },
        {
          q: '¿Hay corsos de Carnaval en Buenos Aires?',
          a: 'Sí. La Ciudad organiza el Carnaval Porteño con murgas y corsos en distintos barrios, y en 2026 fueron gratis. El cronograma de 2027 se confirma en el sitio oficial del Gobierno de la Ciudad.',
        },
        {
          q: '¿Los corsos se pagan?',
          a: 'Los corsos del Carnaval Porteño son desfiles en la calle y no piden entrada, según la información de la Ciudad de la edición 2026. Confirmalo en la fuente oficial para 2027.',
        },
        {
          q: '¿Qué escapada conviene para Carnaval?',
          a: 'Gualeguaychú, por su Carnaval del País en el Corsódromo, que en 2027 va del 9 de enero al 27 de febrero. Para el día, Tigre y el Delta.',
        },
      ],
    },
  ],
};

export default post;
