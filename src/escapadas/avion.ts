// Escapadas en avión: destinos de Argentina para 2 a 4 días, con vuelo directo desde Buenos Aires (dueño, 11/12/2026:
// "Escapadas hasta 4 días pero en avión dentro de Argentina. Top cosas para hacer"). Viven dentro de /escapadas, en la
// pestaña "Con avión". Datos estables: nunca precios ni horarios de vuelos (cambian todas las semanas; se confirman en la
// aerolínea). El tiempo de vuelo es el aproximado del vuelo directo desde Aeroparque (AEP) o Ezeiza (EZE).

export interface CosaParaHacer {
  titulo: string;
  texto: string;
}

export interface EscapadaAvion {
  slug: string;
  nombre: string;
  /** Provincia. */
  provincia: string;
  /** Respuesta primero: qué es y para quién (25 a 60 palabras). */
  lead: string;
  /** Minutos de vuelo directo aproximados desde Buenos Aires. */
  vueloMin: number;
  /** Aeropuerto de destino: nombre y código IATA, por ejemplo "Aeropuerto de Bariloche (BRC)". */
  aeropuerto: string;
  /** Días recomendados: 2, 3 o 4 (nunca más de 4). */
  dias: 2 | 3 | 4;
  /** Mejor época, en pocas palabras ("todo el año", "de octubre a abril"). */
  temporada: string;
  /** Top cosas para hacer: 5 a 7, de la imperdible a la opcional. */
  top: readonly CosaParaHacer[];
  /** Comer: lo típico del lugar, sin nombres de locales que no verificamos. */
  comer: string;
  /** Del aeropuerto al centro y cómo moverse (sin precios). */
  llegar: string;
  /** Consejos prácticos (clima, reservas, qué llevar). */
  tips: readonly string[];
  coords: readonly [number, number];
  /** Fuentes que se pueden abrir (oficial de turismo, parque nacional, aerolínea o medio confiable del año). */
  fuentes: readonly string[];
  verified: string;
}

export const AVION_PATH = '/escapadas/en-avion';
export const avionPath = (slug: string) => `${AVION_PATH}/${slug}`;

/** "1 h 50 min de vuelo": redondeado a 5 minutos. */
export function vueloLabel(min: number): string {
  const m = Math.max(5, Math.round(min / 5) * 5);
  const h = Math.floor(m / 60);
  const r = m % 60;
  if (h === 0) return `${m} min de vuelo`;
  return r ? `${h} h ${r} min de vuelo` : `${h} ${h === 1 ? 'hora' : 'horas'} de vuelo`;
}

export const diasLabel = (d: EscapadaAvion['dias']) => `${d} días`;

const VUELOS_AEROLINEAS = 'https://www.kayak.com.ar/Aerolineas-Argentinas.AR.airline.html';
const FRECUENCIAS_VERANO = 'https://www.forbesargentina.com/lifestyle/el-mapa-aereo-verano-2027-cuales-son-destinos-argentinos-tendran-mas-vuelos-n98954';

