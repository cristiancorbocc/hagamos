// Lugares para ir cuando quieras: complementan la agenda, que solo tiene lo que tiene fecha.
// Regla editorial: solo lugares conocidos y estables, con datos que no cambian (qué es y en qué barrio queda).
// Nunca horarios ni precios: cambian seguido. “gratis” solo para espacios públicos abiertos (plazas, parques, calles).
// Escrito por Claude el 2026-11-30 a partir de conocimiento general; ver DECISIONS.md.
import type { Zone } from '../events/zones';

export * from './paths';

export type PlaceZone = Zone | 'Escapadas';

export const PLACE_ZONES: readonly PlaceZone[] = ['Centro', 'Palermo y Chacarita', 'Norte', 'Sur', 'Oeste', 'Escapadas'];

export type PlaceKind =
  | 'Museo'
  | 'Parque'
  | 'Paseo'
  | 'Feria y mercado'
  | 'Cultura'
  | 'Café y bar'
  | 'Mirador'
  | 'Bar notable'
  | 'Coctelería'
  | 'Restaurante'
  | 'Milonga'
  | 'Música en vivo'
  | 'Experiencia'
  | 'Parque temático'
  | 'Parrilla'
  | 'Bodegón'
  | 'Pizzería'
  | 'Heladería'
  | 'Café de especialidad'
  | 'Terraza'
  | 'Cervecería'
  | 'Stand-up'
  | 'Peña'
  | 'Boliche'
  | 'Juegos'
  | 'Deporte y aventura'
  | 'Clases';

/** Lugares que abren y cierran seguido (comer, beber, salir): se publican con fuente y fecha de verificación, y se
 * vuelven a verificar todos los meses (si no, salen). */
export const VOLATILE_KINDS: readonly PlaceKind[] = ['Bar notable', 'Coctelería', 'Restaurante', 'Milonga', 'Música en vivo', 'Experiencia', 'Parque temático', 'Parrilla', 'Bodegón', 'Pizzería', 'Heladería', 'Café de especialidad', 'Terraza', 'Cervecería', 'Stand-up', 'Peña', 'Boliche', 'Juegos', 'Deporte y aventura', 'Clases'];
/** Para filtrar: qué tipo de salida es cada lugar (dueño, 04/12/2026: comer, noche, actividades, cultura). */
export type PlaceGroup = 'comer' | 'noche' | 'cultura' | 'aire-libre' | 'actividades';

export const PLACE_GROUPS: readonly { id: PlaceGroup; label: string }[] = [
  { id: 'comer', label: 'Comer' },
  { id: 'noche', label: 'Salir de noche' },
  { id: 'cultura', label: 'Cultura' },
  { id: 'aire-libre', label: 'Al aire libre' },
  { id: 'actividades', label: 'Actividades' },
];

const GROUP_OF: Record<PlaceKind, PlaceGroup> = {
  Museo: 'cultura',
  Cultura: 'cultura',
  Mirador: 'cultura',
  Parque: 'aire-libre',
  Paseo: 'aire-libre',
  'Feria y mercado': 'aire-libre',
  'Café y bar': 'comer',
  Restaurante: 'comer',
  Parrilla: 'comer',
  Bodegón: 'comer',
  Pizzería: 'comer',
  Heladería: 'comer',
  'Café de especialidad': 'comer',
  'Bar notable': 'noche',
  Coctelería: 'noche',
  Cervecería: 'noche',
  Terraza: 'noche',
  'Música en vivo': 'noche',
  Milonga: 'noche',
  Peña: 'noche',
  Boliche: 'noche',
  'Stand-up': 'noche',
  Experiencia: 'actividades',
  'Parque temático': 'actividades',
  Juegos: 'actividades',
  'Deporte y aventura': 'actividades',
  Clases: 'actividades',
};

export const groupOf = (k: PlaceKind): PlaceGroup => GROUP_OF[k];

/** Filtro de tipo de las páginas de lugares y del mapa (“Con chicos” y “Gratis” son atajos). */
export type PlaceFilter = PlaceGroup | 'chicos' | 'gratis' | 'all';

export const PLACE_FILTER_IDS: readonly PlaceFilter[] = [...PLACE_GROUPS.map((g) => g.id), 'chicos', 'gratis'];

export const matchesFilter = (p: Place, f: PlaceFilter): boolean =>
  f === 'all' ? true : f === 'chicos' ? !!p.kids : f === 'gratis' ? !!p.free : GROUP_OF[p.kind] === f;

/** Lee ?tipo= de la URL (solo valores conocidos). */
export function filterFromQuery(search: string): PlaceFilter {
  const t = new URLSearchParams(search).get('tipo');
  return PLACE_FILTER_IDS.find((x) => x === t) ?? 'all';
}

/** Días que vale una verificación de un lugar volátil. */
export const PLACE_VERIFY_DAYS = 45;

export interface Place {
  id: string;
  name: string;
  /** Barrio (o localidad, en escapadas). */
  barrio: string;
  zone: PlaceZone;
  kind: PlaceKind;
  /** Una frase: qué es y por qué vale la pena. */
  why: string;
  /** Espacio público abierto, sin entrada. */
  free?: boolean;
  /** Pensado también para ir con chicos. */
  kids?: boolean;
  /** Para buscarlo en el mapa (si el nombre solo no alcanza). */
  mapQuery?: string;
  /** false si todavía no tiene foto con licencia libre (la tarjeta se muestra sin foto). */
  photo?: false;
  /** La foto muestra la actividad, no el lugar exacto: se marca “Foto ilustrativa”. */
  photoIllustrative?: true;
  /** Fecha en que se verificó que existe y está abierto (AAAA-MM-DD; la fuente está en details.ts). Obligatorio en los volátiles. */
  verified?: string;
}


