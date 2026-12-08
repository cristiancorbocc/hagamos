// "Con el equipo" (dueño, 07/12/2026): ideas de team building y festejos para hacer con compañeros de trabajo en
// Buenos Aires. Cada idea propone un formato y apunta a lugares que YA están verificados en la guía (src/places): nada
// de lugares sin fuente, sin precios ni promesas de "paquete corporativo". Para grupos grandes siempre se pide
// confirmar con el lugar.

export const EQUIPOS_PATH = '/ideas/equipos';

export type Objetivo = 'festejar' | 'integrar' | 'aprender' | 'salir';
export type Tamanio = 'chico' | 'mediano' | 'grande';
export type Formato = 'oficina' | 'after' | 'media' | 'dia';

export const OBJETIVOS: Record<Objetivo, { titulo: string; bajada: string }> = {
  festejar: { titulo: 'Para festejar (fin de año, un logro)', bajada: 'Mesa larga, música y brindis: el clásico que nunca falla.' },
  integrar: { titulo: 'Para integrar al equipo', bajada: 'Juegos y desafíos en equipos mezclados: ideal con gente nueva o áreas que casi no se cruzan.' },
  aprender: { titulo: 'Para aprender algo juntos', bajada: 'Una clase o una experiencia distinta: todos arrancan desde cero, nadie es el jefe.' },
  salir: { titulo: 'Para salir de la oficina', bajada: 'Aire libre y un rato largo afuera: media jornada o un día entero.' },
};

export const TAMANIOS: Record<Tamanio, string> = { chico: 'Hasta 10', mediano: 'De 10 a 30', grande: 'Más de 30' };
export const FORMATOS: Record<Formato, string> = {
  oficina: 'En la oficina',
  after: 'After office (2 a 3 h)',
  media: 'Media jornada',
  dia: 'Día completo',
};

export interface IdeaEquipo {
  id: string;
  titulo: string;
  gancho: string;
  objetivo: Objetivo;
  tamanios: Tamanio[];
  formato: Formato;
  /** Cómo armarlo, en tres o cuatro pasos. */
  pasos: [string, string, string, ...string[]];
  /** Lugares de la guía donde se puede hacer (ids de src/places/places.ts). Vacío si es en la oficina. */
  lugares: string[];
  /** Link interno extra (recorridos, escapadas, agenda). */
  extra?: { texto: string; to: string };
}

