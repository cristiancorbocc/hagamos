import type { Post } from '../posts';

const post: Post = {
  slug: 'que-hacer-en-pareja-en-buenos-aires',
  title: 'Planes en pareja en Buenos Aires: ideas originales para salir',
  description:
    'Planes en pareja en Buenos Aires para salir de la rutina: citas originales, paseos, cultura, planes en casa y la agenda de la semana, sin gasto obligatorio.',
  published: '2026-11-30',
  status: 'published',
  query: 'qué hacer en pareja en buenos aires',
  cover: 'puerto-madero',
  tags: ['pareja'],
  blocks: [
    { type: 'p', text: 'En pareja, Buenos Aires rinde mucho: hay paseos junto al agua, museos para recorrer sin apuro, cafés con historia y una agenda cultural que cambia todas las semanas. La clave es elegir algo distinto a lo de siempre y dejar el celular un rato. Acá van ideas para todos los presupuestos, de día y de noche, afuera o en casa.' },
    { type: 'h2', text: '¿Qué paseos lindos hay para caminar de la mano?' },
    { type: 'p', text: 'Caminar sin rumbo es el plan más subestimado. Puerto Madero al atardecer, el Rosedal de Palermo o las calles empedradas de San Telmo funcionan igual para una primera cita que para festejar años juntos. Son espacios abiertos, sin entrada, y dan tema de conversación a cada cuadra.' },
    { type: 'places', ids: ['puerto-madero', 'rosedal', 'jardin-japones', 'reserva-costanera-sur'] },
    { type: 'h2', text: '¿Qué plan cultural se puede hacer de a dos?' },
    { type: 'p', text: 'Un museo o un centro cultural sirve para descubrir qué le gusta al otro. Recorran por separado una sala y después cuéntense qué obra se llevarían a casa y por qué. El MALBA, el Bellas Artes o el Centro Cultural Recoleta tienen muestras que cambian, así que siempre hay algo nuevo.' },
    { type: 'places', ids: ['malba', 'bellas-artes', 'centro-cultural-recoleta', 'cafe-tortoni'] },
    { type: 'h2', text: 'Planes armados para hacer juntos' },
    { type: 'p', text: 'Si no saben por dónde empezar, estos planes ya vienen pensados para dos: qué hacer, cuánto dura y qué necesitan. La mayoría no obliga a gastar y todos tienen una variante por si llueve.' },
    { type: 'plans', audience: 'couple', limit: 6 },
    { type: 'cta', to: '/ideas', label: 'Armar un plan en pareja' },
    { type: 'h2', text: 'Lo que hay esta semana' },
    { type: 'p', text: 'Teatro, recitales, cine y muestras: la agenda de la ciudad se actualiza todos los días con actividades de fuentes oficiales. Muchas son gratis. Elegir juntos qué ver ya es parte del plan.' },
    { type: 'cta', to: '/agenda', label: 'Ver la agenda de la semana' },
    { type: 'h2', text: 'Tres consejos para que la salida salga bien' },
    {
      type: 'list',
      items: [
        'Elijan algo que ninguno de los dos haya hecho antes: lo nuevo se recuerda más.',
        'Confirmen días y horarios en el sitio oficial del lugar antes de salir, porque cambian.',
        'Dejen un hueco libre después: un café o una caminata para charlar lo que vieron.',
      ],
    },
    {
      type: 'faq',
      items: [
        { q: '¿Qué hacer en pareja en Buenos Aires sin gastar?', a: 'Caminar Puerto Madero al atardecer, recorrer el Rosedal y los Bosques de Palermo, pasear por la Reserva Ecológica Costanera Sur o aprovechar las actividades gratis de la agenda de la Ciudad.' },
        { q: '¿Qué hacer en pareja un día de lluvia?', a: 'Un museo como el MALBA o el Bellas Artes, un café notable como el Tortoni, o un plan en casa: todos los planes de Che, hagamos traen su variante para lluvia.' },
        { q: '¿Dónde ver qué hay para hacer esta semana?', a: 'En la agenda de Che, hagamos, que junta actividades de fuentes oficiales de la ciudad y se puede filtrar por día, zona y gratis.' },
      ],
    },
  ],
};

export default post;
