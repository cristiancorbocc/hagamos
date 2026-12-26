import type { Post } from '../posts';

// Guía de "antes y después del show" (dueño, 26/12/2026). Datos verificados el 26/12/2026 en las fichas del Movistar Arena.
// Distancias: en línea recta, calculadas con src/places/coords.ts y las ubicaciones de OpenStreetMap.
const post: Post = {
  slug: 'como-ir-a-un-recital-en-el-movistar-arena',
  title: 'Ir al Movistar Arena: subte, ingresos y dónde comer antes',
  description:
    'Cómo llegar al Movistar Arena, en Villa Crespo: subte B, trenes y colectivos, los tres ingresos, qué no se puede llevar, cómo volver y dónde comer cerca.',
  published: '2026-12-26',
  verified: '2026-12-26',
  status: 'published',
  query: 'cómo llegar al movistar arena',
  cover: 'cafe-san-bernardo',
  tags: ['visita', 'barrios', 'amigos'],
  blocks: [
    {
      type: 'p',
      text: 'El Movistar Arena está en Humboldt 450, en Villa Crespo. Para llegar, lo más práctico es el subte B hasta la estación Dorrego, a unos 300 metros en línea recta, o el tren San Martín hasta Villa Crespo, a unos 100 metros. Tu puerta depende del sector de la entrada.',
    },
    { type: 'h2', text: '¿Cómo llegar al Movistar Arena en subte, tren o colectivo?' },
    {
      type: 'p',
      text: 'El estadio recomienda el subte B con bajada en Dorrego, el tren San Martín en la estación Villa Crespo y el tren Urquiza en Federico Lacroze, que queda a alrededor de un kilómetro en línea recta. También llegan muchas líneas de colectivo: elegí la que te sirva y revisá el recorrido antes de salir.',
    },
    {
      type: 'table',
      caption: 'Cómo llegar al Movistar Arena, de un vistazo',
      head: ['Transporte', 'Dónde bajar', 'Distancia en línea recta'],
      rows: [
        ['Subte línea B', 'Dorrego', 'Unos 300 m'],
        ['Tren San Martín', 'Villa Crespo', 'Unos 100 m'],
        ['Tren Urquiza', 'Federico Lacroze', 'Alrededor de 1,1 km'],
        ['Colectivos 34, 42, 55, 63, 78, 87, 93, 111, 176', 'Según la línea', 'Depende de la parada'],
        ['Colectivos 19, 47, 65, 71, 76, 90, 99, 108, 109, 110, 127, 166', 'Según la línea', 'Depende de la parada'],
      ],
    },
    { type: 'h2', text: '¿Por qué puerta se entra al Movistar Arena?' },
    {
      type: 'p',
      text: 'Hay tres ingresos: Humboldt 450, Avenida Corrientes 6094 y Avenida Dorrego 489. No podés elegir cualquiera: el que te corresponde depende de la ubicación de tu entrada. Miralo con tiempo en la ficha del show y en tu ticket, y usá la dirección correcta como punto de encuentro con tus amigos.',
    },
    { type: 'h2', text: '¿Qué no se puede llevar al Movistar Arena?' },
    {
      type: 'p',
      text: 'Las fichas de los shows que revisamos prohíben bolsos y mochilas, así que andá con lo mínimo. Tampoco se entra con comida, bebidas, envases, paraguas, equipos de mate, cascos ni camisetas de fútbol. Antes de salir, leé la lista de tu fecha, porque las reglas pueden cambiar entre un show y otro.',
    },
    {
      type: 'list',
      items: [
        'Cámaras y equipos de video, tablets, laptops y palos para selfies.',
        'Banderas con varillas o de más de un metro y medio.',
        'Aerosoles, punteros láser, pirotecnia y objetos punzantes.',
        'Cochecitos de bebé.',
        'Menores de 3 años no entran, y los de menos de 14 van con un adulto.',
      ],
    },
    {
      type: 'p',
      text: 'La entrada digital no es nominada: en esas fichas figura que no se pide DNI para entrar. La hora de apertura de puertas sale en cada ficha; confirmala ahí antes de ir, porque depende del show. Para lugares de silla de ruedas hay que escribir a soporte@movistararena.com.ar.',
    },
    { type: 'h2', text: '¿Qué shows vienen en el Movistar Arena?' },
    {
      type: 'p',
      text: 'Estos son los shows del Movistar Arena que están en nuestra agenda, con su fecha. Muchos artistas suman funciones: Alejandro Sanz, por ejemplo, tiene cuatro noches en marzo de 2027. Entrá en la ficha del tuyo y confirmá el día y la hora en la fuente antes de ir.',
    },
    { type: 'enSala', sala: 'Movistar Arena' },
    { type: 'h2', text: '¿Dónde comer cerca del Movistar Arena antes del show?' },
    {
      type: 'p',
      text: 'Lo más a mano es Los Bohemios, el bodegón del Club Atlanta, a unos 100 metros en línea recta, y la Parrilla Don Jorge, a unos 350. Si llegás temprano, el Café San Bernardo y el Mercat Villa Crespo quedan a menos de un kilómetro. Reservá o llegá con margen.',
    },
    {
      type: 'places',
      ids: ['los-bohemios', 'parrilla-don-jorge'],
      notes: {
        'los-bohemios': 'A unos 100 metros. Milanesas grandes para compartir.',
        'parrilla-don-jorge': 'A unos 350 metros, en la esquina de Villarroel y Darwin.',
      },
    },
    { type: 'h2', text: 'Para hacer la previa o picar algo' },
    {
      type: 'p',
      text: 'El Bar de Rodney, en Chacarita, está a unos 600 metros; el Mercat Villa Crespo, a unos 700, tiene comida para que cada uno elija lo suyo; y el Café San Bernardo, un Bar Notable con billares y metegol, queda a cerca de 800 metros. Todas las distancias son en línea recta.',
    },
    { type: 'places', ids: ['bar-de-rodney', 'mercat-villa-crespo', 'cafe-san-bernardo'] },
    { type: 'h2', text: '¿Cómo volver del Movistar Arena?' },
    {
      type: 'p',
      text: 'Volvé por donde viniste: Dorrego en el subte B, Villa Crespo en el San Martín o Federico Lacroze en el Urquiza. El subte y los trenes no funcionan toda la noche, así que mirá el horario del último servicio antes de entrar. Si no llegás, tené anotada una línea de colectivo.',
    },
    {
      type: 'p',
      text: 'A la salida se junta mucha gente en la puerta. Acordá de antemano dónde encontrarte y, si vas a pedir un auto, caminá unas cuadras para que te levanten. Si vas en auto propio, resolvé el estacionamiento antes: el estadio lo recomienda en su sección de cómo llegar.',
    },
    { type: 'cta', to: '/agenda', label: 'Ver todos los recitales de la agenda' },
    {
      type: 'faq',
      items: [
        {
          q: '¿Qué subte me deja en el Movistar Arena?',
          a: 'La línea B. Bajate en Dorrego, a unos 300 metros en línea recta del estadio.',
        },
        {
          q: '¿Qué tren me deja cerca del Movistar Arena?',
          a: 'El San Martín, en la estación Villa Crespo, a unos 100 metros, o el Urquiza en Federico Lacroze, a alrededor de 1,1 kilómetros. Confirmá que circulen el día del show.',
        },
        {
          q: '¿Se puede entrar con mochila al Movistar Arena?',
          a: 'No en los shows que revisamos: las fichas listan bolsos y mochilas entre los objetos prohibidos. Verificá la ficha de tu fecha.',
        },
        {
          q: '¿Dónde comer cerca del Movistar Arena?',
          a: 'Los Bohemios, el bodegón del Club Atlanta, y la Parrilla Don Jorge son las opciones más cercanas de nuestra guía. También quedan a mano el Mercat Villa Crespo y el Café San Bernardo.',
        },
      ],
    },
  ],
  sources: [
    { name: 'Movistar Arena: Rush (ingresos, cómo llegar y objetos prohibidos)', url: 'https://www.movistararena.com.ar/show/ca784f55-cd9c-43d0-9c2d-6009849007bf' },
    { name: 'Movistar Arena: María Becerra', url: 'https://www.movistararena.com.ar/show/993a2d46-39d7-4455-b199-87a5a2dc9b83' },
    { name: 'Movistar Arena: Serú Girán por Lebón y Aznar', url: 'https://www.movistararena.com.ar/show/b2661cf1-3b4b-4100-aabb-59a73e7d315f' },
    { name: 'Movistar Arena: Alejandro Sanz', url: 'https://www.movistararena.com.ar/show/309bfdd1-dd7d-4654-bbd0-5f7e6f509cd9' },
    { name: 'Café San Bernardo, Turismo Buenos Aires', url: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/san-bernardo' },
    { name: 'Mercat Villa Crespo, Turismo Buenos Aires', url: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/mercat-villa-crespo' },
  ],
};

export default post;
