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
  | 'Parque temático';

/** Lugares que abren y cierran seguido (comer, beber, salir): se publican con fuente y fecha de verificación, y se
 * vuelven a verificar todos los meses (si no, salen). */
export const VOLATILE_KINDS: readonly PlaceKind[] = ['Bar notable', 'Coctelería', 'Restaurante', 'Milonga', 'Música en vivo', 'Experiencia', 'Parque temático'];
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
  { id: 'cafe-tortoni', name: 'Café Tortoni', barrio: 'Monserrat', zone: 'Centro', kind: 'Café y bar', why: 'El café notable más famoso de la ciudad, sobre la Avenida de Mayo.' },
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
  { id: 'cementerio-chacarita', name: 'Cementerio de la Chacarita', barrio: 'Chacarita', zone: 'Palermo y Chacarita', kind: 'Paseo', why: 'El cementerio más grande de la ciudad, donde descansa Gardel; patrimonio y silencio.' },
  { id: 'mercado-de-pulgas', name: 'Mercado de Pulgas', barrio: 'Colegiales', zone: 'Palermo y Chacarita', kind: 'Feria y mercado', why: 'Galpón lleno de muebles antiguos, objetos raros y cosas para revolver.', mapQuery: 'Mercado de Pulgas, Colegiales' },

  // ---------- Norte ----------
  { id: 'cementerio-recoleta', name: 'Cementerio de la Recoleta', barrio: 'Recoleta', zone: 'Norte', kind: 'Paseo', why: 'Una ciudad de mausoleos y esculturas, con la tumba de Evita.' },
  { id: 'bellas-artes', name: 'Museo Nacional de Bellas Artes', barrio: 'Recoleta', zone: 'Norte', kind: 'Museo', why: 'La gran colección de arte del país, de los clásicos europeos al arte argentino.' },
  { id: 'floralis', name: 'Floralis Genérica', barrio: 'Recoleta', zone: 'Norte', kind: 'Paseo', why: 'La flor gigante de metal en la Plaza de las Naciones Unidas; linda foto y parque alrededor.', free: true },
  { id: 'centro-cultural-recoleta', name: 'Centro Cultural Recoleta', barrio: 'Recoleta', zone: 'Norte', kind: 'Cultura', why: 'Muestras, música y actividades en un ex convento junto al cementerio.' },
  { id: 'barrio-chino', name: 'Barrio Chino', barrio: 'Belgrano', zone: 'Norte', kind: 'Feria y mercado', why: 'Pocas cuadras con almacenes asiáticos, comida callejera y su arco de entrada.', mapQuery: 'Barrio Chino, Arribeños, Belgrano' },
  { id: 'barrancas-belgrano', name: 'Barrancas de Belgrano', barrio: 'Belgrano', zone: 'Norte', kind: 'Parque', why: 'Parque en desnivel con glorieta y árboles añosos, a metros del Barrio Chino.', free: true, kids: true },
  { id: 'museo-larreta', name: 'Museo de Arte Español Enrique Larreta', barrio: 'Belgrano', zone: 'Norte', kind: 'Museo', why: 'Casona con arte español y un jardín andaluz escondido.' },
  { id: 'parque-memoria', name: 'Parque de la Memoria', barrio: 'Belgrano', zone: 'Norte', kind: 'Parque', why: 'Monumento a las víctimas del terrorismo de Estado, frente al río.', free: true, mapQuery: 'Parque de la Memoria, Costanera Norte' },
  { id: 'parque-saavedra', name: 'Parque Saavedra', barrio: 'Saavedra', zone: 'Norte', kind: 'Parque', why: 'Parque de barrio amplio, con juegos y pasto para una tarde tranquila.', free: true, kids: true },

  // ---------- Sur ----------
  { id: 'caminito', name: 'Caminito', barrio: 'La Boca', zone: 'Sur', kind: 'Paseo', why: 'El pasaje de casas de chapa de colores, con tango en la calle; el clásico de La Boca.', free: true },
  { id: 'feria-san-telmo', name: 'Feria de San Telmo', barrio: 'San Telmo', zone: 'Sur', kind: 'Feria y mercado', why: 'Los domingos, antigüedades, artesanías y música a lo largo de la calle Defensa.', free: true, mapQuery: 'Plaza Dorrego, San Telmo' },
  { id: 'mercado-san-telmo', name: 'Mercado de San Telmo', barrio: 'San Telmo', zone: 'Sur', kind: 'Feria y mercado', why: 'Mercado de hierro de fines del siglo XIX, con puestos de comida y antigüedades.' },
  { id: 'usina-del-arte', name: 'Usina del Arte', barrio: 'La Boca', zone: 'Sur', kind: 'Cultura', why: 'Ex usina eléctrica con conciertos, muestras y actividades para chicos.', kids: true },
  { id: 'proa', name: 'Fundación Proa', barrio: 'La Boca', zone: 'Sur', kind: 'Museo', why: 'Arte contemporáneo frente a la Vuelta de Rocha, con una terraza con vista al Riachuelo.' },
  { id: 'quinquela', name: 'Museo Benito Quinquela Martín', barrio: 'La Boca', zone: 'Sur', kind: 'Museo', why: 'La casa del pintor del puerto de La Boca, con terrazas llenas de esculturas.' },
  { id: 'pasaje-lanin', name: 'Pasaje Lanín', barrio: 'Barracas', zone: 'Sur', kind: 'Paseo', why: 'Una cuadra entera cubierta de mosaicos de colores en las fachadas.', free: true },
  { id: 'parque-lezama', name: 'Parque Lezama', barrio: 'San Telmo', zone: 'Sur', kind: 'Parque', why: 'Parque histórico en barranca, al lado del Museo Histórico Nacional.', free: true, kids: true },
  { id: 'museo-pasion-boquense', name: 'La Bombonera y su museo', barrio: 'La Boca', zone: 'Sur', kind: 'Museo', why: 'El estadio de Boca Juniors y el museo del club, para futboleros.', kids: true, mapQuery: 'Museo de la Pasión Boquense' },

  // ---------- Oeste ----------
  { id: 'feria-mataderos', name: 'Feria de Mataderos', barrio: 'Mataderos', zone: 'Oeste', kind: 'Feria y mercado', why: 'Feria criolla con comidas regionales, artesanías y folclore en la calle. Funciona solo algunos días: consultá antes.', mapQuery: 'Feria de Mataderos, Lisandro de la Torre y Avenida de los Corrales' },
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
  { id: 'colonia', name: 'Colonia del Sacramento (Uruguay)', barrio: 'Colonia', zone: 'Escapadas', kind: 'Paseo', why: 'Barrio histórico colonial al otro lado del río, a un viaje en ferry. Llevá documento.', mapQuery: 'Barrio Histórico, Colonia del Sacramento' },

  // ---------- Comer, beber y salir (verificados: fuente + fecha) ----------
  { id: 'las-violetas', name: 'Confitería Las Violetas', barrio: 'Almagro', zone: 'Oeste', kind: 'Bar notable', why: 'Confitería centenaria de Almagro, famosa por sus meriendas, sus vitrales y su salón de otra época.', photo: false, verified: '2026-12-02' },
  { id: 'cafe-de-los-angelitos', name: 'Café de los Angelitos', barrio: 'Balvanera', zone: 'Centro', kind: 'Bar notable', why: 'Café histórico de Rivadavia y Rincón, ligado a Gardel, con espectáculos de tango.', photo: false, verified: '2026-12-02' },
  { id: 'la-biela', name: 'La Biela', barrio: 'Recoleta', zone: 'Norte', kind: 'Bar notable', why: 'El café clásico de Recoleta, frente a la iglesia del Pilar, elegido por Borges y Bioy Casares.', photo: false, verified: '2026-12-02' },
  { id: 'bar-el-federal', name: 'Bar El Federal', barrio: 'San Telmo', zone: 'Sur', kind: 'Bar notable', why: 'Bar notable de San Telmo en un edificio del siglo XIX, con mostrador de madera y comida de bodegón.', photo: false, verified: '2026-12-02' },
  { id: '36-billares', name: '36 Billares', barrio: 'Monserrat', zone: 'Centro', kind: 'Bar notable', why: 'Bar notable de la Avenida de Mayo con mesas de billar, tango y más de un siglo de historia.', photo: false, verified: '2026-12-02' },
  { id: 'floreria-atlantico', name: 'Florería Atlántico', barrio: 'Retiro', zone: 'Centro', kind: 'Coctelería', why: 'Coctelería escondida debajo de una florería, entre los mejores bares de América Latina.', photo: false, verified: '2026-12-02' },
  { id: 'don-julio', name: 'Don Julio', barrio: 'Palermo', zone: 'Palermo y Chacarita', kind: 'Restaurante', why: 'La parrilla más reconocida de Buenos Aires, con estrella Michelin y en la lista de los 50 mejores del mundo.', photo: false, verified: '2026-12-02' },
  { id: 'el-preferido-de-palermo', name: 'El Preferido de Palermo', barrio: 'Palermo', zone: 'Palermo y Chacarita', kind: 'Restaurante', why: 'Bodegón de 1952 renovado por los dueños de Don Julio: clásicos porteños de cocina española e italiana.', photo: false, verified: '2026-12-02' },
  { id: 'la-catedral-club', name: 'La Catedral Club', barrio: 'Almagro', zone: 'Oeste', kind: 'Milonga', why: 'Milonga de Almagro en un galpón con aire bohemio, con clases para empezar a bailar tango.', photo: false, verified: '2026-12-02' },
  { id: 'salon-canning', name: 'Salón Canning', barrio: 'Palermo', zone: 'Palermo y Chacarita', kind: 'Milonga', why: 'Una de las milongas más famosas de la ciudad, donde bailan porteños y visitantes.', photo: false, verified: '2026-12-02' },
  { id: 'la-viruta', name: 'La Viruta Tango Club', barrio: 'Palermo', zone: 'Palermo y Chacarita', kind: 'Milonga', why: 'Milonga de Palermo con clases para principiantes antes de bailar, hasta tarde en la noche.', photo: false, verified: '2026-12-02' },
  { id: 'niceto-club', name: 'Niceto Club', barrio: 'Palermo', zone: 'Palermo y Chacarita', kind: 'Música en vivo', why: 'Sala de recitales y fiestas de Palermo, un clásico de la noche porteña.', photo: false, verified: '2026-12-02' },

  // ---------- Experiencias (verificadas: fuente + fecha) ----------
  { id: 'kartodromo-villa-riachuelo', name: 'Kartódromo de Villa Riachuelo', barrio: 'Villa Riachuelo', zone: 'Oeste', kind: 'Experiencia', why: 'Circuito de karting de unos 900 metros en la ciudad, con alquiler de karts y escuela de manejo.', photoIllustrative: true, verified: '2026-12-02' },
  { id: 'laser-games', name: 'Laser Games', barrio: 'Caballito', zone: 'Oeste', kind: 'Experiencia', why: 'Laser tag en equipos en arenas oscuras con luces y humo, con sedes en Caballito y Núñez.', kids: true, photoIllustrative: true, verified: '2026-12-02' },
  { id: 'paintball-la-colina', name: 'Paintball La Colina', barrio: 'General Rodríguez', zone: 'Escapadas', kind: 'Experiencia', why: 'Campo de paintball al aire libre a unos 40 minutos del Obelisco, para jugar en equipos.', photoIllustrative: true, verified: '2026-12-02' },
  { id: 'eureka-escape', name: 'Eureka, desafío de escape', barrio: 'Palermo', zone: 'Palermo y Chacarita', kind: 'Experiencia', why: 'Escape rooms en Palermo: un equipo, una sala temática y una hora para resolver acertijos y salir.', kids: true, photoIllustrative: true, verified: '2026-12-02' },
  { id: 'escape-games', name: 'Escape Games', barrio: 'Palermo', zone: 'Palermo y Chacarita', kind: 'Experiencia', why: 'Una de las cadenas de escape rooms mejor valoradas de la ciudad, con sede en Palermo.', kids: true, photoIllustrative: true, verified: '2026-12-02' },
  { id: 'club-del-escape', name: 'Club del Escape', barrio: 'Palermo', zone: 'Palermo y Chacarita', kind: 'Experiencia', why: 'Diez salas de escape entre sus sedes de Palermo y Colegiales, con temáticas para todos los gustos.', kids: true, photoIllustrative: true, verified: '2026-12-02' },
  { id: 'altitude-trampoline', name: 'Altitude Trampoline Park', barrio: 'Belgrano', zone: 'Norte', kind: 'Experiencia', why: 'Parque de trampolines con pared de escalada, pileta de goma espuma y zona de parkour.', kids: true, photoIllustrative: true, verified: '2026-12-02' },
  { id: 're-saltar', name: 'Re-Saltar', barrio: 'Boedo', zone: 'Oeste', kind: 'Experiencia', why: 'Parque de camas elásticas y trampolines en Boedo, para chicos y grandes.', kids: true, photoIllustrative: true, verified: '2026-12-02' },
  { id: 'paloko-bowling', name: 'Paloko', barrio: 'Belgrano', zone: 'Norte', kind: 'Experiencia', why: 'Bowling en Belgrano con muchas pistas y equipo liviano para chicos.', kids: true, photoIllustrative: true, verified: '2026-12-02' },
  { id: 'thelonious', name: 'Thelonious Club', barrio: 'Palermo', zone: 'Palermo y Chacarita', kind: 'Música en vivo', why: 'Club de jazz de Palermo con funciones casi todas las noches y muy buena acústica.', photoIllustrative: true, verified: '2026-12-02' },
  { id: 'borges-1975', name: 'Borges 1975', barrio: 'Palermo', zone: 'Palermo y Chacarita', kind: 'Música en vivo', why: 'Librería, bar y club de jazz en una casona de Palermo Soho.', photoIllustrative: true, verified: '2026-12-02' },
  { id: 'kayak-delta', name: 'Kayak en el Delta de Tigre', barrio: 'Tigre', zone: 'Escapadas', kind: 'Experiencia', why: 'Paseos guiados en kayak por los ríos y canales del Delta, a menos de una hora de la ciudad.', photoIllustrative: true, verified: '2026-12-02' },
  { id: 'temaiken', name: 'Temaikèn', barrio: 'Escobar', zone: 'Escapadas', kind: 'Parque temático', why: 'Bioparque con animales de todo el mundo en ambientes naturales, a una hora de la ciudad.', kids: true, verified: '2026-12-02' },
  { id: 'tecnopolis', name: 'Tecnópolis', barrio: 'Villa Martelli', zone: 'Escapadas', kind: 'Parque temático', why: 'Gran parque de ciencia, tecnología y arte en Villa Martelli, que abre por temporadas.', kids: true, verified: '2026-12-02' },
  { id: 'ecoparque', name: 'Ecoparque de Buenos Aires', barrio: 'Palermo', zone: 'Palermo y Chacarita', kind: 'Parque', why: 'El antiguo zoológico de Palermo, hoy un parque de conservación con recorridos y actividades.', kids: true, verified: '2026-12-02' },
  { id: 'bar-conde', name: 'Bar Conde', barrio: 'Colegiales', zone: 'Palermo y Chacarita', kind: 'Bar notable', why: 'Bar notable de Colegiales, en la esquina de Conde y Federico Lacroze, reconocido por la Ciudad desde 2026.', photo: false, verified: '2026-12-03' },
  { id: 'cafe-rivas', name: 'Café Rivas', barrio: 'San Telmo', zone: 'Sur', kind: 'Bar notable', why: 'Café de esquina en San Telmo, sumado a la lista de Bares Notables de la Ciudad en 2026.', photo: false, verified: '2026-12-03' },
  { id: 'confiteria-el-greco', name: 'Confitería El Greco', barrio: 'Caballito', zone: 'Oeste', kind: 'Bar notable', why: 'Confitería de la avenida Rivadavia en Caballito, reconocida como Bar Notable en 2026.', photo: false, verified: '2026-12-03' },
  { id: 'cafe-plaza-caballito', name: 'Café Plaza', barrio: 'Caballito', zone: 'Oeste', kind: 'Bar notable', why: 'Café de Caballito sobre Rivadavia, incorporado a los Bares Notables de la Ciudad en 2026.', photo: false, verified: '2026-12-03' },
  { id: 'josephinas-cafe', name: 'Josephina’s Café', barrio: 'Recoleta', zone: 'Norte', kind: 'Bar notable', why: 'Café de Recoleta, en la calle Guido, reconocido como Bar Notable en 2026.', photo: false, verified: '2026-12-03' },
  { id: 'la-orquidea', name: 'La Orquídea', barrio: 'Almagro', zone: 'Oeste', kind: 'Bar notable', why: 'Bar de la avenida Corrientes en Almagro, uno de los 12 Bares Notables sumados en 2026.', photo: false, verified: '2026-12-03' },
  { id: 'la-escuela-nunez', name: 'La Escuela', barrio: 'Núñez', zone: 'Norte', kind: 'Bar notable', why: 'Bar notable de Núñez, en Manuela Pedraza y Vidal: un lugar de barrio lejos del circuito turístico.', photo: false, verified: '2026-12-03' },
  { id: 'bar-portuario', name: 'Bar Portuario', barrio: 'La Boca', zone: 'Sur', kind: 'Bar notable', why: 'Bar de La Boca, a pasos del Riachuelo, reconocido por la Ciudad como Bar Notable en 2026.', photo: false, verified: '2026-12-03' },
  { id: 'boca-a-boca', name: 'Boca a Boca', barrio: 'La Boca', zone: 'Sur', kind: 'Bar notable', why: 'Bar notable sobre la avenida Pérez Galdós, en el corazón de La Boca.', photo: false, verified: '2026-12-03' },
  { id: 'bar-via-71', name: 'Bar Vía 71', barrio: 'San Nicolás', zone: 'Centro', kind: 'Bar notable', why: 'Bar notable de San Nicolás, sobre la calle Viamonte, sumado a la lista de la Ciudad en 2026.', photo: false, verified: '2026-12-03' },
  { id: 'la-opera-corrientes', name: 'La Ópera', barrio: 'San Nicolás', zone: 'Centro', kind: 'Bar notable', why: 'Bar de la avenida Corrientes en San Nicolás, reconocido como Bar Notable en 2026.', photo: false, verified: '2026-12-03' },
  { id: 'cafe-cortazar', name: 'Café Cortázar', barrio: 'Palermo', zone: 'Palermo y Chacarita', kind: 'Bar notable', why: 'Café de Palermo en Cabrera y Medrano, un clásico de barrio entre los Bares Notables de 2026.', photo: false, verified: '2026-12-03' },
  { id: 'parque-de-la-costa', name: 'Parque de la Costa', barrio: 'Tigre', zone: 'Escapadas', kind: 'Parque temático', why: 'Parque de diversiones de Tigre con montañas rusas, juegos familiares, atracciones infantiles y shows.', kids: true, verified: '2026-12-03' },
];


export function placesIn(where: { zone?: PlaceZone; barrio?: string }): Place[] {
  const key = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  return PLACES.filter((p) => (!where.zone || p.zone === where.zone) && (!where.barrio || key(p.barrio) === key(where.barrio)));
}
