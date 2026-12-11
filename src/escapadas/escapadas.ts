// Escapadas: planes para el día, el finde o el finde largo a no más de 4 horas en auto desde la Ciudad (dueño,
// 05/12/2026: "armalo como sección"; pueblos y también lugares para hacer cosas, como Tigre, Pilar o Campanópolis).
// La sección es acumulativa: cada día se suman escapadas nuevas y no vencen como la agenda, pero se re-verifican.
// Datos estables: nunca horarios ni precios (se confirman en la fuente). Distancia y tiempo en auto: ruta más corta
// desde el Obelisco según OpenStreetMap (OSRM), sin tránsito. Escrito por Claude el 04/12/2026.

export type Duracion = 'dia' | 'finde' | 'finde-largo';
export type Agua = 'laguna' | 'rio';

export interface Actividad {
  titulo: string;
  texto: string;
}

export interface Escapada {
  slug: string;
  nombre: string;
  /**
   * Partido o localidad de referencia. Fuera de la provincia de Buenos Aires termina en la provincia: "Rosario, Santa
   * Fe" (`provinciaDe` la lee de ahí; la usan los datos estructurados y /en/day-trips).
   */
  partido: string;
  /** Respuesta primero: qué es y para quién (25 a 60 palabras). */
  lead: string;
  /** Kilómetros por ruta desde el Obelisco. */
  km: number;
  /** Minutos en auto desde el Obelisco, sin tránsito. */
  minutos: number;
  duracion: readonly Duracion[];
  agua?: Agua;
  chicos: boolean;
  /** Qué hacer: 3 a 5 cosas concretas. */
  actividades: readonly Actividad[];
  /** Comer: el asado y lo típico del lugar, sin nombres de locales que no verificamos. */
  comer: string;
  /** Cómo llegar: ruta en auto y, si hay, transporte público. */
  llegar: string;
  /** Consejos prácticos. */
  tips: readonly string[];
  coords: readonly [number, number];
  /** Lugares del sitio que quedan ahí (ids de src/places/places.ts). */
  lugares?: readonly string[];
  /** Fuentes que se pueden abrir (oficial o medio confiable del año). */
  fuentes: readonly string[];
  verified: string;
}

export type Transporte = 'tren' | 'micro' | 'colectivo' | 'lancha';

/**
 * Cómo se llega sin auto, leído de "Cómo llegar" (lo verificado en la fuente): tren, micro, colectivo o lancha.
 * Vacío si el texto no nombra transporte público (esa escapada no entra al filtro "Sin auto").
 */
export function sinAuto(e: Pick<Escapada, 'llegar'>): Transporte[] {
  const t = e.llegar.toLowerCase();
  const out: Transporte[] = [];
  if (/\btren(es)?\b|línea (mitre|roca|sarmiento|san martín|belgrano|urquiza)/.test(t)) out.push('tren');
  if (/\bmicros?\b/.test(t)) out.push('micro');
  if (/\bcolectivos?\b|\bbondi/.test(t)) out.push('colectivo');
  if (/\blanchas?\b/.test(t)) out.push('lancha');
  return out;
}

export const ESCAPADAS_PATH = '/escapadas';
export const escapadaPath = (slug: string) => `${ESCAPADAS_PATH}/${slug}`;

export const DURACION_LABEL: Record<Duracion, string> = { dia: 'Para el día', finde: 'Para el finde', 'finde-largo': 'Para el finde largo' };

/** "unos 40 minutos", "1 h 30 min": redondeado a 5 minutos, porque el tránsito cambia todo. */
export function tiempoLabel(min: number): string {
  const m = Math.max(5, Math.round(min / 5) * 5);
  if (m < 60) return `${m} minutos`;
  const h = Math.floor(m / 60);
  const r = m % 60;
  return r ? `${h} h ${r} min` : `${h} ${h === 1 ? 'hora' : 'horas'}`;
}

/** Provincias argentinas fuera de Buenos Aires, como se escriben al final de `partido`. */
const OTRAS_PROVINCIAS = [
  'Catamarca', 'Chaco', 'Chubut', 'Córdoba', 'Corrientes', 'Entre Ríos', 'Formosa', 'Jujuy', 'La Pampa', 'La Rioja', 'Mendoza',
  'Misiones', 'Neuquén', 'Río Negro', 'Salta', 'San Juan', 'San Luis', 'Santa Cruz', 'Santa Fe', 'Santiago del Estero',
  'Tierra del Fuego', 'Tucumán',
];

/** Provincia de la escapada: la que cierra `partido` ("Rosario, Santa Fe") o, si no nombra otra, Buenos Aires. */
export function provinciaDe(e: Pick<Escapada, 'partido'>): string {
  const ultima = e.partido.split(',').pop()!.trim();
  return OTRAS_PROVINCIAS.includes(ultima) ? ultima : 'Buenos Aires';
}

/** `partido` sin la provincia: "Rosario, Santa Fe" → "Rosario"; "González Catán, La Matanza" queda igual. */
export function lugarDe(e: Pick<Escapada, 'partido'>): string {
  const partes = e.partido.split(',').map((x) => x.trim());
  const sinProvincia = provinciaDe(e) === 'Buenos Aires' ? partes : partes.slice(0, -1);
  // Una ciudad que se llama como su provincia ("Santa Fe") queda con su nombre.
  return (sinProvincia.length > 0 ? sinProvincia : partes).join(', ');
}

