// "Con el equipo" (dueño, 07/12/2026): ideas de team building y festejos para hacer con compañeros de trabajo en
// Buenos Aires. Cada idea propone un formato y apunta a lugares que YA están verificados en la guía (src/places): nada
// de lugares sin fuente, sin precios ni promesas de "paquete corporativo". Para grupos grandes siempre se pide
// confirmar con el lugar.

export const EQUIPOS_PATH = '/ideas/equipos';

export type Objetivo = 'jugar' | 'moverse' | 'integrar' | 'crear' | 'aprender' | 'salir' | 'festejar';
export type Tamanio = 'chico' | 'mediano' | 'grande';
export type Formato = 'oficina' | 'after' | 'media' | 'dia';

export const OBJETIVOS: Record<Objetivo, { titulo: string; bajada: string }> = {
  jugar: { titulo: 'Para competir y jugar', bajada: 'Escape rooms, fichines, realidad virtual, karting o bowling: un ranking y todos se ríen de sí mismos.' },
  moverse: { titulo: 'Para moverse', bajada: 'Escalada, trampolines, olimpíadas en el parque o una caminata: el cuerpo también cuenta.' },
  integrar: { titulo: 'Para conocerse mejor (en la oficina)', bajada: 'Dinámicas sin costo y sin salir: ideales con gente nueva o áreas que casi no se cruzan.' },
  crear: { titulo: 'Para crear y cocinar', bajada: 'Construir, filmar o cocinar en equipos mezclados: se ve enseguida quién lidera y quién propone.' },
  aprender: { titulo: 'Para aprender algo juntos', bajada: 'Una clase, un museo o una experiencia distinta: todos arrancan desde cero, nadie es el jefe.' },
  salir: { titulo: 'Para salir de la oficina', bajada: 'Aire libre y un rato largo afuera: media jornada o un día entero.' },
  festejar: { titulo: 'Para festejar (un logro o el fin de año)', bajada: 'Mesa larga, música, risas y brindis: cuando hay algo para celebrar.' },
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
    objetivo: 'jugar',
    tamanios: ['chico', 'mediano'],
    formato: 'after',
    pasos: [
      'Armá equipos chicos mezclando áreas y consultá cuántas salas pueden jugar a la vez.',
      'Que todos los equipos jueguen al mismo tiempo y comparen el tiempo al salir.',
      'Cierren tomando algo cerca: la charla sobre cómo resolvió cada equipo es la mejor parte.',
    ],
    lugares: ['eureka-escape', 'escape-games', 'club-del-escape', 'game-house'],
  },
  {
    id: 'karting-o-laser',
    titulo: 'Competencia de karting o laser tag',
    gancho: 'Adrenalina y un ranking: para equipos competitivos que se ríen de sí mismos.',
    objetivo: 'jugar',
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
    objetivo: 'jugar',
    tamanios: ['chico', 'mediano'],
    formato: 'after',
    pasos: [
      'Preguntá antes si separan pistas juntas para grupos: en Paloko van por orden de llegada.',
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
    objetivo: 'crear',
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
  // ---------- Competir y jugar (sumadas el 07/12/2026) ----------
  {
    id: 'torneo-de-flippers',
    titulo: 'Torneo de flippers y fichines',
    gancho: 'Pinball, carreras y juegos de pelea de los 80 y 90: un ranking en una hoja y todos vuelven a tener doce años.',
    objetivo: 'jugar',
    tamanios: ['chico', 'mediano'],
    formato: 'after',
    pasos: [
      'Consultá con el bar si reciben grupos y en qué horario hay menos gente.',
      'Armá equipos mezclados y una planilla con tres juegos: cada uno suma puntos para su equipo.',
      'Final a una sola partida entre los dos mejores, con todo el equipo alentando.',
    ],
    lugares: ['pinbar10', 'el-destello'],
  },
  {
    id: 'noche-de-juegos-de-mesa',
    titulo: 'Noche en un bar de juegos de mesa',
    gancho: 'Cientos de juegos y alguien que explica las reglas: de un juego rápido de cartas a una partida de estrategia.',
    objetivo: 'jugar',
    tamanios: ['chico', 'mediano'],
    formato: 'after',
    pasos: [
      'Reservá mesas para el grupo y avisá cuántos son.',
      'Armá mesas de cuatro a seis mezclando áreas.',
      'Cada media hora rotan de mesa y de juego: así todos juegan con todos.',
    ],
    lugares: ['doda'],
  },
  {
    id: 'realidad-virtual-equipos',
    titulo: 'Partida de realidad virtual en equipo',
    gancho: 'Arenas sin cables donde el grupo entero juega junto: cooperar o morir (virtualmente).',
    objetivo: 'jugar',
    tamanios: ['chico', 'mediano'],
    formato: 'after',
    pasos: [
      'Consultá cuántas personas entran por partida y armá turnos si son más.',
      'Mezclá los equipos para que no jueguen siempre los mismos juntos.',
      'Después de jugar, una ronda de tragos o café para comentar quién salvó a quién.',
    ],
    lugares: ['vr-parque'],
  },
  {
    id: 'juegos-led',
    titulo: 'Juegos LED: el piso es lava',
    gancho: 'Salas con pisos y paredes que se encienden: correr, saltar y reírse en equipos chicos.',
    objetivo: 'jugar',
    tamanios: ['chico', 'mediano'],
    formato: 'after',
    pasos: [
      'Consultá con el lugar el tamaño máximo por sala y reservá turnos seguidos.',
      'Ropa cómoda: hay que moverse.',
      'Llevá un tablero con los puntajes de cada sala y premiá al equipo con más récords.',
    ],
    lugares: ['lumiverse', 'game-house'],
  },
  {
    id: 'bowling-minigolf-pista',
    titulo: 'Bowling, minigolf y autitos en un mismo lugar',
    gancho: 'Tres competencias en una noche: el equipo que gana más pruebas elige dónde cenar la próxima.',
    objetivo: 'jugar',
    tamanios: ['chico', 'mediano'],
    formato: 'after',
    pasos: [
      'Reservá con el lugar y preguntá qué juegos pueden usar a la vez.',
      'Armá tres equipos y una tabla de posiciones a la vista.',
      'Rotación de juegos cada cuarenta minutos para que nadie se quede mirando.',
    ],
    lugares: ['jobs-nunez'],
  },
  {
    id: 'karaoke-equipo',
    titulo: 'Karaoke en un bar escondido',
    gancho: 'Una puerta que no parece una puerta y un micrófono: el plan que saca al tímido del equipo.',
    objetivo: 'jugar',
    tamanios: ['chico'],
    formato: 'after',
    pasos: [
      'Consultá si se puede reservar para un grupo y en qué noches hay karaoke.',
      'Armá duetos por sorteo: nadie canta solo si no quiere.',
      'Cerrá con una canción de todo el equipo.',
    ],
    lugares: ['la-uat'],
  },
  {
    id: 'billar-en-bar-notable',
    titulo: 'Torneo de billar en un bar notable',
    gancho: 'Mesas de billar con más de un siglo de historia en la Avenida de Mayo: competencia con estilo.',
    objetivo: 'jugar',
    tamanios: ['chico'],
    formato: 'after',
    pasos: [
      'Consultá disponibilidad de mesas para el grupo.',
      'Armá parejas con alguien que sepa jugar y alguien que nunca jugó.',
      'Partidos cortos con eliminación directa y un café o vermut para el final.',
    ],
    lugares: ['36-billares'],
  },
  // ---------- Moverse ----------
  {
    id: 'boulder-equipo',
    titulo: 'Escalada en boulder para principiantes',
    gancho: 'Paredes bajas, colchonetas y sin arnés: el equipo se ayuda a leer el camino hasta arriba.',
    objetivo: 'moverse',
    tamanios: ['chico', 'mediano'],
    formato: 'after',
    pasos: [
      'Consultá con el lugar si hacen turnos o clases para grupos que nunca escalaron.',
      'Ropa cómoda y nada de anillos ni relojes.',
      'Trabajen en pares: uno escala y el otro le marca dónde está la próxima toma.',
    ],
    lugares: ['v-once-escalada'],
  },
  {
    id: 'trampolines-equipo',
    titulo: 'Saltar en un parque de trampolines',
    gancho: 'Quince minutos saltando alcanzan para que el equipo entero termine riéndose de sí mismo.',
    objetivo: 'moverse',
    tamanios: ['chico', 'mediano', 'grande'],
    formato: 'media',
    pasos: [
      'Consultá con el parque los turnos para grupos y qué piden (medias antideslizantes, deslinde).',
      'Armá juegos por equipos: quemado en el trampolín, básquet con salto.',
      'Cerrá con una merienda cerca para recuperar energía.',
    ],
    lugares: ['altitude-trampoline', 're-saltar'],
  },
  {
    id: 'olimpiadas-en-el-parque',
    titulo: 'Olimpíadas en el parque',
    gancho: 'Embolsados, tira y afloje y una posta con huevo y cuchara: juegos de la infancia, versión oficina.',
    objetivo: 'moverse',
    tamanios: ['mediano', 'grande'],
    formato: 'media',
    pasos: [
      'Elegí un parque grande con pasto y sombra, y un día de semana para que haya lugar.',
      'Armá equipos con un color cada uno y cinco pruebas cortas.',
      'Nombrá un jurado que no compita y lleve la tabla de puntos.',
      'Terminá con un picnic: cada equipo trae una parte.',
    ],
    lugares: ['parque-centenario', 'parque-saavedra', 'parque-sarmiento', 'rosedal'],
  },
  {
    id: 'golf-para-principiantes',
    titulo: 'Primeros golpes en la cancha de golf pública',
    gancho: 'Una cancha de 18 hoyos en medio de Palermo: probar el golf sin haber agarrado nunca un palo.',
    objetivo: 'moverse',
    tamanios: ['chico'],
    formato: 'media',
    pasos: [
      'Consultá con la cancha qué opciones hay para principiantes y si alquilan palos.',
      'Armá parejas y jueguen pocos hoyos, sin presión por el puntaje.',
      'Cierren con un almuerzo en los Bosques de Palermo.',
    ],
    lugares: ['campo-golf-ciudad'],
  },
  {
    id: 'caminata-reserva',
    titulo: 'Caminata por la Reserva Ecológica',
    gancho: 'Senderos entre lagunas y el río a pasos del centro: una reunión caminando vale por tres en una sala.',
    objetivo: 'moverse',
    tamanios: ['chico', 'mediano', 'grande'],
    formato: 'media',
    pasos: [
      'Mirá los días y horarios de apertura en la fuente oficial antes de convocar.',
      'Armá parejas al azar con una pregunta para charlar en cada tramo.',
      'Llevá agua, gorra y protector: hay poca sombra en algunos senderos.',
    ],
    lugares: ['reserva-costanera-sur'],
  },
  // ---------- Conocerse ----------
  {
    id: 'bingo-humano',
    titulo: 'Bingo humano',
    gancho: 'Un cartón con frases como "tocó en una banda" o "nació fuera de Buenos Aires": hay que encontrar a quién le pasa.',
    objetivo: 'integrar',
    tamanios: ['mediano', 'grande'],
    formato: 'oficina',
    pasos: [
      'Pedí antes a cada persona un dato curioso de sí misma y armá cartones con esos datos.',
      'Cada uno tiene veinte minutos para conseguir la firma de quien cumple cada casillero.',
      'Gana quien completa una línea; después, cada uno cuenta la historia de su dato.',
    ],
    lugares: [],
  },
  {
    id: 'ronda-de-tropiezos',
    titulo: 'Ronda de tropiezos que nos enseñaron algo',
    gancho: 'Cada uno cuenta un error propio y qué aprendió: baja la guardia del equipo como pocas cosas.',
    objetivo: 'integrar',
    tamanios: ['chico', 'mediano'],
    formato: 'oficina',
    pasos: [
      'Que empiece quien lidera el equipo: su ejemplo marca el tono.',
      'Tres minutos por persona: qué pasó, cómo se resolvió y qué cambiarían hoy.',
      'Nada de consejos ni juicios: solo preguntas para entender.',
    ],
    lugares: [],
  },
  {
    id: 'almuerzos-cruzados',
    titulo: 'Almuerzos cruzados por sorteo',
    gancho: 'Una vez por semana, grupos de tres al azar salen a almorzar con gente con la que casi no trabajan.',
    objetivo: 'integrar',
    tamanios: ['mediano', 'grande'],
    formato: 'oficina',
    pasos: [
      'Sorteá grupos de tres personas de áreas distintas.',
      'Cada grupo elige un lugar cerca de la oficina y comparte una foto o una recomendación al volver.',
      'Repetí cada semana con un sorteo nuevo hasta que todos hayan almorzado con todos.',
    ],
    lugares: [],
    extra: { texto: 'Ideas para comer cerca', to: '/lugares' },
  },
  {
    id: 'mapa-del-equipo',
    titulo: 'Mapa del equipo',
    gancho: 'Un mapa grande con el barrio de cada uno y su lugar favorito: después todos tienen recomendaciones nuevas.',
    objetivo: 'integrar',
    tamanios: ['chico', 'mediano', 'grande'],
    formato: 'oficina',
    pasos: [
      'Imprimí o dibujá un mapa grande de la ciudad y el conurbano.',
      'Cada uno marca dónde vive o creció y pega un papel con su lugar preferido para comer o pasear.',
      'Una ronda rápida de contar por qué ese lugar.',
    ],
    lugares: [],
    extra: { texto: 'Ver el mapa de lugares de la guía', to: '/mapa' },
  },
  {
    id: 'misterio-en-la-oficina',
    titulo: 'Misterio en la oficina',
    gancho: 'Un caso inventado con pistas escondidas en la oficina: equipos de detectives contra el reloj.',
    objetivo: 'integrar',
    tamanios: ['chico', 'mediano'],
    formato: 'oficina',
    pasos: [
      'Una o dos personas escriben un caso simple: qué pasó, quién fue y cinco pistas.',
      'Esconden las pistas en lugares comunes de la oficina.',
      'Los equipos tienen una hora para resolverlo y presentar su teoría en tres minutos.',
    ],
    lugares: [],
  },
  // ---------- Crear y cocinar ----------
  {
    id: 'empanadas-y-cena',
    titulo: 'Cena donde cada uno arma sus empanadas',
    gancho: 'Una cena interactiva para aprender a repulgar, brindar y matear: ideal con gente de afuera en el equipo.',
    objetivo: 'crear',
    tamanios: ['chico', 'mediano'],
    formato: 'after',
    pasos: [
      'Consultá con el lugar fechas disponibles y si arman grupos privados.',
      'Avisá dietas y alergias con tiempo.',
      'Premiá el repulgue más prolijo y el más creativo.',
    ],
    lugares: ['the-argentine-experience'],
  },
  {
    id: 'festival-de-cortos',
    titulo: 'Festival de cortos de un minuto',
    gancho: 'Equipos de cuatro, un celular y una consigna sorpresa: una hora para filmar y una alfombra roja para el estreno.',
    objetivo: 'crear',
    tamanios: ['chico', 'mediano', 'grande'],
    formato: 'oficina',
    pasos: [
      'Sorteá una consigna por equipo: un género (terror, romance, publicidad) y un objeto que tiene que aparecer.',
      'Una hora para filmar con el celular dentro de la oficina.',
      'Proyectá todos los cortos juntos y entregá premios inventados.',
    ],
    lugares: [],
  },
  {
    id: 'desafio-cocina-sin-fuego',
    titulo: 'Desafío de cocina sin fuego',
    gancho: 'Ingredientes iguales para todos los equipos, sin hornallas: gana el plato más rico y el mejor presentado.',
    objetivo: 'crear',
    tamanios: ['chico', 'mediano'],
    formato: 'oficina',
    pasos: [
      'Juntá ingredientes simples que no necesiten cocción: pan, quesos, frutas, verduras, galletitas.',
      'Cada equipo tiene cuarenta minutos para crear una entrada y un postre.',
      'Un jurado prueba a ciegas y elige; después se comparte todo.',
    ],
    lugares: [],
  },
  {
    id: 'torre-de-fideos',
    titulo: 'La torre de fideos más alta',
    gancho: 'Fideos secos, cinta y un malvavisco arriba: el clásico de ingenio en equipo que se arma en dieciocho minutos.',
    objetivo: 'crear',
    tamanios: ['chico', 'mediano', 'grande'],
    formato: 'oficina',
    pasos: [
      'Dale a cada equipo de cuatro: veinte fideos largos secos, un metro de cinta, un metro de hilo y un malvavisco.',
      'Tienen dieciocho minutos para construir la torre más alta que sostenga el malvavisco arriba.',
      'Medí las torres y charlen qué funcionó: suele ganar el que prueba antes.',
    ],
    lugares: [],
  },
  // ---------- Aprender ----------
  {
    id: 'museo-con-consigna',
    titulo: 'Museo con consigna por equipos',
    gancho: 'Cada equipo recorre el museo buscando la obra que mejor represente al equipo y la defiende en tres minutos.',
    objetivo: 'aprender',
    tamanios: ['chico', 'mediano'],
    formato: 'media',
    pasos: [
      'Mirá en la fuente oficial los días y horarios del museo y si hay visitas guiadas para grupos.',
      'Dale a cada equipo una consigna distinta: la obra más rara, la que pondrían en la oficina, la que mejor nos representa.',
      'Al salir, cada equipo presenta su elección en un café cerca.',
    ],
    lugares: ['malba', 'bellas-artes', 'proa', 'museo-moderno'],
  },
  {
    id: 'ciencia-para-grandes',
    titulo: 'Museo de ciencias donde se toca todo',
    gancho: 'Experimentos para hacer con las manos: el grupo se vuelve curioso y nadie sabe más que nadie.',
    objetivo: 'aprender',
    tamanios: ['chico', 'mediano'],
    formato: 'media',
    pasos: [
      'Consultá días y horarios en la fuente oficial y si reciben grupos de adultos.',
      'Armá parejas con una misión: encontrar el experimento más sorprendente.',
      'Cerrá con una ronda: qué experimento explicarían a sus hijos o sobrinos.',
    ],
    lugares: ['prohibido-no-tocar', 'planetario'],
  },
  {
    id: 'teatro-comunitario',
    titulo: 'Función de teatro comunitario',
    gancho: 'Decenas de vecinos en escena en un galpón de La Boca: una lección de trabajo en equipo de verdad.',
    objetivo: 'aprender',
    tamanios: ['chico', 'mediano'],
    formato: 'after',
    pasos: [
      'Mirá en la fuente oficial qué obra está en cartel y los días de función.',
      'Consultá si reciben grupos y cómo se reservan las entradas.',
      'Después, una cena en un bodegón del barrio para charlar la obra.',
    ],
    lugares: ['galpon-catalinas-sur'],
  },
  // ---------- Salir ----------
  {
    id: 'dia-de-parque-de-diversiones',
    titulo: 'Día de parque de diversiones',
    gancho: 'Montañas rusas y juegos de agua: el día de la oficina que todos van a recordar.',
    objetivo: 'salir',
    tamanios: ['mediano', 'grande'],
    formato: 'dia',
    pasos: [
      'Consultá en la fuente oficial los días de apertura y si tienen propuestas para grupos.',
      'Organizá el traslado juntos: en tren o en una combi contratada.',
      'Armá un desafío fotográfico por equipos durante el día.',
    ],
    lugares: ['parque-de-la-costa', 'tecnopolis'],
  },
  {
    id: 'busqueda-en-parque-chas',
    titulo: 'Búsqueda del tesoro en Parque Chas',
    gancho: 'El barrio laberinto de la ciudad: calles curvas, pistas escondidas y equipos que se pierden a propósito.',
    objetivo: 'salir',
    tamanios: ['chico', 'mediano'],
    formato: 'media',
    pasos: [
      'Recorré antes el barrio y elegí cinco puntos fáciles de reconocer.',
      'Dale a cada equipo una pista por punto (una foto, un acertijo) y que saquen una foto grupal en cada uno.',
      'Punto de encuentro final en un café o bodegón cercano.',
    ],
    lugares: ['parque-chas'],
  },
  {
    id: 'escapada-en-el-dia',
    titulo: 'Escapada de un día a un pueblo cerca',
    gancho: 'Ruta, almuerzo largo en el campo y vuelta a la tarde: un día entero lejos de las pantallas.',
    objetivo: 'salir',
    tamanios: ['chico', 'mediano', 'grande'],
    formato: 'dia',
    pasos: [
      'Elegí un destino a menos de dos horas para que el viaje no se coma el día.',
      'Organizá el traslado juntos y reservá el almuerzo con tiempo.',
      'Dejá la tarde libre para caminar o descansar: no hace falta llenar la agenda.',
    ],
    lugares: ['san-antonio-de-areco', 'chascomus', 'lujan'],
    extra: { texto: 'Ver todas las escapadas', to: '/escapadas' },
  },
  // ---------- Festejar ----------
  {
    id: 'noche-de-stand-up',
    titulo: 'Noche de stand-up',
    gancho: 'Una mesa para el equipo en un club de comedia: el festejo donde nadie tiene que dar un discurso.',
    objetivo: 'festejar',
    tamanios: ['chico', 'mediano'],
    formato: 'after',
    pasos: [
      'Mirá la programación del club y consultá si reservan mesas para grupos.',
      'Avisá al equipo que en primera fila te pueden hablar desde el escenario.',
      'Seguí la noche con una cena cerca.',
    ],
    lugares: ['taburete-club-de-comedia', 'stand-up-club'],
  },
  {
    id: 'pena-folclorica',
    titulo: 'Peña con folclore y empanadas',
    gancho: 'Guitarreada, chacarera y mesa larga: el festejo más federal, aunque nadie sepa bailar.',
    objetivo: 'festejar',
    tamanios: ['mediano', 'grande'],
    formato: 'after',
    pasos: [
      'Consultá la programación de la peña y si reciben grupos grandes.',
      'Reservá mesa cerca de la pista: la gracia es animarse a bailar.',
      'Que alguien que sepa enseñe los pasos básicos de la chacarera antes de salir.',
    ],
    lugares: ['la-paila', 'pena-casa-de-la-cultura'],
  },
  {
    id: 'brindis-en-terraza',
    titulo: 'Brindis en una terraza con vista',
    gancho: 'Atardecer, tragos y la ciudad a los pies: un festejo corto para un equipo chico.',
    objetivo: 'festejar',
    tamanios: ['chico'],
    formato: 'after',
    pasos: [
      'Consultá con el bar si reservan para grupos y a qué hora es el atardecer.',
      'Llegá antes de que se ponga el sol: es el mejor momento.',
      'Un brindis corto por los logros del año, de una frase por persona.',
    ],
    lugares: ['alvear-roof-bar', 'sky-bar-pulitzer'],
  },
];

export const OBJETIVOS_ORDEN: readonly Objetivo[] = ['jugar', 'moverse', 'integrar', 'crear', 'aprender', 'salir', 'festejar'];

export const EQUIPOS_FAQ: Array<{ question: string; answer: string }> = [
  {
    question: '¿Qué hacer con el equipo de trabajo en Buenos Aires?',
    answer:
      'Depende del objetivo: para competir, un escape room, un torneo de flippers, realidad virtual o karting; para moverse, escalada en boulder, trampolines u olimpíadas en el parque; en la oficina, bingo humano, misterio para resolver o un festival de cortos con el celular; para aprender, una clase de tango, un museo con consigna o una experiencia a oscuras; para salir, kayak en el Delta o una escapada de un día; y para festejar, stand-up, peña, bodegón o cena show de tango.',
  },
  {
    question: '¿Dónde festejar el fin de año con el equipo?',
    answer:
      'Los bodegones y las parrillas porteñas son lo más elegido para grupos de 10 a 30: mesa larga y platos para compartir. Para algo más especial, un club de jazz o una cena show de tango. En diciembre conviene reservar con anticipación.',
  },
  {
    question: '¿Qué team building se puede hacer en la oficina?',
    answer:
      'Sin salir de la oficina: bingo humano, misterio para resolver por equipos, festival de cortos de un minuto con el celular, desafío de cocina sin fuego, la torre de fideos, una trivia del equipo, almuerzos cruzados por sorteo o minitalleres donde cada uno enseña algo.',
  },
  {
    question: '¿Cuánto cuesta un team building?',
    answer:
      'No publicamos precios porque cambian seguido y dependen del tamaño del grupo: consultá con cada lugar. Hay ideas sin costo para hacer en la oficina, como el bingo humano, la torre de fideos, la trivia del equipo o los minitalleres.',
  },
];