// De menos a más vuelo. Tiempos: aproximados del vuelo directo desde Aeroparque o Ezeiza (horarios de Aerolíneas Argentinas
// listados en Kayak, 11/12/2026; Forbes Argentina, 28/09/2026, para las frecuencias de enero de 2027).
export const ESCAPADAS_AVION: readonly EscapadaAvion[] = [
  {
    slug: 'cordoba',
    nombre: 'Córdoba y sus sierras',
    provincia: 'Córdoba',
    lead: 'Córdoba es la escapada en avión más corta: unos 90 minutos de vuelo y tenés ciudad histórica, sierras, ríos y pueblos de montaña. Va para quien quiere naturaleza y buena mesa sin mucho trámite, en 3 días y con auto alquilado.',
    vueloMin: 90,
    aeropuerto: 'Aeropuerto Ambrosio Taravella (COR)',
    dias: 3,
    temporada: 'Todo el año; las sierras lucen más de primavera a otoño',
    top: [
      { titulo: 'Manzana Jesuítica y Cabildo', texto: 'El casco histórico de Córdoba concentra el Patrimonio Jesuita: iglesias, la universidad más antigua del país y el Cabildo frente a la plaza San Martín. Se recorre a pie.' },
      { titulo: 'Nueva Córdoba y Güemes', texto: 'Dos barrios para caminar de tarde: Nueva Córdoba, universitario y con parques; Güemes, de casas bajas, bares y ferias de diseño.' },
      { titulo: 'Calamuchita: Villa General Belgrano y La Cumbrecita', texto: 'Pueblos de aire alpino con cerveza artesanal, repostería y arroyos. La Cumbrecita es peatonal y ideal para caminar entre bosques.' },
      { titulo: 'Capilla del Monte y Cerro Uritorco', texto: 'En Punilla, el Uritorco es la subida más famosa de las sierras y Capilla del Monte, un buen pueblo base con ríos y vistas.' },
      { titulo: 'Traslasierra y Mina Clavero', texto: 'Cruzás las sierras por el Camino de las Altas Cumbres hasta un valle de ríos y balnearios naturales. Es un día entero de ruta panorámica.' },
      { titulo: 'Alta Gracia y la estancia jesuítica', texto: 'Una estancia del siglo XVII, el casco urbano y el museo en la casa donde vivió Ernesto Che Guevara de chico.' },
      { titulo: 'Caminos de sabores', texto: 'El turismo oficial arma rutas del queso, del olivo, de la miel y del vino para parar en productores y probar lo de la zona.' },
    ],
    comer: 'Cabrito y chivito serrano, locro, quesos y salames de campo (los de Colonia Caroya son famosos), alfajores cordobeses y cerveza artesanal en las sierras. Y el fernet con coca, que acá es religión.',
    llegar: 'El aeropuerto queda al norte de la ciudad, a unos 20 minutos en auto o remís del centro. Para las sierras conviene alquilar auto en el aeropuerto: las distancias son cortas, pero el transporte público entre pueblos es lento.',
    tips: [
      'Con 3 días elegí una sierra (Punilla, Calamuchita o Traslasierra) y no las tres: se pierde mucho tiempo en ruta.',
      'Las tormentas de verano pueden crecer los ríos de golpe. Preguntá en el pueblo antes de meterte.',
      'Reservá auto con anticipación en vacaciones y fines de semana largos.',
    ],
    coords: [-31.4201, -64.1888],
    fuentes: ['https://www.cordobaturismo.gov.ar', VUELOS_AEROLINEAS, FRECUENCIAS_VERANO],
    verified: '2026-12-11',
  },
  {
    slug: 'puerto-iguazu',
    nombre: 'Puerto Iguazú (Cataratas)',
    provincia: 'Misiones',
    lead: 'Las Cataratas del Iguazú son una de las Siete Maravillas Naturales del Mundo y quedan a unos 115 minutos de vuelo. Es la escapada para ver agua, selva y mucha naturaleza en 3 días, con pasarelas fáciles para casi todas las edades.',
    vueloMin: 115,
    aeropuerto: 'Aeropuerto Cataratas del Iguazú (IGR)',
    dias: 3,
    temporada: 'Todo el año; de abril a septiembre hace menos calor, en verano es húmedo y caluroso',
    top: [
      { titulo: 'Garganta del Diablo', texto: 'La caída más imponente del parque, que se ve desde una pasarela sobre el río. Es el momento fuerte de la visita: llevá piloto o ropa de repuesto.' },
      { titulo: 'Circuito Superior e Inferior', texto: 'Pasarelas por arriba y por abajo de los saltos, con vistas distintas de las caídas. Sirven para ir a tu ritmo, con paradas para fotos.' },
      { titulo: 'Tren Ecológico de la Selva', texto: 'Un tren que lleva dentro del parque hasta el comienzo de las pasarelas, a paso lento y con vistas de la selva.' },
      { titulo: 'Sendero Macuco', texto: 'Una caminata por selva paranaense hasta un salto aislado. Se escuchan aves y monos si salís temprano.' },
      { titulo: 'Navegación bajo los saltos', texto: 'Paseo en lancha para acercarte a las caídas por el río Iguazú. Te vas a mojar, y mucho.' },
      { titulo: 'Hito de las Tres Fronteras', texto: 'Un mirador en Puerto Iguazú donde se juntan Argentina, Brasil y Paraguay. Mejor al atardecer.' },
      { titulo: 'Güirá Oga', texto: 'Un centro de rescate y recuperación de fauna misionera, ideal para ver aves y animales de cerca.' },
    ],
    comer: 'Surubí y pacú del río, chipá, mbejú, sopa paraguaya y tereré. En la ciudad se come mucho pescado de río a la parrilla.',
    llegar: 'El aeropuerto está a unos 20 km del centro de Puerto Iguazú y las Cataratas quedan a unos 20 minutos de la ciudad por la ruta 12. Hay colectivos y traslados a ambas puntas.',
    tips: [
      'Entrá temprano: la mañana es más fresca y hay menos gente en las pasarelas.',
      'Repelente, protector y calzado cómodo que se pueda mojar.',
      'Comprá la entrada en el sitio oficial del parque y fijate si alguna pasarela está cerrada por crecida del río.',
    ],
    coords: [-25.5991, -54.5736],
    fuentes: ['https://www.argentina.gob.ar/parquesnacionales/iguazu', 'https://www.iguazuargentina.com', VUELOS_AEROLINEAS, FRECUENCIAS_VERANO],
    verified: '2026-12-11',
  },
  {
    slug: 'mendoza',
    nombre: 'Mendoza (bodegas y cordillera)',
    provincia: 'Mendoza',
    lead: 'Mendoza combina vino, montaña y buena mesa a unos 115 minutos de vuelo. Es la escapada para quien disfruta de las bodegas, el Malbec y los paisajes de cordillera, y le alcanzan 3 días con auto alquilado o excursiones.',
    vueloMin: 115,
    aeropuerto: 'Aeropuerto El Plumerillo (MDZ)',
    dias: 3,
    temporada: 'Todo el año; la cosecha es en verano y otoño, y en invierno hay nieve en la cordillera',
    top: [
      { titulo: 'Bodegas de Luján de Cuyo y Maipú', texto: 'Las más cercanas a la ciudad: recorrido por viñedos y cava, y degustación. Mendoza tiene más de 200 bodegas abiertas a visitas.' },
      { titulo: 'Valle de Uco', texto: 'Viñedos de altura al pie de la cordillera y bodegas de diseño. Es el paisaje más lindo de la provincia.' },
      { titulo: 'Alta Montaña y Aconcagua', texto: 'La ruta 7 sube por Uspallata hasta Puente del Inca y el mirador del Aconcagua, la montaña más alta de América. Un día entero.' },
      { titulo: 'Potrerillos y Cacheuta', texto: 'El dique de Potrerillos para deportes de aventura (rafting, cabalgatas) y las termas de Cacheuta para cerrar el día.' },
      { titulo: 'Parque General San Martín', texto: 'Un parque enorme con lago, rosedal y el Cerro de la Gloria, con vista de la ciudad y de la cordillera.' },
      { titulo: 'Plaza Independencia y las cuatro plazas', texto: 'El centro mendocino se recorre a pie entre plazas, árboles y veredas anchas. Ideal para el primer atardecer.' },
    ],
    comer: 'Asado, empanadas mendocinas, chivo y truchas del sur de la provincia. Para tomar, Malbec y otros vinos; para picar, aceite de oliva y frutos secos locales.',
    llegar: 'El aeropuerto queda a unos 15 minutos en auto del centro y hay remises y colectivos. Las bodegas y la montaña se recorren mejor con auto alquilado o con excursiones.',
    tips: [
      'Reservá las bodegas con anticipación, sobre todo en cosecha y fines de semana.',
      'Si probás vino, no manejes: elegí excursión o chofer.',
      'En la montaña hay sol fuerte y altura. Llevá abrigo y agua, incluso en verano.',
    ],
    coords: [-32.8895, -68.8458],
    fuentes: ['https://www.mendoza.tur.ar', VUELOS_AEROLINEAS, FRECUENCIAS_VERANO],
    verified: '2026-12-11',
  },
  {
    slug: 'puerto-madryn',
    nombre: 'Puerto Madryn y Península Valdés',
    provincia: 'Chubut',
    lead: 'Puerto Madryn es la puerta de Península Valdés, con ballenas, lobos marinos, pingüinos y mar patagónico, a unos 125 minutos de vuelo. Es la escapada de fauna para quien quiere ver animales en su lugar, en 3 días.',
    vueloMin: 125,
    aeropuerto: 'Aeropuerto El Tehuelche (PMY)',
    dias: 3,
    temporada: 'Ballenas, de mayo a principios de diciembre; pingüinos de Punta Tombo, de septiembre a marzo; playa en verano',
    top: [
      { titulo: 'Península Valdés', texto: 'Patrimonio Mundial de la Unesco, con seis reservas naturales. Se ven lobos y elefantes marinos, guanacos y aves. Es el día grande de la escapada.' },
      { titulo: 'Avistaje de ballenas en Puerto Pirámides', texto: 'La ballena franca austral llega a las costas de Valdés cada año. Hay salidas en lancha desde Puerto Pirámides, el único pueblo de la península.' },
      { titulo: 'Punta Loma', texto: 'Una reserva cerca de la ciudad con una lobería sobre acantilados. Se mira desde miradores, sin tocar a los animales.' },
      { titulo: 'Punta Tombo', texto: 'La mayor colonia continental de pingüinos de Magallanes, que llegan a anidar de septiembre a marzo. Es una excursión larga: se arma de un día.' },
      { titulo: 'Costanera y playas de la ciudad', texto: 'Un paseo largo frente a un mar tranquilo. En verano se llena de gente y hay actividades náuticas.' },
      { titulo: 'Buceo y snorkel con lobos marinos', texto: 'En el golfo hay salidas guiadas para nadar con lobos marinos y ver el fondo patagónico. Se reservan con antelación.' },
      { titulo: 'Gaiman y el té galés', texto: 'En el valle del río Chubut hay pueblos galeses con casas de té y tortas. Es una vuelta tranquila de medio día.' },
    ],
    comer: 'Pescados y mariscos frescos, cordero patagónico y, en el valle, el té galés con tortas caseras. Pedí lo del día: casi siempre es lo mejor.',
    llegar: 'El aeropuerto queda a unos 10 km de la ciudad; hay remises y traslados. Península Valdés está a unos 77 km: para recorrerla conviene excursión o auto alquilado.',
    tips: [
      'Ventoso incluso en verano: llevá cortaviento y gorro.',
      'Para ballenas, fijate la fecha de la temporada antes de reservar; para pingüinos, la de anidación.',
      'Las excursiones a Valdés y Punta Tombo son largas: reservalas desde el primer día.',
    ],
    coords: [-42.7692, -65.0385],
    fuentes: ['https://www.madryn.travel', 'https://es.wikipedia.org/wiki/Península_Valdés', VUELOS_AEROLINEAS],
    verified: '2026-12-11',
  },
  {
    slug: 'salta',
    nombre: 'Salta y los Valles Calchaquíes',
    provincia: 'Salta',
    lead: 'Salta es colonial en la ciudad y de colores en las quebradas, a unos 135 minutos de vuelo. Es la escapada para quien ama el norte, el folklore, las empanadas y el vino de altura, en 3 días y con salidas por los valles.',
    vueloMin: 135,
    aeropuerto: 'Aeropuerto Martín Miguel de Güemes (SLA)',
    dias: 3,
    temporada: 'Todo el año; de abril a noviembre es seco y soleado, en verano hay lluvias',
    top: [
      { titulo: 'Plaza 9 de Julio, Cabildo y Catedral', texto: 'El centro histórico de Salta se recorre a pie: arquitectura colonial, patios y una plaza para sentarse un rato.' },
      { titulo: 'Museo de Arqueología de Alta Montaña', texto: 'Muestra las momias de los niños de Llullaillaco, halladas en la alta cordillera. Una de las visitas más impactantes de la ciudad.' },
      { titulo: 'Cerro San Bernardo', texto: 'Se sube en teleférico o a pie y se ve toda la ciudad con las sierras de fondo.' },
      { titulo: 'Quebrada de las Conchas y Cafayate', texto: 'La ruta que baja hacia Cafayate cruza formaciones rojas esculpidas por el viento. Cafayate es capital del vino de altura y del torrontés.' },
      { titulo: 'Cachi y Valles Calchaquíes', texto: 'Pueblos de adobe, cardones y montañas por la Cuesta del Obispo. Es un día de ruta con vistas increíbles.' },
      { titulo: 'Peñas folklóricas', texto: 'En Salta hay peñas con música en vivo, empanadas y vino. El plan de noche más típico de la ciudad.' },
    ],
    comer: 'Empanadas salteñas (fritas o al horno), locro, humitas, tamales y asado. Para tomar, torrontés y vinos de altura de Cafayate.',
    llegar: 'El aeropuerto queda a unos 15 minutos en auto del centro, con remises y colectivos. Para los valles hay excursiones o auto alquilado: Cafayate está a unas 3 horas.',
    tips: [
      'La altura se siente en los valles: tomá agua y andá despacio.',
      'Con 3 días, dedicá uno a la ciudad y dos a los valles; no los apures.',
      'Mucho sol y noches frescas: llevá abrigo liviano y protector.',
    ],
    coords: [-24.7821, -65.4232],
    fuentes: ['https://visitsalta.ar', VUELOS_AEROLINEAS, FRECUENCIAS_VERANO],
    verified: '2026-12-11',
  },
  {
    slug: 'jujuy',
    nombre: 'Jujuy y la Quebrada de Humahuaca',
    provincia: 'Jujuy',
    lead: 'La Quebrada de Humahuaca es Patrimonio Mundial, con cerros de colores y pueblos de adobe, a unos 140 minutos de vuelo. Es la escapada para quien busca paisajes de altura, historia andina y cocina del norte, en 3 días.',
    vueloMin: 140,
    aeropuerto: 'Aeropuerto Gobernador Horacio Guzmán (JUJ)',
    dias: 3,
    temporada: 'Todo el año; de abril a noviembre es seco y soleado, en verano hay lluvias',
    top: [
      { titulo: 'Purmamarca y el Cerro de los Siete Colores', texto: 'El pueblo más fotografiado de la Quebrada, con un cerro de franjas de colores al lado de la plaza y un mercado de artesanías.' },
      { titulo: 'Tilcara y el Pucará', texto: 'Un pueblo vivo con museos, peñas y las ruinas de un pucará (fortaleza) prehispánico sobre un cerro.' },
      { titulo: 'Humahuaca', texto: 'Calles empedradas y casas bajas. Desde acá se llega al cerro Hornocal, una montaña de colores a mucha altura.' },
      { titulo: 'Maimará y la Paleta del Pintor', texto: 'Un cerro con la gama de tonos que le da el nombre, justo frente al pueblo y la ruta.' },
      { titulo: 'Salinas Grandes', texto: 'Un salar blanco a gran altura, al que se llega desde Purmamarca por la Cuesta de Lipán. El contraste con el cielo es de otro planeta.' },
      { titulo: 'San Salvador de Jujuy', texto: 'La capital provincial, con plaza, catedral y un ritmo tranquilo. Un buen primer atardecer antes de subir a la Quebrada.' },
    ],
    comer: 'Locro, humita, tamales, empanadas jujeñas, cordero, quinoa y, en la Quebrada, carne de llama. Probá también los dulces y quesos de las ferias.',
    llegar: 'El aeropuerto queda a unos 30 km de la capital, en Perico, y hay remises y traslados. Purmamarca está a más de una hora de la capital: conviene excursión o auto alquilado.',
    tips: [
      'La altura es seria: andá tranquilo y tomá agua. Si te sentís mal, descendé y descansá.',
      'Las noches son frías, incluso en verano. Llevá abrigo.',
      'Reservá con tiempo el cerro Hornocal y las excursiones largas: hay que salir temprano.',
    ],
    coords: [-24.1858, -65.2995],
    fuentes: ['https://turismo.jujuy.gob.ar', VUELOS_AEROLINEAS, FRECUENCIAS_VERANO],
    verified: '2026-12-11',
  },
  {
    slug: 'bariloche',
    nombre: 'San Carlos de Bariloche',
    provincia: 'Río Negro',
    lead: 'Bariloche junta lagos, montañas, chocolate y nieve a unos 145 minutos de vuelo. Es la escapada patagónica clásica para parejas, familias y amigos, con 4 días para el Circuito Chico, los cerros y algún lago más lejos.',
    vueloMin: 145,
    aeropuerto: 'Aeropuerto Teniente Luis Candelaria (BRC)',
    dias: 4,
    temporada: 'Todo el año; nieve en invierno, lagos y trekking en verano, colores en otoño y tulipanes en primavera',
    top: [
      { titulo: 'Circuito Chico', texto: 'La vuelta clásica: Llao Llao, Puerto Pañuelo, la capilla San Eduardo y miradores sobre el Nahuel Huapi. Sirve para un día entero, con paradas.' },
      { titulo: 'Cerro Campanario', texto: 'Se sube en aerosilla o a pie. Desde arriba se ve uno de los mejores paisajes de los lagos de la zona.' },
      { titulo: 'Cerro Catedral', texto: 'El centro de esquí más grande del hemisferio sur, con actividades también fuera de la nieve.' },
      { titulo: 'Colonia Suiza y curanto', texto: 'A unos 25 km del centro, famosa por el curanto y los platos de inmigrantes europeos. Ideal para un almuerzo largo.' },
      { titulo: 'Cerro Tronador y Ventisquero Negro', texto: 'Una excursión de día por un valle de bosque hasta la base del Tronador, con trekking al ventisquero.' },
      { titulo: 'Isla Victoria y Bosque de Arrayanes', texto: 'Navegás el Nahuel Huapi desde Puerto Pañuelo hasta una isla con senderos y un bosque único de arrayanes.' },
      { titulo: 'Cerro Otto', texto: 'Otra vista panorámica, con teleférico y una confitería giratoria en la cumbre.' },
    ],
    comer: 'Chocolate, cordero patagónico, trucha y ciervo, curanto en Colonia Suiza y cerveza artesanal. Y fondue si el día está frío.',
    llegar: 'El aeropuerto está a unos 15 km del centro; hay remises, colectivos y traslados. Para los circuitos conviene auto alquilado o excursiones.',
    tips: [
      'El clima cambia rápido: capas de abrigo y cortaviento todo el año.',
      'En vacaciones de invierno y enero reservá alojamiento y excursiones con tiempo.',
      'Con 4 días, un día para Circuito Chico, uno para cerros y dos para lago o excursión larga.',
    ],
    coords: [-41.1335, -71.3103],
    fuentes: ['https://barilocheturismo.gob.ar', 'https://www.argentina.gob.ar/parquesnacionales/nahuelhuapi', VUELOS_AEROLINEAS, FRECUENCIAS_VERANO],
    verified: '2026-12-11',
  },
  {
    slug: 'san-martin-de-los-andes',
    nombre: 'San Martín de los Andes (Chapelco)',
    provincia: 'Neuquén',
    lead: 'San Martín de los Andes es un pueblo de montaña sobre el lago Lácar, puerta del Parque Nacional Lanín y del Camino de los Siete Lagos, a unos 145 minutos de vuelo. Es la escapada patagónica más tranquila, para 3 días de lagos y bosques.',
    vueloMin: 145,
    aeropuerto: 'Aeropuerto Aviador Carlos Campos, Chapelco (CPC)',
    dias: 3,
    temporada: 'Todo el año; nieve en invierno, lagos y senderos en verano, paisajes de colores en otoño',
    top: [
      { titulo: 'Lago Lácar y la costanera', texto: 'El pueblo se asienta sobre la costa del lago. Caminá la costanera, mirá los veleros y quedate hasta el atardecer.' },
      { titulo: 'Mirador Bandurrias', texto: 'Un mirador cercano al pueblo con vista abierta del lago Lácar y de las casas de madera.' },
      { titulo: 'Camino de los Siete Lagos', texto: 'Una ruta panorámica hacia Villa La Angostura con lagos, bosques y miradores. Un día entero, con paradas.' },
      { titulo: 'Parque Nacional Lanín', texto: 'Senderos entre lagos y bosques con el volcán Lanín de fondo, que se pueden hacer en cualquier época del año.' },
      { titulo: 'Cerro Chapelco', texto: 'Centro de esquí en invierno y paseos en altura cuando no hay nieve.' },
      { titulo: 'Quila Quina en barco', texto: 'Una navegación por el Lácar hasta una playa tranquila y una cascada.' },
    ],
    comer: 'Trucha, ciervo, jabalí y cordero patagónico, ahumados, chocolate y dulces de frutos rojos. Los helados artesanales son parte del paseo.',
    llegar: 'El aeropuerto de Chapelco queda a unos 20 km del pueblo; hay traslados y remises. Fijate que haya vuelo directo en las fechas que elegís: depende de la temporada.',
    tips: [
      'Confirmá el vuelo directo a Chapelco para tus fechas: en otras épocas se combina con Neuquén.',
      'La ruta de los Siete Lagos puede tener nieve o hielo en invierno. Consultá el estado antes.',
      'Alquilá auto para moverte entre lagos y miradores.',
    ],
    coords: [-40.1579, -71.3534],
    fuentes: ['https://sanmartindelosandes.gob.ar', 'https://www.argentina.gob.ar/parquesnacionales/lanin', VUELOS_AEROLINEAS],
    verified: '2026-12-11',
  },
  {
    slug: 'el-calafate',
    nombre: 'El Calafate (Glaciar Perito Moreno)',
    provincia: 'Santa Cruz',
    lead: 'El Calafate es la base para ver el Perito Moreno y el campo de hielo patagónico, a unos 200 minutos de vuelo. Es la escapada de glaciares, lagos y estepa, ideal con 4 días para el glaciar, la navegación y El Chaltén.',
    vueloMin: 200,
    aeropuerto: 'Aeropuerto Comandante Armando Tola (FTE)',
    dias: 4,
    temporada: 'Octubre a abril es lo más cómodo; en invierno hay frío y menos horas de luz',
    top: [
      { titulo: 'Glaciar Perito Moreno', texto: 'Un frente de hielo que se ve desde pasarelas dentro del Parque Nacional Los Glaciares, declarado Patrimonio Mundial. Escuchás el hielo crujir y caer.' },
      { titulo: 'Navegación por el lago Argentino', texto: 'Un paseo en barco te lleva cerca de las paredes de hielo. Es otra forma de ver el glaciar.' },
      { titulo: 'Minitrekking sobre el hielo', texto: 'Caminata guiada con crampones sobre el glaciar. Se reserva con anticipación y hay requisitos físicos.' },
      { titulo: 'Upsala y glaciares del norte', texto: 'Navegación de día completo hacia glaciares a los que solo se llega por agua.' },
      { titulo: 'El Chaltén y Fitz Roy', texto: 'A unas tres horas por ruta, el pueblo de los senderos al cerro Fitz Roy. Un día largo o una noche.' },
      { titulo: 'Laguna Nimez', texto: 'Una reserva a minutos del pueblo para caminar y ver aves, con el lago y la estepa de fondo.' },
    ],
    comer: 'Cordero patagónico al asador, trucha y centolla, chocolate y helado de calafate: dicen que quien come calafate, vuelve.',
    llegar: 'El aeropuerto queda a unos 20 km del pueblo; hay remises y traslados. El Perito Moreno está a unos 80 km: se llega con excursión o auto alquilado.',
    tips: [
      'El viento es fuerte: llevá abrigo, cortaviento, gorro y guantes, incluso en verano.',
      'Reservá el glaciar, el minitrekking y las navegaciones con tiempo en temporada alta.',
      'Con 4 días, un día para el Perito Moreno, uno para navegar, uno para El Chaltén y uno de margen por el clima.',
    ],
    coords: [-50.3379, -72.2648],
    fuentes: ['https://www.argentina.gob.ar/parquesnacionales/losglaciares', 'https://www.elcalafate.tur.ar', VUELOS_AEROLINEAS, FRECUENCIAS_VERANO],
    verified: '2026-12-11',
  },
  {
    slug: 'ushuaia',
    nombre: 'Ushuaia (Tierra del Fuego)',
    provincia: 'Tierra del Fuego',
    lead: 'Ushuaia es la ciudad más austral del mundo, entre el canal Beagle y las montañas, a unos 220 minutos de vuelo. Es la escapada del fin del mundo, con 4 días para navegar, caminar el Parque Nacional y subir al tren.',
    vueloMin: 220,
    aeropuerto: 'Aeropuerto Malvinas Argentinas (USH)',
    dias: 4,
    temporada: 'Todo el año; en verano hay más horas de luz y en invierno nieve y esquí',
    top: [
      { titulo: 'Parque Nacional Tierra del Fuego', texto: 'Bosques patagónicos y costa sobre el canal Beagle, con senderos de distinta dificultad. Es el área protegida más austral del país.' },
      { titulo: 'Navegación por el canal Beagle', texto: 'Excursiones en barco por el canal, con lobos marinos, aves e islas. La postal clásica de Ushuaia.' },
      { titulo: 'Tren del Fin del Mundo', texto: 'Un tren turístico que recorre parte del parque nacional y cuenta la historia del presidio.' },
      { titulo: 'Museo Marítimo y del Presidio', texto: 'El antiguo presidio es hoy un museo sobre la ciudad, los presos y el mar. Llevá tiempo para recorrerlo.' },
      { titulo: 'Glaciar Martial', texto: 'Una subida en aerosilla o caminata para ver la ciudad y el canal desde arriba. Con nieve hasta bien entrado el verano.' },
      { titulo: 'Laguna Esmeralda', texto: 'Un trekking de día por turbales y bosque hasta una laguna de color verde.' },
      { titulo: 'Bahía Lapataia y el final de la Ruta 3', texto: 'El punto donde termina la Ruta Nacional 3, a más de 3.000 km de Buenos Aires. Hay cartel y muchas fotos.' },
    ],
    comer: 'Centolla, cordero fueguino, mariscos y trucha, además de chocolate y cerveza artesanal. El turismo oficial las agrupa en los Sabores Fueguinos.',
    llegar: 'El aeropuerto está sobre la bahía, a unos 4 km del centro; hay remises, traslados y la ciudad se recorre a pie. Para el parque nacional hay colectivos y excursiones.',
    tips: [
      'El clima cambia en minutos: vestite en capas y llevá cortaviento todo el año.',
      'Reservá la navegación, el tren y el parque nacional con tiempo en verano.',
      'Con 4 días, dejá uno libre por si el clima te cambia los planes.',
    ],
    coords: [-54.8019, -68.3030],
    fuentes: ['https://www.argentina.gob.ar/parquesnacionales/tierradelfuego', 'https://www.tierradelfuego.tur.ar', VUELOS_AEROLINEAS, FRECUENCIAS_VERANO],
    verified: '2026-12-11',
  },
];

export const avionBySlug = (slug: string) => ESCAPADAS_AVION.find((e) => e.slug === slug);

/** De la más cerca (menos vuelo) a la más lejos. */
export const avionPorVuelo = () => [...ESCAPADAS_AVION].sort((a, b) => a.vueloMin - b.vueloMin);

export function avionFaq(e: EscapadaAvion): { q: string; a: string }[] {
  return [
    { q: `¿Cuánto dura el vuelo de Buenos Aires a ${e.nombre}?`, a: `Unas ${vueloLabel(e.vueloMin).replace(' de vuelo', '')} en vuelo directo. Llegás a ${e.aeropuerto}. Horarios y precios, en la aerolínea.` },
    { q: `¿Cuántos días hacen falta para ${e.nombre}?`, a: `Con ${diasLabel(e.dias)} alcanza para lo principal: ${e.top.slice(0, 3).map((t) => t.titulo).join('; ')}.` },
    { q: `¿Cuándo conviene ir a ${e.nombre}?`, a: `${e.temporada.charAt(0).toUpperCase()}${e.temporada.slice(1)}.` },
  ];
}
