import type { Post } from '../posts';

// Guía de "antes y después del show" (dueño, 26/12/2026). Datos verificados el 26/12/2026 en las fuentes de abajo.
// Distancias: en línea recta, calculadas con src/places/coords.ts y las estaciones de OpenStreetMap.
const post: Post = {
  slug: 'como-ir-a-un-recital-en-river',
  title: 'Ir a un recital en River: cómo llegar, volver y comer cerca',
  description:
    'Cómo ir a un show en el Estadio River Plate, en Núñez: subte D y tren Belgrano Norte, el corte del ramal Tigre en verano, cómo volver y dónde comer antes.',
  published: '2026-12-26',
  verified: '2026-12-26',
  status: 'published',
  query: 'cómo ir a un recital en river',
  cover: 'estadio-monumental-river',
  tags: ['visita', 'barrios', 'amigos'],
  blocks: [
    {
      type: 'p',
      text: 'Para ir a un recital en River tenés dos opciones firmes: el tren Belgrano Norte hasta Ciudad Universitaria, la estación más cercana, o el subte D hasta Congreso de Tucumán. Ojo en verano: el ramal Tigre del tren Mitre, que pasa por Núñez, no circula del 4 de enero al 9 de febrero de 2027.',
    },
    { type: 'h2', text: '¿Cómo llegar al estadio de River para un recital?' },
    {
      type: 'p',
      text: 'El estadio está en Figueroa Alcorta 7597. En subte, bajate en Congreso de Tucumán, final de la línea D, y caminá alrededor de un kilómetro y medio en línea recta. En tren, Ciudad Universitaria, del Belgrano Norte, queda a unos 300 metros en línea recta. El recorrido a pie puede ser más largo.',
    },
    {
      type: 'table',
      caption: 'Cómo llegar a River, de un vistazo',
      head: ['Transporte', 'Dónde bajar', 'Distancia en línea recta', 'Qué tener en cuenta'],
      rows: [
        ['Subte línea D', 'Congreso de Tucumán', 'Unos 1,6 km', 'Mirá el horario del último tren de ese día'],
        ['Tren Belgrano Norte', 'Ciudad Universitaria', 'Unos 300 m', 'El acceso por Puente Labruna está anunciado para partidos'],
        ['Tren Mitre, ramal Tigre', 'Núñez', 'Unos 1,2 km', 'Sin servicio del 4/1 al 9/2 de 2027'],
      ],
    },
    {
      type: 'p',
      text: 'River anuncia para los días de partido un acceso directo desde Ciudad Universitaria por la rotonda del Puente Labruna. No encontramos que esté confirmado para estos recitales, así que miralo antes de salir. Para ir en colectivo, armá el viaje con el planificador de la Ciudad desde donde estés.',
    },
    { type: 'h2', text: '¿Qué shows vienen en River?' },
    {
      type: 'p',
      text: 'Estos son los shows de River que están en nuestra agenda, con su fecha. Pueden cambiar o sumarse, así que confirmalos en la ticketera antes de organizar el viaje. El de Karol G, el 5 de febrero, cae dentro del corte del ramal Tigre: ese día contá con el Belgrano Norte o el subte D.',
    },
    { type: 'enSala', sala: 'Estadio River Plate' },
    { type: 'h2', text: '¿Cómo volver de un recital en River?' },
    {
      type: 'p',
      text: 'Decidilo antes de entrar, porque a la salida hay mucha gente. En recitales anteriores, como los de Bad Bunny en febrero de 2026, la Ciudad extendió el subte D: se subía solo en Congreso de Tucumán y se bajaba en Olleros, Palermo, Pueyrredón o 9 de Julio. Para 2027 confirmá el operativo.',
    },
    {
      type: 'p',
      text: 'En esa misma ocasión hubo un cierre perimetral con control de autos en el barrio y cortes en Figueroa Alcorta y en Udaondo. Si vas en auto o en un viaje pedido por teléfono, no cuentes con que te dejen en la puerta: acordá un punto de encuentro lejos del estadio. Los horarios del último tren también se confirman en la fuente.',
    },
    { type: 'h2', text: '¿Dónde comer cerca de River antes del show?' },
    {
      type: 'p',
      text: 'Conviene comer en Núñez o en Belgrano y caminar después al estadio. El Bodegón 1901, que está dentro del Monumental, no abre al público los días de partido o recital. Estas opciones quedan entre 750 metros y 1,3 kilómetros en línea recta, así que sumá tiempo de caminata y reservá si podés.',
    },
    {
      type: 'places',
      ids: ['piba-nunez', 'corte-comedor', 'el-pobre-luis', 'cuadra-cafe'],
      notes: {
        'piba-nunez': 'A unos 750 metros. Bar de pinball y cerveza para hacer la previa.',
        'corte-comedor': 'A cerca de 1 km. Parrilla de barrio en Belgrano, con chorizos caseros.',
        'el-pobre-luis': 'A unos 1,1 km. Parrilla cerca del Barrio Chino.',
        'cuadra-cafe': 'A unos 1,2 km. Café de especialidad si llegás de tarde.',
      },
    },
    { type: 'h2', text: 'Si querés una cena con más vuelo' },
    {
      type: 'p',
      text: 'En Núñez, a unos 1,3 kilómetros en línea recta, están Ness, en un antiguo taller, y Garabato, un bistró que entró con Bib Gourmand en la Guía Michelin 2026 y queda cerca de la estación Núñez. Son para ir sin apuro: confirmá horarios y reservá en sus canales antes del día del show.',
    },
    { type: 'places', ids: ['ness', 'garabato-bistro'] },
    { type: 'h2', text: 'Antes de salir, revisá esto' },
    {
      type: 'list',
      items: [
        'La puerta y el sector de tu entrada, en los canales de la productora: se avisan cerca de la fecha.',
        'El operativo de transporte y los cortes de calle del día, en los sitios de la Ciudad.',
        'Las reglas de ingreso del show, que cambian según la productora.',
        'Si tenés CUD y movilidad reducida, leé las condiciones en la ticketera: Foo Fighters y U2 las publican.',
      ],
    },
    { type: 'cta', to: '/blog/visitar-river-plate-museo-y-monumental', label: 'Conocer River otro día: museo, tour y bodegón' },
    { type: 'cta', to: '/agenda', label: 'Ver todos los recitales de la agenda' },
    {
      type: 'faq',
      items: [
        {
          q: '¿Qué subte me deja cerca de River?',
          a: 'La línea D: la estación Congreso de Tucumán es la más cercana al Monumental, a alrededor de 1,6 kilómetros en línea recta. Después seguís a pie.',
        },
        {
          q: '¿Qué tren me deja en River?',
          a: 'El Belgrano Norte, en la estación Ciudad Universitaria, es la más cercana. El ramal Tigre del Mitre, que para en Núñez, no funciona del 4 de enero al 9 de febrero de 2027.',
        },
        {
          q: '¿Cómo vuelvo de un recital en River?',
          a: 'Mirá el operativo de ese día antes de ir. En shows anteriores el subte D extendió su horario y se subía solo en Congreso de Tucumán. Los horarios del último tren se confirman en cada servicio.',
        },
        {
          q: '¿Se puede comer en el estadio antes de un recital?',
          a: 'En el Bodegón 1901 no: los días de partido o recital no abre al público. Buscá algo en Núñez o en Belgrano y llegá caminando.',
        },
      ],
    },
  ],
  sources: [
    { name: 'River Plate: accesos al Monumental (partido vs. Lanús, 2026)', url: 'https://www.riverplate.com/partidos/2026-11-22-liga-profesional-argentina-river-plate-lanus/previa/accesos' },
    { name: 'Trenes Argentinos: obras en el ramal Tigre, verano 2027', url: 'https://www.argentina.gob.ar/noticias/tren-tigre-con-mas-del-83-de-avance-en-la-renovacion-de-vias-continuan-las-obras-esenciales' },
    { name: 'Trenes Argentinos: recorrido Retiro - Tigre', url: 'https://www.argentina.gob.ar/transporte/trenes-argentinos/areametropolitana/retiro-tigre' },
    { name: 'Ciudad de Buenos Aires: cortes y subte por Bad Bunny en River (2026)', url: 'https://buenosaires.gob.ar/gcaba_historico/noticias/bad-bunny-en-river-conoce-los-cortes-en-nunez' },
    { name: 'Ciudad de Buenos Aires: estaciones de subte en obra (diciembre de 2026)', url: 'https://buenosaires.gob.ar/noticias/subte-manana-reabre-la-estacion-medrano-y-ya-son-22-las-estaciones-renovadas' },
    { name: 'AllAccess: Karol G', url: 'https://www.allaccess.com.ar/event/karol-g' },
    { name: 'AllAccess: Foo Fighters', url: 'https://www.allaccess.com.ar/event/foo-fighters' },
    { name: 'AllAccess: U2', url: 'https://www.allaccess.com.ar/event/u2' },
  ],
};

export default post;
