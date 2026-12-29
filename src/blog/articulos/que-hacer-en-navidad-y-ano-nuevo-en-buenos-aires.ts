import type { Post } from '../posts';

const post: Post = {
  slug: 'que-hacer-en-navidad-y-ano-nuevo-en-buenos-aires',
  title: 'Qué hacer en Navidad y Año Nuevo en Buenos Aires',
  description:
    'Ideas para las fiestas en Buenos Aires: paseos al aire libre, planes con amigos o en familia y cómo confirmar qué abre en feriados antes de salir.',
  published: '2026-12-01',
  updated: '2026-12-29',
  alternate: 'christmas-and-new-years-in-buenos-aires',
  status: 'published',
  query: 'qué hacer en navidad y año nuevo en buenos aires',
  cover: 'plaza-de-mayo',
  tags: ['temporada'],
  blocks: [
    { type: 'p', text: 'En Navidad y Año Nuevo, lo que mejor funciona en Buenos Aires son los planes al aire libre y sin reserva: caminar junto al agua, pasar la tarde en un parque o recorrer un barrio con la ciudad más tranquila. Como en estas fechas cambian horarios y muchos lugares cierran o abren distinto, la regla de oro es confirmar en el sitio oficial antes de salir.' },
    { type: 'h2', text: '¿Qué abre en Nochebuena, Navidad, el 31 y Año Nuevo?' },
    { type: 'p', text: 'Cada una de esas fechas tiene su página en la agenda con los planes que su fuente confirma para ese día: cenas con show de tango, restaurantes y bares que abren el feriado, recitales y paseos. Si un museo o una sala no figura, no está confirmado que abra; consultá su sitio oficial antes de ir.',
    },
    {
      type: 'p',
      text: 'Las páginas se actualizan todos los días y desde cada una se pasa a la fecha que sigue.' },
    { type: 'cta', to: '/agenda/navidad', label: 'Qué abre en Navidad' },
    { type: 'cta', to: '/agenda/fin-de-ano', label: 'Qué hacer el 31 de diciembre' },
    { type: 'cta', to: '/agenda/ano-nuevo', label: 'Qué abre en Año Nuevo' },
    { type: 'h2', text: '¿Dónde pasear al aire libre en las fiestas?' },
    { type: 'p', text: 'Con el calor de diciembre y los días largos, un paseo al atardecer es un plan seguro. Puerto Madero y la Reserva Ecológica Costanera Sur dan agua y espacio, y los parques grandes sirven para estirar la sobremesa. Son espacios abiertos, así que no dependen de una entrada, aunque conviene llevar agua y protector solar.' },
    { type: 'places', ids: ['puerto-madero', 'reserva-costanera-sur', 'rosedal', 'parque-centenario'] },
    { type: 'h2', text: '¿Qué planes armar en familia o con amigos para las fiestas?' },
    { type: 'p', text: 'Si se juntan después de la cena o al día siguiente, estos planes ya armados ayudan a que la reunión no se quede en la mesa: juegos, desafíos y salidas cortas para distintos grupos. Elegí el que mejor encaje con la cantidad de gente y la edad de los que van.' },
    { type: 'plans', audience: 'family', limit: 3 },
    { type: 'plans', audience: 'friends', limit: 3 },
    { type: 'cta', to: '/ideas', label: 'Armar un plan para las fiestas' },
    { type: 'h2', text: 'Para visitantes que pasan las fiestas en la ciudad' },
    { type: 'p', text: 'Si estás de visita, las fechas de fiestas son buenas para recorrer el centro histórico con menos movimiento. Plaza de Mayo, San Telmo y La Boca se caminan bien, pero verificá qué museos y lugares abren cada día, porque en feriados suelen cambiar los horarios.' },
    { type: 'places', ids: ['plaza-de-mayo', 'caminito', 'feria-san-telmo'] },
    { type: 'p', text: 'Un ejemplo claro de por qué conviene confirmar siempre: según su sitio oficial, el Teatro Colón hace visitas guiadas todos los días del año salvo el 1 de mayo, el 24, 25 y 31 de diciembre y el 1 de enero. Si tenés pensado ir en esas fechas, mirá primero la web del lugar y tené a mano una alternativa al aire libre por si no abre.' },
    { type: 'cta', to: '/de-visita', label: 'Guía para visitantes' },
    { type: 'h2', text: 'Cómo no quedarte sin plan en un feriado' },
    {
      type: 'list',
      items: [
        'Confirmá en el sitio oficial de cada lugar si abre el día que querés ir.',
        'Priorizá espacios abiertos: no dependen de que algo esté habilitado.',
        'Pensá el transporte con anticipación, porque los servicios pueden cambiar.',
        'Tené un plan B en casa, como un juego o una película, por si el clima no acompaña.',
      ],
    },
    { type: 'p', text: 'La agenda de Che, hagamos se actualiza con actividades de fuentes oficiales y muestra lo que está vigente, con el enlace al sitio de cada una.' },
    { type: 'cta', to: '/agenda', label: 'Ver la agenda' },
    {
      type: 'faq',
      items: [
        { q: '¿Qué hacer en Buenos Aires en Navidad?', a: 'Lo más seguro son los paseos al aire libre: Puerto Madero, la Costanera Sur o un parque. Antes de ir a un museo o a un lugar cerrado, confirmá si abre ese día.' },
        { q: '¿Qué abre en Año Nuevo?', a: 'Depende del lugar y cambia cada año. En la página de Año Nuevo de la agenda van solo los planes que su fuente confirma para el 1 de enero; para todo lo demás, mirá el sitio oficial de cada lugar antes de salir.' },
        { q: '¿Qué hacer en fiestas si estoy de visita?', a: 'Caminar el centro histórico, San Telmo o La Boca, y dejar para después lo que requiere reserva. Revisá la guía para visitantes del sitio.' },
      ],
    },
  ],
};

export default post;