export const IDEAS_EQUIPOS: readonly IdeaEquipo[] = [
  // ---------- Festejar ----------
  {
    id: 'fin-de-ano-bodegon',
    titulo: 'Fin de año en un bodegón',
    gancho: 'Mesa larga, platos para compartir y sobremesa sin apuro: el festejo más porteño que hay.',
    objetivo: 'festejar',
    tamanios: ['chico', 'mediano'],
    formato: 'after',
    pasos: [
      'Reservá con tiempo y avisá cuántos son: en diciembre los bodegones se llenan.',
      'Pedí platos al centro para compartir en lugar de uno por persona: se prueba más y la mesa se mezcla.',
      'Cerrá con un brindis corto y un reconocimiento por persona (una frase alcanza).',
    ],
    lugares: ['el-obrero', 'el-imparcial', 'club-eros', 'el-globito', 'albamonte', 'los-bohemios'],
  },
  {
    id: 'fin-de-ano-parrilla',
    titulo: 'Asado de fin de año en una parrilla',
    gancho: 'Sin que nadie tenga que pararse al lado del fuego: la parrilla la hacen ellos.',
    objetivo: 'festejar',
    tamanios: ['chico', 'mediano'],
    formato: 'after',
    pasos: [
      'Elegí la parrilla según dónde queda la oficina y reservá para el grupo entero.',
      'Definí antes si se comparte la cuenta o la paga la empresa, para que nadie la pase mal al final.',
      'Armá una ronda de "lo mejor del año" entre la entrada y el plato principal.',
    ],
    lugares: ['la-brigada', 'el-desnivel', 'el-ferroviario', 'la-cabrera', 'arde'],
  },
  {
    id: 'festejo-jazz',
    titulo: 'Festejo con música en vivo',
    gancho: 'Cena o tragos con un show de jazz de fondo: elegante sin ser acartonado.',
    objetivo: 'festejar',
    tamanios: ['chico', 'mediano'],
    formato: 'after',
    pasos: [
      'Mirá la programación del club y elegí una noche con un show que le guste a la mayoría.',
      'Reservá mesas juntas y llegá antes del show para pedir con calma.',
      'Durante el show, a escuchar: el brindis y los discursos, antes o después.',
    ],
    lugares: ['bebop-club', 'jazz-voyeur', 'thelonious', 'virasoro-bar'],
  },
  {
    id: 'cena-show-tango',
    titulo: 'Cena show de tango',
    gancho: 'Un clásico para equipos grandes o con gente de afuera de visita: cena, show y la ciudad en una noche.',
    objetivo: 'festejar',
    tamanios: ['mediano', 'grande'],
    formato: 'after',
    pasos: [
      'Consultá con el lugar las modalidades para grupos y si hay clase de tango antes del show.',
      'Si viene gente de otro país, avisales que es una noche larga: arranca temprano y termina tarde.',
      'Coordiná el traslado de vuelta: a la salida del show se juntan muchos grupos a la vez.',
    ],
    lugares: ['el-querandi', 'la-ventana', 'madero-tango', 'el-viejo-almacen'],
  },
  {
    id: 'after-vermut',
    titulo: 'After office de vermut',
    gancho: 'Un rato corto después del trabajo, con vermut, picada y nada de discursos.',
    objetivo: 'festejar',
    tamanios: ['chico'],
    formato: 'after',
    pasos: [
      'Proponé un día y un horario apenas termina la jornada: cuanto antes, más gente se suma.',
      'Pedí picadas para compartir y que cada uno pida su vermut.',
      'Dejalo abierto: el que se tiene que ir, se va sin culpa.',
    ],
    lugares: ['la-fuerza', 'la-cana-vermuteria', 'doppelganger', 'bar-878'],
  },
  // ---------- Integrar ----------
  {
    id: 'escape-room-equipos',
    titulo: 'Escape room por equipos',
    gancho: 'Una hora para resolver acertijos y salir: se ve enseguida quién lidera, quién observa y quién encuentra la pista.',
    objetivo: 'integrar',
    tamanios: ['chico', 'mediano'],
    formato: 'after',
    pasos: [
      'Armá equipos chicos mezclando áreas y consultá cuántas salas pueden jugar a la vez.',
      'Que todos los equipos jueguen al mismo tiempo y comparen el tiempo al salir.',
      'Cierren tomando algo cerca: la charla sobre cómo resolvió cada equipo es la mejor parte.',
    ],
    lugares: ['eureka-escape', 'escape-games', 'club-del-escape'],
  },
  {
    id: 'karting-o-laser',
    titulo: 'Competencia de karting o laser tag',
    gancho: 'Adrenalina y un ranking: para equipos competitivos que se ríen de sí mismos.',
    objetivo: 'integrar',
    tamanios: ['chico', 'mediano'],
    formato: 'media',
    pasos: [
      'Consultá con el lugar las condiciones para grupos y los requisitos (edad, calzado, ropa cómoda).',
      'Armá equipos mezclados y llevá la cuenta en un pizarrón: el premio puede ser simbólico.',
      'Terminá con la entrega de "premios" inventados: mejor maniobra, mejor excusa, más deportivo.',
    ],
    lugares: ['kartodromo-villa-riachuelo', 'laser-games'],
  },
  {
    id: 'bowling-equipos',
    titulo: 'Torneo de bowling',
    gancho: 'Nadie juega bien y eso es lo divertido: ideal para mezclar gente que no se conoce.',
    objetivo: 'integrar',
    tamanios: ['chico', 'mediano'],
    formato: 'after',
    pasos: [
      'Reservá varias pistas juntas para que el grupo no quede separado.',
      'Mezclá los equipos por sorteo y rotá a mitad del torneo.',
      'Premiá también el peor tiro de la noche: baja la tensión.',
    ],
    lugares: ['paloko-bowling'],
  },
  {
    id: 'trivia-del-equipo',
    titulo: 'Trivia del equipo en la oficina',
    gancho: 'Preguntas sobre el equipo, la empresa y la ciudad, armadas por ustedes: cero costo y mucha risa.',
    objetivo: 'integrar',
    tamanios: ['chico', 'mediano', 'grande'],
    formato: 'oficina',
    pasos: [
      'Pedile a cada persona dos datos curiosos sobre sí misma (sin que los otros sepan de quién son).',
      'Armá rondas: "¿de quién es este dato?", la empresa en números y preguntas sobre Buenos Aires.',
      'Jueguen en equipos mezclados de 4 a 6, con una persona que lea y lleve el puntaje.',
    ],
    lugares: [],
  },
  {
    id: 'minitalleres-internos',
    titulo: 'Minitalleres: cada uno enseña algo',
    gancho: 'Diez minutos por persona para enseñar algo que sabe y nada tiene que ver con el trabajo.',
    objetivo: 'integrar',
    tamanios: ['chico', 'mediano'],
    formato: 'oficina',
    pasos: [
      'Pedí voluntarios con una semana de anticipación: un truco de cocina, un nudo, un paso de baile, cómo sacar mejores fotos con el celular.',
      'Armá una tarde con cuatro a seis minitalleres seguidos, con un recreo con algo para comer.',
      'Cerrá votando el taller que más gente quiere repetir.',
    ],
    lugares: [],
  },
  // ---------- Aprender ----------
  {
    id: 'clase-de-tango',
    titulo: 'Clase de tango para principiantes',
    gancho: 'Todos arrancan de cero y a todos les cuesta: un rompehielos perfecto.',
    objetivo: 'aprender',
    tamanios: ['chico', 'mediano'],
    formato: 'after',
    pasos: [
      'Elegí una milonga que dé clase para principiantes antes del baile y confirmá día y horario en su sitio.',
      'Avisá que no hace falta pareja ni experiencia: se rota.',
      'Después de la clase, quedarse a mirar la milonga un rato es parte del plan.',
    ],
    lugares: ['la-viruta', 'la-catedral-club', 'salon-canning'],
  },
  {
    id: 'noche-de-telescopios',
    titulo: 'Noche de telescopios',
    gancho: 'Mirar la Luna y los planetas por un telescopio: para equipos curiosos y sin ganas de boliche.',
    objetivo: 'aprender',
    tamanios: ['chico'],
    formato: 'after',
    pasos: [
      'Mirá el pronóstico: solo se hace con el cielo despejado.',
      'Confirmá en la fuente los días y horarios de observación antes de convocar.',
      'Cierren con una cena cerca y la pregunta de la noche: ¿qué fue lo que más los sorprendió?',
    ],
    lugares: ['observatorio-amigos-astronomia'],
  },
  {
    id: 'experiencia-a-oscuras',
    titulo: 'Experiencia a oscuras',
    gancho: 'Una obra o una cena en oscuridad total: obliga a escuchar al otro, literalmente.',
    objetivo: 'aprender',
    tamanios: ['chico', 'mediano'],
    formato: 'after',
    pasos: [
      'Elegí la propuesta en la cartelera del lugar y consultá por funciones para grupos.',
      'Avisá antes de qué se trata: a algunas personas la oscuridad total les incomoda.',
      'Después, a la luz, comparen qué imaginó cada uno.',
    ],
    lugares: ['teatro-ciego'],
  },
  // ---------- Salir de la oficina ----------
  {
    id: 'kayak-delta-equipo',
    titulo: 'Kayak en el Delta',
    gancho: 'Remar en equipo, literal: un día al aire libre a menos de una hora de la ciudad.',
    objetivo: 'salir',
    tamanios: ['chico', 'mediano'],
    formato: 'dia',
    pasos: [
      'Consultá con los guías la salida para grupos, el nivel necesario y qué llevar.',
      'Organizá el viaje juntos (tren o combi) para que el viaje también sea parte del día.',
      'Cerrá con un almuerzo en Tigre antes de volver.',
    ],
    lugares: ['kayak-delta'],
    extra: { texto: 'Más escapadas a menos de 4 horas', to: '/escapadas' },
  },
  {
    id: 'almuerzo-en-mercado',
    titulo: 'Almuerzo en un mercado',
    gancho: 'Cada uno come lo que quiere y se comparte la mesa: cero discusión por el menú.',
    objetivo: 'salir',
    tamanios: ['chico', 'mediano'],
    formato: 'media',
    pasos: [
      'Elegí un mercado con puestos de comida y confirmá los horarios en la fuente.',
      'Llegá antes del mediodía para conseguir mesas juntas.',
      'Si hay tiempo, sumá una caminata por el barrio antes o después.',
    ],
    lugares: ['mercado-san-telmo', 'mercat-villa-crespo', 'mercado-soho', 'patio-de-los-lecheros'],
  },
  {
    id: 'recorrido-y-bodegon',
    titulo: 'Recorrido a pie y almuerzo',
    gancho: 'Una mañana caminando un barrio con paradas armadas y un bodegón al final.',
    objetivo: 'salir',
    tamanios: ['chico', 'mediano'],
    formato: 'media',
    pasos: [
      'Elegí uno de nuestros recorridos a pie y mandalo al grupo el día anterior.',
      'Arranquen temprano y hagan las paradas a ritmo de paseo.',
      'Terminen en un bodegón cerca del final del recorrido (reservá antes).',
    ],
    lugares: [],
    extra: { texto: 'Ver los recorridos a pie', to: '/recorridos' },
  },
];

export const OBJETIVOS_ORDEN: readonly Objetivo[] = ['festejar', 'integrar', 'aprender', 'salir'];

export const EQUIPOS_FAQ: Array<{ question: string; answer: string }> = [
  {
    question: '¿Qué hacer con el equipo de trabajo en Buenos Aires?',
    answer:
      'Depende del objetivo: para festejar, un bodegón, una parrilla o una cena show de tango; para integrar, un escape room, karting, bowling o una trivia propia en la oficina; para aprender algo juntos, una clase de tango o una experiencia a oscuras; y para salir de la oficina, kayak en el Delta o un recorrido a pie con almuerzo.',
  },
  {
    question: '¿Dónde festejar el fin de año con el equipo?',
    answer:
      'Los bodegones y las parrillas porteñas son lo más elegido para grupos de 10 a 30: mesa larga y platos para compartir. Para algo más especial, un club de jazz o una cena show de tango. En diciembre conviene reservar con anticipación.',
  },
  {
    question: '¿Cuánto cuesta un team building?',
    answer:
      'No publicamos precios porque cambian seguido y dependen del tamaño del grupo: consultá con cada lugar. Hay ideas sin costo para hacer en la oficina, como la trivia del equipo o los minitalleres.',
  },
];