export const PLACES: readonly Place[] = [
  // ---------- Centro ----------
  { id: 'plaza-de-mayo', name: 'Plaza de Mayo y Casa Rosada', barrio: 'Monserrat', zone: 'Centro', kind: 'Paseo', why: 'El corazón histórico del país: el Cabildo, la Catedral y la Casa Rosada alrededor de una misma plaza.', free: true },
  { id: 'teatro-colon', name: 'Teatro Colón', barrio: 'San Nicolás', zone: 'Centro', kind: 'Cultura', why: 'Una de las grandes salas líricas del mundo. Además de las funciones, tiene visitas guiadas.' },
  { id: 'palacio-barolo', name: 'Palacio Barolo', barrio: 'Balvanera', zone: 'Centro', kind: 'Mirador', why: 'Edificio inspirado en la Divina Comedia, con visitas guiadas y vista a la Avenida de Mayo desde lo alto.' },
  { id: 'reserva-costanera-sur', name: 'Reserva Ecológica Costanera Sur', barrio: 'Puerto Madero', zone: 'Centro', kind: 'Parque', why: 'Senderos entre lagunas y pastizales junto al río, a pocas cuadras de los rascacielos.', free: true, kids: true },
  { id: 'puerto-madero', name: 'Diques de Puerto Madero y Puente de la Mujer', barrio: 'Puerto Madero', zone: 'Centro', kind: 'Paseo', why: 'Caminata junto al agua entre docks de ladrillo reciclados, ideal al atardecer.', free: true },
  { id: 'manzana-de-las-luces', name: 'Manzana de las Luces', barrio: 'Monserrat', zone: 'Centro', kind: 'Museo', why: 'Conjunto de edificios coloniales con túneles históricos y visitas guiadas.' },
  { id: 'cafe-tortoni', name: 'Café Tortoni', barrio: 'Monserrat', zone: 'Centro', kind: 'Café y bar', why: 'El café notable más famoso de la ciudad, sobre la Avenida de Mayo.', verified: '2026-12-05' },
  { id: 'plaza-san-martin', name: 'Plaza San Martín', barrio: 'Retiro', zone: 'Centro', kind: 'Parque', why: 'Barrancas con árboles enormes y palacios alrededor; un respiro en pleno centro.', free: true },
  { id: 'museo-casa-gardel', name: 'Museo Casa Carlos Gardel', barrio: 'Balvanera', zone: 'Centro', kind: 'Museo', why: 'La casa donde vivió Gardel, en el barrio del Abasto, entre fileteados y tango.' },
  { id: 'konex', name: 'Ciudad Cultural Konex', barrio: 'Balvanera', zone: 'Centro', kind: 'Cultura', why: 'Ex fábrica convertida en centro cultural; ahí toca La Bomba de Tiempo.' },

  // ---------- Palermo y Chacarita ----------
  { id: 'jardin-japones', name: 'Jardín Japonés', barrio: 'Palermo', zone: 'Palermo y Chacarita', kind: 'Parque', why: 'Estanques con carpas, puentes y un paseo tranquilo en medio de los bosques de Palermo.', kids: true },
  { id: 'rosedal', name: 'Rosedal y Bosques de Palermo', barrio: 'Palermo', zone: 'Palermo y Chacarita', kind: 'Parque', why: 'Lagos, botes, miles de rosas y el parque más grande para pasar la tarde al aire libre.', free: true, kids: true, mapQuery: 'Rosedal de Palermo' },
  { id: 'planetario', name: 'Planetario Galileo Galilei', barrio: 'Palermo', zone: 'Palermo y Chacarita', kind: 'Museo', why: 'El edificio con forma de nave espacial, con funciones en la cúpula para grandes y chicos.', kids: true },
  { id: 'malba', name: 'MALBA', barrio: 'Palermo', zone: 'Palermo y Chacarita', kind: 'Museo', why: 'Museo de arte latinoamericano moderno y contemporáneo, con cine propio.', mapQuery: 'MALBA Museo de Arte Latinoamericano de Buenos Aires' },
  { id: 'jardin-botanico', name: 'Jardín Botánico Carlos Thays', barrio: 'Palermo', zone: 'Palermo y Chacarita', kind: 'Parque', why: 'Miles de especies de plantas, invernaderos y senderos a la sombra.', free: true, kids: true },
  { id: 'palermo-soho', name: 'Plaza Serrano y Palermo Soho', barrio: 'Palermo', zone: 'Palermo y Chacarita', kind: 'Paseo', why: 'Calles empedradas con diseño, bares y murales para caminar sin rumbo.', free: true, mapQuery: 'Plaza Serrano, Palermo' },
  { id: 'cementerio-chacarita', name: 'Cementerio de la Chacarita', barrio: 'Chacarita', zone: 'Palermo y Chacarita', kind: 'Paseo', why: 'El cementerio más grande de la ciudad, donde descansa Gardel; patrimonio y silencio.', verified: '2026-12-05' },
  { id: 'mercado-de-pulgas', name: 'Mercado de Pulgas', barrio: 'Colegiales', zone: 'Palermo y Chacarita', kind: 'Feria y mercado', why: 'Galpón lleno de muebles antiguos, objetos raros y cosas para revolver.', mapQuery: 'Mercado de Pulgas, Colegiales' },

  // ---------- Norte ----------
  { id: 'cementerio-recoleta', name: 'Cementerio de la Recoleta', barrio: 'Recoleta', zone: 'Norte', kind: 'Paseo', why: 'Una ciudad de mausoleos y esculturas, con la tumba de Evita.', verified: '2026-12-05' },
  { id: 'bellas-artes', name: 'Museo Nacional de Bellas Artes', barrio: 'Recoleta', zone: 'Norte', kind: 'Museo', why: 'La gran colección de arte del país, de los clásicos europeos al arte argentino.', verified: '2026-12-05' },
  { id: 'floralis', name: 'Floralis Genérica', barrio: 'Recoleta', zone: 'Norte', kind: 'Paseo', why: 'La flor gigante de metal en la Plaza de las Naciones Unidas; linda foto y parque alrededor.', free: true },
  { id: 'centro-cultural-recoleta', name: 'Centro Cultural Recoleta', barrio: 'Recoleta', zone: 'Norte', kind: 'Cultura', why: 'Muestras, música y actividades en un ex convento junto al cementerio.', verified: '2026-12-05' },
  { id: 'barrio-chino', name: 'Barrio Chino', barrio: 'Belgrano', zone: 'Norte', kind: 'Feria y mercado', why: 'Pocas cuadras con almacenes asiáticos, comida callejera y su arco de entrada.', mapQuery: 'Barrio Chino, Arribeños, Belgrano', verified: '2026-12-05' },
  { id: 'barrancas-belgrano', name: 'Barrancas de Belgrano', barrio: 'Belgrano', zone: 'Norte', kind: 'Parque', why: 'Parque en desnivel con glorieta y árboles añosos, a metros del Barrio Chino.', free: true, kids: true, verified: '2026-12-05' },
  { id: 'museo-larreta', name: 'Museo de Arte Español Enrique Larreta', barrio: 'Belgrano', zone: 'Norte', kind: 'Museo', why: 'Casona con arte español y un jardín andaluz escondido.' },
  { id: 'parque-memoria', name: 'Parque de la Memoria', barrio: 'Belgrano', zone: 'Norte', kind: 'Parque', why: 'Monumento a las víctimas del terrorismo de Estado, frente al río.', free: true, mapQuery: 'Parque de la Memoria, Costanera Norte' },
  { id: 'parque-saavedra', name: 'Parque Saavedra', barrio: 'Saavedra', zone: 'Norte', kind: 'Parque', why: 'Parque de barrio amplio, con juegos y pasto para una tarde tranquila.', free: true, kids: true },

  // ---------- Sur ----------
  { id: 'caminito', name: 'Caminito', barrio: 'La Boca', zone: 'Sur', kind: 'Paseo', why: 'El pasaje de casas de chapa de colores, con tango en la calle; el clásico de La Boca.', free: true, verified: '2026-12-05' },
  { id: 'feria-san-telmo', name: 'Feria de San Telmo', barrio: 'San Telmo', zone: 'Sur', kind: 'Feria y mercado', why: 'Los domingos, antigüedades, artesanías y música a lo largo de la calle Defensa.', free: true, mapQuery: 'Plaza Dorrego, San Telmo' },
  { id: 'mercado-san-telmo', name: 'Mercado de San Telmo', barrio: 'San Telmo', zone: 'Sur', kind: 'Feria y mercado', why: 'Mercado de hierro de fines del siglo XIX, con puestos de comida y antigüedades.' },
  { id: 'usina-del-arte', name: 'Usina del Arte', barrio: 'La Boca', zone: 'Sur', kind: 'Cultura', why: 'Ex usina eléctrica con conciertos, muestras y actividades para chicos.', kids: true },
  { id: 'proa', name: 'Fundación Proa', barrio: 'La Boca', zone: 'Sur', kind: 'Museo', why: 'Arte contemporáneo frente a la Vuelta de Rocha, con una terraza con vista al Riachuelo.' },
  { id: 'quinquela', name: 'Museo Benito Quinquela Martín', barrio: 'La Boca', zone: 'Sur', kind: 'Museo', why: 'La casa del pintor del puerto de La Boca, con terrazas llenas de esculturas.' },
  { id: 'pasaje-lanin', name: 'Pasaje Lanín', barrio: 'Barracas', zone: 'Sur', kind: 'Paseo', why: 'Una cuadra entera cubierta de mosaicos de colores en las fachadas.', free: true },
  { id: 'parque-lezama', name: 'Parque Lezama', barrio: 'San Telmo', zone: 'Sur', kind: 'Parque', why: 'Parque histórico en barranca, al lado del Museo Histórico Nacional.', free: true, kids: true },
  { id: 'museo-pasion-boquense', name: 'La Bombonera y su museo', barrio: 'La Boca', zone: 'Sur', kind: 'Museo', why: 'El estadio de Boca Juniors y el museo del club, para futboleros.', kids: true, mapQuery: 'Museo de la Pasión Boquense' },

  // ---------- Oeste ----------
  { id: 'feria-mataderos', name: 'Feria de Mataderos', barrio: 'Mataderos', zone: 'Oeste', kind: 'Feria y mercado', why: 'Feria criolla con comidas regionales, artesanías y folclore en la calle. Funciona solo algunos días: consultá antes.', mapQuery: 'Feria de Mataderos, Lisandro de la Torre y Avenida de los Corrales', verified: '2026-12-05' },
  { id: 'parque-centenario', name: 'Parque Centenario', barrio: 'Caballito', zone: 'Oeste', kind: 'Parque', why: 'Lago, anfiteatro y feria de libros alrededor; un clásico del centro geográfico de la ciudad.', free: true, kids: true },
  { id: 'museo-ciencias-naturales', name: 'Museo Argentino de Ciencias Naturales', barrio: 'Caballito', zone: 'Oeste', kind: 'Museo', why: 'Dinosaurios, minerales y animales: el museo de ciencias para ir con chicos.', kids: true, mapQuery: 'Museo Argentino de Ciencias Naturales Bernardino Rivadavia' },
  { id: 'mercado-progreso', name: 'Mercado del Progreso', barrio: 'Caballito', zone: 'Oeste', kind: 'Feria y mercado', why: 'Mercado de barrio de más de cien años, con puestos de comida.' },
  { id: 'homero-manzi', name: 'Esquina Homero Manzi', barrio: 'Boedo', zone: 'Oeste', kind: 'Café y bar', why: 'Café notable en San Juan y Boedo, la esquina que nombra el tango “Sur”.' },
  { id: 'plaza-flores', name: 'Plaza Flores y Basílica de San José de Flores', barrio: 'Flores', zone: 'Oeste', kind: 'Paseo', why: 'El centro del antiguo pueblo de Flores, con su basílica y su feria de plaza.', free: true },
  { id: 'parque-avellaneda', name: 'Parque Avellaneda', barrio: 'Parque Avellaneda', zone: 'Oeste', kind: 'Parque', why: 'Parque grande con casona histórica, árboles añosos y mucho verde para una tarde de barrio.', free: true, kids: true },
  { id: 'plaza-arenales', name: 'Plaza Arenales', barrio: 'Villa Devoto', zone: 'Oeste', kind: 'Paseo', why: 'El corazón de Villa Devoto, con casonas, la basílica y calles tranquilas para caminar.', free: true, mapQuery: 'Plaza Arenales, Villa Devoto' },

  // ---------- Escapadas cerca ----------
  { id: 'tigre', name: 'Delta de Tigre', barrio: 'Tigre', zone: 'Escapadas', kind: 'Paseo', why: 'Ríos e islas a una hora en tren desde Retiro: lanchas, Puerto de Frutos y recreos.', kids: true, mapQuery: 'Puerto de Frutos, Tigre' },
  { id: 'san-isidro', name: 'Casco histórico de San Isidro', barrio: 'San Isidro', zone: 'Escapadas', kind: 'Paseo', why: 'Catedral neogótica, barrancas con vista al río y calles de casonas.', free: true, mapQuery: 'Catedral de San Isidro' },
  { id: 'la-plata', name: 'Catedral y Museo de La Plata', barrio: 'La Plata', zone: 'Escapadas', kind: 'Museo', why: 'La ciudad de las diagonales, con su catedral enorme y un museo de ciencias naturales histórico.', kids: true, mapQuery: 'Museo de La Plata' },
  { id: 'colonia', name: 'Colonia del Sacramento (Uruguay)', barrio: 'Colonia', zone: 'Escapadas', kind: 'Paseo', why: 'Barrio histórico colonial al otro lado del río, a un viaje en ferry. Llevá documento.', mapQuery: 'Barrio Histórico, Colonia del Sacramento', verified: '2026-12-05' },

  // ---------- Comer, beber y salir (verificados: fuente + fecha) ----------
  { id: 'las-violetas', name: 'Confitería Las Violetas', barrio: 'Almagro', zone: 'Oeste', kind: 'Bar notable', why: 'Confitería centenaria de Almagro, famosa por sus meriendas, sus vitrales y su salón de otra época.', photoIllustrative: true, verified: '2026-12-02' },
  { id: 'cafe-de-los-angelitos', name: 'Café de los Angelitos', barrio: 'Balvanera', zone: 'Centro', kind: 'Bar notable', why: 'Café histórico de Rivadavia y Rincón, ligado a Gardel, con espectáculos de tango.', photoIllustrative: true, verified: '2026-12-02' },
  { id: 'la-biela', name: 'La Biela', barrio: 'Recoleta', zone: 'Norte', kind: 'Bar notable', why: 'El café clásico de Recoleta, frente a la iglesia del Pilar, elegido por Borges y Bioy Casares.', photoIllustrative: true, verified: '2026-12-02' },
  { id: 'bar-el-federal', name: 'Bar El Federal', barrio: 'San Telmo', zone: 'Sur', kind: 'Bar notable', why: 'Bar notable de San Telmo en un edificio del siglo XIX, con mostrador de madera y comida de bodegón.', photoIllustrative: true, verified: '2026-12-02' },
  { id: '36-billares', name: '36 Billares', barrio: 'Monserrat', zone: 'Centro', kind: 'Bar notable', why: 'Bar notable de la Avenida de Mayo con mesas de billar, tango y más de un siglo de historia.', photoIllustrative: true, verified: '2026-12-02' },
  { id: 'floreria-atlantico', name: 'Florería Atlántico', barrio: 'Retiro', zone: 'Centro', kind: 'Coctelería', why: 'Coctelería escondida debajo de una florería, entre los mejores bares de América Latina.', photoIllustrative: true, verified: '2026-12-02' },
  { id: 'don-julio', name: 'Don Julio', barrio: 'Palermo', zone: 'Palermo y Chacarita', kind: 'Restaurante', why: 'La parrilla más reconocida de Buenos Aires, con estrella Michelin y en la lista de los 50 mejores del mundo.', photoIllustrative: true, verified: '2026-12-02' },
  { id: 'el-preferido-de-palermo', name: 'El Preferido de Palermo', barrio: 'Palermo', zone: 'Palermo y Chacarita', kind: 'Restaurante', why: 'Bodegón de 1952 renovado por los dueños de Don Julio: clásicos porteños de cocina española e italiana.', photoIllustrative: true, verified: '2026-12-02' },
  { id: 'la-catedral-club', name: 'La Catedral Club', barrio: 'Almagro', zone: 'Oeste', kind: 'Milonga', why: 'Milonga de Almagro en un galpón con aire bohemio, con clases para empezar a bailar tango.', photoIllustrative: true, verified: '2026-12-02' },
  { id: 'salon-canning', name: 'Salón Canning', barrio: 'Palermo', zone: 'Palermo y Chacarita', kind: 'Milonga', why: 'Una de las milongas más famosas de la ciudad, donde bailan porteños y visitantes.', photoIllustrative: true, verified: '2026-12-02' },
  { id: 'la-viruta', name: 'La Viruta Tango Club', barrio: 'Palermo', zone: 'Palermo y Chacarita', kind: 'Milonga', why: 'Milonga de Palermo con clases para principiantes antes de bailar, hasta tarde en la noche.', photoIllustrative: true, verified: '2026-12-02' },
  { id: 'niceto-club', name: 'Niceto Club', barrio: 'Palermo', zone: 'Palermo y Chacarita', kind: 'Música en vivo', why: 'Sala de recitales y fiestas de Palermo, un clásico de la noche porteña.', photoIllustrative: true, verified: '2026-12-02' },

  // ---------- Experiencias (verificadas: fuente + fecha) ----------
  { id: 'kartodromo-villa-riachuelo', name: 'Kartódromo de Villa Riachuelo', barrio: 'Villa Riachuelo', zone: 'Oeste', kind: 'Experiencia', why: 'Circuito de karting de unos 900 metros en la ciudad, con alquiler de karts y escuela de manejo.', photoIllustrative: true, verified: '2026-12-02' },
  { id: 'laser-games', name: 'Laser Games', barrio: 'Caballito', zone: 'Oeste', kind: 'Experiencia', why: 'Laser tag en equipos en arenas oscuras con luces y humo, con sedes en Caballito y Núñez.', kids: true, photoIllustrative: true, verified: '2026-12-02' },
  { id: 'eureka-escape', name: 'Eureka, desafío de escape', barrio: 'Palermo', zone: 'Palermo y Chacarita', kind: 'Experiencia', why: 'Escape rooms en Palermo: un equipo, una sala temática y una hora para resolver acertijos y salir.', kids: true, photoIllustrative: true, verified: '2026-12-02' },
  { id: 'escape-games', name: 'Escape Games', barrio: 'Palermo', zone: 'Palermo y Chacarita', kind: 'Experiencia', why: 'Una de las cadenas de escape rooms mejor valoradas de la ciudad, con sede en Palermo.', kids: true, photoIllustrative: true, verified: '2026-12-02' },
  { id: 'club-del-escape', name: 'Club del Escape', barrio: 'Palermo', zone: 'Palermo y Chacarita', kind: 'Experiencia', why: 'Diez salas de escape entre sus sedes de Palermo y Colegiales, con temáticas para todos los gustos.', kids: true, photoIllustrative: true, verified: '2026-12-02' },
  { id: 'altitude-trampoline', name: 'Altitude Trampoline Park', barrio: 'Belgrano', zone: 'Norte', kind: 'Experiencia', why: 'Parque de trampolines con pared de escalada, pileta de goma espuma y zona de parkour.', kids: true, photoIllustrative: true, verified: '2026-12-02' },
  { id: 're-saltar', name: 'Re-Saltar', barrio: 'Boedo', zone: 'Oeste', kind: 'Experiencia', why: 'Parque de camas elásticas y trampolines en Boedo, para chicos y grandes.', kids: true, photoIllustrative: true, verified: '2026-12-02' },
  { id: 'paloko-bowling', name: 'Paloko', barrio: 'Colegiales', zone: 'Palermo y Chacarita', kind: 'Experiencia', why: 'Bowling en Belgrano con muchas pistas y equipo liviano para chicos.', kids: true, photoIllustrative: true, verified: '2026-12-02' },
  { id: 'thelonious', name: 'Thelonious Club', barrio: 'Palermo', zone: 'Palermo y Chacarita', kind: 'Música en vivo', why: 'Club de jazz de Palermo con funciones casi todas las noches y muy buena acústica.', photoIllustrative: true, verified: '2026-12-02' },
  { id: 'borges-1975', name: 'Borges 1975', barrio: 'Palermo', zone: 'Palermo y Chacarita', kind: 'Música en vivo', why: 'Librería, bar y club de jazz en una casona de Palermo Soho.', photoIllustrative: true, verified: '2026-12-02' },
  { id: 'kayak-delta', name: 'Kayak en el Delta de Tigre', barrio: 'Tigre', zone: 'Escapadas', kind: 'Experiencia', why: 'Paseos guiados en kayak por los ríos y canales del Delta, a menos de una hora de la ciudad.', photoIllustrative: true, verified: '2026-12-02' },
  { id: 'temaiken', name: 'Temaikèn', barrio: 'Escobar', zone: 'Escapadas', kind: 'Parque temático', why: 'Bioparque con animales de todo el mundo en ambientes naturales, a una hora de la ciudad.', kids: true, verified: '2026-12-02' },
  { id: 'tecnopolis', name: 'Tecnópolis', barrio: 'Villa Martelli', zone: 'Escapadas', kind: 'Parque temático', why: 'Gran parque de ciencia, tecnología y arte en Villa Martelli, que abre por temporadas.', kids: true, verified: '2026-12-02' },
  { id: 'ecoparque', name: 'Ecoparque de Buenos Aires', barrio: 'Palermo', zone: 'Palermo y Chacarita', kind: 'Parque', why: 'El antiguo zoológico de Palermo, hoy un parque de conservación con recorridos y actividades.', kids: true, verified: '2026-12-02' },
  { id: 'bar-conde', name: 'Bar Conde', barrio: 'Colegiales', zone: 'Palermo y Chacarita', kind: 'Bar notable', why: 'Bar notable de Colegiales, en la esquina de Conde y Federico Lacroze, reconocido por la Ciudad desde 2026.', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'cafe-rivas', name: 'Café Rivas', barrio: 'San Telmo', zone: 'Sur', kind: 'Bar notable', why: 'Café de esquina en San Telmo, sumado a la lista de Bares Notables de la Ciudad en 2026.', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'confiteria-el-greco', name: 'Confitería El Greco', barrio: 'Caballito', zone: 'Oeste', kind: 'Bar notable', why: 'Confitería de la avenida Rivadavia en Caballito, reconocida como Bar Notable en 2026.', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'cafe-plaza-caballito', name: 'Café Plaza', barrio: 'Caballito', zone: 'Oeste', kind: 'Bar notable', why: 'Café de Caballito sobre Rivadavia, incorporado a los Bares Notables de la Ciudad en 2026.', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'josephinas-cafe', name: 'Josephina’s Café', barrio: 'Recoleta', zone: 'Norte', kind: 'Bar notable', why: 'Café de Recoleta, en la calle Guido, reconocido como Bar Notable en 2026.', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'la-orquidea', name: 'La Orquídea', barrio: 'Almagro', zone: 'Oeste', kind: 'Bar notable', why: 'Bar de la avenida Corrientes en Almagro, uno de los 12 Bares Notables sumados en 2026.', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'la-escuela-nunez', name: 'La Escuela', barrio: 'Núñez', zone: 'Norte', kind: 'Bar notable', why: 'Bar notable de Núñez, en Manuela Pedraza y Vidal: un lugar de barrio lejos del circuito turístico.', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'bar-portuario', name: 'Bar Portuario', barrio: 'La Boca', zone: 'Sur', kind: 'Bar notable', why: 'Bar de La Boca, a pasos del Riachuelo, reconocido por la Ciudad como Bar Notable en 2026.', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'boca-a-boca', name: 'Boca a Boca', barrio: 'La Boca', zone: 'Sur', kind: 'Bar notable', why: 'Bar notable sobre la avenida Pérez Galdós, en el corazón de La Boca.', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'bar-via-71', name: 'Bar Vía 71', barrio: 'San Nicolás', zone: 'Centro', kind: 'Bar notable', why: 'Bar notable de San Nicolás, sobre la calle Viamonte, sumado a la lista de la Ciudad en 2026.', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'la-opera-corrientes', name: 'La Ópera', barrio: 'San Nicolás', zone: 'Centro', kind: 'Bar notable', why: 'Bar de la avenida Corrientes en San Nicolás, reconocido como Bar Notable en 2026.', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'cafe-cortazar', name: 'Café Cortázar', barrio: 'Palermo', zone: 'Palermo y Chacarita', kind: 'Bar notable', why: 'Café de Palermo en Cabrera y Medrano, un clásico de barrio entre los Bares Notables de 2026.', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'parque-de-la-costa', name: 'Parque de la Costa', barrio: 'Tigre', zone: 'Escapadas', kind: 'Parque temático', why: 'Parque de diversiones de Tigre con montañas rusas, juegos familiares, atracciones infantiles y shows.', kids: true, verified: '2026-12-03' },
  // ---------- Investigados el 03/12/2026 (comer, salir de noche y actividades; fuente en details.ts) ----------
  { id: 'el-destello', name: 'El Destello', barrio: 'Palermo', zone: 'Palermo y Chacarita', kind: 'Juegos', why: 'Bar de fichines de los 80 y 90: pinball, carreras y peleas, con fichas que vienen con lo que pedís.', mapQuery: 'Bar El Destello, Gascón 1460, Palermo, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'pinbar10', name: 'Pinbar10', barrio: 'La Paternal', zone: 'Oeste', kind: 'Juegos', why: 'El paraíso del pinball: más de veinte flippers clásicos, arcades, metegol y torneos con ranking internacional.', mapQuery: 'Pinbar10, Álvarez Jonte 2173, La Paternal, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'doda', name: 'Doda', barrio: 'Palermo', zone: 'Palermo y Chacarita', kind: 'Juegos', why: 'Bar de juegos de mesa con más de dos mil títulos: desde un Dixit rápido hasta partidas de cinco horas.', kids: true, mapQuery: 'Doda, Fitz Roy 1855, Palermo, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'jobs-nunez', name: 'Jobs Núñez', barrio: 'Núñez', zone: 'Norte', kind: 'Juegos', why: 'Bowling, minigolf, pista de Scalextric de 370 metros y pool en un mismo bar de Núñez: salida asegurada.', mapQuery: 'Jobs Núñez, Juana Azurduy 2453, Núñez, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'game-house', name: 'Game House', barrio: 'Recoleta', zone: 'Norte', kind: 'Juegos', why: 'Salas de escape con escenografía, efectos y actores en vivo: vos sos el protagonista de la aventura.', kids: true, mapQuery: 'Game House, Paraná 1022, Recoleta, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'lumiverse', name: 'Lumiverse', barrio: 'Villa Crespo', zone: 'Palermo y Chacarita', kind: 'Juegos', why: 'Seis salas de juegos LED interactivos, como El piso es lava, para moverse en equipo y reírse mucho.', kids: true, mapQuery: 'Lumiverse, Murillo 666, Villa Crespo, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'vr-parque', name: 'VR Parque', barrio: 'Balvanera', zone: 'Centro', kind: 'Juegos', why: 'Arenas de realidad virtual sin cables frente al Abasto: el grupo entero juega junto, en equipos o contra zombis.', kids: true, mapQuery: 'VR Parque, Av. Corrientes 3266, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'v-once-escalada', name: 'V_ONCE Escalada', barrio: 'Balvanera', zone: 'Centro', kind: 'Deporte y aventura', why: 'Muro de boulder en Once para probar la escalada sin cuerdas ni arnés: alcanza con ropa cómoda.', kids: true, mapQuery: 'V Once Escalada, General Urquiza 124, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'campo-golf-ciudad', name: 'Campo de Golf de la Ciudad', barrio: 'Palermo', zone: 'Palermo y Chacarita', kind: 'Deporte y aventura', why: 'Una cancha pública de 18 hoyos entre los bosques de Palermo, a minutos del centro y administrada por la Ciudad.', mapQuery: 'Campo de Golf de la Ciudad, Av. Tornquist 6397, Palermo, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'paracaidismo-lobos', name: 'Paracaidismo en Lobos', barrio: 'Lobos', zone: 'Escapadas', kind: 'Deporte y aventura', why: 'La capital nacional del paracaidismo, a unos 100 km: saltos de bautismo en tándem atado a un instructor.', mapQuery: 'Aeroclub Fortín Lobos, Ruta 205, Lobos', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'the-argentine-experience', name: 'The Argentine Experience', barrio: 'Palermo', zone: 'Palermo y Chacarita', kind: 'Clases', why: 'Una cena interactiva donde armás tus propias empanadas y aprendés a comer, brindar y matear como acá.', mapQuery: 'The Argentine Experience, Fitz Roy 2110, Palermo, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'teatro-ciego', name: 'Teatro Ciego', barrio: 'Palermo', zone: 'Palermo y Chacarita', kind: 'Experiencia', why: 'Obras, cenas y experiencias en oscuridad total: se disfrutan con el oído, el olfato y el gusto.', kids: true, mapQuery: 'Teatro Ciego, Jorge Luis Borges 1974, Palermo, Buenos Aires', photo: false, verified: '2026-12-03' },
  { id: 'museo-evita', name: 'Museo Evita', barrio: 'Palermo', zone: 'Palermo y Chacarita', kind: 'Museo', why: 'La vida de Eva Perón contada con vestidos, fotos y objetos personales, en una casona señorial de Palermo.', mapQuery: 'Museo Evita, Lafinur 2988, Palermo, Buenos Aires', verified: '2026-12-03' },
  { id: 'coleccion-fortabat', name: 'Colección Amalia Lacroze de Fortabat', barrio: 'Puerto Madero', zone: 'Centro', kind: 'Museo', why: 'Grandes nombres del arte argentino y muestras temporarias en un edificio de vidrio sobre los diques.', mapQuery: 'Colección de Arte Amalia Lacroze de Fortabat, Puerto Madero, Buenos Aires', verified: '2026-12-03' },
  { id: 'museo-moderno', name: 'Museo de Arte Moderno de Buenos Aires', barrio: 'San Telmo', zone: 'Sur', kind: 'Museo', why: 'El Moderno: arte argentino y contemporáneo en una vieja fábrica de ladrillo de San Telmo, con muestras que rotan.', mapQuery: 'Museo de Arte Moderno de Buenos Aires, Av. San Juan 350', verified: '2026-12-03' },
  { id: 'palacio-libertad', name: 'Palacio Libertad', barrio: 'San Nicolás', zone: 'Centro', kind: 'Cultura', why: 'El viejo Palacio de Correos convertido en un centro cultural gigante, con conciertos, muestras y recitales al aire libre.', kids: true, mapQuery: 'Palacio Libertad, Sarmiento 151, Buenos Aires', photo: false, verified: '2026-12-03' },
  { id: 'museo-xul-solar', name: 'Museo Xul Solar', barrio: 'Recoleta', zone: 'Norte', kind: 'Museo', why: 'La casa de Xul Solar, con sus pinturas, inventos y juegos, en un edificio tan original como su obra.', mapQuery: 'Museo Xul Solar, Laprida 1212, Buenos Aires', verified: '2026-12-03' },
  { id: 'museo-arte-decorativo', name: 'Museo Nacional de Arte Decorativo', barrio: 'Palermo', zone: 'Palermo y Chacarita', kind: 'Museo', why: 'Un palacio de estilo francés sobre Libertador, con salones de época, platería, porcelanas y muebles originales.', mapQuery: 'Museo Nacional de Arte Decorativo, Av. del Libertador 1902, Buenos Aires', verified: '2026-12-03' },
  { id: 'museo-fernandez-blanco', name: 'Museo Fernández Blanco', barrio: 'Retiro', zone: 'Centro', kind: 'Museo', why: 'Platería colonial y arte hispanoamericano en el Palacio Noel, una casona neocolonial con jardín propio.', mapQuery: 'Museo Fernández Blanco, Suipacha 1422, Retiro, Buenos Aires', verified: '2026-12-03' },
  { id: 'ateneo-grand-splendid', name: 'El Ateneo Grand Splendid', barrio: 'Recoleta', zone: 'Norte', kind: 'Cultura', why: 'Una librería dentro de un teatro de 1919: palcos, cúpula pintada y libros por todos lados. Hay que verla.', kids: true, mapQuery: 'El Ateneo Grand Splendid, Av. Santa Fe 1860, Buenos Aires', verified: '2026-12-03' },
  { id: 'museo-de-la-inmigracion', name: 'Museo de la Inmigración (MUNTREF)', barrio: 'Retiro', zone: 'Centro', kind: 'Museo', why: 'En el viejo Hotel de Inmigrantes: la historia de los millones que llegaron en barco, más arte contemporáneo.', kids: true, mapQuery: 'Museo de la Inmigración MUNTREF, Av. Antártida Argentina 1355, Buenos Aires', verified: '2026-12-03' },
  { id: 'museo-historico-nacional', name: 'Museo Histórico Nacional', barrio: 'San Telmo', zone: 'Sur', kind: 'Museo', why: 'La historia argentina en objetos, pinturas y documentos, en la vieja casona de los Lezama dentro del parque.', kids: true, mapQuery: 'Museo Histórico Nacional, Defensa 1600, San Telmo, Buenos Aires', verified: '2026-12-03' },
  { id: 'museo-sivori', name: 'Museo Sívori', barrio: 'Palermo', zone: 'Palermo y Chacarita', kind: 'Museo', why: 'Arte argentino en medio de los bosques de Palermo, frente al puente del Rosedal, con muestras que cambian.', kids: true, mapQuery: 'Museo Sívori, Av. Infanta Isabel 555, Palermo, Buenos Aires', verified: '2026-12-03' },
  { id: 'museo-del-humor', name: 'Museo del Humor', barrio: 'Monserrat', zone: 'Centro', kind: 'Museo', why: 'El humor gráfico argentino, de Clemente para acá, en su nueva casa histórica del casco antiguo.', kids: true, mapQuery: 'Museo del Humor, Alsina 417, Monserrat, Buenos Aires', photo: false, verified: '2026-12-03' },
  { id: 'biblioteca-nacional', name: 'Biblioteca Nacional Mariano Moreno', barrio: 'Recoleta', zone: 'Norte', kind: 'Cultura', why: 'Un ícono brutalista de Clorindo Testa, con visitas guiadas gratuitas para conocer su historia y su patrimonio.', mapQuery: 'Biblioteca Nacional Mariano Moreno, Agüero 2502, Buenos Aires', verified: '2026-12-03' },
  { id: 'prohibido-no-tocar', name: 'Museo Participativo de Ciencias Prohibido No Tocar', barrio: 'Recoleta', zone: 'Norte', kind: 'Museo', why: 'El museo de ciencias donde lo obligatorio es tocar: experimentos y juegos para aprender ciencia jugando.', kids: true, mapQuery: 'Museo Participativo de Ciencias, Centro Cultural Recoleta, Buenos Aires', verified: '2026-12-03' },
  { id: 'parque-de-los-ninos', name: 'Parque de los Niños', barrio: 'Núñez', zone: 'Norte', kind: 'Parque', why: 'Un parque grande frente al río, con juegos, bicisendas y paseo costero, en el límite con Vicente López.', free: true, kids: true, mapQuery: 'Parque de los Niños, Núñez, Buenos Aires', photo: false, verified: '2026-12-03' },
  { id: 'paseo-de-la-historieta', name: 'Paseo de la Historieta', barrio: 'San Telmo', zone: 'Sur', kind: 'Paseo', why: 'Estatuas de Mafalda, Patoruzú, Isidoro y otros personajes de la historieta argentina por las calles del sur.', free: true, kids: true, mapQuery: 'Estatua de Mafalda, Defensa y Chile, San Telmo, Buenos Aires', verified: '2026-12-03' },
  { id: 'republica-de-los-ninos', name: 'República de los Niños', barrio: 'Manuel B. Gonnet', zone: 'Escapadas', kind: 'Parque', why: 'Una ciudad en miniatura para chicos, con edificios de cuento y un lago, en un parque enorme cerca de La Plata.', free: true, kids: true, mapQuery: 'República de los Niños, Gonnet', verified: '2026-12-03' },
  { id: 'isla-martin-garcia', name: 'Isla Martín García', barrio: 'Isla Martín García', zone: 'Escapadas', kind: 'Paseo', why: 'Una isla con historia en medio del Río de la Plata: faro, viejo lazareto y senderos, en excursión desde Tigre.', kids: true, mapQuery: 'Isla Martín García', verified: '2026-12-03' },
  { id: 'san-antonio-de-areco', name: 'San Antonio de Areco', barrio: 'San Antonio de Areco', zone: 'Escapadas', kind: 'Paseo', why: 'El pueblo de la tradición gaucha: pulperías, artesanos, el río Areco y el museo Güiraldes, a unos 120 km.', free: true, kids: true, mapQuery: 'Plaza Ruiz de Arellano, San Antonio de Areco', verified: '2026-12-03' },
  { id: 'lujan', name: 'Basílica y museos de Luján', barrio: 'Luján', zone: 'Escapadas', kind: 'Paseo', why: 'La basílica neogótica más famosa del país y, enfrente, el Cabildo y los museos del Complejo Udaondo.', free: true, kids: true, mapQuery: 'Basílica de Nuestra Señora de Luján', verified: '2026-12-03' },
  { id: 'museo-de-arte-tigre', name: 'Museo de Arte Tigre', barrio: 'Tigre', zone: 'Escapadas', kind: 'Museo', why: 'Un palacio de la Belle Époque junto al río Luján, con arte argentino en los salones del viejo Tigre Club.', mapQuery: 'Museo de Arte Tigre, Paseo Victorica 972, Tigre', verified: '2026-12-03' },
  { id: 'villa-ocampo', name: 'Villa Ocampo', barrio: 'Béccar', zone: 'Escapadas', kind: 'Museo', why: 'La casa de Victoria Ocampo, donde se reunía la cultura del siglo XX, con jardín hacia el río y visitas guiadas.', mapQuery: 'Villa Ocampo, Elortondo 1837, Béccar', verified: '2026-12-03' },
  { id: 'chascomus', name: 'Laguna de Chascomús', barrio: 'Chascomús', zone: 'Escapadas', kind: 'Paseo', why: 'Una laguna enorme con costanera, atardeceres naranjas y deportes náuticos, a unos 120 km de la ciudad.', free: true, kids: true, mapQuery: 'Laguna de Chascomús', verified: '2026-12-03' },
  { id: 'paseo-de-la-costa-vicente-lopez', name: 'Paseo de la Costa de Vicente López', barrio: 'Vicente López', zone: 'Escapadas', kind: 'Paseo', why: 'Kilómetros de costa sobre el río con bicisenda, muelle, faro, juegos y canchas para pasar el día al aire libre.', free: true, kids: true, mapQuery: 'Paseo de la Costa, Vicente López', verified: '2026-12-03' },
  { id: 'feria-plaza-francia', name: 'Feria Artesanal de Plaza Francia', barrio: 'Recoleta', zone: 'Norte', kind: 'Feria y mercado', why: 'Artesanos, mates, cuero y joyería bajo los árboles de Recoleta, al lado del Centro Cultural y el cementerio.', free: true, kids: true, mapQuery: 'Feria de Plaza Francia, Recoleta, Buenos Aires', verified: '2026-12-03' },
  { id: 'museo-arte-popular', name: 'Museo de Arte Popular José Hernández', barrio: 'Palermo', zone: 'Palermo y Chacarita', kind: 'Museo', why: 'Platería criolla, mates, tejidos y arte de pueblos originarios en una casona sobre Avenida del Libertador.', kids: true, mapQuery: 'Museo de Arte Popular José Hernández, Av. del Libertador 2373, Buenos Aires', verified: '2026-12-03' },
  { id: 'museo-del-cine', name: 'Museo del Cine Pablo Ducrós Hicken', barrio: 'La Boca', zone: 'Sur', kind: 'Museo', why: 'La historia del cine argentino en afiches, cámaras, vestuario y objetos de películas, a metros de la Usina.', kids: true, mapQuery: 'Museo del Cine Pablo Ducrós Hicken, La Boca, Buenos Aires', verified: '2026-12-03' },
  { id: 'museo-perlotti', name: 'Museo de Esculturas Luis Perlotti', barrio: 'Caballito', zone: 'Oeste', kind: 'Museo', why: 'La casa-taller del escultor Luis Perlotti, con obras inspiradas en los pueblos originarios y muestras de escultura.', mapQuery: 'Museo de Esculturas Luis Perlotti, Pujol 644, Caballito, Buenos Aires', verified: '2026-12-03' },
  { id: 'el-desnivel', name: 'El Desnivel', barrio: 'San Telmo', zone: 'Sur', kind: 'Parrilla', why: 'Parrilla de San Telmo con alma de bodegón: porciones generosas, mucho ruido y uno de los choripanes más nombrados de la ciudad.', mapQuery: 'El Desnivel, San Telmo, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'la-brigada', name: 'La Brigada', barrio: 'San Telmo', zone: 'Sur', kind: 'Parrilla', why: 'La parrilla clásica de San Telmo donde los mozos cortan la carne con cuchara, con una de las cavas de vino más grandes de la ciudad.', mapQuery: 'La Brigada, San Telmo, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'el-ferroviario', name: 'El Ferroviario', barrio: 'Liniers', zone: 'Oeste', kind: 'Parrilla', why: 'Parrilla gigante de Liniers, al lado de la cancha de Vélez, famosa por sus porciones enormes y su ambiente de club de barrio.', kids: true, mapQuery: 'El Ferroviario, Liniers, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'la-cabrera', name: 'La Cabrera', barrio: 'Palermo', zone: 'Palermo y Chacarita', kind: 'Parrilla', why: 'La parrilla de Palermo que eligen famosos y turistas: cortes generosos y una mesa llena de guarniciones en cazuelitas.', mapQuery: 'La Cabrera, Palermo, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'arde', name: 'Arde', barrio: 'Villa Urquiza', zone: 'Norte', kind: 'Parrilla', why: 'Parrilla de esquina en Villa Urquiza que mezcla cortes a las brasas con clásicos de bodegón y porciones generosas.', mapQuery: 'Arde, Villa Urquiza, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'el-puentecito', name: 'El Puentecito', barrio: 'Barracas', zone: 'Sur', kind: 'Bodegón', why: 'Uno de los bodegones más antiguos de la ciudad, en una esquina de Barracas a metros del Riachuelo, con parrilla y cocina española.', mapQuery: 'El Puentecito, Barracas, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'el-obrero', name: 'El Obrero', barrio: 'La Boca', zone: 'Sur', kind: 'Bodegón', why: 'Bodegón de La Boca nacido como fonda obrera en los años 50, con banderines futboleros y milanesas que eligió hasta Robert De Niro.', mapQuery: 'El Obrero, La Boca, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'club-eros', name: 'Club Eros', barrio: 'Palermo', zone: 'Palermo y Chacarita', kind: 'Bodegón', why: 'El bodegón de un club de barrio en pleno Palermo: platos enormes, mesas compartidas y un ambiente de club de otra época.', kids: true, mapQuery: 'Club Eros, Palermo, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'albamonte', name: 'Albamonte', barrio: 'Chacarita', zone: 'Palermo y Chacarita', kind: 'Bodegón', why: 'Bodegón ítalo-porteño frente al cementerio de Chacarita, con pastas caseras y uno de los flanes más elogiados de la ciudad.', kids: true, mapQuery: 'Albamonte, Chacarita, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'el-imparcial', name: 'El Imparcial', barrio: 'Monserrat', zone: 'Centro', kind: 'Bodegón', why: 'Fundado en 1860, es considerado el restaurante más antiguo de Buenos Aires: cocina española a pocas cuadras del Congreso.', mapQuery: 'El Imparcial, Monserrat, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'corrales', name: 'Corrales', barrio: 'Mataderos', zone: 'Oeste', kind: 'Bodegón', why: 'Bodegón de Mataderos con los colores de Nueva Chicago: carnes, pastas y un pulpo a la gallega que es la firma de la casa.', kids: true, mapQuery: 'Corrales, Mataderos, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'el-globito', name: 'El Globito', barrio: 'Parque Patricios', zone: 'Sur', kind: 'Bodegón', why: 'El bodegón de la sede de Huracán: milanesas gigantes en doce versiones, calamares y porciones pensadas para compartir.', kids: true, mapQuery: 'El Globito, Parque Patricios, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'el-tabano', name: 'El Tábano', barrio: 'Coghlan', zone: 'Norte', kind: 'Bodegón', why: 'Bodegón de club en Coghlan con banderines, manteles a cuadros, vino en pingüino y porciones tan grandes que parecen mentira.', kids: true, mapQuery: 'El Tábano, Coghlan, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'la-cocina-de-batatas', name: 'La Cocina de Batata\'s', barrio: 'Floresta', zone: 'Oeste', kind: 'Bodegón', why: 'Bodegón familiar de Floresta conocido como el rey de la carne al horno, creado por un ex jugador de All Boys.', kids: true, mapQuery: 'La Cocina de Batata\'s, Floresta, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'guerrin', name: 'Güerrín', barrio: 'San Nicolás', zone: 'Centro', kind: 'Pizzería', why: 'La pizzería más famosa de la avenida Corrientes, abierta desde 1932: porción de muzza al molde de parado y fila en la vereda.', kids: true, mapQuery: 'Güerrín, San Nicolás, Buenos Aires', verified: '2026-12-03' },
  { id: 'el-cuartito', name: 'El Cuartito', barrio: 'Retiro', zone: 'Centro', kind: 'Pizzería', why: 'Pizzería clásica desde 1934 cerca de Tribunales, con paredes tapizadas de pósters de fútbol y boxeo y una fugazzeta famosa.', kids: true, mapQuery: 'El Cuartito, Retiro, Buenos Aires', verified: '2026-12-03' },
  { id: 'las-cuartetas', name: 'Las Cuartetas', barrio: 'San Nicolás', zone: 'Centro', kind: 'Pizzería', why: 'Pizzería de Corrientes desde 1932, a pasos del Obelisco, famosa por su pizza al molde alta y cargada de queso.', kids: true, mapQuery: 'Las Cuartetas, San Nicolás, Buenos Aires', verified: '2026-12-03' },
  { id: 'banchero', name: 'Banchero', barrio: 'La Boca', zone: 'Sur', kind: 'Pizzería', why: 'La pizzería de La Boca donde nació la fugazzeta con queso, en la misma esquina desde 1932 y declarada Sitio de Interés Cultural.', kids: true, mapQuery: 'Banchero, La Boca, Buenos Aires', verified: '2026-12-03' },
  { id: 'el-imperio', name: 'El Imperio de la Pizza', barrio: 'Chacarita', zone: 'Palermo y Chacarita', kind: 'Pizzería', why: 'Pizzería de 1947 en la esquina de Corrientes y Federico Lacroze, elegida por muchos como la de mejor fugazzeta rellena de la ciudad.', kids: true, mapQuery: 'El Imperio de la Pizza, Chacarita, Buenos Aires', verified: '2026-12-03' },
  { id: 'angelin', name: 'Angelín', barrio: 'Villa Crespo', zone: 'Palermo y Chacarita', kind: 'Pizzería', why: 'Pizzería de 1938 sobre la avenida Córdoba que se atribuye la invención de la pizza canchera, para comer de parado en la barra.', kids: true, mapQuery: 'Angelín, Villa Crespo, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'burgio', name: 'Burgio', barrio: 'Belgrano', zone: 'Norte', kind: 'Pizzería', why: 'Pizzería de Belgrano fundada en 1932 que volvió a abrir tras la pandemia con su horno a leña, sus venecitas y su pizza al molde.', kids: true, mapQuery: 'Burgio, Belgrano, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'la-mezzetta', name: 'La Mezzetta', barrio: 'Villa Ortúzar', zone: 'Norte', kind: 'Pizzería', why: 'Pizzería de barrio desde 1939, famosa por su fugazzeta rellena de queso que se come de parado en la barra.', kids: true, mapQuery: 'La Mezzetta, Villa Ortúzar, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'pirilo', name: 'Pirilo', barrio: 'San Telmo', zone: 'Sur', kind: 'Pizzería', why: 'Pizza al paso sobre la calle Defensa, con tradición de pizzería porteña y muzzarella al molde con fainá.', kids: true, mapQuery: 'Pirilo, San Telmo, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'san-carlos', name: 'San Carlos', barrio: 'Caballito', zone: 'Oeste', kind: 'Pizzería', why: 'Pizzería de Caballito desde 1968 sobre Rivadavia, famosa por la pizza de 7 quesos y por las pizzas que vuelan de la cocina a la caja.', kids: true, mapQuery: 'San Carlos Pizzería, Avenida Rivadavia 4548, Buenos Aires', photoIllustrative: true, verified: '2026-12-04' },
  { id: 'el-fortin', name: 'El Fortín', barrio: 'Monte Castro', zone: 'Oeste', kind: 'Pizzería', why: 'Pizzería familiar de Monte Castro desde 1962, de pizza al molde bien cargada y torta de ricota al horno de leña.', kids: true, mapQuery: 'Pizzería El Fortín, Álvarez Jonte y Lope de Vega, Buenos Aires', photoIllustrative: true, verified: '2026-12-04' },
  { id: 'cadore', name: 'Cadore', barrio: 'San Nicolás', zone: 'Centro', kind: 'Heladería', why: 'Heladería artesanal de 1957 sobre Corrientes, elegida entre las mejores del mundo por TasteAtlas y famosa por su dulce de leche.', kids: true, mapQuery: 'Cadore, San Nicolás, Buenos Aires', verified: '2026-12-03' },
  { id: 'saverio', name: 'Saverio', barrio: 'San Cristóbal', zone: 'Centro', kind: 'Heladería', why: 'Considerada la heladería más antigua de Buenos Aires: abrió en 1909 y por su mostrador pasó Carlos Gardel.', kids: true, mapQuery: 'Saverio, San Cristóbal, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'scannapieco', name: 'Scannapieco', barrio: 'Chacarita', zone: 'Palermo y Chacarita', kind: 'Heladería', why: 'Heladería de una familia italiana con más de 85 años de historia, famosa por su dulce de leche, frente al Mercado de Pulgas.', kids: true, mapQuery: 'Scannapieco, Chacarita, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'el-piave', name: 'El Piave', barrio: 'Barracas', zone: 'Sur', kind: 'Heladería', why: 'Heladería artesanal de la familia Bortolot sobre la avenida Montes de Oca, con más de 70 sabores, café y pastelería.', kids: true, mapQuery: 'El Piave, Barracas, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'la-veneziana-caballito', name: 'La Veneziana dal 1930', barrio: 'Caballito', zone: 'Oeste', kind: 'Heladería', why: 'Heladería de barrio en Caballito, lejos de los shoppings, que vive del boca en boca de varias generaciones de vecinos.', kids: true, mapQuery: 'La Veneziana dal 1930, Caballito, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'tufic', name: 'Tufic', barrio: 'Palermo', zone: 'Palermo y Chacarita', kind: 'Heladería', why: 'Heladería artesanal de Palermo Soho conocida por sus muchas versiones de dulce de leche, del merengado a la chocotorta.', kids: true, mapQuery: 'Tufic, Palermo, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'negro-cueva-de-cafe', name: 'Negro Cueva de Café', barrio: 'San Nicolás', zone: 'Centro', kind: 'Café de especialidad', why: 'Pionero del café de especialidad en el Microcentro, elegido entre las mejores cafeterías de Sudamérica y del mundo en 2026.', mapQuery: 'Negro Cueva de Café, San Nicolás, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'ciro-puerto-madero', name: 'Ciro', barrio: 'Puerto Madero', zone: 'Centro', kind: 'Café de especialidad', why: 'Café y cocina de inspiración italiana en Puerto Madero, elegido entre los mejores coffee shops de Argentina en 2026.', mapQuery: 'Ciro, Puerto Madero, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'cuervo-cafe', name: 'Cuervo Café', barrio: 'Palermo', zone: 'Palermo y Chacarita', kind: 'Café de especialidad', why: 'Café de especialidad de Palermo que tuesta sus propios granos y entró en el ranking de las mejores cafeterías de Sudamérica 2026.', mapQuery: 'Cuervo Café, Palermo, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'ninina', name: 'Ninina', barrio: 'Palermo', zone: 'Palermo y Chacarita', kind: 'Café de especialidad', why: 'Café, panadería y tostadero de Palermo, referente del brunch porteño y elegido entre los mejores de Sudamérica en 2026.', mapQuery: 'Ninina, Palermo, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'rita-specialty-coffee', name: 'Rita Specialty Coffee', barrio: 'Palermo', zone: 'Palermo y Chacarita', kind: 'Café de especialidad', why: 'Cafetería de Palermo que une café de especialidad, pastelería de autor y platos de cocina, en un espacio de diseño cuidado.', mapQuery: 'Rita Specialty Coffee, Palermo, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'zulu-haus', name: 'Zulu Haus', barrio: 'La Lucila', zone: 'Escapadas', kind: 'Café de especialidad', why: 'Café de especialidad en una casona centenaria de inspiración japonesa en La Lucila, entre los mejores de Sudamérica en 2026.', mapQuery: 'Zulu Haus, La Lucila (Vicente López), Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'grau-cebicheria', name: 'Grau Cebichería', barrio: 'Balvanera', zone: 'Centro', kind: 'Restaurante', why: 'Cebichería peruana del Abasto donde elegís el pescado fresco y lo ves preparar en la cocina abierta.', mapQuery: 'Grau Cebichería, Balvanera (Abasto), Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'kuro-kuma', name: 'Kuro Kuma', barrio: 'Belgrano', zone: 'Norte', kind: 'Restaurante', why: 'Noodle bar del Barrio Chino que mezcla recetas de Corea, Malasia, China y Tailandia, bajo el viaducto del tren Mitre.', mapQuery: 'Kuro Kuma, Belgrano (Barrio Chino), Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'cafe-margot', name: 'Café Margot', barrio: 'Boedo', zone: 'Oeste', kind: 'Bar notable', why: 'Bar notable de Boedo en un edificio de 1904, famoso por su sándwich de pavita al escabeche, que según cuentan probó Perón.', mapQuery: 'Café Margot, Boedo, Buenos Aires', verified: '2026-12-03' },
  { id: 'bar-oviedo', name: 'Bar Oviedo', barrio: 'Mataderos', zone: 'Oeste', kind: 'Bar notable', why: 'Antiguo bar de los payadores frente al corazón histórico de Mataderos, de principios del siglo XX y Sitio de Interés Cultural.', mapQuery: 'Bar Oviedo, Mataderos, Buenos Aires', verified: '2026-12-03' },
  { id: 'tres-monos', name: 'Tres Monos', barrio: 'Palermo', zone: 'Palermo y Chacarita', kind: 'Coctelería', why: 'Barra de esquina en Palermo que figura entre los mejores bares del mundo, con tragos hechos con bebidas e ingredientes argentinos.', mapQuery: 'Tres Monos, Guatemala 4899, Palermo, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'victor-audio-bar', name: 'Victor Audio Bar', barrio: 'Palermo', zone: 'Palermo y Chacarita', kind: 'Coctelería', why: 'Bar de escucha en Palermo pensado alrededor del sonido y la música; en 2026 entró al ranking de los 50 mejores bares del mundo.', mapQuery: 'Victor Audio Bar, Soler 5130, Palermo, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'presidente-bar', name: 'Presidente Bar', barrio: 'Recoleta', zone: 'Norte', kind: 'Coctelería', why: 'Coctelería elegante de Recoleta, de estética clásica y atención impecable, con un bar más reservado adentro. Un clásico de la noche.', mapQuery: 'Presidente Bar, Av. Presidente Manuel Quintana 188, Recoleta, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'puerta-uno', name: 'Puerta Uno', barrio: 'Belgrano', zone: 'Norte', kind: 'Coctelería', why: 'Uno de los primeros bares ocultos de Buenos Aires, detrás de una puerta negra en Belgrano: oscuro, elegante y con cócteles de autor.', mapQuery: 'Puerta Uno, Av. Juramento 1667, Belgrano, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'sesh-bar', name: 'SESH Bar', barrio: 'Palermo', zone: 'Palermo y Chacarita', kind: 'Coctelería', why: 'Bar secreto en Palermo Hollywood al que se entra por las heladeras de una cervecería; carta corta de cócteles de autor y terraza.', mapQuery: 'SESH Bar, Honduras 5916, Palermo, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'acuario-bar', name: 'Acuario Bar', barrio: 'Retiro', zone: 'Centro', kind: 'Coctelería', why: 'Bar del centro en el Edificio Bonet, con vinos de Mendoza y del norte, aperitivos y highballs: un after office con estilo en Retiro.', mapQuery: 'Acuario Bar, Paraguay 900, Retiro, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'crystal-bar', name: 'Crystal Bar (Alvear Icon)', barrio: 'Puerto Madero', zone: 'Centro', kind: 'Terraza', why: 'Bar en el piso 32 del hotel Alvear Icon: tragos y tapas con vista al río, la Reserva Ecológica y todo el perfil de la ciudad.', mapQuery: 'Alvear Icon Hotel, Aimé Painé 1130, Puerto Madero, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'alvear-roof-bar', name: 'Alvear Roof Bar', barrio: 'Recoleta', zone: 'Norte', kind: 'Terraza', why: 'La terraza del Alvear Palace, sobre la avenida Alvear: tragos clásicos bien hechos con vista a los techos de Recoleta.', mapQuery: 'Alvear Palace Hotel, Av. Alvear 1891, Recoleta, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'bocanada', name: 'Bocanada', barrio: 'San Telmo', zone: 'Sur', kind: 'Terraza', why: 'Bar de San Telmo con terraza, platos para compartir, cócteles creativos y noches con DJ, a pasos de la calle Defensa.', mapQuery: 'Bocanada, Bolívar 929, San Telmo, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'geppetto-bar', name: 'Geppetto Bar', barrio: 'Villa Urquiza', zone: 'Norte', kind: 'Terraza', why: 'Bar de barrio en Villa Urquiza con terraza urbana, ventanales y una carta que mezcla clásicos porteños con toques actuales.', mapQuery: 'Geppetto Bar, Pedro Rivera 5799, Villa Urquiza, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'buller', name: 'Buller', barrio: 'Recoleta', zone: 'Norte', kind: 'Cervecería', why: 'El primer brewpub de la ciudad, abierto en 1999 en Recoleta: cerveza propia, patio y terraza que mira al Cementerio de la Recoleta.', mapQuery: 'Buller, Junín 1747, Recoleta, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'rabieta', name: 'Rabieta (La París)', barrio: 'Palermo', zone: 'Palermo y Chacarita', kind: 'Cervecería', why: 'Cervecería artesanal dentro del histórico café La París del Hipódromo de Palermo, con más de veinte estilos de elaboración propia.', mapQuery: 'Rabieta La París, Av. del Libertador 3949, Palermo, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'hormiga-negra-almagro', name: 'Hormiga Negra (Almagro)', barrio: 'Almagro', zone: 'Oeste', kind: 'Cervecería', why: 'Bar de cerveza propia en Almagro, relajado y con buena música: un after office de barrio con comida para compartir.', mapQuery: 'Hormiga Negra, Lavalle 3565, Almagro, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'penon-del-aguila-puerto-madero', name: 'Peñón del Águila (Puerto Madero)', barrio: 'Puerto Madero', zone: 'Centro', kind: 'Cervecería', why: 'La cervecería nacida en La Cumbrecita, Córdoba, en una isla flotante de Puerto Madero con vista al Puente de la Mujer.', mapQuery: 'Peñón del Águila, Pierina Dealessi 701, Puerto Madero, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'cerveceria-unterturkheim', name: 'Cervecería Untertürkheim', barrio: 'San Telmo', zone: 'Sur', kind: 'Cervecería', why: 'Cervecería de temática alemana en San Telmo, con muchas cervezas importadas y una colección de vasos y botas que es todo un paseo.', mapQuery: 'Cervecería Untertürkheim, Humberto 1º 899, San Telmo, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'desarmadero', name: 'Desarmadero', barrio: 'Palermo', zone: 'Palermo y Chacarita', kind: 'Cervecería', why: 'Referente de la cerveza artesanal en Palermo desde 2017, con más de cuarenta canillas que rotan entre sus dos locales sobre Gorriti.', mapQuery: 'Desarmadero, Gorriti 4295, Palermo, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'bebop-club', name: 'Bebop Club', barrio: 'Palermo', zone: 'Palermo y Chacarita', kind: 'Música en vivo', why: 'Club de jazz en un sótano de Palermo con shows todos los días, piano de cola y una carta de vinos a la altura de la música.', mapQuery: 'Bebop Club, Uriarte 1658, Palermo, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'virasoro-bar', name: 'Virasoro Bar', barrio: 'Palermo', zone: 'Palermo y Chacarita', kind: 'Música en vivo', why: 'Bar de jazz en una casona art déco de Palermo, abierto desde 2001: un refugio del jazz moderno con músicos consagrados y nuevos.', mapQuery: 'Virasoro Bar, Guatemala 4328, Palermo, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'jazz-voyeur', name: 'Jazz Voyeur Club', barrio: 'Recoleta', zone: 'Norte', kind: 'Música en vivo', why: 'Club de jazz escondido en el subsuelo de un hotel de Recoleta, con veinte años de historia y música en vivo toda la semana.', mapQuery: 'Jazz Voyeur Club, Posadas 1557, Recoleta, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'prez-jazz-club', name: 'Prez Jazz & Music Club', barrio: 'Recoleta', zone: 'Norte', kind: 'Música en vivo', why: 'Club de jazz en el sótano de un pequeño hotel de Barrio Norte, armado para que la música suene mejor que en cualquier bar.', mapQuery: 'Prez Jazz Club, Anchorena 1347, Recoleta, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'swing-city', name: 'Swing City', barrio: 'Villa Crespo', zone: 'Palermo y Chacarita', kind: 'Música en vivo', why: 'Escuela de baile convertida en club de jazz en Villa Crespo: big bands al estilo de los años 30 y una pista llena de lindy hop.', mapQuery: 'Swing City, Av. Raúl Scalabrini Ortiz 103, Villa Crespo, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'la-trastienda', name: 'La Trastienda Club', barrio: 'Monserrat', zone: 'Centro', kind: 'Música en vivo', why: 'Sala histórica de recitales en el borde de San Telmo, con agenda de rock, pop, tango y artistas internacionales todo el año.', mapQuery: 'La Trastienda Club, Balcarce 460, Buenos Aires', verified: '2026-12-03' },
  { id: 'cafe-berlin', name: 'Café Berlín', barrio: 'Villa Devoto', zone: 'Oeste', kind: 'Música en vivo', why: 'Sala chica de Villa Devoto con recitales de cantautores, rock y folk: escuchar música de cerca, en un barrio fuera del circuito.', mapQuery: 'Café Berlín, Av. San Martín 6656, Villa Devoto, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'teatro-vorterix', name: 'Teatro Vorterix', barrio: 'Colegiales', zone: 'Palermo y Chacarita', kind: 'Música en vivo', why: 'Teatro de recitales en Colegiales con agenda de bandas nacionales e internacionales de rock, pop y metal durante todo el año.', mapQuery: 'Teatro Vorterix, Av. Federico Lacroze 3455, Colegiales, Buenos Aires', verified: '2026-12-03' },
  { id: 'torquato-tasso', name: 'Torquato Tasso', barrio: 'San Telmo', zone: 'Sur', kind: 'Música en vivo', why: 'Institución de San Telmo ligada al tango, con buena acústica, aire de bodegón elegante y también ciclos de jazz y folklore.', mapQuery: 'Torquato Tasso, Defensa 1575, San Telmo, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'taburete-club-de-comedia', name: 'Taburete Club de Comedia', barrio: 'Palermo', zone: 'Palermo y Chacarita', kind: 'Stand-up', why: 'Club de comedia en Palermo dedicado al stand-up desde 2018: mesas, tragos y varios shows por noche, cerca de Plaza Serrano.', mapQuery: 'Taburete Club de Comedia, Thames 1511, Palermo, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'stand-up-club', name: 'Stand Up Club', barrio: 'Recoleta', zone: 'Norte', kind: 'Stand-up', why: 'Sala íntima de stand-up en Recoleta, con comida, comediantes que rotan y noches de micrófono abierto para nuevos talentos.', mapQuery: 'Stand Up Club, Paraná 1021, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'paseo-la-plaza', name: 'Paseo La Plaza', barrio: 'San Nicolás', zone: 'Centro', kind: 'Stand-up', why: 'El complejo de salas de la calle Corrientes con más funciones de stand-up de la ciudad, desde temprano hasta la trasnoche.', mapQuery: 'Paseo La Plaza, Av. Corrientes 1660, Buenos Aires', verified: '2026-12-03' },
  { id: 'la-paila', name: 'La Paila', barrio: 'Palermo', zone: 'Palermo y Chacarita', kind: 'Peña', why: 'Peña de Palermo dedicada al folklore del norte argentino, con música en vivo y comida regional para acompañar con vino.', mapQuery: 'La Paila, Costa Rica 4848, Palermo, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'la-morena', name: 'La Morena', barrio: 'Recoleta', zone: 'Norte', kind: 'Peña', why: 'Peña con comida regional en el límite de Recoleta y Palermo, donde de noche se arma la guitarreada entre empanadas y vino.', mapQuery: 'La Morena, Austria 2032, Recoleta, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'pulperia-argentina', name: 'Pulpería Argentina', barrio: 'San Telmo', zone: 'Sur', kind: 'Peña', why: 'Casona colonial de San Telmo con más de 300 años convertida en pulpería, con peñas folklóricas, música en vivo y cocina criolla.', mapQuery: 'Pulpería Argentina, Defensa 1350, San Telmo, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'pena-casa-de-la-cultura', name: 'Peña de la Casa de la Cultura', barrio: 'Monserrat', zone: 'Centro', kind: 'Peña', why: 'Peña folklórica gratuita en el subsuelo de la Casa de la Cultura, sobre la Avenida de Mayo, con clase de baile y música en vivo.', mapQuery: 'Casa de la Cultura, Av. de Mayo 575, Buenos Aires', verified: '2026-12-03' },
  { id: 'el-beso', name: 'El Beso', barrio: 'Balvanera', zone: 'Centro', kind: 'Milonga', why: 'Salón chico y tradicional de tango en el centro, con milongas casi todos los días y códigos clásicos, ideal para quien ya baila.', mapQuery: 'El Beso, Riobamba 416, Buenos Aires', verified: '2026-12-03' },
  { id: 'club-sunderland', name: 'Club Sunderland', barrio: 'Villa Urquiza', zone: 'Norte', kind: 'Milonga', why: 'Club de barrio de Villa Urquiza con milonga en su salón: tango bailado por porteños de toda la vida, lejos del centro.', mapQuery: 'Club Sunderland, Lugones 3161, Villa Urquiza, Buenos Aires', verified: '2026-12-03' },
  { id: 'club-gricel', name: 'Club Gricel', barrio: 'San Cristóbal', zone: 'Centro', kind: 'Milonga', why: 'Club de tango clásico en San Cristóbal con varias milongas por semana, pista amplia y la música de las grandes orquestas.', mapQuery: 'Club Gricel, La Rioja 1180, San Cristóbal, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'club-villa-malcolm', name: 'Club Villa Malcolm', barrio: 'Villa Crespo', zone: 'Palermo y Chacarita', kind: 'Milonga', why: 'Club de barrio de Villa Crespo que de noche se llena de milongueros: tango con ambiente relajado y público de todas las edades.', mapQuery: 'Club Villa Malcolm, Av. Córdoba 5064, Villa Crespo, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'salon-marabu', name: 'Salón Marabú', barrio: 'San Nicolás', zone: 'Centro', kind: 'Milonga', why: 'Salón histórico del tango en pleno microcentro, sobre la calle Maipú, con milongas en un ambiente que conserva el aire de época.', mapQuery: 'Salón Marabú, Maipú 365, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'los-laureles', name: 'Los Laureles', barrio: 'Barracas', zone: 'Sur', kind: 'Milonga', why: 'Bar notable de Barracas con más de 130 años, donde se baila tango con bandoneón, guitarras y cantores en vivo.', mapQuery: 'Los Laureles, Av. Iriarte 2290, Barracas, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'crobar', name: 'Crobar', barrio: 'Palermo', zone: 'Palermo y Chacarita', kind: 'Boliche', why: 'Club de música electrónica en los bosques de Palermo, con DJs nacionales e internacionales y una pista grande de techno y house.', mapQuery: 'Crobar, Paseo de la Infanta, Palermo, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'mandarine-park', name: 'Mandarine Park', barrio: 'Palermo', zone: 'Palermo y Chacarita', kind: 'Boliche', why: 'Predio junto al Río de la Plata en Costanera Norte para grandes fiestas de música electrónica, al aire libre o bajo carpa.', mapQuery: 'Mandarine Park, Costanera Norte, Buenos Aires', photoIllustrative: true, verified: '2026-12-03' },
  { id: 'bar-sur', name: 'Bar Sur', barrio: 'San Telmo', zone: 'Sur', kind: 'Milonga', why: 'Bar notable de San Telmo, abierto desde 1967, con show de tango y opción de clase introductoria en una sala chica.', mapQuery: 'Bar Sur, Estados Unidos 299, San Telmo', verified: '2026-12-04' },
  { id: 'el-querandi', name: 'El Querandí', barrio: 'Monserrat', zone: 'Centro', kind: 'Música en vivo', why: 'Bar notable de 1920 en Perú y Moreno, con cena show de tango que recorre la historia del género.', mapQuery: 'El Querandí, Perú 302, Monserrat', photoIllustrative: true, verified: '2026-12-04' },
  { id: 'el-viejo-almacen', name: 'El Viejo Almacén', barrio: 'San Telmo', zone: 'Sur', kind: 'Música en vivo', why: 'Tanguería histórica de San Telmo, en un edificio de 1769, con cena show todas las noches.', mapQuery: 'El Viejo Almacén, Independencia 300, San Telmo', verified: '2026-12-04' },
  { id: 'la-ventana', name: 'La Ventana', barrio: 'San Telmo', zone: 'Sur', kind: 'Música en vivo', why: 'Conventillo restaurado donde un show con más de 30 artistas mezcla tango y folklore, con cena y bodega.', mapQuery: 'La Ventana, Balcarce 431, San Telmo', photoIllustrative: true, verified: '2026-12-04' },
  { id: 'madero-tango', name: 'Madero Tango', barrio: 'Puerto Madero', zone: 'Centro', kind: 'Música en vivo', why: 'Cena show de tango y folklore en Puerto Madero, con varias modalidades y clase de tango opcional.', mapQuery: 'Madero Tango, Alicia Moreau de Justo 2100, Puerto Madero', photoIllustrative: true, verified: '2026-12-04' },
  { id: 'confiteria-la-ideal', name: 'Confitería La Ideal', barrio: 'San Nicolás', zone: 'Centro', kind: 'Bar notable', why: 'Confitería de 1912 con cúpula de vitrales, restaurada y reabierta en 2022, en pleno microcentro.', mapQuery: 'Confitería La Ideal, Suipacha 384', verified: '2026-12-04' },
  { id: 'museo-de-los-ninos-abasto', name: 'Museo de los Niños Abasto', barrio: 'Balvanera', zone: 'Centro', kind: 'Experiencia', why: 'Una ciudad a escala de los chicos dentro del Shopping Abasto: juegan a ser bomberos, médicos o cajeros.', kids: true, mapQuery: 'Museo de los Niños, Corrientes 3247', photo: false, verified: '2026-12-04' },
  { id: 'bar-de-rodney', name: 'Bar de Rodney', barrio: 'Chacarita', zone: 'Palermo y Chacarita', kind: 'Bar notable', why: 'Bar de Chacarita que nació en los años treinta como almacén y fue punto de encuentro de músicos del rock local; la Legislatura lo declaró de Interés Cultural.', mapQuery: 'Rodney 400, Chacarita, Buenos Aires', photoIllustrative: true, verified: '2026-12-05' },
  { id: 'sky-bar-pulitzer', name: 'Sky Bar del Hotel Pulitzer', barrio: 'Retiro', zone: 'Centro', kind: 'Coctelería', why: 'Bar en la terraza del piso 13 de un hotel de Retiro, con vista abierta de la ciudad y tragos de autor.', mapQuery: 'Sky Bar Hotel Pulitzer, Maipú 907, Buenos Aires', photoIllustrative: true, verified: '2026-12-05' },
  { id: 'cafe-san-bernardo', name: 'Café San Bernardo (El Sanber)', barrio: 'Villa Crespo', zone: 'Palermo y Chacarita', kind: 'Bar notable', why: 'Bar notable de Villa Crespo abierto en 1912, con salón de billares y torneos de metegol, ping pong y pool.', mapQuery: 'Café San Bernardo, Av. Corrientes 5436, Buenos Aires', photoIllustrative: true, verified: '2026-12-05' },
  { id: 'salon-pueyrredon', name: 'Salón Pueyrredón', barrio: 'Palermo', zone: 'Palermo y Chacarita', kind: 'Música en vivo', why: 'Salón de música en vivo sobre la avenida Santa Fe, con bandas de todo tipo, sobre todo punk rock, y también recitales acústicos y lecturas de poesía.', mapQuery: 'Salón Pueyrredón, Av. Santa Fe 4560, Buenos Aires', photoIllustrative: true, verified: '2026-12-05' },
  { id: 'centro-cultural-matienzo', name: 'Centro Cultural Matienzo', barrio: 'Villa Crespo', zone: 'Palermo y Chacarita', kind: 'Música en vivo', why: 'Casona de tres pisos con teatro, muestras, poesía, música en vivo, barras en cada piso y una terraza; de noche funciona como club.', mapQuery: 'Centro Cultural Matienzo, Pringles 1249, Buenos Aires', photoIllustrative: true, verified: '2026-12-05' },
  { id: 'el-tropezon', name: 'El Tropezón', barrio: 'Balvanera', zone: 'Centro', kind: 'Restaurante', why: 'Restaurante fundado en 1896, de los más antiguos de la ciudad, famoso por su puchero de gallina; Sitio de Interés Cultural desde 2019.', mapQuery: 'El Tropezón, Av. Callao 248, Buenos Aires', photoIllustrative: true, verified: '2026-12-05' },
  { id: 'bar-el-colonial', name: 'Bar El Colonial', barrio: 'Monserrat', zone: 'Centro', kind: 'Bar notable', why: 'Bar notable de Monserrat que conserva ladrillos de la época colonial, a una cuadra de la Manzana de las Luces; salió en la película Nueve reinas.', mapQuery: 'Bar El Colonial, Av. Belgrano 599, Buenos Aires', photoIllustrative: true, verified: '2026-12-05' },
  { id: 'mercat-villa-crespo', name: 'Mercat Villa Crespo', barrio: 'Villa Crespo', zone: 'Palermo y Chacarita', kind: 'Feria y mercado', why: 'Mercado gastronómico de tres plantas en Villa Crespo, con comida de calidad, un callejón asiático, bar de tragos y eventos.', mapQuery: 'Mercat Villa Crespo, Thames 747, Buenos Aires', photo: false, verified: '2026-12-05' },
  { id: 'mercado-soho', name: 'Mercado Soho', barrio: 'Palermo', zone: 'Palermo y Chacarita', kind: 'Feria y mercado', why: 'Mercado gastronómico de dos pisos en Palermo con once propuestas de cocinas del mundo: comida al paso abajo y platos más elaborados arriba.', mapQuery: 'Mercado Soho, Armenia 1744, Buenos Aires', photo: false, verified: '2026-12-05' },
  { id: 'mercado-san-nicolas', name: 'Mercado San Nicolás', barrio: 'San Nicolás', zone: 'Centro', kind: 'Feria y mercado', why: 'Mercado renovado en 2019 sobre Av. Córdoba, con puestos de frescos, patio de comidas y propuesta saludable, pensado para comer después de las compras.', mapQuery: 'Mercado San Nicolás, Av. Córdoba 1750, Buenos Aires', photo: false, verified: '2026-12-05' },
];


export function placesIn(where: { zone?: PlaceZone; barrio?: string }): Place[] {
  const key = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  return PLACES.filter((p) => (!where.zone || p.zone === where.zone) && (!where.barrio || key(p.barrio) === key(where.barrio)));
}
