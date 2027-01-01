import type { Post } from '../posts';

// Guía de escape rooms (30/12/2026). Tarea fija 7 de content/seo/prioridades.md (entretenimiento pago y noche).
// Direcciones contrastadas el 30/12/2026 con las fuentes de abajo; sin precios ni horarios (cambian).
const post: Post = {
  slug: 'escape-rooms-en-buenos-aires',
  title: 'Escape rooms en Buenos Aires: dónde jugar y cómo elegir',
  description:
    'Escape rooms en Buenos Aires: sedes en Palermo, Colegiales, Núñez, Recoleta y Belgrano, qué sala elegir según el grupo y cómo reservar sin sorpresas.',
  published: '2026-12-30',
  updated: '2026-12-30',
  verified: '2026-12-30',
  sources: [
    { name: 'El Cronista: las mejores salas de escape para ir con amigos', url: 'https://www.cronista.com/clase/trendy/escapes-room-las-mejores-salas-de-escape-para-disfrutar-con-amigos-este-fin-de-semana' },
    { name: 'La Nación: ¿conocés los juegos de escape?', url: 'https://www.lanacion.com.ar/turismo/conoces-los-juegos-de-escape-nid2036000' },
    { name: 'La Nación Qué Sale: planes para adultos, Game House', url: 'https://www.lanacion.com.ar/que-sale/cinco-actividades-para-que-los-adultos-disfruten-como-ninos-en-el-mes-de-las-infancias-nid05082026/' },
    { name: 'Morty: Eureka Palermo Hollywood (Humboldt 1917)', url: 'https://morty.app/location/eureka-desafio-de-escape/eureka-palermo-hollywood' },
    { name: 'Morty: Club del Escape Colegiales (Giribone 1041)', url: 'https://morty.app/location/club-del-escape/club-del-escape-colegiales-buenos-aires' },
    { name: 'Morty: Escape Games Núñez (Av. Comodoro Martín Rivadavia 1420)', url: 'https://morty.app/location/escape-games-nunez/escape-games-nunez' },
    { name: 'Escape The Review: Escape Juniors Buenos Aires', url: 'https://escapethereview.co.uk/?p=63025' },
    { name: 'Escape The Review: Game House (Paraná 1022)', url: 'https://escapethereview.co.uk/company/62612/game-house/' },
  ],
  status: 'published',
  query: 'escape rooms en buenos aires',
  cover: 'eureka-escape',
  tags: ['amigos', 'bajo-techo', 'familia'],
  blocks: [
    {
      type: 'p',
      text: 'Los escape rooms más conocidos de Buenos Aires son Eureka y Escape Games en Palermo y Núñez, Club del Escape en Colegiales, Juegos Mentales en Palermo, Game House en Recoleta y Escape Juniors, pensado para chicos. En todos el equipo tiene una hora para resolver acertijos y salir de una sala temática. Se reserva con anticipación.',
    },
    { type: 'h2', text: '¿Dónde hay escape rooms en Buenos Aires?' },
    {
      type: 'p',
      text: 'Casi todas las cadenas se concentran en Palermo y sus alrededores, y varias tienen más de una sede. Eureka y Club del Escape suman salas en Colegiales y Núñez, Game House está en Recoleta y Escape Juniors reparte sedes en Belgrano, Caballito y Flores. La tabla junta las direcciones que verificamos; confirmá la sede de la sala que querés.',
    },
    {
      type: 'table',
      caption: 'Escape rooms en Buenos Aires: sede, qué ofrece y para quién (confirmá sedes y salas en la fuente de cada uno)',
      head: ['Lugar', 'Dirección de una sede', 'Qué hay', 'Ideal para'],
      rows: [
        ['Eureka', 'Humboldt 1917, Palermo Hollywood', 'Cinco salas en esa sede (robo, laboratorio, Santo Grial, velocidad, poltergeist) y otras en Palermo Soho y Núñez', 'Amigos y parejas'],
        ['Club del Escape', 'Giribone 1041, Colegiales', 'Siete salas en Colegiales, de terror a robos y aventura; más sedes en Palermo y Caballito', 'Grupos que quieren elegir entre muchas salas'],
        ['Escape Games', 'Av. Comodoro Martín Rivadavia 1420, Núñez', 'Salas de misterio, terror y aventura; otra sede en Av. Córdoba 5889, Palermo', 'Equipos de 4 o 5 y primeras veces'],
        ['Juegos Mentales', 'José A. Cabrera 5033, Palermo', 'Salas como El Estafador y La tumba del faraón; ya tenía sede en San Telmo', 'Grupos de 2 a 6'],
        ['Game House', 'Paraná 1022, Recoleta', 'Seis salas con escenografía, efectos y actores; otra sede en Av. Santa Fe 4569', 'Familias con chicos desde 9 años y amigos'],
        ['Escape Juniors', 'Echeverría 2490, Belgrano', 'Salas con personajes y superhéroes; sedes en Caballito y Flores', 'Cumpleaños y chicos'],
      ],
    },
    { type: 'places', ids: ['eureka-escape', 'escape-games', 'club-del-escape', 'game-house'] },
    { type: 'h2', text: '¿Qué escape room conviene según el grupo?' },
    {
      type: 'p',
      text: 'Elegí por la edad del grupo y por cuánto miedo aguantan. Con chicos y familias, Game House (recomendado desde los nueve años) y Escape Juniors son los más pensados. Si son adultos, Club del Escape y Escape Games tienen salas de terror, suspenso y misterio. En la primera vez, pedí pistas sin vergüenza.',
    },
    {
      type: 'list',
      items: [
        'Primera vez: una sala de dificultad media con 4 o 5 personas; los guías dan pistas si las pedís.',
        'Con chicos: Escape Juniors y Game House; fijate la edad mínima de cada sala antes de reservar.',
        'Si no les gusta el susto: evitá las salas de terror (por ejemplo, El juego del miedo) y buscá las de aventura o robo.',
        'Cita o plan de a dos: algunas salas admiten dos jugadores, pero otras piden tres o más; confirmalo al reservar.',
        'Grupo grande: las salas se arman para 2 a 8 personas según cuál sea; si son más, hay que reservar dos salas a la vez.',
      ],
    },
    { type: 'h2', text: '¿Hay que reservar un escape room?' },
    {
      type: 'p',
      text: 'Sí: se juega por turnos y se reserva en el sitio o por mensaje de cada lugar. Los fines de semana y las noches se llenan primero, así que conviene sacar turno con unos días de anticipación. Algunos piden una seña. Precios, turnos y mínimo de jugadores cambian: confirmalos en la fuente.',
    },
    {
      type: 'list',
      items: [
        'Llegá con unos minutos de margen: antes de entrar te explican cómo funciona la sala.',
        'Confirmá la sede: varias cadenas tienen la misma sala en una dirección y otra distinta en otra.',
        'Si falta alguien del grupo, avisá antes: muchas salas tienen un mínimo de jugadores.',
        'Preguntá por el idioma si vas con turistas: confirmá si la sala se puede jugar en inglés.',
      ],
    },
    { type: 'h2', text: '¿Qué hacer antes o después del escape room?' },
    {
      type: 'p',
      text: 'La mayoría de las sedes quedan en Palermo, Colegiales, Núñez o Recoleta, barrios con bares y restaurantes a pocas cuadras. Una buena combinación es jugar a la tarde y seguir con una cena o un trago en la zona. Si el grupo quiere más juegos, el bowling, el karting o los bares con pool son los siguientes en la lista.',
    },
    { type: 'plans', audience: 'friends', setting: 'out', limit: 4 },
    {
      type: 'cta',
      to: '/blog/planes-distintos-en-buenos-aires',
      label: 'Más planes distintos: karting, bowling y realidad virtual',
    },
    {
      type: 'cta',
      to: '/blog/bowling-en-buenos-aires',
      label: 'Bowling en Buenos Aires: dónde jugar con amigos',
    },
    {
      type: 'faq',
      items: [
        {
          q: '¿Cuánto dura un escape room?',
          a: 'La mayoría de las salas de Buenos Aires dan 60 minutos para resolver los acertijos y salir. Confirmá la duración exacta de cada sala en su sitio.',
        },
        {
          q: '¿Cuántas personas se necesitan para jugar?',
          a: 'Depende de la sala: muchas son para 2 a 6 jugadores y otras llegan a 7 u 8. Algunas piden un mínimo de tres o cuatro. Revisá el rango de la sala que elegiste antes de reservar.',
        },
        {
          q: '¿Hay escape rooms para chicos?',
          a: 'Sí. Escape Juniors tiene salas con personajes y superhéroes pensadas para chicos, y Game House recomienda sus experiencias desde los nueve años. En todos, confirmá la edad mínima por sala.',
        },
        {
          q: '¿Hay escape rooms de terror en Buenos Aires?',
          a: 'Sí, hay salas de terror y suspenso en Club del Escape, Escape Games y Eureka, como El juego del miedo o Poltergeist. Si no querés sustos, elegí salas de aventura o de robos.',
        },
      ],
    },
  ],
};

export default post;
