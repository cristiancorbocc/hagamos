// “¿Qué plan va con vos?”: cuatro preguntas y un resultado concreto (lugares reales, un recorrido o una guía) que se
// comparte en redes y por WhatsApp. Determinístico: mismas respuestas, mismo resultado. Sin datos personales: las
// respuestas no se guardan ni se mandan a ningún lado; solo el resultado viaja en el link (?r=).

export type Answer = string;

export interface Question {
  id: 'con' | 'gusto' | 'gasto' | 'momento';
  text: string;
  options: Array<{ id: Answer; label: string }>;
}

export const QUESTIONS: readonly Question[] = [
  {
    id: 'con',
    text: '¿Con quién salís?',
    options: [
      { id: 'pareja', label: 'En pareja' },
      { id: 'amigos', label: 'Con amigos' },
      { id: 'familia', label: 'Con chicos' },
      { id: 'solo', label: 'Solo o sola' },
    ],
  },
  {
    id: 'gusto',
    text: '¿Qué te tira más?',
    options: [
      { id: 'aire', label: 'Aire libre y verde' },
      { id: 'cultura', label: 'Museos e historia' },
      { id: 'comer', label: 'Cafés, bares y comida' },
      { id: 'musica', label: 'Música y baile' },
    ],
  },
  {
    id: 'gasto',
    text: '¿Cuánto querés gastar?',
    options: [
      { id: 'nada', label: 'Nada' },
      { id: 'poco', label: 'Algo' },
      { id: 'igual', label: 'Da igual' },
    ],
  },
  {
    id: 'momento',
    text: '¿De día o de noche?',
    options: [
      { id: 'dia', label: 'De día' },
      { id: 'noche', label: 'De noche' },
    ],
  },
];

export interface QuizResult {
  id: string;
  title: string;
  text: string;
  /** Lugares de src/places/places.ts para empezar. */
  places: string[];
  /** A dónde seguir en el sitio. */
  next: { to: string; label: string };
}

export const RESULTS: readonly QuizResult[] = [
  {
    id: 'parques',
    title: 'Paseante de parques',
    text: 'Lo tuyo es el verde: caminar sin apuro, mate en el pasto y el atardecer entre lagos. Tu plan es un día por los parques de Palermo.',
    places: ['rosedal', 'jardin-botanico', 'jardin-japones'],
    next: { to: '/recorridos/palermo-verde', label: 'Ver el recorrido por los parques de Palermo' },
  },
  {
    id: 'sur',
    title: 'Explorador del sur',
    text: 'Te gustan los barrios con historia, la calle y lo inesperado. Tu plan: feria, mercado y Caminito, de San Telmo a La Boca.',
    places: ['feria-san-telmo', 'mercado-san-telmo', 'caminito'],
    next: { to: '/recorridos/san-telmo-y-la-boca', label: 'Ver el recorrido por San Telmo y La Boca' },
  },
  {
    id: 'historia',
    title: 'Fan de la historia',
    text: 'Querés entender la ciudad desde donde nació: plazas, palacios y cafés de otro siglo. Tu plan es el centro histórico a pie.',
    places: ['plaza-de-mayo', 'palacio-barolo', 'cafe-tortoni'],
    next: { to: '/recorridos/centro-historico', label: 'Ver el recorrido por el centro histórico' },
  },
  {
    id: 'museos',
    title: 'Cultura de museo',
    text: 'Una buena muestra te arregla el día. Tu plan: Recoleta, con el Bellas Artes, el Centro Cultural y el cementerio más famoso.',
    places: ['bellas-artes', 'centro-cultural-recoleta', 'malba'],
    next: { to: '/recorridos/recoleta', label: 'Ver el recorrido por Recoleta' },
  },
  {
    id: 'tango',
    title: 'Alma de milonga',
    text: 'La noche porteña te llama: tango, música en vivo y salir tarde. Tu plan es una milonga, para bailar o para mirar.',
    places: ['salon-canning', 'la-catedral-club', 'thelonious'],
    next: { to: '/blog/que-hacer-en-buenos-aires-de-noche', label: 'Leer la guía de la noche porteña' },
  },
  {
    id: 'cafes',
    title: 'Habitué de bar notable',
    text: 'Para vos, un plan es una mesa junto a la ventana y una buena charla. Tu plan: los cafés históricos de la ciudad.',
    places: ['cafe-tortoni', 'las-violetas', 'bar-el-federal'],
    next: { to: '/lugares', label: 'Ver los bares notables y más lugares' },
  },
  {
    id: 'rio',
    title: 'Amante del río',
    text: 'Necesitás aire, horizonte y caminar mucho. Tu plan es una tarde gratis en Puerto Madero y la Reserva Ecológica.',
    places: ['puerto-madero', 'reserva-costanera-sur', 'tigre'],
    next: { to: '/recorridos/puerto-madero-y-costanera-sur', label: 'Ver el recorrido por Puerto Madero' },
  },
  {
    id: 'familia',
    title: 'Equipo familia',
    text: 'El plan perfecto es el que disfrutan los chicos (y vos también). Tu plan: Planetario, museos para chicos y parques con espacio.',
    places: ['planetario', 'museo-ciencias-naturales', 'parque-centenario'],
    next: { to: '/familia', label: 'Ver planes en familia por edad' },
  },
];

export type Answers = Partial<Record<Question['id'], Answer>>;

/** Resultado de las cuatro respuestas: una regla clara por caso, de lo más específico a lo general. */
export function quizResult(a: Answers): QuizResult {
  const by = (id: string) => RESULTS.find((r) => r.id === id)!;
  if (a.con === 'familia') return by('familia');
  if (a.momento === 'noche') return a.gusto === 'comer' ? by('cafes') : by('tango');
  switch (a.gusto) {
    case 'aire':
      return a.gasto === 'nada' && a.con !== 'pareja' ? by('rio') : by('parques');
    case 'cultura':
      return a.gasto === 'nada' ? by('historia') : by('museos');
    case 'comer':
      return a.con === 'amigos' ? by('sur') : by('cafes');
    case 'musica':
      return by('sur');
    default:
      return by('parques');
  }
}

export const QUIZ_PATH = '/que-plan-va-con-vos';
export const resultById = (id: string | null) => RESULTS.find((r) => r.id === id) ?? null;
