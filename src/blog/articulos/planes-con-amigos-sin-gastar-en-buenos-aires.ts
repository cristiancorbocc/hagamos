import type { Post } from '../posts';

const post: Post = {
  slug: 'planes-con-amigos-sin-gastar-en-buenos-aires',
  title: 'Planes con amigos sin gastar plata en Buenos Aires',
  description:
    'Planes para salir con amigos sin gastar dinero en Buenos Aires: parques, ferias, museos y planes armados para grupo, con la agenda gratuita de la semana.',
  published: '2026-12-01',
  updated: '2026-12-24',
  status: 'published',
  query: 'planes con amigos sin gastar en buenos aires',
  cover: 'palermo-soho',
  tags: ['amigos', 'gratis'],
  blocks: [
    { type: 'p', text: 'Para juntarte con amigos en Buenos Aires sin gastar de más, lo más fácil es elegir un espacio abierto y llevar algo para compartir: un parque grande, una feria o una caminata por un barrio con historia. Si prefieren algo cubierto, la agenda de la ciudad suele tener muestras y actividades gratuitas. Acá van ideas para armar la salida en pocos minutos.' },
    { type: 'h2', text: '¿Qué parques y paseos sirven para quedarse horas con amigos?' },
    { type: 'p', text: 'El mejor plan barato es el que no necesita reserva: tirarse en el pasto con mates, jugar a algo o simplemente charlar. Los parques grandes tienen espacio para grupos y sombra para el calor, y no piden entrada. Elegí uno cerca del punto medio entre todos para que nadie viaje demasiado.' },
    { type: 'places', ids: ['rosedal', 'parque-centenario', 'jardin-botanico', 'parque-lezama'] },
    { type: 'h2', text: 'Ferias y barrios para recorrer sin apuro' },
    { type: 'p', text: 'Caminar una feria o un barrio de calles lindas da tema de conversación gratis: puestos, música en la calle, fachadas y rincones para sacarse fotos. Algunas ferias funcionan solo ciertos días, así que conviene confirmar antes de ir.' },
    { type: 'places', ids: ['feria-san-telmo', 'palermo-soho', 'caminito', 'pasaje-lanin'] },
    { type: 'h2', text: 'Planes armados para grupos de amigos' },
    { type: 'p', text: 'Si nadie se pone de acuerdo, estos planes ya vienen pensados para un grupo de amigos: qué hacer, cuánto dura y qué se necesita. Son gratuitos o de bajo gasto y alcanza con elegir uno y pasarlo al chat.' },
    { type: 'plans', audience: 'friends', freeOnly: true, limit: 6 },
    { type: 'cta', to: '/ideas', label: 'Armar un plan con amigos' },
    { type: 'h2', text: '¿Qué hay gratis en la agenda de esta semana?' },
    { type: 'p', text: 'La agenda de Che, hagamos junta actividades de fuentes oficiales de la ciudad y permite filtrar por día, zona y gratuitas. Es útil cuando llueve o cuando quieren algo distinto a la plaza de siempre. Cada actividad tiene un enlace a la fuente oficial, donde conviene confirmar horarios y condiciones antes de salir.' },
    { type: 'cta', to: '/agenda', label: 'Ver actividades de la semana' },
    { type: 'h2', text: 'Cómo organizar la juntada sin discutir' },
    {
      type: 'list',
      items: [
        'Propongan dos opciones, no diez: se decide más rápido y nadie queda afuera.',
        'Repartan lo que se lleva (mate, algo para picar, un juego de cartas) para que el gasto sea mínimo y parejo.',
        'Tengan un plan B bajo techo por si cambia el clima.',
        'Confirmen horarios en el sitio oficial de cada lugar, porque pueden cambiar.',
      ],
    },
    {
      type: 'faq',
      items: [
        { q: '¿Qué hacer con amigos en Buenos Aires sin plata?', a: 'Un parque grande con mates y juegos, una caminata por San Telmo o Palermo Soho, una feria o las actividades gratuitas de la agenda de la Ciudad. Todo lo anterior se puede hacer sin entrada.' },
        { q: '¿Qué hacer con amigos si llueve?', a: 'Buscar en la agenda una muestra o un centro cultural con actividades gratuitas, o armar un plan en casa. Los planes de Che, hagamos incluyen opciones bajo techo.' },
        { q: '¿Cómo elegir un lugar para un grupo grande?', a: 'Conviene un parque o una plaza amplia, que no necesiten reserva y estén cerca de un punto medio entre todos. Confirmá siempre las condiciones en la fuente oficial.' },
      ],
    },
  ],
};

export default post;