export const ESCAPADAS: readonly Escapada[] = [
  {
    slug: 'tigre',
    nombre: 'Tigre y el Delta',
    partido: 'Tigre',
    lead: 'Tigre es la escapada más cercana con agua: a media hora de la Ciudad, tiene paseos en lancha y catamarán por los ríos del Delta, el Puerto de Frutos, el Museo de Arte Tigre y la costanera de los clubes de remo. Sirve para el día, con o sin chicos.',
    km: 32,
    minutos: 26,
    duracion: ['dia'],
    agua: 'rio',
    chicos: true,
    actividades: [
      { titulo: 'Navegar el Delta', texto: 'Hay paseos en lancha y en catamarán que salen del Puerto de Frutos o del muelle y recorren los ríos principales del Delta. Es la forma más fácil de ver las casas sobre el agua.' },
      { titulo: 'Puerto de Frutos', texto: 'Abrió en 1938 sobre tres dársenas: muebles de mimbre, junco, plantas, dulces y artesanías. Entre semana se recorre más tranquilo que el fin de semana.' },
      { titulo: 'Museo de Arte Tigre', texto: 'Funciona en el viejo Tigre Club, un edificio de principios del siglo XX frente al río, con una colección de arte argentino.' },
      { titulo: 'Paseo Victorica', texto: 'La costanera de los clubes de remo, con árboles y bancos frente al río Luján. Ideal para caminar al atardecer.' },
    ],
    comer: 'En la costanera y en el Puerto de Frutos hay paradores y parrillas. Para algo distinto, algunos almacenes de isla se alcanzan en lancha colectiva.',
    llegar: 'En auto por el Acceso Norte (Panamericana), ramal Tigre. Sin auto, el tren Mitre ramal Tigre llega desde Retiro.',
    tips: ['El fin de semana se llena: si podés, andá un día de semana.', 'Las lanchas colectivas sirven para ir a las islas como hacen los isleños.', 'Confirmá horarios de paseos y del museo en sus sitios oficiales.'],
    coords: [-34.42353, -58.58176],
    lugares: ['tigre', 'kayak-delta', 'museo-de-arte-tigre', 'parque-de-la-costa'],
    fuentes: ['https://www.lanacion.com.ar/salud/salidas-en-catamaran-entre-canales-y-vegetacion-frondosa-para-internarse-en-otro-mundo-nid01032025/', 'https://www.welcomeargentina.com/tigre/delta-catamaran.html'],
    verified: '2026-12-05',
  },
  {
    slug: 'campanopolis',
    nombre: 'Campanópolis',
    partido: 'González Catán, La Matanza',
    lead: 'Campanópolis es una aldea de estilo medieval escondida en un bosque de González Catán, a unos 40 minutos de la Ciudad: castillos, puentes y callecitas armados con materiales reciclados. Se recorre solo con visita guiada y entrada comprada en su sitio oficial.',
    km: 36,
    minutos: 40,
    duracion: ['dia'],
    chicos: true,
    actividades: [
      { titulo: 'Visita guiada', texto: 'El recorrido dura un poco más de una hora y pasa por torres, puentes, un lago y casas que parecen de otro siglo. No se entra por libre: hay que reservar.' },
      { titulo: 'Fotos', texto: 'Es uno de los lugares más fotogénicos cerca de Buenos Aires: llevá el celular cargado.' },
      { titulo: 'La historia', texto: 'La armó un empresario, Antonio Campana, con piezas rescatadas de demoliciones. La guía cuenta cómo nació.' },
    ],
    comer: 'Es una salida de media jornada: combinala con un asado o una parrilla de la zona oeste a la vuelta.',
    llegar: 'En auto por la autopista Riccheri o la ruta 3 hasta González Catán. En tren, el Belgrano Sur llega a la estación González Catán.',
    tips: ['Comprá la entrada con anticipación en campanopolis.com.ar: abre algunos días por semana.', 'Calzado cómodo: hay escaleras y tierra.'],
    coords: [-34.78731, -58.61242],
    fuentes: ['https://campanopolis.com.ar/', 'https://www.canal26.com/turismo/2026/08/06/parece-un-pueblo-de-la-edad-media-pero-esta-a-minutos-de-caba-tiene-castillos-puentes-y-callecitas-medievales/'],
    verified: '2026-12-05',
  },
  {
    slug: 'pilar',
    nombre: 'Pilar',
    partido: 'Pilar',
    lead: 'Pilar, a menos de una hora, sirve para una salida corta de naturaleza: la Reserva Natural del Pilar tiene senderos, observación de aves y actividades guiadas gratuitas, y el casco histórico suma la iglesia de Nuestra Señora del Pilar y el museo de la ciudad.',
    km: 58,
    minutos: 43,
    duracion: ['dia'],
    agua: 'rio',
    chicos: true,
    actividades: [
      { titulo: 'Reserva Natural del Pilar', texto: 'Bañados y bosque nativo junto al río Luján, con senderos para caminar y mirar aves. Organiza caminatas guiadas, incluso nocturnas, que suelen ser gratis.' },
      { titulo: 'Casco histórico', texto: 'La plaza, la iglesia de Nuestra Señora del Pilar y el Museo Histórico Municipal, para sumar algo de historia a la salida.' },
      { titulo: 'Para descansar', texto: 'La zona tiene hoteles con spa y golf para quien quiera una noche sin manejar de vuelta.' },
    ],
    comer: 'El centro y los alrededores tienen parrillas y restaurantes de todo tipo; llevá mate y algo para comer si vas a pasar la mañana en la reserva.',
    llegar: 'En auto por el Acceso Norte (Panamericana), ramal Pilar. En tren, la línea San Martín llega desde Retiro.',
    tips: ['Las actividades de la reserva se suspenden con lluvia: mirá su agenda antes de ir.', 'Repelente en verano.'],
    coords: [-34.45709, -58.91416],
    fuentes: ['https://www.pilaradiario.com/reserva-natural-pilar-a25759', 'https://jetsmart.com/blog/que-visitar-en-pilar'],
    verified: '2026-12-08',
  },
  {
    slug: 'lujan',
    nombre: 'Luján',
    partido: 'Luján',
    lead: 'Luján, a una hora de la Ciudad, combina la Basílica, el Complejo Museográfico Enrique Udaondo y la costanera del río Luján para pasar el día. Es la base ideal para sumar Carlos Keen u otro pueblo cercano a la vuelta.',
    km: 76,
    minutos: 70,
    duracion: ['dia'],
    agua: 'rio',
    chicos: true,
    actividades: [
      { titulo: 'La Basílica', texto: 'El templo neogótico de Nuestra Señora de Luján, el santuario más visitado del país. Vale entrar aunque no seas creyente.' },
      { titulo: 'Complejo Museográfico Enrique Udaondo', texto: 'Al lado de la Basílica: el Cabildo, la casa del Virrey y un museo de transporte con carruajes y el primer tren del país.' },
      { titulo: 'Costanera del río Luján', texto: 'Recreos, juegos y lugar para tirarse al pasto. En verano hay paseos en bote.' },
    ],
    comer: 'Alrededor de la plaza hay parrillas y restaurantes de toda la vida; a la tarde, la costanera es para merendar.',
    llegar: 'En auto por el Acceso Oeste (ruta 7). En tren, la línea Sarmiento con combinación en Moreno, o colectivos desde la Ciudad.',
    tips: ['Evitá los fines de semana de peregrinación si buscás tranquilidad.', 'Combiná con Carlos Keen, a unos 15 minutos.'],
    coords: [-34.56444, -59.12147],
    lugares: ['lujan'],
    fuentes: ['https://www.ambito.com/lifestyle/lujan/todas-las-caras-centro-religioso-historico-y-cultural-n5558199'],
    verified: '2026-12-08',
  },
  {
    slug: 'carlos-keen',
    nombre: 'Carlos Keen',
    partido: 'Luján',
    lead: 'Carlos Keen es un pueblo rural del partido de Luján con casas de fines del siglo XIX, la vieja estación convertida en centro cultural y varias parrillas, la mayoría con menú de precio fijo. Es el clásico para ir a comer un asado largo y caminar calles de tierra.',
    km: 103,
    minutos: 82,
    duracion: ['dia', 'finde'],
    chicos: true,
    actividades: [
      { titulo: 'Comer de campo', texto: 'La razón principal para ir: parrillas y restaurantes de campo con asado, empanadas y pastas caseras.' },
      { titulo: 'La estación y El Granero', texto: 'La ex estación de tren reúne un museo rural, una feria artesanal y el centro cultural y turístico.' },
      { titulo: 'Caminar el pueblo', texto: 'Buena parte del pueblo está protegida como patrimonio: fachadas originales, calles de tierra y mucho verde para fotos.' },
      { titulo: 'Vino de la zona', texto: 'Hay un viñedo de pocas hectáreas que recibe visitas: un plan distinto para la provincia.' },
    ],
    comer: 'Asado, pastas caseras y picadas en restaurantes de campo. La mayoría abre de viernes a domingo y feriados.',
    llegar: 'En auto por el Acceso Oeste (ruta 7) hacia Luján y el desvío a Carlos Keen. Sin auto, colectivo a Luján y desde ahí otro al pueblo.',
    tips: ['Entre semana casi todo está cerrado: andá de viernes a domingo o feriado.', 'Reservá si vas en grupo un domingo.'],
    coords: [-34.48636, -59.21916],
    fuentes: ['https://www.iprofesional.com/turismo/367194-escapadas-desde-buenos-aires-laguna-de-lobos-y-carlos-keen', 'https://www.airedesantafe.com.ar/turismo/el-refugio-rural-una-hora-caba-que-sorprende-vinedos-boutique-asado-la-cruz-y-museos-antiguos-n665744'],
    verified: '2026-12-09',
  },
  {
    slug: 'capilla-del-senor',
    nombre: 'Capilla del Señor',
    partido: 'Exaltación de la Cruz',
    lead: 'Capilla del Señor, cabecera de Exaltación de la Cruz, tiene un casco histórico que conserva el trazado original, la iglesia Nuestra Señora del Rosario y la estación de tren inaugurada en 1886. Se camina en una tarde y combina bien con un almuerzo largo.',
    km: 85,
    minutos: 63,
    duracion: ['dia'],
    chicos: true,
    actividades: [
      { titulo: 'Casco histórico', texto: 'Un casco histórico cuyo trazado sigue muy parecido al original. Se recorre a pie sin apuro.' },
      { titulo: 'La parroquia', texto: 'La iglesia Nuestra Señora del Rosario, ligada a los primeros años del pueblo, es parte del recorrido.' },
      { titulo: 'La estación', texto: 'El edificio del ferrocarril, inaugurado en 1886, sigue en pie y es parte del circuito histórico.' },
    ],
    comer: 'Restaurantes y ferias locales con asado, empanadas y dulces caseros, según Ámbito.',
    llegar: 'En auto por la Panamericana, ramal Pilar, y luego la ruta 8 hasta el kilómetro 68 aproximadamente.',
    tips: ['Andá con tiempo para caminar: el encanto está en las calles.', 'Combina con Pilar o Luján en el mismo día.'],
    coords: [-34.28695, -59.10174],
    fuentes: ['https://www.ambito.com/lifestyle/la-joya-oculta-buenos-aires-perfecta-viajar-al-pasado-y-sentir-una-paz-absoluta-n6266812', 'https://buenosairesfreewalks.com/?p=3475'],
    verified: '2026-12-11',
  },
  {
    slug: 'san-antonio-de-areco',
    nombre: 'San Antonio de Areco',
    partido: 'San Antonio de Areco',
    lead: 'San Antonio de Areco es la capital de la tradición gaucha, a una hora y media: la costanera del río Areco, el Puente Viejo de 1857, talleres de plateros y talabarteros, pulperías y gastronomía criolla. Da para el día, pero rinde más con una noche.',
    km: 120,
    minutos: 87,
    duracion: ['dia', 'finde', 'finde-largo'],
    agua: 'rio',
    chicos: true,
    actividades: [
      { titulo: 'Costanera y Puente Viejo', texto: 'La orilla del río Areco es para caminar, hacer picnic y tomar mate. El Puente Viejo, de 1857, es la foto obligada.' },
      { titulo: 'Talleres de artesanos', texto: 'Platería y talabartería criolla en talleres abiertos al público: se ve cómo trabajan.' },
      { titulo: 'Pulperías', texto: 'Almacenes de ramos generales donde todavía se toma algo en el mostrador, como hace cien años.' },
      { titulo: 'Fiesta de la Tradición', texto: 'En noviembre, alrededor del Día de la Tradición, el pueblo se llena de desfiles gauchos, jineteadas y peñas.' },
    ],
    comer: 'Gastronomía criolla en el centro y junto al río; en las pulperías, picadas y platos de campo.',
    llegar: 'En auto por la Panamericana y luego la ruta 8. Hay micros desde Retiro.',
    tips: ['Para la Fiesta de la Tradición, reservá alojamiento con mucha anticipación.', 'Confirmá horarios de talleres y museos con la oficina de turismo de Areco.'],
    coords: [-34.24373, -59.47342],
    lugares: ['san-antonio-de-areco'],
    fuentes: ['https://www.canal26.com/turismo/2026/06/18/escapada-cerca-de-caba-el-pueblo-bonaerense-de-calles-tranquilas-tradicion-gaucha-y-postales-que-parecen-europeas/', 'https://www.iprofesional.com/turismo/368378-escapadas-a-san-antonio-de-areco-y-chascomus-que-podes-hacer'],
    verified: '2026-12-10',
  },
  {
    slug: 'uribelarrea',
    nombre: 'Uribelarrea',
    partido: 'Cañuelas',
    lead: 'Uribelarrea es un pueblo rural de Cañuelas, a poco más de una hora, con calles de tierra, una plaza con iglesia, pulperías históricas y parrillas y gastronomía de campo. Se puede recorrer a caballo y es de los favoritos para un domingo largo de asado.',
    km: 87,
    minutos: 68,
    duracion: ['dia'],
    chicos: true,
    actividades: [
      { titulo: 'La plaza y la iglesia', texto: 'El centro del pueblo, con la iglesia de Nuestra Señora de Luján y casas de ladrillo de hace más de un siglo.' },
      { titulo: 'Pulperías', texto: 'Almacenes de campo con picadas, salames y algo fresco para tomar.' },
      { titulo: 'A caballo', texto: 'Hay cabalgatas por senderos rurales, con recorridos de unos 18 kilómetros que pueden durar unas tres horas.' },
    ],
    comer: 'Parrillas, pulperías con picadas, cervecerías artesanales y casas de té; picnic en las afueras si preferís llevar lo tuyo.',
    llegar: 'En auto por la autopista Ezeiza-Cañuelas y la ruta 205. En tren, el Roca hasta Cañuelas y combinación, con pocas frecuencias.',
    tips: ['El domingo es el día más lindo y el más lleno: reservá para comer.', 'Calles de tierra: con lluvia, cuidado con el auto.'],
    coords: [-35.11547, -58.89841],
    fuentes: ['https://canal26.com/turismo/2026/09/25/a-10-kilometros-de-canuelas-el-historico-pueblo-rural-que-parece-detenido-en-el-tiempo-y-se-puede-descubrir-a-caballo/', 'https://www.iprofesional.com/estilo-de-vida/460594-el-pueblo-que-esta-a-2-horas-de-buenos-aires-y-es-perfecto-para-desconectarse'],
    verified: '2026-12-10',
  },
  {
    slug: 'tomas-jofre',
    nombre: 'Tomás Jofré',
    partido: 'Mercedes',
    lead: 'Tomás Jofré es un pueblo chiquito de Mercedes, a una hora y media, famoso por comer: picadas con quesos y fiambres, pastas caseras y parrilla libre. Suma feria artesanal, paseos a caballo y un tren turístico que llega desde Mercedes los domingos.',
    km: 108,
    minutos: 94,
    duracion: ['dia'],
    chicos: true,
    actividades: [
      { titulo: 'La picada y el asado', texto: 'Picadas con quesos y fiambres, pastas caseras y parrilla libre con distintos cortes, según Canal 26.' },
      { titulo: 'Tren turístico', texto: 'Los domingos sale un tren turístico desde Mercedes hasta la estación del pueblo.' },
      { titulo: 'Feria y cabalgatas', texto: 'Feria artesanal en la plaza, paseos a caballo y la estación histórica para caminar después de comer.' },
    ],
    comer: 'Restaurantes con picada, pastas y parrilla; la actividad se concentra de viernes a domingo y feriados.',
    llegar: 'En auto por el Acceso Oeste (ruta 7) hasta Mercedes y desde ahí unos 15 kilómetros por ruta provincial.',
    tips: ['Entre semana muchos lugares cierran.', 'Confirmá en la fuente los días del tren turístico antes de ir.'],
    coords: [-34.69815, -59.31774],
    fuentes: ['https://www.canal26.com/turismo/2026/05/26/a-horas-de-caba-el-pueblito-bonaerense-perfecto-para-visitar-en-invierno-y-disfrutar-de-las-parrilladas-de-campo/', 'https://www.ambito.com/lifestyle/escapada-el-pueblo-una-hora-caba-donde-hacen-los-mejores-asados-la-region-n5983659'],
    verified: '2026-12-11',
  },
  {
    slug: 'lobos',
    nombre: 'Lobos y su laguna',
    partido: 'Lobos',
    lead: 'Lobos tiene una laguna de unas 800 hectáreas a 15 kilómetros del centro, con kayak, remo, kitesurf, stand up paddle y pesca, más la villa de Logüercio en la orilla. Es además la capital del paracaidismo: el aeroclub hace vuelos y saltos.',
    km: 103,
    minutos: 82,
    duracion: ['dia', 'finde'],
    agua: 'laguna',
    chicos: true,
    actividades: [
      { titulo: 'Deportes en la laguna', texto: 'Kayak, remo, kitesurf y stand up paddle. En verano, la laguna se llena de velas y tablas.' },
      { titulo: 'Pesca y camping', texto: 'El camping del Club de Pesca tiene muelles, proveeduría y duchas; para pescar hace falta la licencia (gratis para menores de 14).' },
      { titulo: 'Villa Logüercio', texto: 'Un pueblito sobre la orilla, con costanera para caminar, picnic y atardeceres sobre el agua.' },
      { titulo: 'Paracaidismo', texto: 'Lobos es la capital nacional del paracaidismo: hay saltos en tándem y vuelos de bautismo sobre la laguna.' },
    ],
    comer: 'Asado en el camping o en las parrillas del pueblo; también hay estancias con día de campo.',
    llegar: 'En auto por la autopista Ezeiza-Cañuelas y la ruta 205. En tren, el Roca con combinación en Cañuelas.',
    tips: ['Para pescar, sacá la licencia de pesca de la provincia antes de ir.', 'Con viento, la laguna es de los kitesurfistas: buen día para mirar.'],
    coords: [-35.18563, -59.09784],
    lugares: ['paracaidismo-lobos'],
    fuentes: ['https://www.iprofesional.com/turismo/451313-a-2-horas-de-caba-y-con-laguna-el-pueblo-ideal-para-hacer-paracaidismo-y-turismo-aventura', 'https://www.canal26.com/turismo/2026/05/18/villa-loguercio-la-escapada-silenciosa-junto-a-la-laguna-de-lobos-para-caminar-remar-y-bajar-un-cambio/'],
    verified: '2026-12-09',
  },
  {
    slug: 'chascomus',
    nombre: 'Chascomús y su laguna',
    partido: 'Chascomús',
    lead: 'Chascomús, a una hora y media por la ruta 2, gira alrededor de su laguna: una vuelta de 30 kilómetros para hacer en bici o en auto, kayak, lancha y pesca de pejerrey. La ciudad suma la Capilla de los Negros, la Casa de Casco y el palacio municipal de Salamone.',
    km: 126,
    minutos: 91,
    duracion: ['dia', 'finde', 'finde-largo'],
    agua: 'laguna',
    chicos: true,
    actividades: [
      { titulo: 'La vuelta a la laguna', texto: 'El camino de circunvalación, asfaltado y de unos 30 kilómetros, se hace en bici, caminando un tramo o en auto. Arranca en la costanera.' },
      { titulo: 'Kayak, lancha y pesca', texto: 'La laguna es apta para navegar y famosa por el pejerrey. No se recomienda nadar.' },
      { titulo: 'Capilla de los Negros', texto: 'Una capilla construida por descendientes de personas esclavizadas, hoy sitio de memoria.' },
      { titulo: 'Historia en el centro', texto: 'La Casa de Casco y el Palacio Municipal, obra de Francisco Salamone de 1939, en una ciudad declarada Lugar Histórico Nacional.' },
    ],
    comer: 'Parrillas sobre la costanera y estancias con día de campo en los alrededores.',
    llegar: 'En auto por la autopista Buenos Aires-La Plata y la ruta 2. También hay micros y tren desde Constitución.',
    tips: ['El atardecer sobre la laguna es el momento del día.', 'Para pescar, licencia de pesca de la provincia.'],
    coords: [-35.57869, -58.01383],
    lugares: ['chascomus'],
    fuentes: ['https://www.canal26.com/turismo/2026/08/01/a-solo-120-km-de-buenos-aires-el-pueblo-con-laguna-gigante-atardeceres-unicos-y-una-historia-que-pocos-conocen/', 'https://www.welcomeargentina.com/chascomus/laguna-chascomus.html'],
    verified: '2026-12-04',
  },
  {
    slug: 'san-pedro',
    nombre: 'San Pedro',
    partido: 'San Pedro',
    lead: 'San Pedro, a dos horas por la Panamericana, está sobre las barrancas del Paraná: miradores sobre el río, una playa pública, el circuito de escaleras pintadas y la reserva de Vuelta de Obligado con senderos y aves. Es para el finde, con kayak y pesca.',
    km: 172,
    minutos: 118,
    duracion: ['finde', 'finde-largo'],
    agua: 'rio',
    chicos: true,
    actividades: [
      { titulo: 'Barrancas y miradores', texto: 'El paseo costero es un balcón natural con algunas de las mejores vistas del Paraná en la provincia.' },
      { titulo: 'Playa y río', texto: 'Playa pública sobre el río, kayak en verano, paseos en lancha y pesca en los riachos del Delta.' },
      { titulo: 'Vuelta de Obligado', texto: 'Reserva sobre las barrancas, con senderos y avistaje de aves, en el lugar de la batalla de 1845.' },
      { titulo: 'Circuito de las Escaleras', texto: 'Escaleras que bajan a la costa, intervenidas por artistas con colores: ideales para fotos.' },
    ],
    comer: 'Parrillas y pescado de río en la costa; en la zona también se compran ensaimadas y frutas de las quintas.',
    llegar: 'En auto por la Panamericana y la ruta 9 (unas dos horas sin tránsito). Hay micros desde Retiro.',
    tips: ['En verano, llevá protector y gorra: las barrancas tienen poca sombra.', 'Dos días alcanzan para el pueblo y Vuelta de Obligado.'],
    coords: [-33.67581, -59.66272],
    fuentes: ['https://www.ambito.com/lifestyle/la-escapada-cerca-buenos-aires-ideal-pasear-bote-y-disfrutar-la-naturaleza-n6304663', 'https://www.lanacion.com.ar/salud/salida-de-fin-de-semana-las-mejores-vistas-sobre-el-parana-y-una-torta-imperdible-a-menos-de-dos-nid12042024/'],
    verified: '2026-12-04',
  },
  {
    slug: 'navarro',
    nombre: 'Navarro y su laguna',
    partido: 'Navarro',
    lead: 'Navarro, a unas dos horas por la ruta 7, tiene una laguna rodeada de parque a pocas cuadras del centro, con camping, picnic y atardeceres. Suma un fortín réplica, el parque de Dorrego, pulperías de estilo gauchesco y pueblos rurales cerca. Sirve para el día o un finde tranquilo.',
    km: 134,
    minutos: 104,
    duracion: ['dia', 'finde'],
    agua: 'laguna',
    chicos: true,
    actividades: [
      { titulo: 'El parque de la laguna', texto: 'El Parque Municipal Laguna de Navarro está a pocas cuadras del centro: se camina, se hace picnic, se toma mate y se ve el atardecer. Tiene sectores de camping.' },
      { titulo: 'Fortín San Lorenzo', texto: 'Una réplica construida en 1997 con ranchos de barro y paja y empalizada, que muestra cómo era la antigua frontera.' },
      { titulo: 'Parque y Museo Dorrego', texto: 'Recuerda el lugar donde fue fusilado Manuel Dorrego en 1828, después de la batalla de Navarro.' },
      { titulo: 'Pulperías y pueblos rurales', texto: 'La Pulpería de Moreira y el almacén museo La Protegida; más lejos, Las Marianas, Villa Moll y José Juan Almeyra.' },
    ],
    comer: 'Pastas caseras, asado, empanadas, fiambres y tortas negras, en pulperías y almacenes del pueblo.',
    llegar: 'En auto por la ruta 7, la ruta 5 en Luján por un tramo corto y la ruta provincial 47. Sin auto, hay que combinar tren y colectivo: confirmá el recorrido antes.',
    tips: ['Las notas no coinciden sobre la pesca y los deportes náuticos en la laguna: preguntá en turismo local antes de ir con equipo.', 'La Fiesta del Buñuelo suele ser en agosto y llena el pueblo.'],
    coords: [-35.00586, -59.27795],
    fuentes: ['https://www.canal26.com/turismo/2026/09/04/el-pueblo-bonaerense-de-la-fiesta-del-bunuelo-que-esconde-una-laguna-pulperias-y-un-capitulo-clave-de-la-historia-argentina/', 'https://www.lanacion.com.ar/sociedad/el-refugio-rural-a-126-km-de-buenos-aires-con-laguna-fortin-y-gastronomia-gauchesca-para-una-nid17112025/'],
    verified: '2026-12-05',
  },
  {
    slug: 'ciervo-de-los-pantanos',
    nombre: 'Parque Nacional Ciervo de los Pantanos',
    partido: 'Campana',
    lead: 'El Parque Nacional Ciervo de los Pantanos, la ex Reserva Otamendi, queda en Campana, a una hora por la Panamericana. Protege unas 2500 hectáreas de humedales del Delta, con senderos, más de 300 especies de aves y el ciervo más grande de Sudamérica. La entrada es gratis.',
    km: 80,
    minutos: 55,
    duracion: ['dia'],
    chicos: true,
    actividades: [
      { titulo: 'Camino Islas Malvinas', texto: 'Un recorrido de unos cinco kilómetros que atraviesa el humedal: el mejor para ver flora y fauna de cerca.' },
      { titulo: 'Avistaje de aves', texto: 'Hay más de 300 especies registradas y el parque es Área de Importancia para la Conservación de las Aves.' },
      { titulo: 'El ciervo de los pantanos', texto: 'El parque protege al ciervo más grande de Sudamérica, que le da el nombre, en un humedal Sitio Ramsar.' },
      { titulo: 'Picnic y ecoferia', texto: 'Tiene áreas de picnic equipadas para pasar el día, y algunos fines de semana se arma una ecoferia con productos locales.' },
    ],
    comer: 'No hay restaurante adentro: llevá la comida para las áreas de picnic. Está prohibido hacer fuego en todo el parque.',
    llegar: 'En auto por la Panamericana (ruta 9) hasta Campana y después las indicaciones al parque. Sin auto, se puede combinar el tren hasta la estación Rómulo Otamendi, que queda cerca.',
    tips: ['Al llegar hay que registrarse en la entrada, aunque no se paga.', 'Las aves se ven mejor temprano: llevá agua, gorra y repelente.'],
    coords: [-34.22482, -58.91964],
    fuentes: ['https://www.argentina.gob.ar/parquesnacionales/otamendi', 'https://www.canal26.com/turismo/2026/07/06/el-paraiso-verde-bonaerense-a-una-1-hora-de-caba-donde-se-puede-pasar-el-dia-y-apreciar-a-un-majestuoso-ciervo-autoctono/'],
    verified: '2026-12-06',
  },
  {
    slug: 'gualeguaychu',
    nombre: 'Gualeguaychú y su carnaval',
    partido: 'Gualeguaychú, Entre Ríos',
    lead: 'Gualeguaychú, en Entre Ríos, está a menos de tres horas cruzando el puente Zárate-Brazo Largo. En verano es la ciudad del Carnaval del País, con comparsas en el Corsódromo los sábados de enero y febrero, y suma termas, el Camino del Vino y reservas naturales.',
    km: 231,
    minutos: 168,
    duracion: ['finde', 'finde-largo'],
    agua: 'rio',
    chicos: true,
    actividades: [
      { titulo: 'Carnaval del País', texto: 'Desfile de comparsas en el Corsódromo todos los sábados de enero y febrero, más el fin de semana largo de Carnaval. La edición 2027 va del 9 de enero al 27 de febrero, con diez noches.' },
      { titulo: 'Termas', texto: 'Las termas son parte de la oferta de verano de la ciudad, para combinar con el carnaval en un mismo finde.' },
      { titulo: 'Camino del Vino', texto: 'El circuito de vinos de la zona, que el municipio promociona como una de las experiencias del destino.' },
      { titulo: 'Reservas y turismo activo', texto: 'Reservas naturales y propuestas al aire libre para el día, antes de la noche de carnaval.' },
    ],
    comer: 'La gastronomía local es parte de la campaña de verano de la ciudad; en temporada de carnaval hay mucho movimiento, así que conviene reservar.',
    llegar: 'En auto por la Panamericana, la ruta 12 y el puente Zárate-Brazo Largo, y después la ruta 14. Hay micros de larga distancia desde Retiro.',
    tips: ['Las entradas del carnaval se venden en Ticketek, con tarifa para residentes y menores: comprá con tiempo para las noches de febrero.', 'Para las noches de carnaval, reservá el alojamiento con anticipación.'],
    coords: [-33.00789, -58.51099],
    fuentes: ['https://www.elonce.com/uid-895000', 'https://gualeguaychu.gov.ar/noticia/32689-gualeguaychu-abrira-la-temporada-turistica-2026/2027-con-musica-y-carnaval'],
    verified: '2026-12-06',
  },
  {
    slug: 'rosario',
    nombre: 'Rosario y el Monumento a la Bandera',
    partido: 'Rosario, Santa Fe',
    lead: 'Rosario, a poco más de tres horas por la autopista, tiene el Monumento Nacional a la Bandera, levantado frente al Paraná donde Belgrano izó la bandera por primera vez en 1812. Se sube al mirador, se visita la cripta y se recorre la ciudad. Es para el finde.',
    km: 302,
    minutos: 196,
    duracion: ['finde', 'finde-largo'],
    agua: 'rio',
    chicos: true,
    actividades: [
      { titulo: 'El mirador del Monumento', texto: 'Se sube a lo alto de la torre para ver la ciudad y el río Paraná desde arriba.' },
      { titulo: 'Galería de Honor de las Banderas de América', texto: 'Debajo del Propileo, homenajea a los países de la Organización de Estados Americanos. La entrada es gratis.' },
      { titulo: 'Cripta de Belgrano', texto: 'Recuerda al creador de la bandera, dentro del Monumento. También es gratis.' },
      { titulo: 'El barco del Parque Nacional a la Bandera', texto: 'Enfrente hay un juego gigante que recrea el crucero ARA General Belgrano, en homenaje a los héroes de Malvinas: ideal con chicos.' },
    ],
    comer: 'Rosario es una ciudad grande: en el centro, a pocas cuadras del Monumento, hay opciones para todos los gustos.',
    llegar: 'En auto por la autopista Rosario-Buenos Aires. Sin auto, hay micros de larga distancia desde Retiro.',
    tips: ['La galería y la cripta son gratis; el ascenso al mirador se paga y cierra algunos feriados, como Navidad y Año Nuevo.', 'Los sábados hay recorridos con mediación en la Sala de Banderas.'],
    coords: [-32.94759, -60.63082],
    fuentes: ['https://rosario.tur.ar/donde-ir/atractivos-particulares/monumento-a-la-bandera-infancias'],
    verified: '2026-12-06',
  },
  {
    slug: 'colon',
    nombre: 'Colón y sus termas',
    partido: 'Colón, Entre Ríos',
    lead: 'Colón, en Entre Ríos, queda a menos de cuatro horas por el puente Zárate-Brazo Largo. Su complejo termal tiene diez piletas de agua a unos 36 grados frente al río Uruguay, cuatro techadas, y la ciudad suma playas de arena y palmares. Es para el finde.',
    km: 324,
    minutos: 227,
    duracion: ['finde', 'finde-largo'],
    agua: 'rio',
    chicos: true,
    actividades: [
      { titulo: 'El complejo termal', texto: 'Diez piletas de agua mesotermal del acuífero Guaraní, cuatro techadas, con sectores pasivos, recreativos y para familias. Se usa todo el año.' },
      { titulo: 'Toboganes', texto: 'El sector acuático con toboganes se habilita en primavera, verano y en julio, y está incluido en la entrada general.' },
      { titulo: 'Playas sobre el río Uruguay', texto: 'Playas de arena y palmares frente al río, a pocas cuadras del complejo, que está dentro de la ciudad.' },
      { titulo: 'Fiesta Nacional de la Artesanía', texto: 'Es el momento de más movimiento del año en Colón: confirmá la fecha antes de ir.' },
    ],
    comer: 'El complejo termal queda dentro de la ciudad, así que se combina fácil con el centro y su oferta gastronómica.',
    llegar: 'En auto por la Panamericana, la ruta 12 y el puente Zárate-Brazo Largo, y después la ruta 14 hacia el norte. Hay micros de larga distancia desde Retiro.',
    tips: ['Jubilados, menores y residentes tienen tarifas especiales: confirmalas en la fuente.', 'Los toboganes no abren todo el año: si vas por ellos, elegí primavera o verano.'],
    coords: [-32.21828, -58.13562],
    fuentes: ['https://www.termasdecolon.com.ar/', 'https://www.canal26.com/turismo/2026/03/02/toboganes-gigantes-y-aguas-termales-el-paraiso-acuatico-frente-al-rio-uruguay-ideal-para-ir-en-familia/'],
    verified: '2026-12-06',
  },
  {
    slug: 'morea',
    nombre: 'Morea y la Fiesta del Lechón',
    partido: 'Nueve de Julio',
    lead: 'Morea es un pueblo rural de unos 350 habitantes en el partido de 9 de Julio, a menos de cuatro horas por la ruta 5. El segundo fin de semana de diciembre hace la Fiesta Provincial del Lechón, con entrada libre, y tiene vieja estación de tren, laguna y balneario.',
    km: 275,
    minutos: 228,
    duracion: ['finde'],
    agua: 'laguna',
    chicos: true,
    actividades: [
      { titulo: 'Fiesta Provincial del Lechón', texto: 'Se hace desde 2009 y, por ley provincial, el segundo fin de semana de diciembre: concurso de lechones, desfile tradicionalista, almuerzo criollo, música y baile, con entrada libre.' },
      { titulo: 'La vieja estación', texto: 'El pueblo nació con el Ferrocarril Midland a principios del siglo XX y conserva su estación y construcciones ferroviarias.' },
      { titulo: 'Laguna Cruz de Guerra', texto: 'Cerca de la laguna se levantó un fortín en 1827, en la época de la frontera.' },
      { titulo: 'Balneario y capilla', texto: 'El Balneario Municipal y la capilla Nuestra Señora de Luján completan la vuelta por el pueblo.' },
    ],
    comer: 'En la fiesta, el lechón es el protagonista: hay concurso y venta de lechones de productores de la zona, y almuerzo criollo el domingo.',
    llegar: 'En auto por el Acceso Oeste y la ruta nacional 5 hasta el partido de 9 de Julio; Morea queda a unos 35 km de la ciudad de 9 de Julio por caminos de acceso.',
    tips: ['Para la fiesta conviene hacer noche: queda a casi cuatro horas.', 'Las calles son de tierra: si llovió, preguntá cómo están los caminos antes de salir.'],
    coords: [-35.4777, -60.53567],
    fuentes: ['https://www.canal26.com/turismo/2026/12/02/tiene-350-habitantes-y-llego-a-recibir-mas-de-6000-visitantes-el-pueblo-bonaerense-que-celebra-la-fiesta-del-lechon-con-entrada-gratis/'],
    verified: '2026-12-06',
  },
  {
    slug: 'la-plata',
    nombre: 'La Plata',
    partido: 'La Plata',
    lead: 'La Plata está a menos de una hora por la autopista y se recorre en un día: la Catedral, el mayor templo neogótico de Sudamérica, el Museo de La Plata con sus dinosaurios, el Paseo del Bosque y la República de los Niños para ir con chicos.',
    km: 58,
    minutos: 46,
    duracion: ['dia'],
    chicos: true,
    actividades: [
      { titulo: 'La Catedral', texto: 'Frente a la plaza Moreno, con sus torres altísimas: el municipio la presenta como el mayor templo neogótico de Sudamérica.' },
      { titulo: 'Museo de La Plata', texto: 'El museo de ciencias naturales de la Universidad, en el Paseo del Bosque: fósiles, esqueletos de dinosaurios y salas de culturas originarias. Tiene visitas guiadas y audioguías.' },
      { titulo: 'Paseo del Bosque y Planetario', texto: 'El gran pulmón verde de la ciudad, con el Planetario y sus funciones astronómicas.' },
      { titulo: 'Casa Curutchet', texto: 'La única obra de Le Corbusier en Sudamérica, parte del circuito de arquitectura de la ciudad.' },
      { titulo: 'República de los Niños', texto: 'Un parque temático con edificios a escala de chicos, un lago y caminos arbolados, en Gonnet.' },
    ],
    comer: 'En el centro hay cervecerías artesanales y el mercado gastronómico Baxar; para un picnic, el Paseo del Bosque.',
    llegar: 'En auto por la Autopista Buenos Aires–La Plata (ruta nacional 1), unos 58 km desde el Obelisco. Sin auto, la línea Roca del tren llega a la ciudad.',
    tips: ['El municipio organiza visitas guiadas gratuitas a pie: mirá el calendario en el sitio de turismo.', 'Si vas con chicos, sumá la República de los Niños a la tarde: queda en Gonnet, a pocos minutos del centro.'],
    coords: [-34.92068, -57.95376],
    lugares: ['la-plata', 'republica-de-los-ninos'],
    fuentes: ['https://turismo.laplata.gob.ar/circuitos-impredibles.html', 'https://www.museo.fcnym.unlp.edu.ar/'],
    verified: '2026-12-06',
  },
  {
    slug: 'san-isidro',
    nombre: 'San Isidro y su casco histórico',
    partido: 'San Isidro',
    lead: 'San Isidro es la escapada más corta: a 25 minutos, tiene un casco histórico sobre la barranca con la Catedral neogótica, el Museo Pueyrredón, Villa Ocampo y una ribera para caminar o pedalear junto al río. Sirve para una tarde o un día entero.',
    km: 27,
    minutos: 25,
    duracion: ['dia'],
    agua: 'rio',
    chicos: true,
    actividades: [
      { titulo: 'Catedral y plaza Mitre', texto: 'La Catedral, neogótica y de 1898, mira a la plaza Mitre, que está armada en dos niveles sobre la barranca.' },
      { titulo: 'Museo Pueyrredón', texto: 'La antigua casona de Juan Martín de Pueyrredón: se recorre por dentro y tiene jardines con vista al río.' },
      { titulo: 'Villa Ocampo', texto: 'La casa que fue de la escritora Victoria Ocampo, hoy de la UNESCO, sobre la barranca de Béccar.' },
      { titulo: 'La ribera', texto: 'El Espigón Pacheco, los Parques de la Ribera y la reserva Ribera Norte, para caminar o andar en bici junto al río.' },
      { titulo: 'Tren de la Costa', texto: 'Une las estaciones de la ribera: el municipio propone combinarlo con caminatas por el circuito "De cara al río".' },
    ],
    comer: 'Alrededor del casco histórico y la ribera hay cafés y restaurantes; los parques del río sirven para un picnic.',
    llegar: 'En auto por la avenida del Libertador o por la Panamericana (ruta 9), unos 27 km desde el Obelisco. En la ribera, el Tren de la Costa une las estaciones.',
    tips: ['El municipio hace una visita guiada gratuita al casco histórico una vez por mes: la fecha está en su sitio de turismo.', 'La vista desde el Espigón Pacheco es de las mejores del río: andá al atardecer.'],
    coords: [-34.47398, -58.52649],
    lugares: ['san-isidro', 'villa-ocampo'],
    fuentes: ['https://www.sanisidro.gob.ar/san-isidro/turismo/circuitos-turisticos'],
    verified: '2026-12-06',
  },
  {
    slug: 'escobar',
    nombre: 'Escobar: Temaikèn y el Jardín Japonés',
    partido: 'Escobar',
    lead: 'Belén de Escobar queda a 40 minutos por la Panamericana y es un día redondo con chicos: el bioparque Temaikèn, con acuario y uno de los aviarios más grandes de Sudamérica, y el Jardín Japonés, con puentes, lagos y carpas. En octubre se suma la Fiesta Nacional de la Flor.',
    km: 54,
    minutos: 40,
    duracion: ['dia'],
    chicos: true,
    actividades: [
      { titulo: 'Bioparque Temaikèn', texto: 'Sobre la ruta 25, a un kilómetro de la Panamericana: zonas como La vida en el agua, El lugar de las aves y La chacra, más el acuario. Conviene comprar la entrada en su sitio.' },
      { titulo: 'Jardín Japonés', texto: 'En Alberdi y Spadaccini: puentes, lagos con carpas y el jardín oriental que el municipio llama el más lindo del norte del conurbano.' },
      { titulo: 'Fiesta Nacional de la Flor', texto: 'La muestra de floricultura más importante de América Latina, en el Predio Floral. La edición 2026 fue en octubre.' },
      { titulo: 'Mercado del Paraná', texto: 'Un paseo de compras junto al río, en el partido de Escobar.' },
    ],
    comer: 'Temaikèn tiene dónde comer adentro; en el centro de Belén de Escobar hay opciones alrededor de la plaza.',
    llegar: 'En auto por la Panamericana (ruta 9, ramal Escobar) y después la ruta provincial 25, unos 54 km desde el Obelisco.',
    tips: ['Temaikèn lleva medio día largo: dejá el Jardín Japonés para después.', 'La fecha de la Fiesta Nacional de la Flor cambia cada año: mirala en la agenda del municipio.'],
    coords: [-34.34532, -58.79507],
    lugares: ['temaiken'],
    fuentes: ['https://www.escobar.gob.ar/agenda/', 'https://www.temaiken.org.ar/'],
    verified: '2026-12-06',
  },
  {
    slug: 'monte',
    nombre: 'San Miguel del Monte y su laguna',
    partido: 'Monte',
    lead: 'San Miguel del Monte gira alrededor de su laguna de 686 hectáreas, a una hora y media de la Ciudad: costanera para mate y bici, pesca de pejerrey, kayak y vela, y un pueblo con historia, como el Rancho de Rosas. Sirve para el día o el finde.',
    km: 112,
    minutos: 85,
    duracion: ['dia', 'finde'],
    agua: 'laguna',
    chicos: true,
    actividades: [
      { titulo: 'La vuelta a la laguna', texto: 'El circuito completo alrededor de la Laguna de Monte es de 10,6 km: se hace en bici o caminando.' },
      { titulo: 'Pesca', texto: 'En la laguna hay pejerrey, carpa y tararira, según el municipio.' },
      { titulo: 'Deportes en el agua', texto: 'Paseos en lancha, kayak, windsurf y vela en la laguna, que tiene poca profundidad (2,30 metros como máximo).' },
      { titulo: 'Rancho de Rosas', texto: 'Un rancho de adobe y paja de 1817, patrimonio histórico nacional, en el pueblo.' },
      { titulo: 'Cristo de la Esperanza', texto: 'Una escultura de siete metros tallada en madera, uno de los imperdibles que lista el municipio.' },
    ],
    comer: 'Lo clásico es el pescado de laguna y el asado en la costanera; en el centro hay parrillas y confiterías.',
    llegar: 'En auto por la ruta nacional 3 y después la ruta 205, unos 112 km desde el Obelisco.',
    tips: ['La costanera se llena los fines de semana de sol: llegá temprano si querés lugar cerca del agua.', 'En diciembre el pueblo hace la Fiesta del Día Nacional del Gaucho: mirá la fecha en el sitio del municipio.'],
    coords: [-35.44102, -58.80352],
    fuentes: ['https://monte.gob.ar/turismo/portfolio/laguna-de-monte/', 'https://www.monte.gob.ar/turismo', 'https://www.minutouno.com/lifestyle/escapadas-buenos-aires-el-pueblo-pocas-horas-la-ciudad-una-laguna-espectacular-n6202527'],
    verified: '2026-12-06',
  },
  {
    slug: 'mercedes',
    nombre: 'Mercedes y la Pulpería de Cacho',
    partido: 'Mercedes',
    lead: 'Mercedes, la Perla del Oeste, queda a una hora y media: tiene la Pulpería de Cacho Di Catarina, abierta desde 1830 junto al río Luján, una catedral neogótica, el Parque Independencia de 55 hectáreas y el salame quintero. A pocos kilómetros está Tomás Jofré.',
    km: 109,
    minutos: 90,
    duracion: ['dia'],
    agua: 'rio',
    chicos: true,
    actividades: [
      { titulo: 'Pulpería de Cacho Di Catarina', texto: 'Una pulpería de 1830 en las afueras, junto al río Luján, declarada patrimonio histórico municipal: comida de campo y mucha historia.' },
      { titulo: 'Catedral y plaza San Martín', texto: 'La Catedral Basílica Nuestra Señora de las Mercedes, neogótica, frente a la plaza San Martín, donde nació la ciudad en 1752.' },
      { titulo: 'Parque Municipal Independencia', texto: '55 hectáreas junto al río Luján, con un puente sobre el río: ideal para un picnic.' },
      { titulo: 'Casco histórico y museos', texto: 'El casco histórico tiene tres museos municipales; cerca está la Reserva Natural Arroyo Balta.' },
    ],
    comer: 'La pulpería de Cacho es el plan de comida de campo; además, el salame quintero mercedino, que tiene su fiesta nacional en septiembre.',
    llegar: 'En auto por el Acceso Oeste y después la ruta 5, unos 109 km desde el Obelisco.',
    tips: ['Combinala con Tomás Jofré, el polo gastronómico de campo del mismo partido, a pocos kilómetros.', 'En diciembre se hace la Fiesta Nacional del Durazno: confirmá la fecha en el sitio de turismo de Mercedes.'],
    coords: [-34.65067, -59.43172],
    fuentes: ['https://nw.mercedes.gob.ar/turismo', 'https://www.canal26.com/turismo/2026/09/06/a-solo-una-hora-de-buenos-aires-el-destino-con-pulperias-sabores-de-campo-y-rincones-historicos-que-tenes-que-visitar/', 'https://www.canal26.com/historia/2026/10/31/una-pulperia-nacio-a-orillas-del-rio-lujan-en-1830-casi-200-anos-despues-todavia-conserva-sus-secretos/'],
    verified: '2026-12-06',
  },
  {
    slug: 'baradero',
    nombre: 'Baradero',
    partido: 'Baradero',
    lead: 'Baradero, fundado en 1615 y uno de los pueblos más antiguos de la provincia, queda a una hora y cuarenta por la Panamericana: río para pescar y caminar, el Paseo del Cristo con mirador, la reserva Parque del Este y productos caseros en el Mercado Raíz.',
    km: 150,
    minutos: 101,
    duracion: ['dia', 'finde'],
    agua: 'rio',
    chicos: true,
    actividades: [
      { titulo: 'Paseo del Cristo y mirador', texto: 'Un paseo con mirador elevado sobre la ruta provincial 41, uno de los atractivos que destaca el municipio.' },
      { titulo: 'Reserva Parque del Este', texto: 'Una reserva natural urbana de unas 36 hectáreas para caminar y mirar aves.' },
      { titulo: 'El río', texto: 'La costa tiene zonas de pesca, paradores y playas tranquilas.' },
      { titulo: 'Paseo del Puerto y Mercado Raíz', texto: 'Productos frescos y caseros con vista al río.' },
      { titulo: 'Historia', texto: 'El pueblo nació en 1615 como reducción de chanás y mbeguás; en 1856 llegaron diez familias suizas que fundaron la colonia.' },
    ],
    comer: 'Productos caseros en el Mercado Raíz y pescado de río en los paradores de la costa.',
    llegar: 'En auto por la Panamericana (ruta 9) casi todo el camino, unos 150 km desde el Obelisco. Sin auto, el tren de la línea Mitre que va de Retiro a Rosario para en Baradero.',
    tips: ['Andá al Paseo del Cristo al atardecer: la vista desde el mirador es la mejor del pueblo.', 'Sirve como parada de un finde con San Pedro, que queda más al norte por la misma ruta.'],
    coords: [-33.81205, -59.50518],
    fuentes: ['https://turismo.baradero.gob.ar/atractivos/historia/', 'https://turismo.baradero.gob.ar/atractivos/naturaleza/', 'https://www.canal26.com/turismo/2026/04/07/el-pueblito-perfecto-para-una-escapada-tranquila-y-cercana-que-combina-cultura-paisajes-y-gastronomia-regional/'],
    verified: '2026-12-06',
  },
  {
    slug: 'punta-indio',
    nombre: 'Punta Indio y el Parque Costero del Sur',
    partido: 'Punta Indio',
    lead: 'Punta Indio es playa de río a dos horas de la Ciudad, dentro del Parque Costero del Sur, Reserva de Biosfera de la UNESCO: playas tranquilas como El Pericón, más de 200 especies de aves, kayak, kitesurf y pesca. Para el día o para desconectar un finde.',
    km: 143,
    minutos: 118,
    duracion: ['dia', 'finde'],
    agua: 'rio',
    chicos: true,
    actividades: [
      { titulo: 'Las playas', texto: 'El Pericón, la principal, con guardavidas y parador; La Escondida, más agreste; y El Sarandí, con camping municipal.' },
      { titulo: 'Sendero del Arroyo Villoldo', texto: 'Un sendero de interpretación por el bosque de talas y los humedales de la reserva.' },
      { titulo: 'Avistaje de aves', texto: 'Hay más de 200 especies registradas, entre ellas el cardenal amarillo, en peligro de extinción.' },
      { titulo: 'Agua y aventura', texto: 'Kayak, kitesurf, pesca deportiva y cabalgatas junto al Río de la Plata.' },
      { titulo: 'Las ruinas del Hotel Argentino', texto: 'Los restos de un hotel con casino de los años treinta, que las sudestadas fueron comiendo.' },
    ],
    comer: 'Hay pocos lugares y en temporada se llenan: llevá provisiones para la playa y el picnic.',
    llegar: 'En auto por la Autopista Buenos Aires–La Plata y después la ruta provincial 11, unos 143 km desde el Obelisco; el último tramo hasta la costa es de tierra.',
    tips: ['Casi no hay señal de celular: bajá el mapa antes de salir.', 'Las aves se ven mejor temprano: llevá binoculares, repelente y agua.'],
    coords: [-35.27512, -57.23102],
    fuentes: ['https://www.infobae.com/sociedad/2026/03/18/el-pueblo-bonaerense-ideal-para-visitar-el-fin-de-semana-largo-de-marzo-2026/', 'https://www.canal26.com/turismo/2026/03/14/a-menos-de-3-horas-de-caba-el-pueblo-playero-que-destaca-por-sus-costas-tranquilas-y-su-reserva-reconocida-por-la-unesco/'],
    verified: '2026-12-06',
  },
  {
    slug: 'victoria',
    nombre: 'Victoria, la ciudad de las siete colinas',
    partido: 'Victoria, Entre Ríos',
    lead: 'Victoria, en Entre Ríos, queda a unas tres horas y media cruzando el puente Rosario-Victoria: termas, casino frente al río, la Abadía del Niño Dios con productos de los monjes, un casco histórico de calles adoquinadas y paseos por las islas del Paraná. Es para el finde.',
    km: 335,
    minutos: 219,
    duracion: ['finde', 'finde-largo'],
    agua: 'rio',
    chicos: false,
    actividades: [
      { titulo: 'Abadía del Niño Dios', texto: 'Un monasterio benedictino con visitas guiadas y venta de productos artesanales que hacen los monjes.' },
      { titulo: 'Termas Victoria del Agua', texto: 'Parque termal con piletas cubiertas y al aire libre, sauna y spa.' },
      { titulo: 'Islas del Paraná', texto: 'Paseos náuticos y excursiones guiadas por el delta para ver aves.' },
      { titulo: 'Cerro de la Matanza', texto: 'Uno de los puntos más altos de la ciudad, con vista al Paraná y al puente Rosario-Victoria. Lindo para un picnic.' },
      { titulo: 'Casco histórico', texto: 'Calles adoquinadas, arquitectura tradicional y el Museo de la Ciudad.' },
    ],
    comer: 'Quesos artesanales, dulces y miel de la zona, y empanadas de pescado de río, como boga o dorado.',
    llegar: 'En auto por la Panamericana (ruta 9) hasta Rosario y después el puente Rosario-Victoria, unos 335 km desde el Obelisco.',
    tips: ['Es para dormir al menos una noche: el viaje de ida ya lleva más de tres horas.', 'Las islas se recorren con excursiones guiadas: consultá en la oficina de turismo de la ciudad.'],
    coords: [-32.87496, -60.33867],
    fuentes: ['https://www.canal26.com/turismo/2026/01/14/la-ciudad-de-las-siete-colinas-el-encantador-destino-con-termas-casino-y-naturaleza-ideal-para-la-tercera-edad/'],
    verified: '2026-12-06',
  },
  {
    slug: 'dolores',
    nombre: 'Dolores',
    partido: 'Dolores',
    lead: 'Dolores, a unas 2 h 30 min por la Autovía 2, es una escapada de finde con termas: el Parque Termal tiene piletas de agua termal dulce y salada, y el pueblo suma historia de los Libres del Sur, el Teatro Unione y un parque con lago. Sirve para el día largo o una noche.',
    km: 217,
    minutos: 153,
    duracion: ['finde'],
    chicos: true,
    actividades: [
      { titulo: 'Parque Termal Dolores', texto: 'Un predio de 44 hectáreas con piletas de agua termal dulce y salada, algunas con cúpula vidriada, y una pileta recreativa. Según el municipio abre viernes, sábados, domingos y feriados: confirmalo antes de ir.' },
      { titulo: 'Museo Provincial Libres del Sur', texto: 'En el ingreso a la ciudad, sobre la Autovía 2: un edificio de estilo colonial con sectores de historia, ciencias naturales, y agropecuario y carruajes.' },
      { titulo: 'Parque Libres del Sur', texto: 'Recreo con lago artificial, pista aeróbica, paseo de la Virgen de los Dolores y un anfiteatro para 2000 personas.' },
      { titulo: 'Teatro Unione y casco histórico', texto: 'Un teatro lírico italiano construido entre 1876 y 1913, la Plaza Castelli y el Monumento a los Libres del Sud, de 1859.' },
    ],
    comer: 'En 2026 el pueblo estrenó la Fiesta del Asado Peñero en el Parque Termal, con asado y peñas: Dolores se define como ciudad de asados y amigos. En el predio termal también hay parrilla y patio de comidas.',
    llegar: 'En auto por la Autovía 2, la misma ruta que sigue a la costa: Dolores queda unos 210 km de Capital, según el municipio.',
    tips: ['El parque termal no abre todos los días: consultá a la Secretaría de Turismo (02245 441925) antes de salir.', 'Para recorridos guiados del Museo o el Teatro, el municipio da teléfonos en su página de turismo.'],
    coords: [-36.31536, -57.67554],
    fuentes: ['https://dolores.gob.ar/turismo-dolores/', 'https://dolores.gob.ar/lugares-para-visitar-en-dolores/termal-dolores/', 'https://dolores.gob.ar/turismo/'],
    verified: '2026-12-08',
  },
  {
    slug: 'zarate',
    nombre: 'Zárate y la Isla Botija',
    partido: 'Zárate',
    lead: 'Zárate, a 90 km y poco más de una hora por la Panamericana, es una escapada de día frente al Paraná de las Palmas: costanera de varios kilómetros para caminar, andar en bici y pescar, el puente Mitre, el centro de la Cuna del Tango y la Isla Botija para cruzar a un asado o al kayak.',
    km: 90,
    minutos: 67,
    duracion: ['dia'],
    agua: 'rio',
    chicos: true,
    actividades: [
      { titulo: 'Costanera sur', texto: 'Kilómetros de veredas para caminar, andar en bici o tomar mate frente al río, con juegos para chicos, sectores de pesca y un anfiteatro donde suele haber espectáculos gratuitos.' },
      { titulo: 'Puente General Bartolomé Mitre', texto: 'El ícono de la ciudad sobre el Paraná de las Palmas; se ve cómodo desde la orilla.' },
      { titulo: 'Isla Botija', texto: 'Se cruza desde la ciudad: campings y espacios verdes para pasar el día, hacer un asado, alquilar kayak y mirar aves. Confirmá el cruce y los prestadores antes de ir.' },
      { titulo: 'Plaza Mitre, Quinta Jovita y Museo Histórico', texto: 'Un recorrido por el centro y su pasado tanguero; el municipio también organiza salidas de turismo cultural en la ciudad.' },
    ],
    comer: 'Pescado de río, parrillas y cervecerías artesanales, sobre todo en la zona del bajo y la costanera.',
    llegar: 'En auto por la Panamericana (ramal Campana, ruta 9) y, pasando Campana, unos 10 km hasta el acceso por la Av. Lavalle. Sin auto, colectivo de la línea 194 desde Once y Plaza Italia hasta la terminal, según C5N.',
    tips: ['Es una escapada de día: salí temprano y volvé antes del tránsito del domingo a la tarde.', 'Para la Isla Botija, consultá en el municipio cómo se cruza y si el camping está abierto.'],
    coords: [-34.09547, -59.02451],
    fuentes: ['https://www.zarate.gob.ar/turismo', 'https://www.c5n.com/lifestyle/la-escapada-cerca-buenos-aires-pasear-la-costanera-o-una-isla-n231478'],
    verified: '2026-12-09',
  },
  {
    slug: 'ranchos',
    nombre: 'Ranchos y su laguna',
    partido: 'General Paz',
    lead: 'Ranchos, a 129 km y menos de dos horas, es un pueblo tranquilo de la pampa con una laguna para caminar, tomar mate y mirar aves, y un fortín del siglo XVIII a la orilla. Sirve para un día sin apuro o un finde en enero, con la Fiesta de los Fortines.',
    km: 129,
    minutos: 103,
    duracion: ['dia', 'finde'],
    agua: 'laguna',
    chicos: true,
    actividades: [
      { titulo: 'La laguna de Ranchos', texto: 'El atractivo principal: caminar alrededor, hacer picnic, tomar mates en la orilla y mirar aves. Se achicó con los años, así que luce más en épocas de lluvia.' },
      { titulo: 'Fuerte Nuestra Señora del Pilar de los Ranchos', texto: 'Una construcción histórica a orillas de la laguna que custodiaba los límites coloniales y hoy se puede visitar para conocer la historia.' },
      { titulo: 'Iglesia del Pilar', texto: 'Según las notas, una de las iglesias más antiguas de la provincia, en el centro del pueblo.' },
      { titulo: 'Fiesta de los Fortines', texto: 'En la segunda quincena de enero, con música y comida en la calle principal. También se festeja el Día de la Virgen del Pilar, el 12 de octubre.' },
    ],
    comer: 'Hay un restaurante dentro del Centro de Educación Física, Deportes y Recreación de General Paz con parrilla, pastas y postres clásicos, según Canal 26. Para un picnic en la laguna, llevá lo tuyo.',
    llegar: 'En auto, según Canal 26: Autopista 25 de Mayo, Ruta 1 hasta Berazategui, RP 2, luego Ruta 215 hasta Coronel Brandsen y Ruta 29 hasta el cartel de entrada al pueblo.',
    tips: ['Confirmá en el municipio las fechas de la Fiesta de los Fortines antes de armar el viaje.', 'Es un plan de ritmo lento: sirve para combinar con Brandsen en la ida o la vuelta.'],
    coords: [-35.51601, -58.3188],
    fuentes: ['https://www.canal26.com/turismo/2026/03/25/bueno-bonito-y-barato-el-pueblito-con-laguna-y-almuerzos-economicos-que-esta-a-2-horas-de-caba/', 'https://www.canal26.com/turismo/2026/08/10/tiene-una-laguna-espacios-verdes-y-mucha-tranquilidad-el-pueblo-perfecto-para-visitar-un-fin-de-semana-a-poco-mas-de-1-hora-de-caba/'],
    verified: '2026-12-10',
  },
  {
    slug: 'magdalena',
    nombre: 'Magdalena y la costa del Río de la Plata',
    partido: 'Magdalena',
    lead: 'Magdalena, a 104 km y poco más de una hora y cuarto, tiene balnearios sobre el Río de la Plata y, en el partido, el Parque Costero del Sur: unas 25.000 hectáreas con más de 200 especies de aves. Sirve para el día o para un finde de naturaleza.',
    km: 104,
    minutos: 85,
    duracion: ['dia', 'finde'],
    agua: 'rio',
    chicos: true,
    actividades: [
      { titulo: 'Parque Costero del Sur', texto: 'Unas 25.000 hectáreas y 70 km de costa entre Magdalena y Punta Indio, con playas de arena y barro, barrancas, pastizales y bosques de tala. El cardenal amarillo, en peligro de extinción, es uno de sus emblemas.' },
      { titulo: 'Sendero Arroyo Villoldo', texto: 'Un sendero de interpretación de 1.100 metros, ampliable hasta 6.000, con túneles de vegetación para observar y fotografiar aves.' },
      { titulo: 'Agua y aire libre', texto: 'Kayak, kitesurf, pesca deportiva, bicicleta y cabalgatas por los bosques de tala.' },
      { titulo: 'Ruinas del Hotel Argentino', texto: 'Los restos de un centro turístico de élite de los años 30, junto a esculturas de Luis Lofeudo en homenaje a culturas originarias.' },
    ],
    comer: 'Restaurantes y bodegones familiares de cocina tradicional, según Infobae.',
    llegar: 'En auto, rumbo a La Plata y de ahí hacia Magdalena. Para el Parque Costero del Sur, según Infobae: Autopista Buenos Aires-La Plata hasta el km 48, Ruta 36 hacia Verónica y unos 5 km de tierra (unas dos horas y media). Sin auto: tren Roca a La Plata y de ahí el Expreso La Plata hasta Verónica.',
    tips: ['En el parque casi no hay señal de celular y las calles son de tierra: armá el recorrido antes de salir.', 'Pasá el día entero en el parque: es un plan de naturaleza, no de ciudad.'],
    coords: [-35.08064, -57.51775],
    fuentes: ['https://www.infobae.com/sociedad/2026/10/02/tiene-25000-hectareas-alberga-a-200-especies-de-aves-y-playas-de-arena-y-barro-como-es-el-parque-costero-de-buenos-aires-reconocido-por-la-unesco/'],
    verified: '2026-12-10',
  },
  {
    slug: 'roque-perez',
    nombre: 'Roque Pérez y los almacenes de campo',
    partido: 'Roque Pérez',
    lead: 'Roque Pérez, a unos 135 km y menos de dos horas por la ruta 205, es el plan para comer sin apuro en almacenes de campo históricos, ver el cine rural de La Paz Chica y recorrer el pueblo donde nació Perón. Va bien para un día de fin de semana.',
    km: 138,
    minutos: 105,
    duracion: ['dia', 'finde'],
    chicos: true,
    actividades: [
      { titulo: 'Almacenes de campo', texto: 'Antiguos almacenes de ramos generales convertidos en comedores, como La Paz, abierto desde 1859. Algunos abren solo los fines de semana.' },
      { titulo: 'Cine Club Colón', texto: 'En La Paz Chica, según La Nación, es el único cine rural en funcionamiento de la provincia y abre sábados, domingos y feriados.' },
      { titulo: 'Casa Natal de Perón', texto: 'En Roque Pérez, junto al Predio del Bicentenario (la antigua estación) y el Centro de Interpretación Histórica.' },
      { titulo: 'Noche de los Almacenes', texto: 'Evento de principios de enero en La Paz Chica que, según Canal 26, convoca a miles de personas.' },
    ],
    comer: 'Empanadas criollas, asado a fuego lento, guisos, pastas amasadas a mano, fiambres regionales y postres caseros en los almacenes, según Canal 26 y La Nación.',
    llegar: 'En auto por la Autopista Ricchieri, la Autopista Ezeiza-Cañuelas y la ruta 205; pasado Roque Pérez, un camino de tierra de unos 7 km une los parajes, según La Nación.',
    tips: ['Los almacenes suelen abrir los fines de semana: confirmá cuál está abierto antes de ir.', 'Si vas en enero, confirmá la fecha de la Noche de los Almacenes.'],
    coords: [-35.39644, -59.33121],
    fuentes: ['https://www.canal26.com/turismo/2026/03/14/el-pueblo-bonaerense-que-se-volvio-una-joya-gastronomica-y-sorprende-a-todos-donde-queda-y-que-tiene-de-especial/', 'https://www.lanacion.com.ar/salud/descanso/a-1-hora-de-capital-federal-el-pueblo-que-conserva-antiguos-almacenes-de-campo-y-la-mejor-comida-nid03082026/'],
    verified: '2026-12-11',
  },
];

export const escapadaBySlug = (slug: string) => ESCAPADAS.find((e) => e.slug === slug);

/** Ordenadas de la más cerca a la más lejos. */
export const escapadasPorDistancia = () => [...ESCAPADAS].sort((a, b) => a.minutos - b.minutos);

/** Preguntas de cada escapada (para la página y el FAQPage): respuestas cortas y con datos. */
export function escapadaFaq(e: Escapada): { q: string; a: string }[] {
  const dur = e.duracion.map((d) => DURACION_LABEL[d].toLowerCase()).join(', ');
  return [
    { q: `¿A cuánto está ${e.nombre} de Buenos Aires?`, a: `A unos ${e.km} km del Obelisco por ruta: alrededor de ${tiempoLabel(e.minutos)} en auto sin tránsito. ${e.llegar}` },
    { q: `¿Qué hacer en ${e.nombre}?`, a: `${e.actividades.map((a) => a.titulo).join(', ')}. ${e.actividades[0]!.texto}` },
    { q: `¿Conviene ir en el día o quedarse?`, a: `Funciona ${dur}. ${e.tips[0]}` },
  ];
}
