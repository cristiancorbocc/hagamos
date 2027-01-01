// Contenido propio de cada lugar para su página (/lugares/<id>): qué es y qué hacer ahí, y un consejo local.
// Regla editorial: datos conocidos y estables. Nunca horarios ni precios (cambian): se remite al sitio oficial.
// Escrito por Claude el 02/12/2026. Lo carga solo la página de lugares (no suma peso a la primera visita).

export interface PlaceDetail {
  /** 2 o 3 frases: qué es, qué se hace ahí y para quién es. */
  about: string;
  /** Un consejo de quien conoce la ciudad. */
  tip: string;
  /** Fuente con la que se verificó (lugares volátiles: comer, beber y salir). */
  source?: string;
}

export const PLACE_DETAILS: Readonly<Record<string, PlaceDetail>> = {
  'plaza-de-mayo': {
    about: 'Es la plaza fundacional de Buenos Aires y el escenario de su historia política. Alrededor están la Casa Rosada, el Cabildo, la Catedral Metropolitana y el inicio de la Avenida de Mayo, así que en una sola caminata se recorren cuatro siglos.',
    tip: 'Combinala con la Avenida de Mayo hasta el Congreso: en el camino quedan el Café Tortoni y el Palacio Barolo.',
  },
  'teatro-colon': {
    about: 'Uno de los teatros de ópera más importantes del mundo, famoso por su acústica y su sala en herradura. Además de las funciones de ópera, ballet y conciertos, ofrece visitas guiadas para conocer la sala, los salones y la historia del edificio.',
    tip: 'Si no conseguís función, la visita guiada es la mejor forma de verlo por dentro; reservá con anticipación en el sitio oficial.',
  },
  'palacio-barolo': {
    about: 'Un edificio de principios del siglo XX inspirado en la Divina Comedia, con un faro en la cúpula. Las visitas guiadas suben hasta lo alto, desde donde se ve la Avenida de Mayo, el Congreso y buena parte de la ciudad.',
    tip: 'Las visitas al atardecer o de noche son las más lindas por la vista; confirmá días y modalidades en su sitio oficial.',
    source: 'https://turismo.buenosaires.gob.ar/es/atractivo/palacio-barolo',
  },
  'reserva-costanera-sur': {
    about: 'Una reserva natural junto al Río de la Plata, a pocas cuadras de los rascacielos de Puerto Madero. Tiene senderos entre lagunas y pastizales, cientos de especies de aves y es uno de los mejores lugares para caminar o andar en bici en la ciudad.',
    tip: 'Llevá agua, gorra y protector: hay poca sombra. Las aves se ven mejor temprano.',
  },
  'puerto-madero': {
    about: 'El antiguo puerto, con sus diques y docks de ladrillo reciclados, es hoy un paseo peatonal junto al agua. El Puente de la Mujer, de Santiago Calatrava, es la foto clásica, y la zona se conecta a pie con la Reserva Ecológica.',
    tip: 'Andá al atardecer: el sol cae sobre los diques y después se puede seguir hasta la Costanera Sur.',
  },
  'manzana-de-las-luces': {
    about: 'Un conjunto de edificios coloniales en pleno Monserrat que incluye la Iglesia de San Ignacio, la más antigua de la ciudad, y el Colegio Nacional de Buenos Aires. Tiene visitas guiadas; los túneles históricos que corren bajo el barrio figuran cerrados por restauración en la ficha oficial, así que conviene confirmarlo antes de ir.',
    tip: 'Se combina bien con Plaza de Mayo y con San Telmo, que empieza a pocas cuadras.',
  },
  'cafe-tortoni': {
    about: 'El café notable más famoso de Buenos Aires, abierto desde el siglo XIX sobre la Avenida de Mayo. Sus salones con vitrales y boiserie fueron punto de encuentro de escritores y artistas, y todavía tiene espectáculos de tango.',
    tip: 'Suele haber fila en la puerta; a media mañana o a media tarde de un día de semana se espera menos.',
  },
  'plaza-san-martin': {
    about: 'Una plaza en barranca en Retiro, con árboles enormes y palacios alrededor, como el Palacio San Martín. Es un respiro verde en pleno centro y un buen punto para empezar a recorrer Retiro y la calle Florida.',
    tip: 'Desde lo alto de la barranca hay una linda vista hacia la Torre Monumental y la zona de Retiro.',
  },
  'museo-casa-gardel': {
    about: 'La casa donde vivió Carlos Gardel con su madre, en el barrio del Abasto, convertida en museo. Recrea los ambientes de época y cuenta la vida del cantante, entre fileteado porteño y objetos personales.',
    tip: 'Caminá después por el pasaje Carlos Gardel y la esquina del Abasto, donde está su estatua.',
    source: 'https://buenosaires.gob.ar/museocasacarlosgardel',
  },
  konex: {
    about: 'Una ex fábrica de aceite en el Abasto convertida en centro cultural, con salas, patios y una programación de música, teatro y danza. Es conocida por los shows de percusión de La Bomba de Tiempo.',
    tip: 'Mirá la agenda de la semana antes de ir: la programación cambia seguido.',
  },
  'jardin-japones': {
    about: 'Uno de los jardines japoneses más grandes fuera de Japón, en medio de los Bosques de Palermo. Tiene un estanque con carpas, puentes, cascadas y plantas orientales, y suele sumar actividades culturales.',
    tip: 'Es un plan tranquilo que funciona muy bien con chicos chicos y como pausa entre el Rosedal y el MALBA.',
  },
  rosedal: {
    about: 'El Rosedal reúne miles de rosales junto al lago de los Bosques de Palermo, el pulmón verde más grande de la ciudad. Alrededor hay lagos, puentes, el Jardín de los Poetas y espacio de sobra para caminar, correr o hacer picnic.',
    tip: 'En primavera las rosas están en su mejor momento; los fines de semana hay mucha gente, así que temprano es mejor.',
  },
  planetario: {
    about: 'El Planetario Galileo Galilei, con su edificio en forma de nave espacial, es un ícono de Palermo. Tiene funciones en la cúpula sobre el cielo y el universo, exposiciones y actividades para grandes y chicos.',
    tip: 'Las funciones suelen agotarse los fines de semana: conseguí entradas con anticipación en el sitio oficial.',
    source: 'https://turismo.buenosaires.gob.ar/es/atractivo/planetario-galileo-galilei',
  },
  malba: {
    about: 'El Museo de Arte Latinoamericano de Buenos Aires reúne una de las colecciones más importantes de arte moderno y contemporáneo de la región, con obras de Frida Kahlo, Diego Rivera, Xul Solar y Antonio Berni. Tiene muestras temporarias y un cine propio.',
    tip: 'Combinalo con los Bosques de Palermo y el Jardín Japonés, que quedan a pocas cuadras.',
  },
  'jardin-botanico': {
    about: 'El Jardín Botánico Carlos Thays reúne miles de especies de plantas de todo el mundo, esculturas e invernaderos históricos en plena Palermo. Es un lugar fresco y tranquilo para caminar a la sombra.',
    tip: 'Es una buena parada en un día de calor; los invernaderos de hierro y vidrio son de lo más fotogénico.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/jard%C3%ADn-bot%C3%A1nico',
  },
  'palermo-soho': {
    about: 'La zona alrededor de Plaza Serrano, en Palermo, es el centro del diseño, los bares y la vida nocturna porteña. Calles empedradas, casas bajas, murales y tiendas de diseño independiente se recorren a pie sin rumbo fijo.',
    tip: 'De día es para caminar y mirar vidrieras; de noche, para salir. Los fines de semana hay ferias de diseño en la plaza.',
    source: 'https://turismo.buenosaires.gob.ar/es/atractivo/feria-de-plaza-julio-cort%C3%A1zar',
  },
  'cementerio-chacarita': {
    about: 'El cementerio más grande de la ciudad, donde descansan Carlos Gardel y otras figuras de la cultura argentina. Sus galerías, bóvedas y esculturas lo convierten en un recorrido silencioso por la historia porteña.',
    tip: 'La tumba de Gardel es la más visitada; se acostumbra dejar un cigarrillo encendido en la mano de su estatua.',
  },
  'mercado-de-pulgas': {
    about: 'Un gran galpón en Colegiales lleno de muebles antiguos, lámparas, objetos raros y decoración vintage. Es el lugar para revolver con tiempo y encontrar algo que no hay en ningún otro lado.',
    tip: 'Andá sin apuro y animate a preguntar: muchos puestos tienen más cosas guardadas de las que muestran.',
  },
  'cementerio-recoleta': {
    about: 'Uno de los cementerios más famosos del mundo: una ciudad de mausoleos, esculturas y arquitectura de los siglos XIX y XX. Allí descansan Eva Perón, presidentes y figuras históricas del país.',
    tip: 'Pedí o descargá un plano en la entrada: sin él cuesta encontrar las tumbas más conocidas.',
  },
  'bellas-artes': {
    about: 'El Museo Nacional de Bellas Artes tiene la colección de arte más importante del país, desde maestros europeos como Goya, Rembrandt, Monet y Van Gogh hasta los grandes del arte argentino. Queda en Recoleta, frente a la Plaza Francia.',
    tip: 'La colección permanente es enorme: elegí dos o tres salas antes de entrar para no cansarte.',
  },
  floralis: {
    about: 'Una flor gigante de acero diseñada por Eduardo Catalano en la Plaza de las Naciones Unidas, en Recoleta. Fue pensada para abrirse de día y cerrarse de noche (el mecanismo estuvo apagado entre 2010 y 2015), y es una de las imágenes más reconocibles de la ciudad.',
    tip: 'Al atardecer la luz es la mejor para las fotos; alrededor hay parque para sentarse.',
    source: 'https://es.wikipedia.org/wiki/Floralis_Gen%C3%A9rica',
  },
  'centro-cultural-recoleta': {
    about: 'Un centro cultural en un antiguo convento junto al Cementerio de la Recoleta, con muestras, música, talleres y actividades para jóvenes. Sus patios y terrazas también son un buen lugar para hacer una pausa.',
    tip: 'Muchas de sus actividades son gratuitas: mirá la agenda de la semana antes de ir.',
  },
  'barrio-chino': {
    about: 'Unas pocas cuadras de Belgrano con almacenes asiáticos, restaurantes y comida callejera, marcadas por un arco de entrada. Es el lugar para probar sabores distintos y comprar ingredientes que no se consiguen en otro lado.',
    tip: 'Los fines de semana se llena: si querés recorrer tranquilo, andá un día de semana.',
  },
  'barrancas-belgrano': {
    about: 'Un parque en desnivel en Belgrano, con árboles añosos, una glorieta y senderos que bajan hacia las vías. Está a metros del Barrio Chino y de la estación Belgrano C.',
    tip: 'En la glorieta suele haber milonga al aire libre los fines de semana; confirmalo antes de ir.',
  },
  'museo-larreta': {
    about: 'El Museo de Arte Español Enrique Larreta ocupa una casona de Belgrano con una colección de arte y objetos españoles. Su jardín andaluz, con fuentes y caminos, es uno de los rincones más tranquilos del barrio.',
    tip: 'Aunque no seas de museos, el jardín solo ya vale la visita.',
    source: 'https://buenosaires.gob.ar/cultura/museos/museolarreta',
  },
  'parque-memoria': {
    about: 'Un espacio de memoria a orillas del río, en Núñez, dedicado a las víctimas del terrorismo de Estado. Incluye un monumento con miles de nombres, esculturas premiadas en un concurso internacional, un centro de información y la sala PAyS (Presentes Ahora y Siempre).',
    tip: 'Es un lugar para recorrer con calma y en silencio; la vista al río acompaña la reflexión.',
    source: 'https://turismo.buenosaires.gob.ar/es/atractivo/parque-de-la-memoria',
  },
  'parque-saavedra': {
    about: 'Un parque amplio en Saavedra, con árboles, pasto y un patio de juegos con calesita que la Ciudad renovó. Lo eligen las familias del barrio para pasar la tarde.',
    tip: 'Es un buen plan de fin de semana con chicos si vivís o te quedás en la zona norte.',
    source: 'https://buenosaires.gob.ar/gcaba_historico/mejoras-comunales-en-comuna-12/patio-de-juegos-parque-saavedra',
  },
  caminito: {
    about: 'El pasaje de casas de chapa pintadas de colores, en La Boca, es una de las postales de Buenos Aires. Hay tango en la calle, artistas, fileteado y el recuerdo del puerto y de Benito Quinquela Martín, que impulsó su creación.',
    tip: 'Recorrelo de día y quedate en el circuito de Caminito, la Vuelta de Rocha y la Fundación Proa.',
  },
  'feria-san-telmo': {
    about: 'Los domingos, la calle Defensa y la Plaza Dorrego se llenan de puestos de antigüedades, artesanías, músicos y bailarines de tango. Es el paseo de domingo por excelencia en la parte más antigua de la ciudad.',
    tip: 'Llegá temprano: a media tarde se llena. Terminá en el Parque Lezama o en el Mercado de San Telmo.',
    source: 'https://turismo.buenosaires.gob.ar/es/atractivo/feria-de-san-telmo',
  },
  'mercado-san-telmo': {
    about: 'Un mercado con estructura de hierro de fines del siglo XIX, donde conviven puestos de verdura y antigüedades de toda la vida con lugares para comer y tomar algo. Es una parada clave para recorrer San Telmo.',
    tip: 'Es ideal para almorzar en medio del recorrido por San Telmo, sobre todo un domingo de feria.',
    source: 'https://turismo.buenosaires.gob.ar/es/atractivo/mercado-de-san-telmo',
  },
  'usina-del-arte': {
    about: 'Una antigua usina eléctrica de La Boca convertida en centro cultural, con una sala sinfónica de gran acústica. Tiene conciertos, muestras y actividades para chicos, muchas veces gratuitas.',
    tip: 'Para los conciertos gratuitos suelen entregarse entradas antes: mirá la agenda y las condiciones en el sitio oficial.',
  },
  proa: {
    about: 'La Fundación Proa es un centro de arte contemporáneo frente a la Vuelta de Rocha, en La Boca, con muestras internacionales y una librería especializada. Su terraza-café tiene vista al Riachuelo.',
    tip: 'Combinala con Caminito: quedan a pocos metros y equilibra lo turístico con arte de primer nivel.',
  },
  quinquela: {
    about: 'El museo ocupa la casa y el taller del pintor Benito Quinquela Martín, que retrató el puerto de La Boca. Además de su obra, tiene un mirador, «El balcón de Quinquela», con vistas del barrio.',
    tip: 'Subí al mirador: la vista del puerto explica la pintura de Quinquela mejor que cualquier cartel.',
  },
  'pasaje-lanin': {
    about: 'Una cuadra de Barracas donde el artista Marino Santa María cubrió las fachadas de las casas con mosaicos de colores. Es una galería de arte a cielo abierto, gratuita y siempre abierta.',
    tip: 'Es una parada corta: sumala a un recorrido por La Boca o San Telmo.',
    source: 'https://turismo.buenosaires.gob.ar/es/atractivo/calle-lanin',
  },
  'parque-lezama': {
    about: 'Un parque histórico en barranca, en el límite entre San Telmo y La Boca, con árboles enormes, esculturas y el Museo Histórico Nacional. Según la tradición, en esa zona se fundó por primera vez la ciudad.',
    tip: 'Es el cierre ideal de un domingo en la feria de San Telmo.',
    source: 'https://turismo.buenosaires.gob.ar/es/atractivo/parque-lezama',
  },
  'museo-pasion-boquense': {
    about: 'La Bombonera es el estadio de Boca Juniors, uno de los más famosos del mundo por su forma y su ambiente. El museo del club cuenta su historia y suele incluir recorridos por el estadio.',
    tip: 'Los días de partido la zona cambia por completo: para la visita, elegí un día sin fútbol y confirmá en el sitio oficial.',
    source: 'https://turismo.buenosaires.gob.ar/es/atractivo/museo-de-la-pasion-boquense',
  },
  'estadio-monumental-river': {
    about: 'El Monumental es la cancha de River Plate desde 1938 y, después de las últimas reformas, el estadio más grande de Sudamérica; ahí se jugó la final del Mundial 78. El Museo River ocupa unos 3.500 metros cuadrados: la historia del club por épocas, la sala de trofeos, camisetas históricas, el túnel River Infinito, un sector de la Libertadores 2018 y un cine inmersivo. La visita guiada al estadio termina con la salida al campo de juego por el túnel.',
    tip: 'Elegí un día sin partido ni recital, que la visita al estadio cambia. Llegá con tiempo para el museo y cerrá con algo en el Bodegón 1901, que está en el mismo estadio.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/museo-river',
  },
  'bodegon-1901': {
    about: 'River abrió en febrero de 2026 su propio bodegón dentro del Monumental, debajo de la tribuna Belgrano, con ventanales hacia el campo y una explanada al aire libre para más de 240 personas. La carta es de bodegón: milanesas, carnes, pastas, empanadas, tortilla y postres, con vinos, cervezas y tragos.',
    tip: 'Se entra por la avenida Udaondo, frente al Parque de la Innovación. Reservá por su Instagram (@bodegon1901): los días de partido o recital no abre al público.',
    source: 'https://www.cronista.com/clase/break/como-es-el-nuevo-restaurante-con-vistas-panoramicas-al-campo-de-juego-del-estadio-monumental',
  },
  'feria-mataderos': {
    about: 'Una feria criolla en Mataderos con artesanías, comida típica, música folclórica y, a veces, destrezas gauchas. Es la forma de conocer el lado más tradicional de la ciudad sin salir de ella.',
    tip: 'Funciona según la temporada y el día: confirmá antes de ir. Andá con hambre de empanadas y locro.',
  },
  'parque-centenario': {
    about: 'Un parque circular en el centro geográfico de la ciudad, en Caballito, con un lago con patos y un muelle mirador, el anfiteatro Eva Perón con espectáculos gratuitos, ferias de fin de semana y el Museo de Ciencias Naturales enfrente. Es un clásico de las familias del barrio.',
    tip: 'Los fines de semana hay feria de libros usados y artesanías alrededor del parque.',
    source: 'https://turismo.buenosaires.gob.ar/es/atractivo/parque-centenario',
  },
  'museo-ciencias-naturales': {
    about: 'El Museo Argentino de Ciencias Naturales Bernardino Rivadavia, frente al Parque Centenario, tiene esqueletos de dinosaurios, fósiles, minerales y animales de todo el país. Es uno de los planes favoritos para ir con chicos.',
    tip: 'Ideal con chicos: consultá en el sitio oficial qué muestras y salas están abiertas antes de ir.',
    source: 'https://turismo.buenosaires.gob.ar/en/otros-establecimientos/bernardino-rivadavia-natural-science-museum',
  },
  'mercado-progreso': {
    about: 'Un mercado tradicional de Caballito, inaugurado en 1889 en un edificio histórico, con puestos de frutas, carnes, quesos y comida. Es el mercado de barrio de toda la vida, con algunos lugares nuevos para comer.',
    tip: 'Es un buen refugio para un día de lluvia: se recorre bajo techo y se come rico.',
    source: 'https://turismo.buenosaires.gob.ar/es/atractivo/mercado-del-progreso',
  },
  'homero-manzi': {
    about: 'La esquina de San Juan y Boedo, inmortalizada por Homero Manzi en el tango “Sur”, con su bar notable y su historia tanguera. Es el corazón del barrio de Boedo.',
    tip: 'Sentate en el bar con calma: el lugar se disfruta más que se recorre. Confirmá en la fuente que siga abierto antes de ir.',
    source: 'https://turismo.buenosaires.gob.ar/es/gastronomico/esquina-homero-manzi',
  },
  'plaza-flores': {
    about: 'La plaza principal del barrio de Flores, con la Basílica de San José de Flores enfrente. Es el centro de un barrio con mucha historia y una de las zonas comerciales más activas de la ciudad.',
    tip: 'Desde ahí se puede seguir hasta el barrio de casas bajas de Flores Norte, ideal para caminar.',
  },
  'parque-avellaneda': {
    about: 'Un parque grande del oeste porteño, con árboles centenarios, la casona histórica de los Olivera y actividades culturales. Es un lugar tranquilo para pasar el día al aire libre.',
    tip: 'Ideal para un picnic de fin de semana lejos de los parques más concurridos.',
    source: 'https://turismo.buenosaires.gob.ar/es/atractivo/parque-avellaneda',
  },
  'plaza-arenales': {
    about: 'El centro del barrio de Villa Devoto, con árboles, bancos y casas señoriales alrededor. Es una muestra de la Buenos Aires residencial y tranquila del oeste.',
    tip: 'Caminá las calles alrededor de la plaza: Devoto es uno de los barrios más arbolados de la ciudad.',
    source: 'https://buenosaires.gob.ar/plaza-arenales',
  },
  tigre: {
    about: 'El Delta del Paraná, en Tigre, es un laberinto de islas y canales a menos de una hora de la ciudad. Se recorre en lancha colectiva o en paseos en barco, y en la costa están el Puerto de Frutos y museos.',
    tip: 'Para un primer paseo, la lancha colectiva muestra cómo se vive en las islas; confirmá horarios y salidas en el lugar.',
  },
  'san-isidro': {
    about: 'El casco histórico de San Isidro, al norte de la ciudad, tiene una catedral neogótica, calles empedradas, casonas y barrancas con vista al río. Es una escapada tranquila para medio día o un día entero.',
    tip: 'Combinalo con el Tren de la Costa o con una caminata por las barrancas al atardecer.',
  },
  'la-plata': {
    about: 'La capital de la provincia de Buenos Aires, a una hora de la ciudad, es una ciudad planificada con diagonales. Su catedral neogótica y el Museo de La Plata, con una gran colección de ciencias naturales, son los imperdibles.',
    tip: 'El Museo de La Plata es una gran salida con chicos; confirmá días de apertura antes de viajar.',
    source: 'https://www.timeout.com/es/buenos-aires/que-hacer/mejores-planes-la-plata',
  },
  colonia: {
    about: 'Colonia del Sacramento, en Uruguay, se visita en el día cruzando el Río de la Plata en ferry desde Buenos Aires. Su barrio histórico, Patrimonio de la Humanidad, tiene calles empedradas, un faro y casas coloniales.',
    tip: 'Llevá el documento de identidad o pasaporte: es un viaje internacional. Revisá los requisitos antes de viajar.',
  },

  // ---------- Comer, beber y salir (verificados el 02/12/2026) ----------
  'las-violetas': {
    about: 'Una confitería de principios del siglo XX en la esquina de Rivadavia y Medrano, declarada Bar Notable. Sus vitrales, sus arañas y su salón enorme la convierten en el lugar clásico para una merienda porteña con medialunas y masas.',
    tip: 'La merienda es el momento ideal; los fines de semana a la tarde puede haber espera.',
    source: 'https://turismo.buenosaires.gob.ar/es/gastronomico/las-violetas',
  },
  'cafe-de-los-angelitos': {
    about: 'Un café histórico en la esquina de Rivadavia y Rincón, nacido a fines del siglo XIX y asociado a Carlos Gardel, que tenía su mesa. Hoy combina el café de siempre con espectáculos de tango en un salón restaurado.',
    tip: 'Si querés ver el show de tango, reservá antes en su sitio oficial; para un café, alcanza con pasar.',
    source: 'https://turismo.buenosaires.gob.ar/contenido/bares-notables',
  },
  'la-biela': {
    about: 'El café más tradicional de Recoleta, frente a la Basílica del Pilar y a metros del Cementerio. Fue punto de encuentro de escritores como Borges y Bioy Casares y de pilotos de carreras, y sus paredes guardan fotos de esa historia.',
    tip: 'Con buen tiempo, la vereda bajo el gomero es el mejor lugar para sentarse después de recorrer el cementerio.',
    source: 'https://turismo.buenosaires.gob.ar/contenido/bares-notables',
  },
  'bar-el-federal': {
    about: 'Un bar notable de San Telmo, en una esquina con edificio del siglo XIX, mostrador de madera tallada y aire de almacén antiguo. Sirve comida de bodegón y es una parada perfecta en medio de una caminata por el barrio.',
    tip: 'Combinalo con la feria de la calle Defensa del domingo o con el Mercado de San Telmo.',
    source: 'https://turismo.buenosaires.gob.ar/es/gastronomico/bar-el-federal',
  },
  '36-billares': {
    about: 'Un bar notable de la Avenida de Mayo con más de un siglo de historia y salón de billares en el subsuelo. Mantiene el espíritu de café porteño de época y suele tener espectáculos de tango.',
    tip: 'Sumalo a la caminata por la Avenida de Mayo, entre el Café Tortoni y el Palacio Barolo.',
    source: 'https://turismo.buenosaires.gob.ar/es/gastronomico/36-billares',
  },
  'floreria-atlantico': {
    about: 'Una coctelería escondida debajo de una florería en Retiro: se entra por el local de flores y se baja a un bar con estética de puerto e inmigración. Figura entre los mejores bares de América Latina y del mundo en la lista World’s 50 Best Bars.',
    tip: 'Es un lugar muy buscado: conviene ir temprano o reservar, y confirmar días de apertura en su sitio oficial.',
    source: 'https://www.theworlds50best.com/bars/the-list/floreria-atlantico.html',
  },
  'don-julio': {
    about: 'La parrilla más reconocida de Buenos Aires, en una esquina de Palermo, con estrella Michelin y presencia en la lista de los 50 mejores restaurantes del mundo. Trabaja carnes de raza con maduración propia y una cava de vinos argentinos muy amplia.',
    tip: 'Reservá con mucha anticipación en su sitio oficial; si no conseguís, El Preferido de Palermo es de los mismos dueños.',
    source: 'https://guide.michelin.com/es/es/articulo/travel/los-mejores-restaurantes-de-carne-en-buenos-aires-argentina',
  },
  'el-preferido-de-palermo': {
    about: 'Un bodegón de 1952 en Palermo que los dueños de Don Julio recuperaron con cocina porteña de raíz española e italiana: milanesas, guisos, conservas y fiambres. Está entre los mejores restaurantes de América Latina.',
    tip: 'Es ideal para probar la cocina de bodegón porteño con un nivel altísimo; reservá antes de ir.',
    source: 'https://guide.michelin.com/mx/es/ciudad-autonoma-de-buenos-aires/buenos-aires_777009/restaurante/el-preferido-de-palermo',
  },
  'la-catedral-club': {
    about: 'Una milonga en un galpón de Almagro con decoración bohemia, obras de arte colgadas y un ambiente relajado. Además de las noches de baile, ofrece clases de tango para quienes recién empiezan.',
    tip: 'Si nunca bailaste, llegá a la clase previa a la milonga; confirmá la grilla de la semana antes de ir.',
    source: 'https://www.lacatedralclub.com/home.html',
  },
  'salon-canning': {
    about: 'Una de las milongas más famosas de Buenos Aires, en Palermo, con una pista amplia y bailarines de todos los niveles. Es un buen lugar para ver bailar tango de verdad, no solo como espectáculo.',
    tip: 'Las noches cambian según el organizador: mirá la programación de la semana antes de ir.',
    source: 'https://buenosaires.gob.ar/sites/default/files/2026-11/Mapa%20Milonguero%202026.pdf',
  },
  'la-viruta': {
    about: 'Un club de tango en Palermo con clases para principiantes antes de cada milonga y baile hasta tarde. Mezcla porteños y visitantes y suma noches de otros ritmos, como salsa y rock and roll.',
    tip: 'La clase de principiantes es la mejor puerta de entrada para animarse a bailar tango por primera vez.',
    source: 'https://buenosaires.gob.ar/gcaba_historico/noticias/agosto-destila-tango-empezo-la-semana-de-las-milongas-y-se-viene-el',
  },
  'niceto-club': {
    about: 'Una sala de recitales y fiestas sobre la avenida Niceto Vega, en Palermo, con bandas nacionales e internacionales y noches de baile. Es uno de los clásicos de la noche porteña.',
    tip: 'Las entradas se venden por evento: mirá la agenda de la sala y comprá con tiempo los shows más buscados.',
    source: 'https://www.setlist.fm/venue/niceto-club-buenos-aires-argentina-73d61265.html',
  },

  // ---------- Experiencias (verificadas el 02/12/2026) ----------
  'autodromo-galvez': {
    about: 'El Autódromo Oscar y Juan Gálvez se inauguró el 9 de marzo de 1952 en Villa Riachuelo, en la avenida Coronel Roca, y lleva el nombre de los hermanos que dominaron el Turismo Carretera. Es el circuito más importante del país: recibe al Turismo Carretera, el TC 2000, el Top Race y el Turismo Nacional, y fue sede del Gran Premio de Argentina de Fórmula 1.',
    tip: 'Se va a ver carreras en fechas puntuales del calendario: mirá la agenda del autódromo antes de salir y confirmá entradas y accesos en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/aut%C3%B3dromo-oscar-y-juan-g%C3%A1lvez',
  },
  'kartodromo-villa-riachuelo': {
    about: 'Karting al aire libre dentro del Autódromo, en el sur de la ciudad, con alquiler de karts para correr con amigos y escuela de pilotos. La pista histórica cerró en julio de 2026 por las obras del Gálvez y hoy se corre en un circuito provisorio, más corto e iluminado, mientras se construye el kartódromo nuevo.',
    tip: 'Se corre desde los 15 años, con DNI y calzado cerrado; reservá turno en su sitio oficial, sobre todo si van en grupo.',
    source: 'https://www.clubargentinodekart.com.ar/pages/alquiler-karting.php',
  },
  'laser-games': {
    about: 'Partidas de laser tag por equipos en arenas a oscuras, con luces, humo y obstáculos: correr, esconderse y apuntar con chalecos que marcan los puntos. Funciona igual de bien para un cumpleaños, un grupo de amigos o una salida con chicos grandes.',
    tip: 'Es ideal para grupos: reservá turno antes y llegá unos minutos antes para la explicación.',
    source: 'https://lasergames.com.ar/',
  },
  'eureka-escape': {
    about: 'Salas de escape con sedes en Palermo Hollywood, Palermo Soho y Núñez: el equipo entra a una habitación temática y tiene una hora para resolver acertijos, encontrar pistas y abrir la puerta. Es un plan distinto para amigos, parejas o familias con chicos grandes.',
    tip: 'La mayoría de las salas son para 3 a 5 personas; al reservar en su sitio oficial, fijate en qué sede está la que elegiste.',
    source: 'https://eurekaleg.com/',
  },
  'escape-games': {
    about: 'Escape rooms con salas de distintas temáticas y niveles de dificultad, entre las mejor valoradas por los usuarios en Buenos Aires. Se juega en equipo, con un tiempo límite y la ayuda de un guía que da pistas si hace falta.',
    tip: 'Si es tu primera vez, elegí una sala de dificultad media y pedí pistas sin vergüenza.',
    source: 'https://www.cronista.com/clase/trendy/escapes-room-las-mejores-salas-de-escape-para-disfrutar-con-amigos-este-fin-de-semana',
  },
  'club-del-escape': {
    about: 'Una de las propuestas de escape rooms más grandes de la ciudad, con varias salas temáticas repartidas entre Palermo y Colegiales. Hay desafíos de misterio, aventura y suspenso para jugar en equipo durante una hora.',
    tip: 'Con muchas salas para elegir, sirve para volver: anotá cuáles hicieron para la próxima.',
    source: 'https://www.cronista.com/clase/trendy/escapes-room-las-mejores-salas-de-escape-para-disfrutar-con-amigos-este-fin-de-semana',
  },
  'altitude-trampoline': {
    about: 'Un parque de trampolines en Belgrano, con camas elásticas conectadas, pared de escalada, pileta de goma espuma y zona de parkour. Está pensado para chicos y también para adultos que quieran moverse de una forma distinta.',
    tip: 'Se usan medias antideslizantes; confirmá en el sitio oficial los turnos y la edad mínima.',
    source: 'https://bairessecreta.com/en/trampoline-parks-for-kids-buenos-aires/',
  },
  're-saltar': {
    about: 'Un parque de camas elásticas y trampolines en Boedo, una opción cerca para descargar energía bajo techo. Funciona muy bien para cumpleaños y para días de lluvia con chicos.',
    tip: 'Está en Av. Independencia 4141; es un buen plan bajo techo para un día de lluvia, y conviene consultar antes los fines de semana.',
    source: 'https://resaltar.com.ar/',
  },
  'paloko-bowling': {
    about: 'El bowling clásico de la ciudad, con muchas pistas en su sede de la avenida Cabildo, juegos y equipo liviano pensado para los más chicos. Es una salida que funciona para todas las edades y para cualquier día.',
    tip: 'Las pistas se dan por orden de llegada, sin reserva: los fines de semana conviene ir temprano.',
    source: 'https://bairessecreta.com/donde-jugar-bowling-buenos-aires/',
  },
  'thelonious': {
    about: 'Un club de jazz en Palermo con aire de bodegón elegante, conocido por su acústica y por tener funciones casi todas las noches. Es el lugar para escuchar jazz de cerca, con buena música y la mesa a metros de los músicos.',
    tip: 'Mirá la programación de la semana y reservá mesa: las funciones de fin de semana se llenan.',
    source: 'https://indiehoy.com/?p=66732',
  },
  'borges-1975': {
    about: 'Una casona de Palermo Soho que combina librería, bar y club de jazz, con shows en vivo en un ambiente íntimo. Es una buena opción para una salida tranquila de música, libros y tragos.',
    tip: 'Llegá con tiempo para mirar los libros antes del show.',
    source: 'https://bairessecreta.com/mejores-clubes-jazz-buenos-aires/',
  },
  'kayak-delta': {
    about: 'Remar por los ríos y canales del Delta del Paraná con guías locales: islas, casas sobre el agua y vegetación a menos de una hora de Buenos Aires. Hay salidas cortas de un par de horas y jornadas completas que suman caminatas por las islas.',
    tip: 'Elegí una salida guiada si nunca remaste; llevá protector solar, agua y ropa que se pueda mojar.',
    source: 'https://deltaenkayak.com.ar/',
  },
  'temaiken': {
    about: 'Un bioparque en Escobar dedicado a la conservación, con animales de todo el mundo en ambientes naturales, un acuario y recorridos para hacer a pie. Es una de las salidas en familia más elegidas desde Buenos Aires.',
    tip: 'Calculá el día entero y llegá temprano; confirmá horarios de la temporada en el sitio oficial.',
    source: 'https://bairessecreta.com/parques-tematicos-buenos-aires/',
  },
  'tecnopolis': {
    about: 'Un parque enorme de ciencia, tecnología y arte en Villa Martelli, pegado a la ciudad, con muestras interactivas, juegos y espectáculos. Abre por temporadas: la última fue en las vacaciones de invierno de 2026, gratis y con reserva. El predio está en proceso de concesión, así que lo que viene puede cambiar.',
    tip: 'Al 24 de diciembre de 2026 no encontramos fechas anunciadas: no vayas sin confirmar antes la próxima apertura en el sitio oficial.',
    source: 'https://es-us.noticias.yahoo.com/tecn%C3%B3polis-vacaciones-invierno-2026-actividades-195900578.html',
  },
  'ecoparque': {
    about: 'El antiguo zoológico de Palermo, transformado en un parque dedicado a la conservación y la educación ambiental, con edificios históricos, recorridos y actividades para chicos. Está pegado al Jardín Japonés y al Rosedal.',
    tip: 'Combinalo con el Jardín Japonés y los Bosques de Palermo; confirmá días de apertura en el sitio oficial.',
    source: 'https://buenosaires.gob.ar/gcaba_historico/noticias/programacion-de-verano-del-ecoparque',
  },
  'bar-conde': {
    about: 'Bar Conde es uno de los 12 locales que la Ciudad sumó en agosto de 2026 a su catálogo de Bares Notables, que reconoce cafés, bares, billares y confiterías por su antigüedad, su arquitectura o su vínculo con la historia del barrio. Queda en Conde 701, Colegiales. Es una buena excusa para salir del circuito de siempre y tomar algo donde van los vecinos.',
    tip: 'Confirmá días y horarios antes de ir: los bares de barrio cambian de horario seguido.',
    source: 'https://buenosaires.gob.ar/gcaba_historico/noticias/la-ciudad-suma-doce-nuevos-bares-notables-simbolos-de-los-barrios',
  },
  'cafe-rivas': {
    about: 'Café Rivas es uno de los 12 locales que la Ciudad sumó en agosto de 2026 a su catálogo de Bares Notables, que reconoce cafés, bares, billares y confiterías por su antigüedad, su arquitectura o su vínculo con la historia del barrio. Queda en Estados Unidos 302, San Telmo. Es una buena excusa para salir del circuito de siempre y tomar algo donde van los vecinos.',
    tip: 'Confirmá días y horarios antes de ir: los bares de barrio cambian de horario seguido.',
    source: 'https://buenosaires.gob.ar/gcaba_historico/noticias/la-ciudad-suma-doce-nuevos-bares-notables-simbolos-de-los-barrios',
  },
  'confiteria-el-greco': {
    about: 'Confitería El Greco es uno de los 12 locales que la Ciudad sumó en agosto de 2026 a su catálogo de Bares Notables, que reconoce cafés, bares, billares y confiterías por su antigüedad, su arquitectura o su vínculo con la historia del barrio. Queda en Avenida Rivadavia 5353, Caballito. Es una buena excusa para salir del circuito de siempre y tomar algo donde van los vecinos.',
    tip: 'Confirmá días y horarios antes de ir: los bares de barrio cambian de horario seguido.',
    source: 'https://buenosaires.gob.ar/gcaba_historico/noticias/la-ciudad-suma-doce-nuevos-bares-notables-simbolos-de-los-barrios',
  },
  'cafe-plaza-caballito': {
    about: 'Café Plaza es uno de los 12 locales que la Ciudad sumó en agosto de 2026 a su catálogo de Bares Notables, que reconoce cafés, bares, billares y confiterías por su antigüedad, su arquitectura o su vínculo con la historia del barrio. Queda en Avenida Rivadavia 4732, Caballito. Es una buena excusa para salir del circuito de siempre y tomar algo donde van los vecinos.',
    tip: 'Confirmá días y horarios antes de ir: los bares de barrio cambian de horario seguido.',
    source: 'https://buenosaires.gob.ar/gcaba_historico/noticias/la-ciudad-suma-doce-nuevos-bares-notables-simbolos-de-los-barrios',
  },
  'cafe-olimpo': {
    about: 'Café Olimpo es el único Bar Notable de Monte Castro: un café de esquina con salón tradicional y recuerdos del barrio, donde se desayuna, se merienda y se come. Está en Irigoyen 1491, en el oeste de la Ciudad, lejos del circuito turístico.',
    tip: 'Confirmá días y horarios antes de ir: los bares de barrio cambian de horario seguido.',
    source: 'https://goargentina.travel/en/cafeterias/',
  },
  'bar-del-glorias': {
    about: 'El Bar del Glorias funciona dentro del Club Glorias Argentinas, en Mataderos, y tiene el aire de un café de barrio con tradición tanguera: mesas rodeadas de fotos y banderines, y milongas y shows de tango en su agenda. Es Bar Notable de la Ciudad y participó de la Noche de los Bares Notables 2026.',
    tip: 'Mirá su agenda de milongas y shows antes de ir y combinalo con la Feria de Mataderos, que queda cerca. Confirmá días y horarios en sus redes.',
    source: 'https://avispados.com.ar/2026/09/el-bar-del-glorias-participara-de-la-noche-de-los-bares-notables/',
  },
  'el-coleccionista': {
    about: 'El Coleccionista está frente al Parque Rivadavia, en Caballito, y su nombre rinde homenaje a los coleccionistas de sellos, monedas y medallas. Conserva el ambiente de bar porteño y figura en el catálogo de Bares Notables de la Ciudad.',
    tip: 'Después del café, caminá por el Parque Rivadavia, con sus puestos de libros y de coleccionismo. Confirmá días y horarios antes de ir.',
    source: 'https://goargentina.travel/en/cafeterias/',
  },
  'bar-bidou': {
    about: 'Bar Bidou es un café y restaurante clásico sobre la Diagonal Norte, con barra de madera y un comedor decorado a la manera tradicional. Funciona como pausa entre el Obelisco y el centro cívico y está en el catálogo de Bares Notables de la Ciudad.',
    tip: 'Confirmá días y horarios antes de ir: los bares de barrio cambian de horario seguido.',
    source: 'https://goargentina.travel/en/cafeterias/',
  },
  'petit-colon': {
    about: 'Petit Colón es un café y confitería frente a la Plaza Lavalle, cerca de Tribunales y del Teatro Colón. Maderas, relieves dorados y una barra larga le dan carácter a sus pausas de café y té, y está en el catálogo de Bares Notables de la Ciudad.',
    tip: 'Pedí un té o un café con algo dulce y mirá el salón: la barra y los relieves son lo mejor. Confirmá días y horarios antes de ir.',
    source: 'https://goargentina.travel/en/cafeterias/',
  },
  'josephinas-cafe': {
    about: 'Josephina’s Café es uno de los 12 locales que la Ciudad sumó en agosto de 2026 a su catálogo de Bares Notables, que reconoce cafés, bares, billares y confiterías por su antigüedad, su arquitectura o su vínculo con la historia del barrio. Queda en Guido 1532, Recoleta. Es una buena excusa para salir del circuito de siempre y tomar algo donde van los vecinos.',
    tip: 'Confirmá días y horarios antes de ir: los bares de barrio cambian de horario seguido.',
    source: 'https://buenosaires.gob.ar/gcaba_historico/noticias/la-ciudad-suma-doce-nuevos-bares-notables-simbolos-de-los-barrios',
  },
  'la-orquidea': {
    about: 'La Orquídea es uno de los 12 locales que la Ciudad sumó en agosto de 2026 a su catálogo de Bares Notables, que reconoce cafés, bares, billares y confiterías por su antigüedad, su arquitectura o su vínculo con la historia del barrio. Queda en Avenida Corrientes 4101, Almagro. Es una buena excusa para salir del circuito de siempre y tomar algo donde van los vecinos.',
    tip: 'Confirmá días y horarios antes de ir: los bares de barrio cambian de horario seguido.',
    source: 'https://buenosaires.gob.ar/gcaba_historico/noticias/la-ciudad-suma-doce-nuevos-bares-notables-simbolos-de-los-barrios',
  },
  'la-escuela-nunez': {
    about: 'La Escuela es uno de los 12 locales que la Ciudad sumó en agosto de 2026 a su catálogo de Bares Notables, que reconoce cafés, bares, billares y confiterías por su antigüedad, su arquitectura o su vínculo con la historia del barrio. Queda en Manuela Pedraza 2803 y Vidal, Núñez. Es una buena excusa para salir del circuito de siempre y tomar algo donde van los vecinos.',
    tip: 'Confirmá días y horarios antes de ir: los bares de barrio cambian de horario seguido.',
    source: 'https://buenosaires.gob.ar/gcaba_historico/noticias/la-ciudad-suma-doce-nuevos-bares-notables-simbolos-de-los-barrios',
  },
  'bar-portuario': {
    about: 'Bar Portuario es uno de los 12 locales que la Ciudad sumó en agosto de 2026 a su catálogo de Bares Notables, que reconoce cafés, bares, billares y confiterías por su antigüedad, su arquitectura o su vínculo con la historia del barrio. Queda en Pinzón 102, La Boca. Es una buena excusa para salir del circuito de siempre y tomar algo donde van los vecinos.',
    tip: 'Confirmá días y horarios antes de ir: los bares de barrio cambian de horario seguido.',
    source: 'https://buenosaires.gob.ar/gcaba_historico/noticias/la-ciudad-suma-doce-nuevos-bares-notables-simbolos-de-los-barrios',
  },
  'boca-a-boca': {
    about: 'Boca a Boca es uno de los 12 locales que la Ciudad sumó en agosto de 2026 a su catálogo de Bares Notables, que reconoce cafés, bares, billares y confiterías por su antigüedad, su arquitectura o su vínculo con la historia del barrio. Queda en Avenida Benito Pérez Galdós 207, La Boca. Es una buena excusa para salir del circuito de siempre y tomar algo donde van los vecinos.',
    tip: 'Confirmá días y horarios antes de ir: los bares de barrio cambian de horario seguido.',
    source: 'https://buenosaires.gob.ar/gcaba_historico/noticias/la-ciudad-suma-doce-nuevos-bares-notables-simbolos-de-los-barrios',
  },
  'bar-via-71': {
    about: 'Bar Vía 71 es uno de los 12 locales que la Ciudad sumó en agosto de 2026 a su catálogo de Bares Notables, que reconoce cafés, bares, billares y confiterías por su antigüedad, su arquitectura o su vínculo con la historia del barrio. Queda en Viamonte 1771, San Nicolás. Es una buena excusa para salir del circuito de siempre y tomar algo donde van los vecinos.',
    tip: 'Confirmá días y horarios antes de ir: los bares de barrio cambian de horario seguido.',
    source: 'https://buenosaires.gob.ar/gcaba_historico/noticias/la-ciudad-suma-doce-nuevos-bares-notables-simbolos-de-los-barrios',
  },
  'la-opera-corrientes': {
    about: 'La Ópera es uno de los 12 locales que la Ciudad sumó en agosto de 2026 a su catálogo de Bares Notables, que reconoce cafés, bares, billares y confiterías por su antigüedad, su arquitectura o su vínculo con la historia del barrio. Queda en Avenida Corrientes 1799, San Nicolás. Es una buena excusa para salir del circuito de siempre y tomar algo donde van los vecinos.',
    tip: 'Confirmá días y horarios antes de ir: los bares de barrio cambian de horario seguido.',
    source: 'https://buenosaires.gob.ar/gcaba_historico/noticias/la-ciudad-suma-doce-nuevos-bares-notables-simbolos-de-los-barrios',
  },
  'cafe-cortazar': {
    about: 'Café Cortázar es uno de los 12 locales que la Ciudad sumó en agosto de 2026 a su catálogo de Bares Notables, que reconoce cafés, bares, billares y confiterías por su antigüedad, su arquitectura o su vínculo con la historia del barrio. Queda en José A. Cabrera 3797 y Medrano, Palermo. Es una buena excusa para salir del circuito de siempre y tomar algo donde van los vecinos.',
    tip: 'Confirmá días y horarios antes de ir: los bares de barrio cambian de horario seguido.',
    source: 'https://buenosaires.gob.ar/gcaba_historico/noticias/la-ciudad-suma-doce-nuevos-bares-notables-simbolos-de-los-barrios',
  },
  'bar-sur': {
    about: 'Bar Sur es un bar notable de San Telmo que abrió en 1967 como club privado de amigos y hoy es una tanguería. Según la página de turismo de la Ciudad ofrece tres funciones por día (menos los domingos), con más de diez artistas en vivo, y cuatro opciones: solo el show, cena show, show con clase introductoria o cena show con clase. Queda en Estados Unidos 299.',
    tip: 'La sala es chica: conviene reservar con anticipación y confirmar días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/gastronomico/bar-sur',
  },
  'el-querandi': {
    about: 'El Querandí abrió en 1920 en Perú y Moreno, fue punto de encuentro de los estudiantes del Colegio Nacional Buenos Aires y reabrió en 1992 tras una restauración que conservó las sillas Thonet y la boiserie de cedro. Es bar notable. De noche ofrece cena show con un recorrido por la historia del tango; de día funciona como restaurante.',
    tip: 'Reservá la cena show con tiempo y confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/gastronomico/el-querandi',
  },
  'el-viejo-almacen': {
    about: 'Una de las tanguerías más tradicionales de San Telmo, en Independencia 303. El edificio funcionaba como almacén en 1769 y en 1969 Edmundo Rivero lo convirtió en templo del tango. La página de turismo de la Ciudad lo describe como cena show con cocina argentina e internacional y unas dos horas de espectáculo.',
    tip: 'Si vas con tiempo, sumá un paseo por San Telmo antes de la función; confirmá horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/en/atractivo/el-viejo-almac%C3%A9n',
  },
  'la-ventana': {
    about: 'La Ventana funciona en un viejo conventillo de San Telmo, en Balcarce 431, inaugurado como espacio de espectáculos en 1982 con sus interiores originales. Según la página de turismo de la Ciudad el show reúne a más de 30 artistas, con orquesta de tango y música folclórica, y suma platos argentinos e internacionales y una bodega con vinos del país.',
    tip: 'Es un plan para una noche entera: reservá y confirmá el horario en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/gastronomico/la-ventana',
  },
  'madero-tango': {
    about: 'Cena show de tango y folklore en Puerto Madero (Av. Alicia Moreau de Justo 2100). La página de turismo de la Ciudad cuenta cinco modalidades, de platea a experiencia a la carta, cada una con cena de tres pasos, y entradas que incluyen una clase de tango con bailarines del elenco.',
    tip: 'Compará las modalidades y comprá solo por el canal oficial; confirmá horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/gastronomico/madero-tango',
  },
  'confiteria-la-ideal': {
    about: 'Fundada en 1912, la Confitería La Ideal (Suipacha 384) cerró en 2017 y reabrió tras una restauración del edificio que terminó en noviembre de 2022. Su gran atractivo es la cúpula centenaria de 60 paneles de vitrales, con arañas originales, y una lavandería propia donde se elabora lo que se vende. Según la Ciudad, en los años 70 su primer piso se volvió salón de milonga.',
    tip: 'Confirmá en la fuente qué se ofrece hoy (cafetería, milonga, clases): la página no lista actividades actuales.',
    source: 'https://turismo.buenosaires.gob.ar/es/gastronomico/confiteria-la-ideal',
  },
  'museo-de-los-ninos-abasto': {
    about: 'Museo interactivo dentro del Shopping Abasto (Av. Corrientes 3247, nivel 2), pensado para chicos de hasta 12 años. Según la página de turismo de la Ciudad recrea una ciudad a escala de los chicos, donde se juega a ser constructor, médico o cajero de supermercado, con un sector blando para menores de 3, una sala de exposiciones y un auditorio.',
    tip: 'Confirmá días, horarios y entradas en el sitio oficial antes de ir.',
    source: 'https://turismo.buenosaires.gob.ar/es/article/museo-de-los-ni%C3%B1os-abasto-0',
  },
  'bar-de-rodney': {
    about: 'Empezó en los años treinta como almacén y despacho de bebidas, y durante años fue punto de encuentro de músicos del rock local. Después de un tiempo cerrado reabrió en 2015 con su aspecto original; en 2013 la Legislatura de la Ciudad lo declaró de Interés Cultural.',
    tip: 'Es un buen cierre para una tarde por Chacarita: combinalo con el Cementerio de la Chacarita o con un paseo por el barrio. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/bar-de-rodney',
  },
  'sky-bar-pulitzer': {
    about: 'Funciona en la terraza del piso 13 del Hotel Pulitzer, en Maipú 907, y es conocido por su vista de Buenos Aires, sobre todo al atardecer. En la barra hay tragos de autor de la bartender Inés de los Santos, según la página de turismo de la Ciudad.',
    tip: 'Para ver el atardecer conviene llegar con tiempo y confirmar días, horarios y reservas en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/sky-bar-%E2%80%93-hotel-pulitzer',
  },
  'cafe-san-bernardo': {
    about: 'Inaugurado en 1912, forma parte de los Bares Notables de la Ciudad y funciona como café, bar y club social del barrio. Tiene una gran sala de billares y un salón con mesas de juego donde se organizan torneos de metegol, ping pong y pool.',
    tip: 'Es un plan para ir en grupo y jugar: preguntá en el lugar por los torneos y confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/san-bernardo',
  },
  'salon-pueyrredon': {
    about: 'Es un espacio de música en vivo en Av. Santa Fe 4560, con bandas de todo tipo, sobre todo punk rock. Según la página de turismo de la Ciudad, también hay recitales acústicos y lecturas de poesía.',
    tip: 'Mirá la cartelera de la semana antes de ir, porque cambia según la noche, y confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/sal%C3%B3n-pueyrred%C3%B3n',
  },
  'centro-cultural-matienzo': {
    about: 'Funciona en una casona de tres pisos de unos mil metros cuadrados, en Pringles 1249. Combina centro cultural y club nocturno, con teatro, exposiciones, lecturas de poesía y música en vivo, barras en cada piso y una terraza, según la página de turismo de la Ciudad.',
    tip: 'Cada noche tiene su propuesta: mirá la programación antes de ir y confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/centro-cultural-matienzo',
  },
  'el-tropezon': {
    about: 'Según la página de turismo de la Ciudad, es uno de los cinco restaurantes más antiguos de Buenos Aires: lo fundaron en 1896 dos inmigrantes españoles y es conocido por su puchero de gallina. Pasaron por sus mesas Carlos Gardel y Federico García Lorca; estuvo cerrado 34 años, reabrió en 2017 y en 2019 fue declarado Sitio de Interés Cultural.',
    tip: 'Queda sobre Callao, cerca del Congreso: combinalo con el Palacio Barolo o la Avenida de Mayo. Confirmá días, horarios y reservas en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/gastronomico/el-tropezon',
  },
  'bar-britanico': {
    about: 'Café de esquina frente al Parque Lezama, abierto desde 1928, que conserva su revestimiento original de roble y gran parte de su decoración histórica. Funcionó antes como La Cosechera y tomó su nombre actual por la clientela anglosajona de la zona.',
    tip: 'Va bien como cierre de un paseo por el Parque Lezama y San Telmo. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/gastronomico/bar-britanico',
  },
  'bar-de-cao': {
    about: 'Un café con historia que empezó como almacén y despacho de bebidas de los hermanos José y Vicente Cao y reabrió en 2005 en San Cristóbal, un barrio de cafés tradicionales.',
    tip: 'Sumalo a un recorrido por los bares notables de San Cristóbal. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/gastronomico/bar-de-cao',
  },
  'bar-el-estano-1880': {
    about: 'Café y restaurante en la esquina de Aristóbulo del Valle e Hernandarias, activo en la zona desde 1880. Es famoso por su mostrador de estaño de 3,5 metros y por haber reunido a vecinos ilustres, como el pintor Quinquela Martín.',
    tip: 'Queda cerca del Museo Quinquela Martín y de Caminito: combinalo con un paseo por La Boca. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/gastronomico/bar-el-estaño-1880',
  },
  'bar-la-academia': {
    about: 'Un bar notable de casi cien años que se mudó de Callao y Corrientes a Montevideo 341 y reabrió en 2025. Tiene planta baja para comer, sala de pool y billar y un piso superior con metegol, ping pong y ajedrez.',
    tip: 'Es un plan para ir en grupo y jugar. Confirmá días y horarios en la fuente: la página indica atención extendida solo algunos días.',
    source: 'https://turismo.buenosaires.gob.ar/es/gastronomico/bar-la-academia',
  },
  'bar-el-colonial': {
    about: 'Es un Bar Notable de Monserrat que abrió a comienzos del siglo XX como almacén y bar, y conserva partes de ladrillo de la época colonial. Se lo conoce por el café y por los sándwiches de fiambres regionales; está a una cuadra de la Manzana de las Luces y aparece en películas argentinas como Nueve reinas.',
    tip: 'Va bien de parada en un recorrido por Monserrat y la Manzana de las Luces. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/gastronomico/bar-el-colonial',
  },
  'mercat-villa-crespo': {
    about: 'Es un mercado gastronómico de tres plantas y unos 2.700 m² en Thames 747. Reúne comida de calidad, productos naturales y proveedores de comercio justo, con charlas, degustaciones y eventos; en el primer piso hay un callejón asiático con cocina coreana y japonesa, un bar de tragos y una pastelería de matcha.',
    tip: 'Para ir en grupo y que cada uno elija lo suyo. Mirá la agenda de eventos y confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/mercat-villa-crespo',
  },
  'mercado-soho': {
    about: 'Es un mercado gastronómico de dos pisos en Armenia 1744, inspirado en los mercados europeos, con once propuestas de cocinas de distintas partes del mundo. Abajo hay comida callejera para comer al paso y arriba platos gourmet más elaborados, según la página de turismo de la Ciudad.',
    tip: 'Sirve para un almuerzo o una cena de grupo con gustos distintos, a pasos de Plaza Serrano. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/mercado-soho',
  },
  'mercado-san-nicolas': {
    about: 'Es un mercado renovado, con aspecto moderno, que reabrió en abril de 2019 en Av. Córdoba 1750. Tiene puestos de productos frescos, una estación de comida saludable, un patio de comidas y un espacio de coworking, según la página de turismo de la Ciudad.',
    tip: 'Una opción cómoda para almorzar en el centro, entre oficinas y universidades. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/mercado-de-san-nicolas',
  },
  'parque-de-la-costa': {
    about: 'El parque de diversiones más conocido del Gran Buenos Aires, en Tigre. Según su sitio oficial reúne atracciones de adrenalina, juegos familiares, juegos infantiles y shows, con seguro de lluvia en los pasaportes.',
    tip: 'Mirá en el sitio oficial qué atracciones están en mantenimiento y comprá solo por el canal oficial; combinalo con un paseo por el Delta.',
    source: 'https://www.parquedelacosta.com.ar',
  },
  'el-destello': {
    about: 'Un bar temático lleno de máquinas arcade y pinballs de los 80 y 90. Pedís una cerveza o algo para picar y las fichas vienen incluidas. Es solo para mayores de 18: plan ideal para ir con amigos.',
    tip: 'Andá con un grupo y armá un torneo de juegos de pelea; los fines de semana se llena, así que conviene llegar temprano.',
    source: 'https://www.lanacion.com.ar/que-sale/cinco-actividades-para-que-los-adultos-disfruten-como-ninos-en-el-mes-de-las-infancias-nid05082026/',
  },
  'pinbar10': {
    about: 'Un bar dedicado al pinball, con máquinas clásicas como Los locos Addams, Terminator 2 o Medieval Madness, además de arcades y metegol. Organiza torneos mensuales que suman puntos en el ranking internacional de la IFPA. Para nostálgicos y para quien nunca jugó a un flipper de verdad.',
    tip: 'Anotate en un torneo aunque seas principiante: es la mejor forma de conocer a los fanáticos y aprender trucos.',
    source: 'https://www.timeout.com/es/buenos-aires/bares-juegos-arcade-maquinitas-pinball-bowling-juegos-mesa',
  },
  'doda': {
    about: 'Un bar creado por fanáticos de los juegos de mesa, con una biblioteca enorme de títulos para todos los niveles. Los miércoles suele haber torneos y lanzamientos. Sirve para una salida con amigos, una cita distinta o una tarde en familia.',
    tip: 'Si no sabés qué elegir, pedí una recomendación según cuántos son y cuánto tiempo tienen. Tiene una versión chica, Mini Doda, en el Mercat Villa Crespo.',
    source: 'https://www.timeout.com/es/buenos-aires/bares-juegos-arcade-maquinitas-pinball-bowling-juegos-mesa',
  },
  'jobs-nunez': {
    about: 'La sede de Núñez de Jobs, un bar de juegos con más de tres décadas de historia. Tiene bowling, minigolf, pool, tejo de aire y una pista de autitos enorme, además de una cabina telefónica retro entre las mesas. Para grupos de amigos y festejos.',
    tip: 'Si van en grupo un viernes o sábado, reservá el bowling. Jobs tiene otras sedes: en Boedo hay arquería y en Palermo, arcades.',
    source: 'https://www.lanacion.com.ar/que-sale/cinco-actividades-para-que-los-adultos-disfruten-como-ninos-en-el-mes-de-las-infancias-nid05082026/',
  },
  'game-house': {
    about: 'Juegos de escape inmersivos donde un grupo tiene que resolver enigmas contra reloj, con escenografías trabajadas, efectos especiales y actores. Está recomendado desde los nueve años, así que sirve para amigos y para familias.',
    tip: 'Elegí la sala según el grupo: hay temáticas de más suspenso y otras más livianas. Tiene otra sede en Av. Santa Fe 4569, Palermo.',
    source: 'https://www.lanacion.com.ar/que-sale/cinco-actividades-para-que-los-adultos-disfruten-como-ninos-en-el-mes-de-las-infancias-nid05082026/',
  },
  'lumiverse': {
    about: 'El primer espacio de juegos LED interactivos del país: seis salas temáticas que ponen a prueba la coordinación, la velocidad y el trabajo en equipo. Funciona tanto para grupos de adultos como para chicos.',
    tip: 'Se reserva en su web. Andá con ropa cómoda y zapatillas: se corre y se salta bastante.',
    source: 'https://www.lanacion.com.ar/que-sale/cinco-actividades-para-que-los-adultos-disfruten-como-ninos-en-el-mes-de-las-infancias-nid05082026/',
  },
  'vr-parque': {
    about: 'Un parque de realidad virtual de unos 900 m², con dos arenas donde los jugadores se mueven libremente con cascos, más otros sectores de juegos. Se juega en grupo, en equipos o todos contra todos. Hace cumpleaños y salidas grupales.',
    tip: 'Rinde más si van cuatro o más: la arena está pensada para jugar en grupo. Queda enfrente del Shopping Abasto.',
    source: 'https://mercado.com.ar/vida-y-estilo/vr-arena-se-transforma-en-vr-parque-y-anuncia-una-nueva-etapa-de-expansion-en-latinoamerica',
  },
  'v-once-escalada': {
    about: 'Un gimnasio de boulder, la escalada a poca altura (de tres a cinco metros) sobre colchonetas, sin cuerdas ni arnés. Cada uno elige sus vías y prueba a su ritmo. Es un buen primer contacto con la escalada, solo, con amigos o en familia.',
    tip: 'No hace falta equipo propio: las zapatillas de escalada se alquilan ahí. Calentá bien manos y hombros antes de empezar.',
    source: 'https://www.c5n.com/lifestyle/si-te-gusta-escalar-esta-es-la-salida-destacada-hacer-buenos-aires-y-divertirse-una-forma-unica-n229984',
  },
  'campo-golf-ciudad': {
    about: 'La cancha pública de golf de Buenos Aires, de 18 hoyos, en plena zona de los lagos de Palermo. Se juega con turno reservado en la web de la Ciudad. Para golfistas con matrícula que quieran jugar una vuelta sin ser socios de un club.',
    tip: 'Reservá el turno con anticipación en el sitio de la Ciudad y llevá tu matrícula de la AAG, que es requisito para jugar.',
    source: 'https://buenosaires.gob.ar/jefaturadegabinete/deportes/golf-en-el-campo-de-la-ciudad',
  },
  'paracaidismo-lobos': {
    about: 'En el Aeroclub Fortín Lobos funciona el Club Escuela Paracaidistas Argentinos, donde se hacen saltos de bautismo en tándem y cursos para empezar en la disciplina. Lobos suma además su laguna, ideal para quedarse el día.',
    tip: 'Mirá el pronóstico antes de ir: con viento fuerte o nubes bajas el salto se reprograma. Después, almorzá a orillas de la laguna.',
    source: 'https://www.iprofesional.com/turismo/451313-a-2-horas-de-caba-y-con-laguna-el-pueblo-ideal-para-hacer-paracaidismo-y-turismo-aventura',
  },
  // ---------- Diversión activa (verificadas el 11/12/2026) ----------
  'aeropark': {
    about: 'Un complejo de atracciones en altura en plena avenida Rivadavia, en Flores. Tiene 43 desafíos repartidos en seis niveles de dificultad, con puentes colgantes, cruces de equilibrio, toboganes, túneles y una pared para escalar y hacer rappel, siempre con guías en el lugar. La visita completa lleva alrededor de dos horas y sirve para chicos, grupos de amigos y cumpleaños.',
    tip: 'Es un plan bajo techo, ideal para días de lluvia o de calor. Consultá edades y turnos en su sitio oficial antes de ir.',
    source: 'https://aeropark.com.ar/',
  },
  'trepark': {
    about: 'Se presenta como el primer parque aéreo indoor del país: seis circuitos de distinta dificultad con puentes colgantes, redes, tirolesas y desafíos de equilibrio, además de elementos de escalada y rappel. En el mismo predio funciona MetaPark, con realidad virtual. Sirve para amigos, familias, cumpleaños y salidas de empresa.',
    tip: 'Hay altura mínima para subir y es obligatorio el calzado cerrado (nada de ojotas ni sandalias). Confirmalo en su sitio oficial.',
    source: 'https://www.trepark.com.ar/',
  },
  'hoop-extreme-park': {
    about: 'Un parque de inflables de gran tamaño en Villa Devoto, con toboganes enormes, pileta de espuma, paredes para trepar y circuitos de obstáculos pensados para todas las edades. Es una de las propuestas más movidas del oeste de la Ciudad para descargar energía en grupo, con chicos o entre adultos.',
    tip: 'No abre todos los días: mirá en su Instagram qué días y en qué horarios funciona antes de salir.',
    source: 'https://www.instagram.com/hoopargentina/',
  },
  'bounce-park': {
    about: 'Un parque de camas elásticas de más de 500 metros cuadrados sobre la avenida Juan B. Justo, en Villa Luro, con restobar para quedarse a comer o tomar algo. Cuenta con rampa y ascensor para personas en silla de ruedas, y funciona para cumpleaños y salidas con amigos.',
    tip: 'Es un buen plan bajo techo para un día de lluvia. Reservá turno en su Instagram oficial, sobre todo en vacaciones.',
    source: 'https://www.instagram.com/bouncepark_ar/',
  },
  'rush-monte-grande': {
    about: 'Se presenta como el parque de camas elásticas más grande de Sudamérica. En Monte Grande, partido de Esteban Echeverría, junta camas elásticas, pozo de espuma, cancha de quemado, sector de parkour, aro de básquet, batalla de vigas, tirolesa y una zona kids para los más chiquitos. Es una salida de zona sur que funciona para cumpleaños, familias y grupos.',
    tip: 'Se juega con medias: llevalas puestas. Reservá turno online en su sitio oficial, sobre todo los fines de semana y en vacaciones.',
    source: 'https://rushba.com.ar/',
  },
  'playland-jump': {
    about: 'Un parque de saltos dentro del shopping Unicenter, en el tercer nivel, en Martínez. Está pensado como una experiencia distinta para ir con chicos, amigos o en un cumpleaños, y combina bien con una tarde de shopping o de cine. Las atracciones y los turnos están en su sitio oficial.',
    tip: 'Al estar dentro de un shopping, es un plan cómodo para días de lluvia o de calor. Confirmá turnos y edades en su sitio oficial.',
    source: 'https://jump.playland.com.ar/',
  },
  'sobek-bowling': {
    about: 'Un bar con pistas de bowling y mesas de pool en Caballito, que funciona de martes a domingo según su Instagram oficial. Es un plan simple y efectivo para una salida de amigos, una cita informal o un cumpleaños, con carta de comidas y tragos para quedarse después de jugar.',
    tip: 'Fijate en su Instagram las promociones de entre semana y reservá pista si van en grupo grande.',
    source: 'https://www.instagram.com/sobekcaballito/',
  },
  'estar-bowling': {
    about: 'Un bowling en San Justo, partido de La Matanza, con pistas, mesas de pool, comidas, snacks y tragos. Organiza cumpleaños y eventos, y es una de las pocas opciones de bowling del oeste del conurbano para salir con amigos, en pareja o en familia.',
    tip: 'Los horarios son largos y cambian por día: confirmalos en su Instagram oficial antes de ir.',
    source: 'https://www.instagram.com/estarbowling/',
  },
  'memphis-social-bowling': {
    about: 'Una propuesta de bowling social dentro del shopping de la autopista Buenos Aires-La Plata, en Sarandí, partido de Avellaneda. Reúne pistas, coctelería de autor, comida y otros juegos en un solo lugar, para salir en grupo sin tener que cruzar a la Capital.',
    tip: 'Es de los lugares con más ambiente de noche: confirmá en su Instagram los días y la edad de ingreso.',
    source: 'https://www.instagram.com/memphis.bowling/',
  },
  'snack-bowling': {
    about: 'Un clásico de la zona norte desde 1967, sobre la avenida del Libertador en Martínez. Tiene seis pistas automáticas con puntaje digital, cinco mesas de pool, restaurante con parrilla, pizzas y pastas, y un pelotero para los más chicos. También organiza cumpleaños y eventos de empresa.',
    tip: 'El bowling y el pool funcionan por orden de llegada, sin reserva: conviene ir temprano los fines de semana.',
    source: 'https://snackbowling.com.ar/',
  },
  'go-karts-san-cristobal': {
    about: 'Un kartódromo cubierto en San Cristóbal, pensado como una experiencia recreativa y no como una competencia: las vueltas no se cronometran, así que sirve incluso para quienes nunca se subieron a un kart. Tiene también mesas de pool, metegol, juegos de arcade y un bar. Funciona con lluvia y se usa para cumpleaños y salidas de grupo.',
    tip: 'Se reserva con anticipación, hay que ir con calzado cerrado y existe una altura mínima para manejar: confirmalo en su Instagram.',
    source: 'https://www.instagram.com/_gokarts/',
  },
  'gridx-kart-lanus': {
    about: 'Un circuito de karting de 420 metros en Lanús, con sectores bajo techo y al aire libre, chicanes y una recta de largada. Los karts tienen motor de cuatro tiempos y una pantalla en el volante con tus tiempos. Hay dos formatos: Open Track, con 15 vueltas cronometradas, y Sprint Race, con clasificación y carrera de 12 vueltas. No hace falta experiencia: antes de salir hay un briefing de seguridad.',
    tip: 'Hay que medir al menos 1,55 m, ir con calzado cerrado y llegar 15 minutos antes del turno. Se puede ir sin reserva, pero el finde conviene reservar en su web.',
    source: 'https://gridxkart.com.ar/',
  },
  'a-racing-quilmes': {
    about: 'Sede de Quilmes de una red de simuladores de automovilismo, en pleno centro de la ciudad. Se juega por hora, solo o en equipo, y la empresa organiza torneos, cumpleaños y eventos privados. Para correr hay que tener al menos 12 años por la distancia entre el asiento y los pedales.',
    tip: 'Reservá por WhatsApp o Instagram: los turnos y las sedes se coordinan ahí. Con grupo, pedí el local completo para un evento.',
    source: 'https://aracingsimuladores.com.ar/',
  },
  'a-racing-palermo': {
    about: 'La sede de la Ciudad de una red de simuladores de automovilismo, sobre la avenida Córdoba. Se alquila por hora, solo o con amigos, y hay torneos y eventos privados. Para correr hay que tener al menos 12 años por la distancia entre el asiento y los pedales.',
    tip: 'Reservá por WhatsApp o Instagram. Si van varios, armen una carrera entre amigos para sacarle el jugo a los simuladores.',
    source: 'https://aracingsimuladores.com.ar/',
  },
  'irondriver-devoto': {
    about: 'Sede de Devoto de un centro de experiencias con simuladores premium. La propuesta personalizada ofrece más de 200 autos y 200 circuitos, con director de carrera e ingeniero de pista, y se puede correr desde una hora, solo o en grupo, o alquilar el local completo. Algunos simuladores tienen movimiento y fuerza G.',
    tip: 'Para un grupo, reservá el local entero: queda más lindo armar una carrera con ranking entre amigos.',
    source: 'https://experience.irondriver.com.ar/',
  },
  'irondriver-dot-baires': {
    about: 'La sede de IronDriver en el shopping DOT, sobre Vedia en Saavedra, propone una experiencia de carrera en grupo: más de doce simuladores conectados al mismo tiempo, con circuitos preestablecidos de F1, GT o TC y sesiones de media hora. Es una forma fácil de probar el automovilismo virtual sin saber nada.',
    tip: 'Es ideal para ir en grupo y competir en la misma carrera. Confirmá las sesiones disponibles en su sitio oficial.',
    source: 'https://experience.irondriver.com.ar/',
  },
  'ronda-dot-baires': {
    about: 'Ronda es un multiespacio en la planta baja del shopping DOT, sobre Vedia en Saavedra, que junta entretenimiento, gastronomía y arte. Tiene once pistas de bowling, un minigolf temático de dos canchas, salas de teatro con obras breves, barras de tragos y varios restaurantes. Funciona tanto para una tarde en grupo como para una salida de noche.',
    tip: 'Se puede combinar bowling, minigolf y cena sin moverse del lugar. Confirmá oferta y horarios en las redes de Ronda antes de ir.',
    source: 'https://canal26.com/general/2025/06/26/mini-golf-bowling-y-comida-de-primera-el-multi-espacio-dentro-de-un-shopping-que-es-furor-en-buenos-aires/',
  },
  'lo-de-mary': {
    about: 'Lo de Mary es una parrilla familiar de Almagro, sobre la calle Humahuaca, que funcionó durante décadas como almacén de barrio. Conserva el mostrador, las heladeras con puerta de madera y las botellas antiguas de aperitivos, y el menú viene en hojas dentro de carpetas viejas. Se recomiendan la entraña, el bife de chorizo, el matambrito de cerdo y el asado de tira.',
    tip: 'Es de las parrillas de barrio que se disfrutan sin apuro. Confirmá días, horarios y medios de pago antes de ir.',
    source: 'https://turismo.buenosaires.gob.ar/es/gastronomico/lo-de-mary',
  },
  'el-gran-paraiso': {
    about: 'El Gran Paraíso funciona en un antiguo conventillo de La Boca, construido hacia 1890 con chapa y madera, a pasos de Caminito. Se come en un patio rodeado de árboles o en comedores de la planta alta con vista al barrio. La carta gira en torno a la parrillada para compartir, las empanadas, las tortillas y la provoleta.',
    tip: 'Queda frente a las vías de un tren de cargas que cruza la zona. Confirmá horarios en la fuente antes de ir.',
    source: 'https://turismo.buenosaires.gob.ar/es/gastronomico/el-gran-paraiso',
  },
  'irondriver-palermo': {
    about: 'Sede de Palermo de un centro de simuladores premium, sobre la avenida Santa Fe. Ofrece una experiencia personalizada con más de 200 autos y 200 circuitos, director de carrera e ingeniero de pista; se corre desde una hora, solo o en grupo, y algunos simuladores tienen movimiento y fuerza G o experiencias de aviación.',
    tip: 'Si es tu primera vez, pedí que te armen un circuito corto y un auto fácil: se aprende más rápido de lo que parece.',
    source: 'https://experience.irondriver.com.ar/',
  },
  'irondriver-maldini-park': {
    about: 'La sede de IronDriver en Avellaneda, sobre la calle General Güemes, forma parte de un centro de experiencias con simuladores de automovilismo premium, con categorías como F1, rally o GT3 y tecnología de movimiento y realidad virtual. Es una alternativa en zona sur para armar una carrera entre amigos.',
    tip: 'La oferta de simuladores cambia según la sede: confirmá en su sitio oficial qué categorías hay en Avellaneda antes de ir.',
    source: 'https://experience.irondriver.com.ar/',
  },
  'autodromo-virtual-lomas': {
    about: 'Sede de Lomas de Zamora de Autódromo Virtual, una empresa especializada en simracing con centros en varias ciudades del país. Funciona con reserva previa, por turnos, y sirve para correr solo, entre amigos o en una competencia. Es una de las pocas propuestas de simuladores del sur del conurbano.',
    tip: 'Se trabaja con reserva: escribí por WhatsApp desde su Instagram oficial para coordinar el turno.',
    source: 'https://www.instagram.com/autodromovirtual_lomas/',
  },
  'open-park-land': {
    about: 'Un parque acuático en San Justo, partido de La Matanza, con cuatro piletas de distintas profundidades, toboganes para chicos y grandes y amplios espacios verdes con parrillas. Se puede ir con comida propia, y es una de las alternativas de verano más cercanas para el oeste del conurbano.',
    tip: 'Es un plan de temporada de calor: los días y horarios cambian, así que mirá su Instagram oficial antes de ir.',
    source: 'https://www.instagram.com/openparkland/',
  },
  'piletas-namuncura': {
    about: 'Un complejo de piletas de agua salada en Aldo Bonzi, partido de La Matanza, sobre la colectora de la autopista Ricchieri. Es parte de un predio de recreación y funciona como refugio de verano para el oeste del conurbano. Las entradas se sacan por su sistema oficial.',
    tip: 'Es un plan de temporada de calor: confirmá los días de apertura y cómo sacar la entrada en su Instagram oficial.',
    source: 'https://www.instagram.com/piletas_namuncura/',
  },
  'mundo-gea-vuelo-del-condor': {
    about: 'Mundo Gea reúne simuladores y experiencias inmersivas en el predio del Ecoparque, en Palermo. Su estrella es El Vuelo del Cóndor, un gran simulador que recorre el paisaje argentino desde el aire con efectos de viento, lluvia y aromas. También tiene simuladores de movimiento, realidad virtual y una experiencia submarina.',
    tip: 'Para entrar al predio hay que registrarse antes en la web del Ecoparque. Confirmá las condiciones de ingreso en el sitio oficial de Mundo Gea.',
    source: 'https://www.mundogea.com.ar/',
  },
  'jobs-boedo': {
    about: 'La sede clásica de Jobs en Boedo, un bar de juegos donde se puede jugar al pool, al ping pong, a juegos de mesa y también al tiro con arco en su sector de arquería. Es un plan de barrio para salir con amigos, con una onda más relajada que las sedes de Palermo y Núñez.',
    tip: 'La arquería es de las pocas que se consiguen en un bar: preguntá por la modalidad al llegar y reservá mesa si van en grupo.',
    source: 'https://www.timeout.com/es/buenos-aires/bares-juegos-arcade-maquinitas-pinball-bowling-juegos-mesa',
  },
  'metapark-almagro': {
    about: 'MetaPark es una red de espacios de realidad virtual con equipos inalámbricos y sonido envolvente. La sesión incluye una hora con equipo, tutorial de los Meta Masters y juegos de distintas categorías, como lucha, arte, deportes y disparos, con turnos para cuatro personas. Sirve para amigos, cumpleaños y eventos de empresa.',
    tip: 'Reservá por su sitio oficial y llegá unos minutos antes para el tutorial. Si van más de diez, preguntá por la modalidad de arena.',
    source: 'https://www.metapark.com.ar/',
  },
  'metapark-villa-urquiza': {
    about: 'La sede de Villa Urquiza de MetaPark, una red de espacios de realidad virtual con equipos inalámbricos y sonido envolvente. La experiencia incluye tutorial con guías y juegos de distintas categorías, solo o en equipo, con turnos de media hora o de una hora, y sirve para salidas de amigos, cumpleaños y eventos.',
    tip: 'Reservá por su sitio oficial y llegá unos minutos antes para el tutorial de uso de los equipos.',
    source: 'https://www.metapark.com.ar/',
  },
  'la-board-game-house': {
    about: 'Un café de juegos de mesa en Villa Crespo, sobre la calle Aguirre, donde se pide algo para tomar y se juega con amigos con una colección grande de juegos modernos. Es un plan relajado para una tarde de lluvia o para una cita distinta, y sirve tanto para quienes saben como para quienes nunca jugaron.',
    tip: 'Pedí ayuda para elegir el juego: te explican las reglas y te recomiendan según cuántos sean.',
    source: 'https://www.instagram.com/laboardgamehouse/',
  },
  'the-argentine-experience': {
    about: 'Una propuesta gastronómica en Palermo Hollywood: cenas de varios pasos con vinos argentinos en las que los invitados preparan parte de la comida, y clases de cocina de unas tres horas en las que se come lo que se cocina. Pensada sobre todo para turistas.',
    tip: 'Ideal para el primer o segundo día de un viaje: te llevás datos y costumbres que sirven para el resto de la estadía.',
    source: 'https://www.theargentineexperience.com/',
  },
  'teatro-ciego': {
    about: 'Un teatro pionero donde todo sucede a oscuras, con un equipo que incluye a personas con discapacidad visual. Hay obras, cenas a ciegas, experiencias sensoriales y propuestas para chicos. Una salida distinta para parejas, amigos o familias.',
    tip: 'Animate a la cena a ciegas: adivinar qué estás comiendo es parte del plan. Revisá la cartelera en su sitio, que cambia seguido.',
    source: 'https://www.teatrociego.org/',
  },
  'museo-evita': {
    about: 'Un museo dedicado a la vida de Eva Duarte de Perón, en un petit hotel de principios del siglo XX. Recorre su infancia, su carrera de actriz y su etapa pública con vestidos, documentos y objetos personales. Interesa a curiosos de la historia argentina y a turistas.',
    tip: 'Combinalo con el Jardín Botánico o el Museo de Arte Popular, a pocas cuadras.',
    source: 'https://turismo.buenosaires.gob.ar/es/atractivo/museo-evita',
  },
  'coleccion-fortabat': {
    about: 'El museo que reúne la colección de Amalia Lacroze de Fortabat, con obras de grandes artistas argentinos como Berni o Xul Solar y piezas internacionales, más muestras temporarias. El edificio, sobre el dique de Puerto Madero, tiene salas amplias y luminosas.',
    tip: 'A la salida, caminá por los diques hasta el Puente de la Mujer, sobre todo al atardecer.',
    source: 'https://www.perfil.com/noticias/cultura/como-se-forma-la-mirada-de-un-coleccionista-marcelo-pacheco-exhibe-su-acervo-personal-a42.phtml',
  },
  'museo-moderno': {
    about: 'Uno de los museos de arte moderno y contemporáneo más importantes del país, en un antiguo edificio industrial. Tiene una colección enorme y varias muestras en simultáneo, y en 2026 cumplió 70 años. Bueno para una tarde de arte en San Telmo.',
    tip: 'Combinalo con el MACBA, que está al lado, y terminá en los bares y anticuarios de San Telmo.',
    source: 'https://www.lanacion.com.ar/cultura/como-seguir-habitando-el-futuro-entre-bosques-imaginarios-y-fantasmas-nid22082026/',
  },
  'palacio-libertad': {
    about: 'Un edificio monumental que fue el Correo Central y hoy funciona como centro cultural nacional. Tiene salas de concierto, espacios de exposición y una explanada donde se hacen recitales al aire libre. Buena parte de su programación es gratuita.',
    tip: 'Revisá la agenda en el sitio oficial: los conciertos gratuitos suelen pedir reserva online y las entradas vuelan.',
    source: 'https://bairessecreta.com/tributo-a-queen-virus-rock-pop-y-reggaton-un-mega-concierto-gratis-y-al-aire-libre-en-puerto-madero-este-fin-de-semana/',
  },
  'museo-xul-solar': {
    about: 'El museo funciona en la casa donde vivió Xul Solar, pintor y amigo de Borges, con un interior de niveles y escaleras pensado para su obra. Muestra pinturas, objetos e inventos. Ideal para curiosos del arte argentino.',
    tip: 'Hacé la visita guiada: sin ella se pierden los juegos de palabras y los idiomas inventados que esconde cada cuadro.',
    source: 'https://www.xulsolar.org.ar/',
  },
  'museo-arte-decorativo': {
    about: 'El museo ocupa el Palacio Errázuriz, una residencia de principios del siglo XX con salones decorados en distintos estilos europeos. Muestra arte decorativo, pintura y objetos de época, y suma muestras que cruzan arte, diseño y oficios.',
    tip: 'Queda a pocas cuadras del Museo de Arte Popular José Hernández: se pueden hacer los dos en una tarde.',
    source: 'https://www.argentina.gob.ar/node/484730',
  },
  'museo-fernandez-blanco': {
    about: 'Un museo de la Ciudad dedicado al arte hispanoamericano, con una de las colecciones de platería colonial más importantes. Funciona en el Palacio Noel y tiene una segunda sede, la Casa Fernández Blanco, en Monserrat. Suele programar conciertos de música antigua.',
    tip: 'Mirá la agenda de conciertos: escuchar música barroca en estas salas es una experiencia aparte.',
    source: 'https://buenosaires.gob.ar/gcaba_historico/noticias/festival-de-musica-barroca-puentes-musicales-2026',
  },
  'ateneo-grand-splendid': {
    about: 'Un antiguo teatro y cine convertido en librería, que conserva la sala con palcos, telón y cúpula pintada. Está entre las librerías más lindas del mundo y se puede recorrer libremente. Desde 2026 suma además un recorrido con entrada por el tercer piso.',
    tip: 'Subí a los palcos para la mejor foto de la sala y tomate algo en el café del escenario.',
    source: 'https://turismo.buenosaires.gob.ar/es/atractivo/el-ateneo-grand-splendid',
  },
  'museo-de-la-inmigracion': {
    about: 'Funciona en el edificio donde se alojaban los inmigrantes recién llegados al puerto, y cuenta cómo fueron ese viaje y esa llegada. Comparte espacio con un centro de arte contemporáneo de la Universidad Nacional de Tres de Febrero. Para quien tenga abuelos inmigrantes y para turistas curiosos.',
    tip: 'Si tenés antepasados inmigrantes, llevá nombres y fechas: el recorrido ayuda a entender de dónde y cómo llegaron.',
    source: 'https://untref.edu.ar/muntref/wp-content/uploads/2026/03/Infancias.pdf',
  },
  'museo-historico-nacional': {
    about: 'El museo de historia más importante del país, en la antigua casona de la familia Lezama. Reúne objetos, pinturas y documentos desde la época colonial hasta el siglo XX. En vacaciones suma talleres y juegos para chicos.',
    tip: 'Combinalo con una caminata por el Parque Lezama y la iglesia ortodoxa rusa de cúpulas azules, enfrente.',
    source: 'https://www.argentina.gob.ar/node/506802',
  },
  'museo-sivori': {
    about: 'El museo de artes plásticas de la Ciudad, dedicado al arte argentino, con colección propia y muestras temporarias. Está frente al puente del Rosedal, así que se suma fácil a un día en los lagos. Fue distinguido como espacio accesible.',
    tip: 'Planealo como parte de un paseo por el Rosedal: entrá al museo en las horas de más sol y después seguí por los lagos.',
    source: 'https://buenosaires.gob.ar/gcaba_historico/noticias/inauguracion-atmosferismo-alejandra-seeber',
  },
  'museo-del-humor': {
    about: 'El museo de la Ciudad dedicado al humor gráfico y la historieta reabrió en 2026 en los Altos de Elorriaga, una casona histórica de Monserrat. Repasa la historia del humor gráfico argentino con dibujos y muestras temáticas. Para todas las edades.',
    tip: 'Sumalo a una caminata por el casco histórico: queda cerca de la Manzana de las Luces y de Plaza de Mayo.',
    source: 'https://buenosaires.gob.ar/gcaba_historico/noticias/la-red-de-museos-de-la-ciudad-crece-35-exposiciones-y-dos-nuevas',
  },
  'biblioteca-nacional': {
    about: 'La biblioteca más importante del país, en un edificio de hormigón suspendido sobre una plaza, obra de Clorindo Testa, Francisco Bullrich y Alicia Cazzaniga. Ofrece visitas guiadas gratuitas, muestras y actividades culturales.',
    tip: 'Hacé la visita guiada y después recorré la plaza que rodea el edificio: la vista hacia Recoleta y el río es de las mejores de la zona.',
    source: 'https://www.argentina.gob.ar/node/41196',
  },
  'prohibido-no-tocar': {
    about: 'Un museo de ciencias interactivo dentro del Centro Cultural Recoleta, pionero en enseñar ciencia a través del juego. Tiene módulos para experimentar con fuerzas, luz, sonido y tecnología. Pensado para chicos en edad escolar, aunque los grandes también se enganchan.',
    tip: 'Dedicale al menos dos horas, y en vacaciones de invierno andá temprano, que es cuando más se llena.',
    source: 'https://www.perfil.com/noticias/amp/sociedad/5-museos-ideales-de-la-ciudad-de-buenos-aires-para-chicos-en-vacaciones-de-invierno-a50.phtml',
  },
  'parque-de-los-ninos': {
    about: 'Un espacio verde público sobre el Río de la Plata, con sectores de juegos, bicisendas, mesas para picnic y un paseo junto al agua. Una pasarela lo conecta con la costa de Vicente López. Ideal para pasar el día con chicos.',
    tip: 'Llevá bici o rollers: la bicisenda sigue por la costa hacia Vicente López. En verano suele recibir las actividades de BA Playa.',
    source: 'https://turismo.buenosaires.gob.ar/es/atractivo/parque-de-los-ni%C3%B1os',
  },
  'paseo-de-la-historieta': {
    about: 'Un recorrido al aire libre con esculturas de personajes clásicos del cómic argentino, repartidas por San Telmo, Monserrat y Puerto Madero. Arranca en la esquina de Defensa y Chile, con Mafalda sentada en un banco. Gratis y perfecto para hacer con chicos.',
    tip: 'La foto con Mafalda tiene fila los fines de semana: andá temprano y seguí después hacia la feria de San Telmo.',
    source: 'https://www.argentina.travel/novedades/el-circuito-de-mafalda-en-buenos-aires',
  },
  'republica-de-los-ninos': {
    about: 'Un parque de 50 hectáreas inaugurado en 1951, con una ciudad a escala de los chicos: edificios de cuento, un lago y muchísimo verde. La entrada es libre y se llega en tren desde Constitución. Un clásico de las salidas en familia.',
    tip: 'Combinalo en el mismo día con el Museo de La Plata, a pocos kilómetros. Llevá mate y algo para hacer picnic.',
    source: 'https://www.canal26.com/turismo/2026/04/13/la-republica-de-los-ninos-en-buenos-aires-donde-queda-y-como-llegar-en-tren/',
  },
  'isla-martin-garcia': {
    about: 'Una isla del Río de la Plata a la que se llega en barco desde la Estación Fluvial de Tigre, con unas dos horas de navegación. Tiene un pueblo pequeño, un faro, el antiguo lazareto y senderos, y se recorre con visita guiada. Un día completo de naturaleza e historia.',
    tip: 'Reservá la excursión con anticipación: la salida es temprano a la mañana desde Tigre, así que conviene tomar el tren con tiempo.',
    source: 'https://www.c5n.com/lifestyle/la-escapada-cerca-buenos-aires-viajar-el-tiempo-lancha-n226428',
  },
  'san-antonio-de-areco': {
    about: 'Un pueblo bonaerense con casco histórico de calles tranquilas, pulperías y talleres de artesanos. Tiene el Museo Ricardo Güiraldes, una costanera junto al río y estancias para pasar el día de campo. Se llega en micro desde Retiro.',
    tip: 'Entrá a algún taller de artesanos del centro y almorzá en una pulpería; después, siesta a la sombra en la costanera.',
    source: 'https://www.canal26.com/turismo/2026/06/18/escapada-cerca-de-caba-el-pueblo-bonaerense-de-calles-tranquilas-tradicion-gaucha-y-postales-que-parecen-europeas/',
  },
  'lujan': {
    about: 'Luján combina la Basílica de Nuestra Señora de Luján con el Complejo Museográfico Enrique Udaondo, que reúne el antiguo Cabildo, la Casa del Virrey y museos de transporte. Todo queda alrededor de la plaza, así que se recorre a pie en un día.',
    tip: 'Si buscás tranquilidad, evitá las fechas de peregrinación. A los chicos suelen fascinarles los carruajes y autos antiguos del museo.',
    source: 'https://www.canal26.com/historia/2026/10/19/ocupa-dos-manzanas-y-media-reune-tres-monumentos-historicos-y-conserva-el-poncho-de-san-martin-como-es-el-museo-bonaerense-que-recorre-el-pasado-argentino/',
  },
  'museo-de-arte-tigre': {
    about: 'El museo funciona en el antiguo Tigre Club, un edificio de principios del siglo XX sobre el Paseo Victorica. Reúne arte argentino de los siglos XIX y XX y muestras temporarias, y el edificio en sí ya vale la visita. En 2026 cumplió 20 años.',
    tip: 'Caminá el Paseo Victorica a la orilla del río antes o después de la visita; al atardecer es lo más lindo de Tigre.',
    source: 'https://www.infobae.com/cultura/2026/04/12/muestras-de-lula-mari-y-ricardo-garabito-abren-las-celebraciones-de-los-20-anos-del-museo-tigre/',
  },
  'villa-ocampo': {
    about: 'La residencia de la escritora Victoria Ocampo, una casona rodeada de jardines con barranca al río, hoy de la UNESCO. Se recorre con visitas guiadas que cuentan la vida cultural que pasó por ahí, y tiene casa de té.',
    tip: 'Reservá la visita con tiempo y quedate a merendar en la casa de té, con vista al jardín.',
    source: 'https://www.canal26.com/turismo/2026/02/26/una-verdadera-joya-arquitectonica-donde-queda-la-historica-residencia-que-ofrece-las-mejores-meriendas-de-buenos-aires/',
  },
  'chascomus': {
    about: 'La laguna de Chascomús tiene una costanera para recorrer a pie o en bici y se presta para kayak, windsurf y pesca. El pueblo suma un casco histórico y la Capilla de los Negros. Se llega en auto o en tren desde Constitución.',
    tip: 'Quedate hasta el atardecer en la costanera: es el mejor momento de la laguna. No se recomienda meterse a nadar.',
    source: 'https://www.canal26.com/turismo/2026/08/01/a-solo-120-km-de-buenos-aires-el-pueblo-con-laguna-gigante-atardeceres-unicos-y-una-historia-que-pocos-conocen/',
  },
  'paseo-de-la-costa-vicente-lopez': {
    about: 'Un paseo costero público que va de Hipólito Yrigoyen a la General Paz, con senda peatonal, bicisenda, canchas, juegos para chicos, un muelle, un faro y un observatorio de aves. En algunos fines de semana largos se cierra a los autos.',
    tip: 'Llevá mate y una lona: el atardecer sobre el río es el gran plan. Por la pasarela se sigue hasta el Parque de los Niños.',
    source: 'https://www.canal26.com/turismo/2026/02/13/una-calle-de-buenos-aires-se-vuelve-peatonal-el-cambio-perfecto-para-disfrutar-un-paseo-frente-al-rio-el-fin-de-semana-largo/',
  },
  'feria-plaza-francia': {
    about: 'Una de las ferias artesanales más antiguas de la ciudad, que empezó en 1970, en la plaza Intendente Alvear, junto a Plaza Francia. Hay puestos de artesanías en cuero, madera, plata y textiles, músicos y gente tirada en el pasto. Funciona sobre todo los fines de semana.',
    tip: 'Combinala con el Cementerio de la Recoleta y el Centro Cultural Recoleta, que están al lado.',
    source: 'https://turismo.buenosaires.gob.ar/en/atractivo/plaza-francia-craft-fair',
  },
  'museo-arte-popular': {
    about: 'Un museo de la Ciudad dedicado al arte popular argentino: platería gaucha, mates, tejidos, cestería y piezas de pueblos originarios, con muestras temporarias. Para conocer la tradición criolla sin salir de la ciudad.',
    tip: 'Queda a pocas cuadras del Museo de Arte Decorativo y del Museo Evita: elegí dos y armá una tarde de museos en Palermo.',
    source: 'https://buenosaires.gob.ar/gcaba_historico/noticias/la-red-de-museos-de-la-ciudad-crece-35-exposiciones-y-dos-nuevas',
  },
  'museo-del-cine': {
    about: 'El museo de la Ciudad dedicado al cine argentino, con un gran archivo de películas, afiches, equipos y vestuario. Arma muestras temáticas y actividades. Para cinéfilos y curiosos de la historia del espectáculo.',
    tip: 'Combinalo con la Usina del Arte, a una cuadra, y con Caminito si querés seguir el paseo por La Boca.',
    source: 'https://buenosaires.gob.ar/gcaba_historico/noticias/la-red-de-museos-de-la-ciudad-crece-35-exposiciones-y-dos-nuevas',
  },
  'museo-perlotti': {
    about: 'Un museo de la Ciudad en la casa donde vivió el escultor Luis Perlotti, con su obra sobre temas americanos y de pueblos originarios, más muestras temporarias de escultura. Un lugar chico y tranquilo para conocer otra cara del arte argentino.',
    tip: 'Sumalo a un paseo por Caballito: el Parque Centenario y el Mercado del Progreso no quedan lejos.',
    source: 'https://buenosaires.gob.ar/gcaba_historico/noticias/la-red-de-museos-de-la-ciudad-crece-35-exposiciones-y-dos-nuevas',
  },
  'el-desnivel': {
    about: 'Una parrilla sin vueltas a pocas cuadras de Plaza Dorrego, siempre llena de vecinos y turistas. Se viene por la carne a la parrilla y los platos abundantes, en un salón ruidoso y con poca luz. Ideal para grupos que quieren comer bien sin ceremonia.',
    tip: 'Empezá con el choripán y seguí con un bife de chorizo para compartir. Los domingos de feria se llena: llegá temprano o andá entre semana.',
    source: 'https://www.canal26.com/turismo/2026/05/12/tienen-la-mejor-parrilla-de-san-telmo-el-bodegon-con-menu-barato-que-cautiva-con-sus-cortes-y-sus-porciones-generosas/',
  },
  'la-brigada': {
    about: 'Abrió en 1992 sobre la calle Estados Unidos y se volvió una referencia de la parrilla porteña, con salón lleno de recuerdos futboleros. Es para una comida con tiempo: cortes clásicos, achuras y buen vino.',
    tip: 'Reservá, porque suele estar lleno. Pedí un corte para compartir y dejá que lo corten en la mesa con cuchara: es parte del show.',
    source: 'https://canal26.com/turismo/2026/09/27/san-telmo-mas-alla-de-pirilo-bares-historicos-bodegones-y-rincones-secretos-para-recorrer-a-pie',
  },
  'el-ferroviario': {
    about: 'Nació como comedor del club Ferroviario y hoy es un templo de la carne del oeste porteño, con salones enormes y mesas largas. Además de parrilla hay milanesas, pastas y picadas. Ideal para ir en grupo grande o en familia.',
    tip: 'Andá con hambre y en grupo: las porciones están pensadas para compartir. Combinalo con un partido de Vélez o una vuelta por Liniers.',
    source: 'https://www.canal26.com/turismo/2026/03/03/el-templo-de-la-carne-que-nadie-se-pierde-en-liniers-asado-libre-porciones-gigantes-y-precios-accesibles/',
  },
  'la-cabrera': {
    about: 'Nació en 2002 en la esquina de Cabrera y Thames, de la mano del cocinero Gastón Riveira, y se convirtió en una de las parrillas más conocidas de Buenos Aires. Es un plan para darse un gusto, con cortes grandes para compartir.',
    tip: 'Reservá, porque suele estar llena. Arrancá con provoleta, chorizo y morcilla, y elegí un corte grande para dos.',
    source: 'https://www.iprofesional.com/turismo/456436-la-parrilla-de-barrio-que-eligen-famosos-y-turistas-que-pedir-y-cuanto-se-gasta',
  },
  'arde': {
    about: 'Combina parrilla, cocina porteña clásica y espíritu de bodegón en un salón amplio con ventanales, cava a la vista y mesas sobre la vereda. Hay cortes, achuras y tablas para compartir, además de milanesas, albóndigas y pastas caseras.',
    tip: 'Si van varios, pedí una tabla de parrilla para el centro. Para algo bien porteño, probá la milanesa Maryland o el revuelto gramajo.',
    source: 'https://www.c5n.com/lifestyle/la-parrilla-buenos-aires-albondigas-caseras-pastas-artesanales-y-guarniciones-tradicionales-n227293',
  },
  'el-puentecito': {
    about: 'Nació como pulpería y posta de carretas en la esquina de Luján y Vieytes, y por sus mesas pasaron Yrigoyen y Alfonsín. Hoy sirve parrilla, pescados y platos de cocina española en un salón cargado de historia.',
    tip: 'Probá las rabas o el pulpo, y si vas por carne, empezá con mollejas y provoleta. Combinalo con una vuelta por el Distrito de Diseño de Barracas.',
    source: 'https://www.canal26.com/historia/2026/01/10/el-bodegon-donde-comieron-yrigoyen-y-alfonsin-y-es-mas-antiguo-que-el-virreinato-en-cual-tradicional-barrio-esta-ubicado-y-que-pedir/',
  },
  'el-obrero': {
    about: 'Abrió como fonda para los trabajadores del puerto y sigue con su carta rioplatense de siempre, en un salón decorado con recuerdos de fútbol. Por sus mesas pasaron Robert De Niro, Bono y Francis Mallmann.',
    tip: 'Pedí la milanesa o los ravioles verdes, que son la estrella. Es muy concurrido: llegá temprano. Para moverte de noche por la zona, mejor en taxi o auto.',
    source: 'https://www.canal26.com/turismo/2026/04/28/tiene-la-mejor-milanesa-de-buenos-aires-el-bodegon-porteno-que-eligieron-robert-de-niro-y-bono-para-comer-rico-y-abundante/',
  },
  'club-eros': {
    about: 'Funciona dentro del Club Social, Deportivo y Cultural Eros, con salón retro, sin pretensiones y un mural de Diego en la fachada. La carta es de comida casera: milanesas, pastas y carne. Para ir con amigos o en familia.',
    tip: 'Pedí una milanesa para compartir y dejá lugar para el flan o la tarantela. Es una buena parada antes o después de recorrer Palermo Soho.',
    source: 'https://www.iprofesional.com/negocios/450325-bodegon-y-milanesas-gigantes-nueva-apuesta-de-clubes-barrio-buenos-aires',
  },
  'albamonte': {
    about: 'Una casa de comidas de tradición italiana sobre la avenida Corrientes, a metros de la estación Federico Lacroze. La carta es larga y abundante, con clásicos porteños e italianos, y las pastas caseras son las protagonistas.',
    tip: 'Pedí pastas y guardá espacio para el flan. Combinalo con una visita al Cementerio de la Chacarita, que está enfrente.',
    source: 'https://www.canal26.com/recetas/2026/10/04/hugo-bodegonero-de-maipu-para-mi-el-flan-que-tiene-burbujas-esta-mal-hecho/',
  },
  'el-imparcial': {
    about: 'Un bodegón de tradición española que desde 1933 funciona en la esquina de Hipólito Yrigoyen y Salta. La carta es enorme, con guisos, pescados y clásicos ibéricos, en un salón que conserva el aire de otro siglo.',
    tip: 'Probá la cazuela de mariscos o el puchero. Queda cerca del Congreso y de la Avenida de Mayo, así que sumalo a un paseo por el centro histórico.',
    source: 'https://www.canal26.com/historia/2026/10/12/fue-fundado-en-1860-sobrevivio-a-un-derrumbe-y-prohibio-hablar-de-politica-hoy-es-el-bodegon-mas-antiguo-de-caba/',
  },
  'corrales': {
    about: 'Lo abrió Jorge Norcini en 2007 y en 2014 se mudó a un edificio grande que estaba abandonado. La carta va de la parrilla a los mariscos y las pastas, con platos abundantes y ambiente bien de barrio.',
    tip: 'Pedí el pulpo a la gallega para compartir o el bife Corrales con fritas, huevos y provoleta. Combinalo con la Feria de Mataderos.',
    source: 'https://www.canal26.com/turismo/2026/03/01/futbol-historia-y-calidad-el-bodegon-de-mataderos-que-ofrece-los-mejores-platos-con-carne-y-tambien-mariscos-frescos/',
  },
  'el-globito': {
    about: 'Funciona en la sede del Club Atlético Huracán sobre la avenida Caseros y es uno de los bodegones de club más populares de la ciudad. Platos abundantes, buena relación entre lo que pagás y lo que comés, y hasta cerveza propia.',
    tip: 'Reservá con anticipación. Pedí una milanesa para dos y, de postre, panqueque con dulce de leche. Antes, date una vuelta por el Parque de los Patricios.',
    source: 'https://www.iprofesional.com/negocios/450325-bodegon-y-milanesas-gigantes-nueva-apuesta-de-clubes-barrio-buenos-aires',
  },
  'el-tabano': {
    about: 'Bodegón dentro de un club de barrio de Coghlan que junta tango y fútbol. Se lo conoce por la calidez de la atención y por porciones pensadas para compartir. Para ir con amigos o en familia.',
    tip: 'Vayan en grupo y pidan al centro: las porciones son para compartir.',
    source: 'https://www.iprofesional.com/negocios/450325-bodegon-y-milanesas-gigantes-nueva-apuesta-de-clubes-barrio-buenos-aires',
  },
  'la-cocina-de-batatas': {
    about: 'Marcelo Espósito dejó el fútbol, empezó vendiendo tartas y sándwiches en 2001 y terminó armando un bodegón que se llenó por el boca en boca. Lo atiende con su familia y la carta es casera y abundante.',
    tip: 'Pedí la carne al horno con papas españolas o batatas fritas. El salón es chico: llegá temprano.',
    source: 'https://www.canal26.com/turismo/2026/09/11/jugo-en-all-boys-dejo-el-futbol-y-creo-la-carne-al-horno-con-papas-que-convirtio-su-bodegon-en-una-institucion-de-floresta/',
  },
  'guerrin': {
    about: 'Un templo de la pizza porteña con una sola sede, frente a los teatros de Corrientes. Se come de parado en la barra o sentado en el salón, y es parada obligada antes o después de una función.',
    tip: 'Pedí una porción de muzzarella o de fugazzeta con queso y comela de parado, como manda la tradición. La fila avanza rápido.',
    source: 'https://www.canal26.com/turismo/2026/06/25/que-tiene-guerrin-que-nadie-la-supera-la-pizzeria-de-corrientes-con-la-fila-mas-famosa-de-buenos-aires/',
  },
  'el-cuartito': {
    about: 'Un clásico porteño que sigue en el mismo local de Talcahuano, con mesas compartidas y barra para comer de parado. Ideal para una comida rápida y sabrosa en el centro.',
    tip: 'Pedí fugazzeta o napolitana y acompañala con fainá. Si hay fila, la barra es la vía rápida.',
    source: 'https://www.iprofesional.com/recreo/468553-cuanto-cuesta-comer-en-la-emblematica-pizzeria-el-cuartito',
  },
  'las-cuartetas': {
    about: 'Una de las pizzerías históricas de la avenida, con salones largos y movimiento constante. La pizza es gruesa, esponjosa y con mucha muzzarella, al estilo más porteño.',
    tip: 'Pedí la súper muzzarella o la fugazzeta rellena. Queda a pasos del Obelisco: combinala con un paseo por Corrientes.',
    source: 'https://www.canal26.com/turismo/2026/02/08/dia-mundial-de-la-pizza-cuanto-sale-comer-en-las-cuartetas-una-de-las-mejores-pizzerias-de-buenos-aires/',
  },
  'banchero': {
    about: 'La familia Banchero abrió el local en 1932 en la esquina de Almirante Brown y Suárez, que sigue funcionando. Es parte de la historia de la pizza porteña y un buen alto en una recorrida por La Boca.',
    tip: 'Pedí fugazzeta rellena o el combo porteño de porción, fainá y bebida. Sumalo a una visita a Caminito o a la Bombonera.',
    source: 'https://www.canal26.com/turismo/2026/04/18/cuanto-cuesta-comer-de-parado-en-banchero-la-pizzeria-portena-donde-nacio-la-fugazzeta/',
  },
  'el-imperio': {
    about: 'Fundada por José Caramés, se convirtió en un emblema de Chacarita, frente al cementerio y la estación Federico Lacroze. Su fugazzeta lleva mucha muzzarella, cebolla y un toque de provenzal.',
    tip: 'Pedí la fugazzeta rellena, entera o por porción. Combinala con Albamonte o con una visita al Cementerio de la Chacarita.',
    source: 'https://www.canal26.com/turismo/2026/06/27/el-ingrediente-secreto-de-la-pizzeria-el-imperio-considerada-la-mejor-fugazzeta-de-caba/',
  },
  'angelin': {
    about: 'Un clásico de barrio entre Villa Crespo y Palermo, llevado por la tercera generación de la familia. Además de la canchera, de salsa especiada y sin queso, hay fugazza, fugazzeta y pizzas al molde.',
    tip: 'Probá la canchera, aunque sea una porción, y comela en la barra o frente a la ventana que da a la avenida.',
    source: 'https://www.canal26.com/turismo/2026/05/28/las-mejores-pizzerias-de-buenos-aires-en-2026-historia-precios-y-que-pedir-en-cada-una/',
  },
  'burgio': {
    about: 'La fundó el inmigrante italiano Giuseppe Burgio sobre la avenida Cabildo. Cerró en la pandemia y reabrió conservando el horno, las venecitas originales y la receta de siempre. Hay pizzas al molde, media masa y empanadas.',
    tip: 'Pedí fugazzeta y cerrá con el flan casero. Si estás por el Barrio Chino o las Barrancas, queda a pocas cuadras.',
    source: 'https://www.canal26.com/historia/2026/02/22/los-locales-de-pizzerias-mas-antiguos-por-barrio-un-mapa-historico-del-adn-porteno/',
  },
  'la-mezzetta': {
    about: 'Un local chico y siempre lleno sobre la avenida Álvarez Thomas, con barra y pocas mesas. Es una de las referencias porteñas de la fugazzeta rellena.',
    tip: 'Pedí fugazzeta rellena o muzzarella con fainá. Va bien después de una vuelta por el Mercado de Pulgas de Colegiales.',
    source: 'https://www.canal26.com/turismo/2026/05/28/las-mejores-pizzerias-de-buenos-aires-en-2026-historia-precios-y-que-pedir-en-cada-una/',
  },
  'pirilo': {
    about: 'Una parada clásica para comer rápido en pleno San Telmo, sobre la calle de la feria de los domingos. La carta es corta y porteña: muzzarella al molde, fugazza, fugazzeta y fainá.',
    tip: 'Pedí una porción de muzzarella al molde con fainá. Ideal como pausa mientras recorrés la Feria de San Telmo.',
    source: 'https://www.canal26.com/turismo/2026/05/28/las-mejores-pizzerias-de-buenos-aires-en-2026-historia-precios-y-que-pedir-en-cada-una/',
  },
  'san-carlos': {
    about: 'Un clásico de Caballito abierto desde 1968 sobre la avenida Rivadavia, con una carta enorme y salón siempre en movimiento. La estrella es la pizza de 7 quesos, rellena y con bordes de queso, y las pizzas salen volando por el aire desde la cocina.',
    tip: 'No toma reservas: andá temprano o a contraturno. Si van varios, pedí la de 7 quesos para compartir.',
    source: 'https://www.canal26.com/turismo/2026/05/11/la-pizzeria-de-caballito-con-show-de-pizza-en-el-aire-donde-queda-y-cuanto-cuesta/',
  },
  'el-fortin': {
    about: 'Emprendimiento familiar fundado en 1962 por Don Perfecto Purdón y seguido por su hijo y su nieto, en la esquina de Álvarez Jonte y Lope de Vega. La Legislatura porteña la declaró Sitio de Interés Cultural en 2006. Pizzas al molde muy cargadas y torta de ricota cocinada en horno a leña.',
    tip: 'Probá la de anchoas o la fugazzeta y dejá lugar para la torta de ricota. Queda lejos del centro: combinalo con una vuelta por el oeste.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/el-fort%C3%ADn',
  },
  'cadore': {
    about: 'La fundó Silvestre Olivotti, de una familia que hacía helado artesanal en el norte de Italia desde 1881. Tiene más de 40 sabores y es un clásico para cerrar una salida al teatro por Corrientes.',
    tip: 'Pedí dulce de leche, la especialidad de la casa. Combinalo con una pizza en Corrientes y una función de teatro.',
    source: 'https://www.canal26.com/turismo/2026/04/12/dia-mundial-del-helado-cuanto-cuesta-tomar-un-helado-en-cadore-la-heladeria-mas-prestigiosa-de-buenos-aires/',
  },
  'saverio': {
    about: 'Una heladería histórica sobre la avenida San Juan, con helado artesanal y una historia que atraviesa más de un siglo de vida porteña. Es una parada con mucha historia para cualquier edad.',
    tip: 'Pedí algún sabor clásico italiano y comelo caminando por San Juan. Sumalo a un paseo por Boedo, que está a pocas cuadras.',
    source: 'https://www.cronista.com/informacion-gral/noche-de-las-heladerias-2026-donde-conseguir-2x1-en-buenos-aires-barrio-por-barrio/',
  },
  'scannapieco': {
    about: 'La familia Scannapieco hace helado artesanal desde la primera mitad del siglo XX. Su local de Álvarez Thomas abrió en 2010 frente al Mercado de Pulgas y es un clásico de la zona.',
    tip: 'Pedí dulce de leche, el sabor estrella. Combinalo con una recorrida por el Mercado de Pulgas, que está enfrente.',
    source: 'https://www.cronista.com/informacion-gral/noche-de-las-heladerias-2026-donde-conseguir-2x1-en-buenos-aires-barrio-por-barrio/',
  },
  'el-piave': {
    about: 'La marca nació en Wilde y lleva el nombre de un río del norte de Italia. Su local de Barracas, en la esquina de Montes de Oca y Olavarría, volvió a abrir tras años cerrado y es un punto de encuentro del barrio.',
    tip: 'Con tantos sabores, probá dos que no conozcas. Va bien después de recorrer Barracas o el Parque Lezama.',
    source: 'https://www.cronista.com/informacion-gral/noche-de-las-heladerias-2026-donde-conseguir-2x1-en-buenos-aires-barrio-por-barrio/',
  },
  'la-veneziana-caballito': {
    about: 'Elabora sus helados artesanales en la casa y es conocida por sus cubanitos. Es la típica heladería de barrio a la que se vuelve de chico y de grande.',
    tip: 'Probá un cucurucho con cubanitos. Queda cerca del Parque Centenario: sumalo a una tarde en el parque.',
    source: 'https://www.cronista.com/informacion-gral/noche-de-las-heladerias-2026-donde-conseguir-2x1-en-buenos-aires-barrio-por-barrio/',
  },
  'tufic': {
    about: 'Un local de barrio en Palermo Soho que hizo del dulce de leche su especialidad, con varios sabores dedicados al clásico argentino. Ideal para cortar una caminata por la zona.',
    tip: 'Pedí alguno de sus dulces de leche, como el merengado o el de chocotorta. Combinalo con un paseo por Plaza Serrano.',
    source: 'https://www.cronista.com/informacion-gral/noche-de-las-heladerias-2026-donde-conseguir-2x1-en-buenos-aires-barrio-por-barrio/',
  },
  'negro-cueva-de-cafe': {
    about: 'Nació en 2015 en un local chiquito de Suipacha y hoy tuesta sus propios granos en Fuego Tostadores. En 2026 quedó séptimo en South America\'s 100 Best Coffee Shops. Para una pausa de buen café en pleno centro.',
    tip: 'Pedí un espresso o un filtrado para probar sus tuestes. Es chico: ideal para un café rápido entre trámites o paseos por el centro.',
    source: 'https://www.lanacion.com.ar/que-sale/que-cafeterias-de-la-argentina-fueron-elegidas-por-south-americas-100-best-coffee-shops-2026-nid21092026/',
  },
  'ciro-puerto-madero': {
    about: 'Trabaja con café de especialidad de origen brasileño, desarrollado junto a Modo Barista Coffee Roasters, y suma cocina de inspiración italiana. También tiene sede en Palermo. Buen plan para un desayuno o una merienda junto al río.',
    tip: 'Probá el affogato con helado italiano o un flat white. Combinalo con una caminata por los diques o la Reserva Ecológica.',
    source: 'https://www.canal26.com/turismo/2026/09/16/cafe-de-especialidad-los-3-coffee-shops-de-buenos-aires-que-entraron-al-ranking-de-las-mejores-de-argentina/',
  },
  'cuervo-cafe': {
    about: 'Lo fundaron Pablo Tokatlian y Agustín Caro en 2017 y desde 2021 tuesta su propio café. Ofrece espresso, métodos de filtrado, pastelería y brunch. Para desayunar sin apuro o trabajar un rato.',
    tip: 'Pedí un filtrado del día y algo de su pastelería. Si querés brunch, andá temprano el fin de semana.',
    source: 'https://www.lanacion.com.ar/que-sale/que-cafeterias-de-la-argentina-fueron-elegidas-por-south-americas-100-best-coffee-shops-2026-nid21092026/',
  },
  'ninina': {
    about: 'Abrió en Palermo en 2013 y combina café de especialidad con panes y pastelería propios hechos con recetas familiares. Es un clásico para un desayuno largo o un brunch de fin de semana.',
    tip: 'Pedí algo de su panadería con un café con leche. Los fines de semana se llena: llegá temprano.',
    source: 'https://www.lanacion.com.ar/que-sale/que-cafeterias-de-la-argentina-fueron-elegidas-por-south-americas-100-best-coffee-shops-2026-nid21092026/',
  },
  'rita-specialty-coffee': {
    about: 'Abrió en 2021 y en 2026 quedó entre las mejores cafeterías de Sudamérica. Además del café, se destacan la pastelería artesanal y la arquitectura del lugar.',
    tip: 'Pedí un café con algo de pastelería y quedate un rato a disfrutar el espacio. Queda a una cuadra de Plaza Armenia.',
    source: 'https://www.lanacion.com.ar/que-sale/que-cafeterias-de-la-argentina-fueron-elegidas-por-south-americas-100-best-coffee-shops-2026-nid21092026/',
  },
  'zulu-haus': {
    about: 'Combina café de especialidad con varios métodos de preparación, cocina de inspiración japonesa y pastelería artesanal. La casona y su ambientación hacen que valga el viaje a la zona norte.',
    tip: 'Probá el flat sésamo, con tahini y miel. Combinalo con una caminata por la costa de Vicente López.',
    source: 'https://www.lanacion.com.ar/que-sale/que-cafeterias-de-la-argentina-fueron-elegidas-por-south-americas-100-best-coffee-shops-2026-nid21092026/',
  },
  'grau-cebicheria': {
    about: 'El Abasto es el corazón de la cocina peruana en Buenos Aires, y Grau, del chef Raúl Zorrilla Porta, homenajea a la costa del Perú. El salón es grande y se puede elegir el pescado del día.',
    tip: 'Pedí un cebiche clásico para arrancar y una chicha morada. Combinalo con una vuelta por el Abasto y la Casa Carlos Gardel.',
    source: 'https://www.c5n.com/lifestyle/el-mejor-restaurante-comida-peruana-buenos-aires-visitar-febrero-2026-n229233',
  },
  'kuro-kuma': {
    about: 'Funciona en Vía Viva, el polo gastronómico debajo del viaducto del Mitre, en pleno Barrio Chino. La carta recorre fideos, platos picantes, sushi y coctelería de autor, y también abre para desayunos y meriendas.',
    tip: 'Probá los fideos voladores malayos o el tteokbokki. Combinalo con una recorrida por las tiendas del Barrio Chino.',
    source: 'https://www.c5n.com/lifestyle/este-es-el-restaurante-cocina-asiatica-que-es-una-joyita-este-2026-n228397',
  },
  'cafe-margot': {
    about: 'Una esquina protegida de la avenida Boedo con el aire de los cafés porteños de siempre. Su especialidad es el sándwich de pavita al escabeche, creación de los años 40, y también hay picadas, lomitos y pastas.',
    tip: 'Pedí el sándwich de pavita con un cortado. Sumalo a una recorrida tanguera por Boedo y la Esquina Homero Manzi.',
    source: 'https://www.canal26.com/turismo/2026/09/18/el-historico-cafe-de-boedo-que-cautivo-a-peron-tiene-mas-de-120-anos-y-sirve-un-sandwich-que-es-leyenda/',
  },
  'bar-oviedo': {
    about: 'Habría funcionado como posta de diligencias y almacén de campo, y fue punto de encuentro de reseros y de payadas con guitarra. Conserva su fachada de ladrillo y su gran salón de bar porteño antiguo.',
    tip: 'Pedí el sándwich de jamón crudo y queso en pan francés. Ideal para combinar con la Feria de Mataderos, que está a pasos.',
    source: 'https://www.canal26.com/turismo/2026/10/30/fue-posta-de-diligencias-y-refugio-de-grandes-payadores-hoy-es-un-bodegon-historico-que-conserva-el-pasado-rural-de-caba/',
  },
  'tres-monos': {
    about: 'Es una barra chica y animada, de esas donde el bartender te habla y la música está alta. Quedó en el puesto 21 de The World\'s 50 Best Bars 2026 y apuesta por destilados y sabores de acá. Ideal para probar la coctelería porteña de primer nivel sin solemnidad.',
    tip: 'Llegá temprano o andá entre semana: se llena rápido. Pedile al bartender algo con destilados argentinos y combinalo con una vuelta por los bares de Palermo Soho.',
    source: 'https://www.forbesargentina.com/lifestyle/dos-bares-argentinos-50-mejores-mundo-n99748',
  },
  'victor-audio-bar': {
    about: 'Es un bar de escucha: la música y el equipo de sonido son tan protagonistas como los tragos. En 2026 debutó en el puesto 31 de The World\'s 50 Best Bars. Va bien para una noche tranquila en pareja o con amigos que disfrutan la música.',
    tip: 'Andá a escuchar, no a gritar: es el plan para charlar bajo y tomar algo bien hecho. Queda a pocas cuadras de Tres Monos, así que se pueden combinar en la misma noche.',
    source: 'https://www.forbesargentina.com/lifestyle/dos-bares-argentinos-50-mejores-mundo-n99748',
  },
  'presidente-bar': {
    about: 'Es un bar de salón, con luces bajas, sillones y bartenders que preparan clásicos y tragos de autor. Adentro tiene un espacio más reservado tipo biblioteca. Para una salida especial, un festejo o una cita.',
    tip: 'Reservá si vas de jueves a sábado. Vestite un poquito mejor que para un bar común y pedí un clásico: es donde la casa luce.',
    source: 'https://www.presidentebar.com.ar/',
  },
  'puerta-uno': {
    about: 'Se entra por una puerta negra y adentro hay arañas, velas, arte y luz tenue. La carta mezcla clásicos con tragos de la casa, y también hay vinos y cervezas. Un buen plan en zona norte para una cita o una previa tranquila.',
    tip: 'Probá el Antidote, uno de los tragos de la casa, con final ahumado. Queda cerca del Barrio Chino: cená algo ahí antes.',
    source: 'https://www.timeout.com/es/buenos-aires/mejores-bares-buenos-aires-cocktail-guide-visit-bue-mejores-tragos',
  },
  'sesh-bar': {
    about: 'Escondido detrás de las heladeras de Bros & Hops, tiene luz cálida, velas y una terraza climatizada. La carta tiene una docena de cócteles de autor, frescos y algo experimentales. Para quien busca el juego del bar escondido sin perder calidad en el vaso.',
    tip: 'Reservá los fines de semana. Si te gustan los tragos cítricos, pedí el Para Un Ratito.',
    source: 'https://www.timeout.com/es/buenos-aires/mejores-bares-buenos-aires-cocktail-guide-visit-bue-mejores-tragos',
  },
  'acuario-bar': {
    about: 'Está en el Edificio Bonet, en Paraguay y Suipacha, con una estética entre clásica y moderna. La carta gira alrededor de vinos argentinos, aperitivos, highballs y tragos sin alcohol. Pensado para salir del trabajo y quedarse un rato.',
    tip: 'Si hay lindo tiempo, buscá una de las mesitas de la vereda. Combinalo con una caminata por la zona de Plaza San Martín.',
    source: 'https://www.timeout.com/es/buenos-aires/que-comer-microcentro-mejores-restaurantes-ada-acuario-bar-cora',
  },
  'crystal-bar': {
    about: 'Está en lo más alto del hotel Alvear Icon, en Puerto Madero, y se presenta como el rooftop bar más alto de la ciudad. Hay cócteles, tapas y una vista enorme sobre el río y los rascacielos. Para una ocasión especial o para mostrarle la ciudad desde arriba a alguien que viene de afuera.',
    tip: 'Andá al atardecer y reservá antes. Después bajá a caminar por los diques.',
    source: 'https://www.alvearicon.com/',
  },
  'alvear-roof-bar': {
    about: 'Es el bar en altura del Alvear Palace, uno de los hoteles más tradicionales de la ciudad. Sirve tragos y bocados en un ambiente distendido, con vista abierta sobre Recoleta. Va bien para un after office elegante o para empezar una salida especial.',
    tip: 'Conviene llegar para el atardecer. Antes o después, caminá hasta Plaza Francia y el Cementerio de la Recoleta, que quedan a pocas cuadras.',
    source: 'https://www.alvearpalace.com/',
  },
  'bocanada': {
    about: 'Es un bar con terraza en pleno San Telmo, con platos para picar entre varios, tragos de autor y DJ algunas noches. Algunos días abre también al mediodía, así que sirve tanto para almorzar como para arrancar la noche. Ideal para grupos de amigos.',
    tip: 'En días de calor pedí el tinto de verano y subí a la terraza. Si vas un domingo, combinalo con la Feria de San Telmo.',
    source: 'https://www.timeout.com/es/buenos-aires/mejores-bares-buenos-aires-cocktail-guide-visit-bue-mejores-tragos',
  },
  'geppetto-bar': {
    about: 'Tiene mucha luz natural por su gran ventanal y una terraza para tomar algo al aire libre. Hay vermú, fernet, gin tonic y cervezas, y para comer milanesa napolitana, pastel de papa o empanadas. Un plan relajado de barrio, lejos del circuito turístico.',
    tip: 'Aprovechá la terraza en las noches templadas y pedí una cerveza negra tirada. Es un buen punto para arrancar una noche en Villa Urquiza.',
    source: 'https://www.timeout.com/es/buenos-aires/mejores-bares-buenos-aires-cocktail-guide-visit-bue-mejores-tragos',
  },
  'buller': {
    about: 'Nació en 1999, inspirado en los brewpubs de Estados Unidos, y fue pionero de la cerveza artesanal porteña. Tiene canillas fijas y especiales que rotan, comida ahumada y pantallas para ver deportes. Va bien con amigos o después de pasear por Recoleta.',
    tip: 'Pedí la Honey Beer, la favorita de la casa. Si hay lugar, subí a la terraza con vista al cementerio.',
    source: 'https://www.timeout.com/es/buenos-aires/mejores-cervecerias-donde-tomar-cerveza',
  },
  'rabieta': {
    about: 'Funciona en el viejo café La París, en el Hipódromo de Palermo, y combina el edificio histórico con una propuesta moderna. Elabora más de veinte estilos, de IPA y Porter a lagers. Buen plan para grupos grandes o después de una tarde en los bosques de Palermo.',
    tip: 'Probá la Lager Patria, una edición especial hecha con granos argentinos. Andá temprano y caminá antes por los lagos de Palermo.',
    source: 'https://www.timeout.com/es/buenos-aires/mejores-cervecerias-donde-tomar-cerveza',
  },
  'hormiga-negra-almagro': {
    about: 'Hormiga Negra elabora su propia cerveza y la sirve en sus bares de distintos barrios; el de Almagro es animado y descontracturado. Además de cerveza hay tragos simples y comida para compartir. Para juntarse con amigos sin tanta producción.',
    tip: 'Además de una pinta, probá el Cynar Julep. Para comer, las papas bravas van con todo.',
    source: 'https://www.timeout.com/es/buenos-aires/mejores-bares-buenos-aires-cocktail-guide-visit-bue-mejores-tragos',
  },
  'penon-del-aguila-puerto-madero': {
    about: 'Peñón del Águila nació en La Cumbrecita, en las sierras de Córdoba, y en Puerto Madero tiene una sede sobre el agua. La vista panorámica al Puente de la Mujer es el gran atractivo. Plan de tarde y noche para ir con amigos o con visitas de afuera.',
    tip: 'Pedí la Oktoberfest, la más vendida, con unos tequeños. Andá al atardecer para ver cómo se encienden las luces de los diques.',
    source: 'https://www.timeout.com/es/buenos-aires/mejores-cervecerias-donde-tomar-cerveza',
  },
  'cerveceria-unterturkheim': {
    about: 'La abrió una familia argentina en 2004 en homenaje a un bisabuelo que emigró desde Untertürkheim, Alemania. Tiene muchas cervezas importadas y algunas locales, y una decoración llena de objetos de colección. Para amantes de la cerveza y grupos con ganas de algo distinto.',
    tip: 'Si van varios, animense a la bota de dos litros. Pedí una cerveza de trigo alemana y mirá con calma la colección de vasos.',
    source: 'https://www.timeout.com/es/buenos-aires/mejores-cervecerias-donde-tomar-cerveza',
  },
  'desarmadero': {
    about: 'Está en la esquina de Gorriti y Lavalleja y tiene un segundo local al lado. Las canillas rotan entre IPAs, pilsners, stouts imperiales y estilos menos comunes, y las paredes están llenas de murales. Para quien quiere probar muchas cervezas distintas en una noche.',
    tip: 'Andá probando estilos de a medias pintas y acompañá con empanadas de osobuco o buñuelos de acelga.',
    source: 'https://www.timeout.com/es/buenos-aires/mejores-cervecerias-donde-tomar-cerveza',
  },
  'bebop-club': {
    about: 'Con vinos seleccionados por el sommelier Aldo Graziani, es uno de los clubes de jazz más activos de la ciudad, con funciones casi todos los días. Además de jazz hay big bands, soul, blues y homenajes. Para una salida con buena música y buen vino, en pareja o con amigos.',
    tip: 'Mirá la cartelera y sacá entrada antes: varios shows se agotan. Las noches de big band son un gran plan para estrenarse.',
    source: 'https://www.bebopclub.com.ar/',
  },
  'virasoro-bar': {
    about: 'Funciona en una casa de los años 20 y programa jazz moderno con figuras conocidas y nombres nuevos de la escena local. Es íntimo, con pocas mesas cerca del escenario. Ideal para quien quiere escuchar jazz con atención.',
    tip: 'Suele haber dos funciones por noche: elegí la primera si querés cenar tranquilo antes. Reservá por la web.',
    source: 'https://www.virasorobar.com.ar/eventos.php',
  },
  'jazz-voyeur': {
    about: 'Está en el subsuelo del hotel Meliá Recoleta Plaza y mucha gente llega de boca en boca. Lo fundó un mallorquín fanático del jazz; programa sobre todo músicos locales, con algún invitado internacional. La grilla va del swing a la bossa y al jazz contemporáneo.',
    tip: 'Mirá quién toca antes de ir, porque el estilo cambia mucho de noche a noche. Queda a pocas cuadras de Plaza Francia.',
    source: 'https://noticias.perfil.com/noticias/showbiz/el-jazz-revive-en-el-centenario-de-miles-y-coltrane.phtml',
  },
  'prez-jazz-club': {
    about: 'Abrió en 2022 y se ganó un lugar entre los clubes de jazz porteños por su sonido y su programación, que tira al hard bop y al jazz clásico. Tiene barra de cócteles. Para fanáticos del jazz tradicional y para quien quiere escuchar con atención.',
    tip: 'Si te gusta el jazz clásico, buscá las noches de hard bop en la cartelera. Combinalo con una cena en Recoleta.',
    source: 'https://noticias.perfil.com/noticias/showbiz/el-jazz-revive-en-el-centenario-de-miles-y-coltrane.phtml',
  },
  'swing-city': {
    about: 'Empezó como escuela de baile y desde 2023 funciona también como club, con foco en el swing y las big bands. Cuando arranca la música, la pista frente al escenario se llena de bailarines. Para quien quiere escuchar jazz y además moverse.',
    tip: 'No vayas a quedarte quieto: llevá calzado cómodo y animate a la pista aunque no sepas bailar.',
    source: 'https://noticias.perfil.com/noticias/showbiz/el-jazz-revive-en-el-centenario-de-miles-y-coltrane.phtml',
  },
  'la-trastienda': {
    about: 'Es una de las salas medianas más conocidas de la ciudad, en un edificio antiguo de la calle Balcarce. Por su escenario pasan músicos nacionales e internacionales de muchos géneros. Para ver de cerca a artistas que en otro lado llenan estadios.',
    tip: 'Mirá la agenda y comprá con tiempo. Después caminá hasta San Telmo para tomar algo.',
    source: 'https://indiehoy.com/agenda/cerounno-vinyltracker-y-juan-97-en-la-trastienda/',
  },
  'cafe-berlin': {
    about: 'Es una sala para unas 180 personas sobre la avenida San Martín, con músicos de la escena independiente y artistas conocidos en formato íntimo. Se escucha bien y se ve de cerca. Un plan para vecinos del oeste y para quien quiere salir de Palermo.',
    tip: 'Revisá la agenda y comprá anticipada. Antes, paseá por la Plaza Arenales, que queda cerca.',
    source: 'https://indiehoy.com/agenda/luaso-en-cafe-berlin/',
  },
  'teatro-vorterix': {
    about: 'Es una de las salas de rock más activas de la ciudad, en un teatro sobre la avenida Lacroze. Tocan bandas locales y artistas internacionales de gira. Para ver un show con buen sonido sin ir a un estadio.',
    tip: 'Comprá la entrada con tiempo y llegá temprano para tener buen lugar. Queda cerca de la estación Federico Lacroze del subte B.',
    source: 'https://indiehoy.com/lugares/teatro-vorterix/',
  },
  'torquato-tasso': {
    about: 'Es una sala con historia en la calle Defensa, cerca del Parque Lezama, donde se escucha tango, folklore y jazz. El ambiente es de bodegón elegante, con cena antes del show. Para escuchar música argentina en vivo en un lugar con alma.',
    tip: 'Mirá la programación y sacá entrada antes. Combinalo con una caminata por el Parque Lezama.',
    source: 'https://bairessecreta.com/mejores-clubes-jazz-buenos-aires/',
  },
  'taburete-club-de-comedia': {
    about: 'Se presenta como el primer club de comedia del país dedicado al stand-up. Tiene unas 50 ubicaciones, todas en mesas, y se puede comer y tomar durante el show. Hay stand-up, unipersonales, humor negro e improvisación.',
    tip: 'Reservá: es chico y se llena. Está en un primer piso por escalera; después seguí la noche por Plaza Serrano.',
    source: 'https://taburetecomedia.com.ar/',
  },
  'stand-up-club': {
    about: 'Es un club de comedia chico, con comida y bebida, y una cartelera de comediantes que va cambiando. También organiza micrófonos abiertos donde prueban material los que recién arrancan. Buen plan para quien va a ver stand-up por primera vez.',
    tip: 'Si te gusta descubrir talentos, andá a una noche de micrófono abierto. Llegá con tiempo para comer antes del show.',
    source: 'https://standupclubarg.com/donde-ver-standup-buenos-aires-recoleta',
  },
  'paseo-la-plaza': {
    about: 'Es un pasaje con varias salas sobre Corrientes, entre ellas la Terraza Teatro Bar y el Konzert Café, donde se concentra buena parte del stand-up porteño. Hay funciones de todos los estilos a lo largo de la noche. Para elegir entre muchos shows en un mismo lugar.',
    tip: 'Mirá la cartelera y elegí sala: la Terraza Teatro Bar tiene formato con mesas y tragos. Después, pizza en Corrientes.',
    source: 'https://www.paseolaplaza.com.ar/off',
  },
  'gran-rex': {
    about: 'Un clásico de la arquitectura racionalista argentina, diseñado por Alberto Prebisch, el mismo del Obelisco. Su gran fachada de vidrio deja ver el interior desde la vereda y la sala asimétrica recibe a los artistas más convocantes del país y del mundo.',
    tip: 'Mirá la cartelera oficial antes de ir: casi siempre hay un show grande. Llegá con tiempo para sacarle una foto a la fachada iluminada.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/teatro-gran-rex',
  },
  'teatro-opera': {
    about: 'Un clásico de Corrientes con raíces en 1872, cuando fue el primer teatro porteño con luz de gas. El edificio actual es de 1936, con fachada art decó inspirada en el Rex de París, y desde fines de los noventa recibe grandes musicales y conciertos.',
    tip: 'Combinalo con una pizza en la misma cuadra antes de la función: Corrientes se recorre mejor a pie.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/teatro-%C3%B3pera',
  },
  'teatro-el-nacional': {
    about: 'Inaugurado por Jerónimo Podestá en 1906, vio pasar a Gardel y a Tita Merello. Después de un incendio en 1982 y de casi dos décadas en ruinas, volvió a abrir en 2000 con tecnología de última generación y es una de las salas fuertes del circuito comercial.',
    tip: 'Es un buen punto de partida para una salida por Corrientes: teatro, pizza de parado y un café a la salida.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/teatro-el-nacional',
  },
  'teatro-astros': {
    about: 'Más de cincuenta años de historia sobre la avenida: fue sala de revistas de los Sofovich, escenario del rock de los ochenta y hoy, tras una renovación completa, programa teatro, música, danza y cine con una propuesta variada.',
    tip: 'Su cartelera cambia seguido: revisala en el sitio oficial y elegí entre obras de teatro, shows de música o danza.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/teatro-astros',
  },
  'teatro-lola-membrives': {
    about: 'Uno de los teatros más emblemáticos de la avenida, con fachada italianizante, vitrales de época y una sala en herradura con cúpula iluminada. Por su escenario pasaron Tita Merello, Libertad Lamarque y Mirtha Legrand, y hoy suele dar comedias y musicales.',
    tip: 'Pasá a mirar el hall de mármol y las arañas: vale la pena aunque llegues apenas antes de la función.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/teatro-lola-membrives',
  },
  'multiteatro': {
    about: 'Un complejo moderno que reúne cuatro salas en el edificio histórico del viejo Teatro Smart, donde en 1933 compartieron una velada Gardel y García Lorca. Reabrió en 2001 con tecnología nueva y suele tener varias obras en cartel al mismo tiempo.',
    tip: 'Como tiene cuatro salas, mirá qué obras hay en cartel el mismo día y elegí según el género que busques.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/multiteatro',
  },
  'teatro-metropolitan': {
    about: 'Abrió en 1937 como cine-teatro sobre el terreno que liberó el ensanche de la avenida. Tiene dos salas, un hall revestido en mármol y una arquitectura art decó escalonada, restaurada en 2012. Suele programar grandes producciones de alto impacto.',
    tip: 'Mirá el techo y el hall de mármol al entrar: es una de las salas más lindas de Corrientes para fotos.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/teatro-metropolitan-sura',
  },
  'teatro-apolo': {
    about: 'Tiene más de 130 años de historia y una anécdota que cambió la ciudad: en 1958 estuvo a punto de demolerse y la protesta del mundo teatral terminó en la ley que protege las salas. Restaurado en 2008, conserva su piso de madera original.',
    tip: 'Es una de las salas más antiguas que siguen activas: aprovechá para mirar la sala y su historia antes de la función.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/teatro-apolo',
  },
  'teatro-broadway': {
    about: 'Abrió en 1930, diseñado por el arquitecto húngaro Jorge Kálnay, y Carlos Gardel actuó en su escenario en 1931. Sus pisos superiores hoy son un hotel y la sala conserva grandes vitrales y un balcón sin columnas, una proeza de ingeniería de la época.',
    tip: 'Buscá en el sitio oficial qué espectáculo hay: suele programar revistas y shows de gran formato.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/teatro-broadway',
  },
  'teatro-presidente-alvear': {
    about: 'Pertenece al Complejo Teatral de Buenos Aires y se inauguró en 1942. Por su escenario pasaron Tita Merello, Troilo y Goyeneche. Reabrió en julio de 2023 después de renovar la fachada, los camarines y la maquinaria, y recuperó el espíritu de la sala original.',
    tip: 'Al ser parte del circuito oficial, revisá la programación del Complejo Teatral de Buenos Aires para elegir función.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/teatro-presidente-alvear',
  },
  'teatro-astral': {
    about: 'Una de las joyas arquitectónicas de la avenida, fundado en 1927 por la familia Méndez, con fachada art decó de Alberto Bourdon y un techo corredizo poco común. Por su escenario pasaron Gardel, Tita Merello y Susana Giménez, y también el rock de los setenta.',
    tip: 'Ideal para armar una salida completa: función en el Astral y pizza o un café por la zona del Obelisco.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/teatro-astral',
  },
  'teatro-general-san-martin': {
    about: 'Uno de los espacios culturales más importantes de la Ciudad, abierto en 1960. Tiene tres salas (Martín Coronado, Casacuberta y Cunill Cabanellas), un cine de arte, una fotogalería y un centro de documentación de teatro y danza. Funciona como parte del Complejo Teatral de Buenos Aires.',
    tip: 'Fijate además en el Centro Cultural San Martín, que comparte edificio y tiene muestras y actividades.',
    source: 'https://turismo.buenosaires.gob.ar/atractivo/teatro-general-san-mart%C3%ADn',
  },
  'teatro-politeama': {
    about: 'El primer Politeama abrió en 1879 y se demolió en 1958. Más de seis décadas después, y por impulso de Juan José Campanella, el terreno volvió a tener una sala, moderna y con tecnología de punta, donde se dan obras, musicales y conciertos.',
    tip: 'Tiene entrada por Paraná además de por Corrientes: fijate cuál usar según la función y evitá filas.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/teatro-politeama',
  },
  'teatro-avenida': {
    about: 'Un ícono de la Avenida de Mayo, inaugurado en 1908 y sede histórica de compañías españolas de zarzuela y flamenco. Allí se estrenó La casa de Bernarda Alba en 1945. Su sala en herradura mejora la acústica y desde fines de los noventa se dedica sobre todo a la ópera.',
    tip: 'Combinalo con un paseo por la Avenida de Mayo: el Café Tortoni y el Palacio Barolo están en el camino.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/teatro-avenida',
  },
  'teatro-maipo': {
    about: 'Una de las salas más emblemáticas de la ciudad, abierta en 1908 como Scala y rebautizada Maipo en 1922. Combina palcos y plateas de estilo italiano con detalles art decó y mantiene un carácter íntimo y popular. Fue restaurada por completo en 1994.',
    tip: 'Queda sobre Esmeralda, a pasos de Corrientes: ideal para sumar una función a una caminata por el centro.',
    source: 'https://maipo.com.ar',
  },
  'teatro-nacional-cervantes': {
    about: 'Uno de los principales teatros del país, inaugurado en 1921 con María Guerrero. Su fachada plateresca evoca la Universidad de Alcalá de Henares y es Monumento Histórico Nacional. Además de funciones, tiene museo, archivo, biblioteca y visitas guiadas con actores.',
    tip: 'Si te gusta la historia, sumá la visita guiada: la cuentan actores que representan a la familia Guerrero.',
    source: 'https://turismo.buenosaires.gob.ar/atractivo/teatro-nacional-cervantes',
  },
  'los-inmortales': {
    about: 'Un clásico enfrente de Güerrín, especializado en pizza a la piedra finita y crocante. En las paredes cuelgan fotos de figuras del espectáculo como Tita Merello y Alberto Olmedo, y su nombre rinde homenaje a los artistas del viejo Café de los Inmortales.',
    tip: 'Pedí una pizza a la piedra y sumá fainá. Es ideal para comer antes o después de una función en los teatros de la zona.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/los-inmortales',
  },
  'el-palacio-de-la-pizza': {
    about: 'Una pizzería histórica del tramo de Corrientes cercano al Obelisco, abierta en 1956 en el local que antes ocupaba el Palacio del Café. Se destacan la fugazzeta, la de anchoas y la de verduras con salsa blanca, tanto al molde como a la piedra.',
    tip: 'Probá la fugazzeta o la de verduras con salsa blanca. Por la zona, combinala con un paseo por Corrientes.',
    source: 'https://turismo.buenosaires.gob.ar/es/gastronomico/el-palacio-de-la-pizza',
  },
  'la-americana': {
    about: 'Una de las paradas clásicas del tramo de Corrientes entre los teatros, pensada para comer al paso en el mostrador. Ofrece pizzas enteras, porciones, calzones y empanadas, y es conocida por la fugazzeta rellena. Nació en el barrio de Congreso.',
    tip: 'Pedí una porción de fugazzeta rellena en el mostrador, como se hace desde siempre, y seguí caminando por la avenida.',
    source: 'https://www.canal26.com/turismo/2026/09/13/el-paraiso-de-la-pizza-en-buenos-aires-de-guerrin-a-el-imperio-la-irresistible-ruta-por-corrientes-con-precios-actualizados/',
  },
  'pin-pun': {
    about: 'Una de las pizzerías más antiguas de Buenos Aires, abierta en 1927 sobre la Corrientes de Almagro. Su salón mantiene viva la tradición de la pizza al molde, alta y con mucho queso. La fugazzeta rellena es una de las recomendadas de la casa.',
    tip: 'Probá la fugazzeta rellena. Si sos de la zona, es una opción clásica para una cena de barrio.',
    source: 'https://www.canal26.com/turismo/2026/09/13/el-paraiso-de-la-pizza-en-buenos-aires-de-guerrin-a-el-imperio-la-irresistible-ruta-por-corrientes-con-precios-actualizados/',
  },
  'la-paila': {
    about: 'Es una de las peñas porteñas de siempre, enfocada en el folklore del noroeste y en la cocina regional. Hay música en vivo y, si se da, baile entre las mesas. Para quien tiene raíces del interior y para turistas que quieren conocer el folklore.',
    tip: 'Pedí empanadas y un vino del norte, y quedate hasta tarde: la peña se arma de verdad cuando avanza la noche.',
    source: 'https://www.lanacion.com.ar/espectaculos/musica/el-boom-del-folklore-en-buenos-aires-grandes-festivales-streaming-y-una-tendencia-que-sigue-en-alza-nid11102026/',
  },
  'la-morena': {
    about: 'La armaron dos amigos norteños y funciona como restaurante de comida regional que de noche se vuelve peña. Las guitarras aparecen tarde y la gente se suma a cantar. Para una cena larga con amigos y folklore espontáneo.',
    tip: 'No vayas temprano si buscás música: las guitarras arrancan de noche. Pedí empanadas salteñas.',
    source: 'https://www.lanacion.com.ar/espectaculos/musica/el-boom-del-folklore-en-buenos-aires-grandes-festivales-streaming-y-una-tendencia-que-sigue-en-alza-nid11102026/',
  },
  'pulperia-argentina': {
    about: 'Funciona en una casona con un muro original de 1714 sobre la calle Defensa. Tiene comida criolla, visitas guiadas por los patios y el aljibe, y peñas y música en vivo los fines de semana. Para conocer la historia del barrio y terminar con folklore.',
    tip: 'Andá el viernes o el sábado a la noche para la peña y, si podés, hacé antes la visita guiada a la casa.',
    source: 'https://mercado.com.ar/vida-y-estilo/pulperia-argentina-abre-visitas-guiadas-y-agenda-cultural-en-una-casona-de-1714',
  },
  'pena-casa-de-la-cultura': {
    about: 'La organiza la Casa de la Cultura de la Ciudad en Las Rotativas, el subsuelo del edificio histórico de Avenida de Mayo. Primero hay clase de pasos y después música y baile en vivo. No hace falta saber bailar y la entrada es libre hasta completar la sala.',
    tip: 'Llegá temprano porque el lugar es limitado. Es un plan de primera hora de la noche: después, cená por la Avenida de Mayo.',
    source: 'https://www.eldestapeweb.com/sociedad/pena-folclorica-gratis-ciudad-buenos-aires-plan-ideal-jubilados-20261024173733',
  },
  'el-beso': {
    about: 'Es una de las milongas más tradicionales de la ciudad, en un salón pequeño sobre la calle Riobamba. Funcionan ahí distintas milongas según el día, con música de la época de oro. Ideal para quien ya baila; si estás empezando, buscá una milonga con clase.',
    tip: 'Respetá los códigos: cabeceo para invitar y ropa algo arreglada. Mirá qué milonga hay ese día antes de ir.',
    source: 'https://www.eldestapeweb.com/cultura/semana-milongas-reservar-entradas-gratuitas-bailar-tango-buenos-aires-2026729173443',
  },
  'club-sunderland': {
    about: 'Es un club social y deportivo de Villa Urquiza que tiene milonga en su salón. El ambiente es de barrio, con habitués y parejas que bailan muy bien. Para ver y bailar tango como lo bailan los porteños.',
    tip: 'Si no bailás, andá igual a mirar desde una mesa. Prestá atención a los códigos de la pista antes de salir a bailar.',
    source: 'https://www.eldestapeweb.com/cultura/semana-milongas-reservar-entradas-gratuitas-bailar-tango-buenos-aires-2026729173443',
  },
  'club-gricel': {
    about: 'Es uno de los salones de tango más queridos de la ciudad, con milongas distintas según el día, de las más tradicionales a otras con clase para principiantes. Suena mucho la música de las orquestas de los años 40 y 50. Para bailar en serio o empezar con una clase.',
    tip: 'Si estás arrancando, elegí una noche con clase previa. Las milongas más tradicionales piden calzado y ropa de milonga.',
    source: 'https://www.eldestapeweb.com/cultura/semana-milongas-reservar-entradas-gratuitas-bailar-tango-buenos-aires-2026729173443',
  },
  'club-villa-malcolm': {
    about: 'Es un club social sobre la avenida Córdoba donde funcionan varias milongas a lo largo de la semana. Mezcla bailarines de toda la vida con gente joven, en un ambiente relajado. Buen lugar para quien está aprendiendo y quiere bailar sin presión.',
    tip: 'Mirá qué milonga hay cada día y si tiene clase previa. Queda cerca de los bares de Villa Crespo para seguir la noche.',
    source: 'https://www.eldestapeweb.com/cultura/semana-milongas-reservar-entradas-gratuitas-bailar-tango-buenos-aires-2026729173443',
  },
  'salon-marabu': {
    about: 'Es un salón de baile con mucha historia tanguera, a pocas cuadras del Obelisco. Hoy recibe distintas milongas a lo largo de la semana. Para bailar o mirar tango en un lugar que guarda el aire de los viejos salones porteños.',
    tip: 'Revisá qué milonga hay ese día antes de ir. Combinalo con una cena por la calle Corrientes.',
    source: 'https://www.eldestapeweb.com/cultura/semana-milongas-reservar-entradas-gratuitas-bailar-tango-buenos-aires-2026729173443',
  },
  'los-laureles': {
    about: 'Abrió en 1893 como pulpería y almacén y hoy es un bar notable con pisos calcáreos, aberturas de madera y un piano. Tiene milongas, clases de tango y cenas show con música en vivo. Para vivir el tango en un bar de barrio con historia.',
    tip: 'Andá un viernes o sábado a la noche para la música en vivo. Es una buena excusa para conocer Barracas, fuera del circuito turístico.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/los-laureles',
  },
  'crobar': {
    about: 'Es uno de los clubes de electrónica más conocidos del país, con varias salas y un espacio al aire libre. Pasan DJs de primer nivel de la escena local e internacional. Para quien quiere bailar techno y house hasta que sale el sol.',
    tip: 'Comprá la entrada anticipada y mirá quién toca: el line-up cambia cada fin de semana. Solo para mayores de 18.',
    source: 'https://www.crobar.com.ar/fechas',
  },
  'mandarine-park': {
    about: 'Tiene dos espacios: Mandarine Park, al aire libre frente al río, para grandes producciones, y Mandarine Tent, cubierto, para fiestas más chicas o días de lluvia. Recibe fiestas y festivales de electrónica de convocatoria masiva. Para una noche grande con amigos.',
    tip: 'No hay fiesta todas las semanas: mirá la agenda y comprá la entrada con tiempo. Planeá la vuelta, porque queda lejos del subte.',
    source: 'https://www.mandarinepark.com/',
  },
  'la-casa-de-d10s': {
    about: 'Es la primera casa propia de Diego Maradona y su familia, que Argentinos Juniors le regaló cuando cumplió 18 años. Queda en Lascano 2257, a metros del estadio que hoy lleva su nombre, y guarda más de 3000 objetos originales de Diego. La Legislatura porteña la declaró de Interés Deportivo, Turístico y Cultural.',
    tip: 'Armá la tarde completa en La Paternal: la casa, la escultura de Diego y la cancha de Argentinos. Las entradas se compran en la puerta o se reservan antes; confirmá días en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/la-casa-de-d1os',
  },
  'museo-sitio-esma': {
    about: 'Funciona en el ex Casino de Oficiales de la ESMA, donde la última dictadura tuvo uno de sus mayores centros clandestinos de detención. La muestra permanente reconstruye lo que pasó con testimonios y pruebas de los juicios. En 2023 la UNESCO lo inscribió en la Lista del Patrimonio Mundial.',
    tip: 'Es una visita intensa: andá con tiempo y sin apuro. Hay visitas guiadas y audioguías; según la Ciudad, se ingresa desde los 15 años. Confirmá días en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/museo-sitio-de-memoria-esma',
  },
  'observatorio-amigos-astronomia': {
    about: 'La Asociación Argentina Amigos de la Astronomía tiene su sede y su observatorio en el Parque Centenario. Según la Ciudad, los viernes y sábados desde el anochecer, si no está nublado, abre el observatorio para mirar por telescopio. También da cursos, charlas y jornadas especiales para eclipses y cometas.',
    tip: 'Mirá el pronóstico antes de ir: si está nublado no hay observación. Un plan distinto para una cita o para ir con chicos curiosos.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/asociacion-amigos-de-la-astronomia',
  },
  'parque-chas': {
    about: 'Parque Chas es el único barrio de Buenos Aires con un trazado de calles en círculo. En el centro, las calles llevan nombres de ciudades europeas como Ginebra, Berna, Dublín o La Haya. Alejandro Dolina lo volvió leyenda: se dice que el que entra no sabe por dónde va a salir.',
    tip: 'Bajá en la estación De los Incas de la línea B y caminalo sin mapa: perderse es parte del paseo.',
    source: 'https://turismo.buenosaires.gob.ar/es/atractivo/parque-chas',
  },
  'barrio-coreano': {
    about: 'En el Bajo Flores, sobre la avenida Carabobo, vive buena parte de la comunidad coreana de la ciudad desde hace más de 50 años. Hay restaurantes con parrilla coreana, pastelerías, cafés, mercados con productos importados y carteles en coreano. La Ciudad tiene un circuito a pie para recorrerlo.',
    tip: 'Según la Ciudad, conviene ir de lunes a viernes o el sábado temprano: varios locales cierran el sábado a la tarde y el domingo.',
    source: 'https://turismo.buenosaires.gob.ar/es/turismo-en-barrios/barrio-coreano-circuito-2',
  },
  'barrio-boliviano-liniers': {
    about: 'Sobre la calle José León Suárez, a pocas cuadras de la estación Liniers del tren Sarmiento, se concentran los comercios de la comunidad boliviana. Hay puestos de comida andina, salteñas, frutas, especias, textiles y artesanías. La Ciudad lo incluye entre sus recorridos por la Latinoamérica porteña.',
    tip: 'Andá con hambre y efectivo, y probá una salteña recién hecha. De mañana hay menos gente.',
    source: 'https://turismo.buenosaires.gob.ar/en/atractivo/900am-latin-america-liniers',
  },
  'galpon-catalinas-sur': {
    about: 'El Grupo de Teatro Catalinas Sur nació a principios de los años ochenta entre vecinos de La Boca. En 1997 convirtió un galpón en su teatro, en Benito Pérez Galdós 93. Ahí estrena obras de teatro comunitario donde actúan decenas de vecinos, y tiene grupo de títeres, orquesta propia y talleres abiertos.',
    tip: 'Si hay función de El fulgor argentino, no te la pierdas. Seguí la cartelera en las redes del grupo.',
    source: 'https://www.tiempoar.com.ar/ta_article/40-anos-del-grupo-de-teatro-catalinas-sur-el-arte-es-un-derecho-y-la-construccion-es-colectiva/',
  },
  'museo-criollo-corrales': {
    about: 'Funciona en uno de los edificios de la antigua administración de los Mataderos, frente a la recova de la Avenida de los Corrales. Muestra objetos de la vida de campo, la tradición gaucha y la historia del barrio de los corrales. Es Monumento Histórico Nacional.',
    tip: 'Ir el domingo y sumar la Feria de Mataderos, que se arma en la misma esquina, es la mejor combinación del oeste.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/museo-criollo-de-los-corrales',
  },
  'smart-plaza-parque-patricios': {
    about: 'Es el patio gastronómico renovado del programa BA Capital Gastronómica, en el Distrito Tecnológico. Tiene seis puestos con hamburguesas, pizzas, comida natural, helado, pastelería, café y cerveza, y lugar para unas 800 personas al aire libre.',
    tip: 'Acepta mascotas: sirve para ir con el perro y combinarlo con una vuelta por Parque Patricios.',
    source: 'https://buenosaires.gob.ar/desarrolloeconomico/desarrollo-gastronomico/smart-plaza-patio-parque-patricios',
  },
  'patio-de-los-lecheros': {
    about: 'El predio fue una estación de tren donde se vendía la leche que llegaba de los tambos del interior. Quedó en desuso en 1961 y en 2016 reabrió como patio gastronómico al aire libre, con parrilla, pastas, pizzas, cocina internacional, un sector de mercado con productos regionales y actividades culturales de día y de noche.',
    tip: 'Las cocinas abren al mediodía y los viernes y sábados cierra tarde: sirve para cenar al aire libre.',
    source: 'https://buenosaires.gob.ar/desarrolloeconomico/desarrollo-gastronomico/patio-de-los-lecheros',
  },
  'museo-saavedra': {
    about: 'Es el primer museo histórico de la Ciudad y funciona en la casona de la antigua chacra de Luis María Saavedra, sobrino del presidente de la Primera Junta. Sus diez salas recorren la historia argentina del Virreinato a 1912, con platería, peinetones, mobiliario, armas y documentos: guarda más de 23.000 objetos.',
    tip: 'Está en medio del Parque General Paz: combiná la visita con una caminata por el parque.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/museo-hist%C3%B3rico-cornelio-de-saavedra',
  },
  'timbre-4': {
    about: 'Timbre 4 nació en un PH de la avenida Boedo, en la casa del director Claudio Tolcachir, y en 2010 creció hacia la calle México. Hoy es una de las salas independientes más importantes de la ciudad, con muchas obras en cartel a la vez y escuela de teatro.',
    tip: 'Ideal para ver teatro de autor fuera de la calle Corrientes. Reservá con tiempo: las funciones suelen agotarse.',
    source: 'https://www.lanacion.com.ar/espectaculos/teatro/el-arranque-del-ano-mas-duro-de-nuestra-historia-timbre-4-una-de-las-grandes-usinas-de-la-escena-nid15032026/',
  },
  'el-banderin': {
    about: 'Abrió en 1923 como almacén en la esquina de Guardia Vieja y Billinghurst, en Almagro, y hoy es Bar Notable. Sus paredes están cubiertas por cientos de banderines de clubes de fútbol de todo el mundo, muchos traídos por los mismos clientes. Funciona como café y restorán de barrio.',
    tip: 'Si viajás, llevale un banderín de un club que no tengan: es la tradición de la casa.',
    source: 'https://www.lanacion.com.ar/sabado/un-bar-museo-del-futbol-han-venido-con-un-martillo-para-clavar-sus-banderines-en-la-pared-nid26122025',
  },
  'centro-cultural-25-de-mayo': {
    about: 'Es un antiguo cine teatro de Villa Urquiza, sobre la avenida Triunvirato 4444, recuperado por la Ciudad como centro cultural. Tiene una sala principal y la Sala Redonda, con teatro, música, cine, muestras y milonga. En 2026 recibió funciones del Festival Internacional de Buenos Aires.',
    tip: 'Mirá la cartelera de la Ciudad: es una forma de ver buen teatro y música cerca de casa si vivís en el norte o el oeste.',
    source: 'https://buenosaires.gob.ar/gcaba_historico/cultura/centro-cultural-25-de-mayo',
  },
  'parque-sarmiento': {
    about: 'Es el gran polideportivo de Saavedra, sobre la avenida Balbín. Tiene pista de atletismo, bicisenda, circuito aeróbico, canchas de tenis, vóley de playa y fútbol, pista de patín, BMX, y pileta en verano. La Ciudad dicta clases y escuelas deportivas.',
    tip: 'Para correr o pedalear lejos del tránsito es de lo mejor de la ciudad. La pileta y las escuelas tienen inscripción: mirá la fuente.',
    source: 'https://buenosaires.gob.ar/jefaturadegabinete/deportes/parque-sarmiento',
  },
  'bodegon-17-de-agosto': {
    about: 'Es el bodegón del Club Cultural y Deportivo 17 de Agosto, en Villa Pueyrredón, que abrió en marzo de 2026. La carta tiene milanesas gigantes, parrilla, pastas y platos para compartir. Se entra por el club, pero no hace falta ser socio para comer.',
    tip: 'Andá en grupo y pedí para compartir: las porciones son enormes. Es parte del circuito de bodegones de club de la Ciudad.',
    source: 'https://www.iprofesional.com/negocios/450325-bodegon-y-milanesas-gigantes-nueva-apuesta-de-clubes-barrio-buenos-aires',
  },
  'parque-de-la-ciudad': {
    about: 'Es un parque enorme de Villa Soldati, sobre la avenida Fernández de la Cruz, con la Torre Espacial en el medio. Según la Ciudad, la entrada general es gratis. En vacaciones arma propuestas gratuitas para chicos, como el Parque de Verano y el Parque de Invierno, con juegos, deportes y talleres.',
    tip: 'Se llega en premetro (estación Parque de la Ciudad) o en colectivo. La Torre Espacial sigue cerrada al público mientras renuevan sus ascensores.',
    source: 'https://buenosaires.gob.ar/el-parque',
  },
  'parque-chacabuco': {
    about: 'Es uno de los espacios verdes más grandes de la ciudad y el corazón del barrio que lleva su nombre. Según la Ciudad tiene natatorio, centro cultural, anfiteatro y pista de atletismo, y desde hace más de un siglo es el lugar de los vecinos para pasar el día al aire libre.',
    tip: 'En verano la pileta pública se llena: andá temprano. Las clases del polideportivo son gratuitas con inscripción.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/parque-chacabuco',
  },
  'parque-de-los-patricios': {
    about: 'Lo diseñó Carlos Thays a principios del siglo XX sobre los antiguos corrales y mataderos del sur, y le dio nombre al barrio. Hoy es uno de los pulmones verdes de la ciudad, rodeado por el Distrito Tecnológico y a pocas cuadras del estadio de Huracán.',
    tip: 'Combinalo con un almuerzo en El Globito, el bodegón de Huracán, y una vuelta por el Palacio Ducó por fuera.',
    source: 'https://turismo.buenosaires.gob.ar/es/atractivo/parque-patricios',
  },
  'circuito-cultural-barracas': {
    about: 'Es un grupo de teatro comunitario de vecinos de Barracas que nació de Los Calandracas, un grupo de teatro callejero, y tiene su sala en la avenida Iriarte 2165. Su obra más conocida, El casamiento de Anita y Mirko, convierte al público en invitados de una boda, con más de sesenta vecinos en escena.',
    tip: 'Andá con ganas de bailar: en El casamiento de Anita y Mirko el público es parte de la fiesta. Seguí la cartelera en las redes del grupo.',
    source: 'https://www.lanacion.com.ar/espectaculos/teatro/el-casamiento-de-anita-y-mirko-la-obra-de-los-vecinos-de-barracas-que-se-convirtio-en-un-inusual-nid06102024/',
  },
  lacade: {
    about: 'Es el bodegón de la sede social de Racing en Villa del Parque, en Nogoyá 3065, donde antes funcionaba el buffet del club. Abrió en enero de 2026 y tiene lugar para unas ciento cincuenta personas. La decoración y varios platos homenajean a ídolos e historia de Racing.',
    tip: 'Reservá: desde que abrió suele llenarse. No hace falta ser hincha para ir, pero ayuda.',
    source: 'https://www.infogastronomica.com.ar/en-villa-del-parque-el-nuevo-bodegon-de-la-sede-social-de-racing-sorrentinos-academicos-y-reservas-agotadas/',
  },
  'bodegon-de-villa-luro': {
    about: 'Es el bodegón tradicional de Villa Luro, sobre la avenida Rivadavia al 9800. Al mediodía hace guisos y platos del día, como lentejas, mondongo o pastel de papa, y la carta suma parrilla, minutas y milanesas grandes para compartir.',
    tip: 'Ideal para un almuerzo de guiso un día de frío. Confirmá días de apertura en la fuente: no abre todos los días.',
    source: 'https://www.canal26.com/turismo/2025/11/26/la-joyita-oculta-de-villa-luro-el-bodegon-con-platos-abundantes-y-precios-que-no-duelen/',
  },
  'el-tokio': {
    about: 'Abrió en 1930 en la esquina de Álvarez Jonte y el pasaje Tokio, del que toma el nombre, y conserva su toldo histórico. Cerró en 2023 y reabrió en 2025 después de una restauración. Funciona como café de barrio de día y como bodegón algunas noches.',
    tip: 'Sumá una vuelta por el barrio: El Sol de Galicia, en Villa Santa Rita, hace churros y pastelitos desde 1957.',
    source: 'https://www.canal26.com/turismo/2026/08/05/el-tokio-el-bar-casi-centenario-de-villa-santa-rita-que-conserva-su-toldo-historico-y-es-considerado-un-santuario-porteno/',
  },
  'versalles-esperando-la-carroza': {
    about: 'Versalles es un barrio residencial del oeste, de casas bajas y calles arboladas. Ahí se filmó Esperando la carroza: la casa de Mamá Cora sigue en Echenagucía 1232. El Paseo Versalles, entre Barragán y Lascano, es su corredor verde, y la heladería Sandro lleva más de cincuenta años en el barrio.',
    tip: 'Hacé el recorrido de cine completo: en la esquina de Nogoyá y Gallardo estaba el café de El hijo de la novia.',
    source: 'https://www.timeout.com/es/buenos-aires/que-hacer-en-versalles-roncesvalles-acacia-negra-sandro-helados-glorieta-de-versalles',
  },
  'nueva-pompeya': {
    about: 'Homero Manzi lo llamó barrio de tango y la Ciudad lo presenta como el más tanguero de Buenos Aires. Su ícono es el santuario neogótico de Nuestra Señora de Pompeya, en Esquiú y Sáenz, y otro de sus símbolos es el Puente Alsina, sobre el Riachuelo.',
    tip: 'Escuchá el tango Sur de Homero Manzi antes de ir: el barrio se camina distinto. El santuario se recorre libre en su horario.',
    source: 'https://turismo.buenosaires.gob.ar/es/atractivo/nueva-pompeya',
  },
  'barrio-rawson': {
    about: 'Es un pequeño barrio parque dentro de Agronomía, en el triángulo que forman Tinogasta, Zamudio y la avenida San Martín. Se construyó como vivienda obrera en los años treinta, con casitas de techos de tejas, calles curvas y jardines. Julio Cortázar vivió ahí entre 1934 y 1951.',
    tip: 'Es un barrio residencial: caminalo en silencio y buscá la placa en la casa donde vivió Cortázar, sobre la calle que hoy lleva su nombre.',
    source: 'https://www.canal26.com/turismo/2026/05/25/el-barrio-secreto-de-buenos-aires-donde-vivio-julio-cortazar-casitas-inglesas-gatos-guardianes-y-un-encanto-unico/',
  },
  'obelisco-de-coghlan': {
    about: 'Es una torre de ladrillo de unos 35 metros en Washington 2944 que muchos toman por un obelisco. En realidad funciona como faro de ventilación de la segunda cloaca máxima de la Ciudad y se volvió el emblema curioso del barrio, entre casas de estilo inglés.',
    tip: 'Combinalo con una vuelta por la estación Coghlan, de estilo inglés, y la plazoleta Roosevelt, a pocas cuadras.',
    source: 'https://turismo.buenosaires.gob.ar/es/atractivo/coghlan',
  },
  'centro-ana-frank': {
    about: 'Funciona en Superí 2647, Coghlan, y es la sede argentina del museo de Ana Frank. Muestra una réplica del diario, una recreación del escondite de Ámsterdam y una línea de tiempo sobre el nazismo; en el jardín hay un retoño del castaño que ella nombraba en su diario.',
    tip: 'La visita se hace con reserva previa: confirmá días, horarios y arancel en la fuente antes de ir.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/centro-ana-frank',
  },
  'museo-del-automovil': {
    about: 'Es un museo de Villa Real, en Irigoyen 2265, inaugurado en el año 2000. Reúne autos de época y otros que pertenecieron a pilotos como Juan Manuel Fangio y Oscar Gálvez, con un espacio dedicado a Gálvez y escenas que recrean talleres mecánicos y estaciones de servicio de otras épocas.',
    tip: 'Abre sobre todo los fines de semana: confirmá días en la fuente antes de ir. Un plan ideal para ir con chicos fierreros.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/museo-del-autom%C3%B3vil',
  },
  'gino-torta-de-ricota': {
    about: 'Abrió en 1943 sobre Juan B. Justo, en Villa General Mitre, como pizzería, lechería y heladería. Su torta de ricota, de receta guardada, es la más famosa de la ciudad: hacen cientos por semana. En 2022 la Legislatura porteña declaró el local Sitio de Interés Cultural.',
    tip: 'Llevate una torta entera: es el regalo perfecto para caer de visita a una casa.',
    source: 'https://www.canal26.com/general/2025/12/21/su-receta-es-un-misterio-cuanto-cuesta-la-torta-de-ricota-de-gino-la-mejor-de-toda-caba/',
  },
  'el-faro': {
    about: 'Nació en 1931 como almacén de ramos generales en la esquina de Constituyentes y La Pampa, donde se cruzan Parque Chas, Villa Urquiza, Villa Pueyrredón y Agronomía. Hoy es bodegón y Bar Notable desde 2010. Desde 2007 tiene el ciclo de tango El tango vuelve al barrio.',
    tip: 'Andá una noche de tango en vivo y pedí pastas o una milanesa para compartir. Confirmá la fecha del ciclo en sus redes.',
    source: 'https://www.canal26.com/turismo/2026/12/01/nacio-como-almacen-en-1931-funcionaba-las-24-horas-y-en-2007-recupero-su-esplendor-hoy-es-un-bodegon-de-caba-con-milanesas-gigantes-y-tango-en-vivo/',
  },
  'estacion-constitucion': {
    about: 'Es la terminal del tren Roca y la puerta de entrada al sur del conurbano. El edificio actual empezó a construirse en 1925 y tiene un hall enorme con aire de palacio. Enfrente está Plaza Constitución, abierta al público en 1892, que le dio nombre al barrio.',
    tip: 'Entrá al hall aunque no viajes y mirá para arriba. Es una zona de mucho movimiento: andá de día y con tus cosas cerca.',
    source: 'https://turismo.buenosaires.gob.ar/es/atractivo/constitucion',
  },
  'bar-878': {
    about: 'Funciona desde hace más de veinte años detrás de una puerta sin cartel en Villa Crespo. Nació como bar escondido, llegó a estar entre los mejores bares del mundo y hoy es un clásico tranquilo, con buena coctelería y vinos argentinos.',
    tip: 'Tocá el timbre del 878 de Thames: no hay letrero. Ideal para arrancar la noche con un vermut.',
    source: 'https://www.theworlds50best.com/discovery/Establishments/Argentina/Buenos-Aires/Bar-878.html',
  },
  'doppelganger': {
    about: 'Una esquina de San Telmo, un poco fuera del circuito, dedicada solo a los cócteles: destilados de alta gama, frutas frescas y muchos vermuts y whiskies. La regla de la casa está escrita en la pared: acá no hay vino ni cerveza.',
    tip: 'Pedí un Old Fashioned, el trago por el que es famoso, o dejate recomendar por la barra.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/doppelg%C3%A4nger',
  },
  'la-fuerza': {
    about: 'Abrió en 2018 en la esquina de Dorrego y Castillo y ayudó a que el vermut volviera a estar de moda en Buenos Aires. Hacen sus propios vermuts, rojo y blanco entre otros, con uvas de una bodega de Mendoza.',
    tip: 'Pedí el vermut de la casa con soda y algo para picar. Si te gusta, en el bar venden las botellas.',
    source: 'https://www.cronista.com/pyme/garage/empezaron-con-un-bar-en-chacarita-fueron-premiados-por-la-revista-time-y-revolucionaron-la-forma-de-tomar-vermut',
  },
  'uptown': {
    about: 'La entrada es una boca de subte en la calle Arévalo: bajás la escalera, pasás un molinete y entrás por la puerta de un vagón. Adentro hay azulejos de estación, grafitis y la carta de tragos en un cartel de metro.',
    tip: 'Reservá antes: es uno de los bares ocultos más buscados de la ciudad y suele haber espera.',
    source: 'https://www.theworlds50best.com/discovery/Establishments/Argentina/Buenos-Aires/Uptown.html',
  },
  'anchoita': {
    about: 'Funciona en una antigua fábrica de sifones de Chacarita, con cocina abierta y una parrilla rodeada de barra para ver a los cocineros. La carta es para compartir: fiambres y quesos argentinos, platos de raíz guaraní, pescados de río y de mar, y carnes.',
    tip: 'Reservá con tiempo, porque suele estar completo. Si no conseguís lugar, cerca tiene su propia panadería.',
    source: 'https://guide.michelin.com/en/ciudad-autonoma-de-buenos-aires/buenos-aires_777009/restaurant/anchoita',
  },
  'trescha': {
    about: 'El restaurante del cocinero Tomás Treschanski en Villa Crespo, con una estrella de la Guía Michelin y lugar entre los mejores de América Latina. Es una cocina moderna y de autor, pensada para ver de cerca cómo se cocina.',
    tip: 'Es un plan para una ocasión especial: reservá con anticipación.',
    source: 'https://guide.michelin.com/en/ciudad-autonoma-de-buenos-aires/buenos-aires_777009/restaurant/trescha',
  },
  'anafe': {
    about: 'Un restaurante de Colegiales donde el fuego, el humo y la parrilla mandan. Mezcla influencias asiáticas, judías y mediterráneas con la tradición argentina, en platos para compartir como su arroz con calamares.',
    tip: 'Andá en grupo y pedí varios platos al centro para probar más cosas.',
    source: 'https://guide.michelin.com/en/ciudad-autonoma-de-buenos-aires/buenos-aires_777009/restaurant/anafe',
  },
  'una-cancion-coreana': {
    about: 'Está sobre la avenida Carabobo, en el corazón del Barrio Coreano de Flores. Es un restaurante familiar de los que acercaron la cocina coreana a los porteños, con platos caseros de la cocina coreana.',
    tip: 'Combinalo con una caminata por los mercados coreanos de Carabobo. Llevá efectivo, por las dudas.',
    source: 'https://turismo.buenosaires.gob.ar/es/atractivo/1230-h-almuerzo-coreano-en-flores',
  },
  'cafe-de-garcia': {
    about: 'Lo abrió un inmigrante asturiano en 1927 en una esquina de Devoto y es Bar Notable y Sitio de Interés Cultural. Tiene paredes llenas de recuerdos, mesas de billar y una picada de decenas de platitos que se volvió leyenda.',
    tip: 'Andá con hambre y en grupo para la picada, y reservá si vas un fin de semana a la noche.',
    source: 'https://turismo.buenosaires.gob.ar/es/gastronomico/caf%C3%A9-de-garc%C3%ADa',
  },
  'raices-saavedra': {
    about: 'Ocupa la esquina de Larralde y Estomba, donde a principios del siglo XX funcionaba la proveeduría general del barrio. Hace cocina casera argentina, con pastas y recetas clásicas, y se define como cocina casera con historia.',
    tip: 'Sumalo a una vuelta por el Parque Saavedra.',
    source: 'https://mercado.com.ar/protagonistas/raices-un-rincon-de-comida-casera-en-saavedra',
  },
  'club-chacabuco': {
    about: 'El restaurante del Club Gimnasio Chacabuco, un club de barrio de los de siempre. Es un bodegón de entradas clásicas y minutas, famoso sobre todo por su tortilla de papas.',
    tip: 'Pedí la tortilla para compartir. Después, una vuelta por el Parque Chacabuco, a pocas cuadras.',
    source: 'https://www.cronista.com/clase/gourmet/el-club-de-barrio-porteno-que-tiene-un-bodegon-imperdible-y-prepara-una-de-las-mejores-tortillas-de-la-ciudad',
  },
  'el-buzon': {
    about: 'Un bar de esquina en Nueva Pompeya, el barrio que el tango hizo famoso. La guía oficial de turismo de la Ciudad lo recomienda por su buen café y su carta de comida cuidada.',
    tip: 'Combinalo con una visita al Santuario de Nueva Pompeya y una caminata por el barrio.',
    source: 'https://turismo.buenosaires.gob.ar/es/gastronomico/el-buz%C3%B3n',
  },
  'harrison': {
    about: 'Un bar escondido detrás del restaurante Nicky, en Malabia al 1700, que recrea la Ley Seca de los años 20 en Estados Unidos. Se entra por una puerta que no tiene cartel de bar.',
    tip: 'Reservá antes y preguntá en la puerta del restaurante cómo se entra.',
    source: 'https://www.timeout.com/es/buenos-aires/bares-ocultos-speakeasy-visit-bue-harrison-la-uat-floreria-atlantico',
  },
  'la-uat': {
    about: 'Se esconde detrás de una panchería de Palermo y toma su estética de las boîtes de los años 70 y 80. Tiene karaoke y un clima de fiesta entre amigos.',
    tip: 'Es un plan para ir en grupo: el karaoke es parte de la noche.',
    source: 'https://www.timeout.com/es/buenos-aires/bares-ocultos-speakeasy-visit-bue-harrison-la-uat-floreria-atlantico',
  },
  'franks-bar': {
    about: 'Fue el primer bar secreto de la ciudad y sigue con la ambientación de la Chicago de los años 20. Para entrar hay que conocer una clave que cambia y se pasa por sus redes.',
    tip: 'Seguí sus redes para la clave de entrada antes de ir.',
    source: 'https://www.timeout.com/es/buenos-aires/bares-ocultos-speakeasy-visit-bue-harrison-la-uat-floreria-atlantico',
  },
  'victoria-brown': {
    about: 'Un bar de ambientación victoriana, con la estética de la era posterior a la Revolución Industrial y una barra de mármol iluminada como centro del salón.',
    tip: 'Sentate en la barra: es lo mejor del lugar.',
    source: 'https://www.timeout.com/es/buenos-aires/bares-ocultos-speakeasy-visit-bue-harrison-la-uat-floreria-atlantico',
  },
  'the-hole': {
    about: 'Un bar temático ambientado en Alcatraz: el personal va de guardia o de recluso y hasta hay mesas en celdas. Es uno de los bares con más personalidad de Palermo.',
    tip: 'Es mejor para ir en grupo; consultá en la fuente cómo reservar.',
    source: 'https://www.timeout.com/es/buenos-aires/bares-ocultos-speakeasy-visit-bue-harrison-la-uat-floreria-atlantico',
  },
  'al-fondo-bar': {
    about: 'Un bar oculto de Núñez, ubicado al fondo del restaurante Piedra Pasillo. Una escalera lleva a un espacio minimalista: un buen plan de noche lejos del circuito de Palermo.',
    tip: 'Entrá por el restaurante y preguntá por el bar.',
    source: 'https://www.timeout.com/es/buenos-aires/bares-ocultos-speakeasy-visit-bue-harrison-la-uat-floreria-atlantico',
  },
  'la-cana-vermuteria': {
    about: 'Una vermutería de barrio especializada en vermut blanco, que solo sirve vermut de elaboración propia, acompañado con tapas españolas como croquetas y tortilla. Suma un plan de aperitivo a Villa del Parque.',
    tip: 'Pedí el vermut con tapas: es el aperitivo de barrio por excelencia.',
    source: 'https://www.timeout.com/es/buenos-aires/mejores-vermut-buenos-aires-los-galgos-la-fuerza-sifon-vecinda',
  },
  'los-bohemios': {
    about: 'El bodegón del Club Atlético Atlanta, en el entorno del estadio de Villa Crespo, fue declarado Sitio de Interés Cultural por la Legislatura porteña. Tiene porciones abundantes, cocina casera, paredes con fotos y camisetas y es conocido por sus milanesas gigantes.',
    tip: 'Llevá hambre y andá en grupo para compartir. Confirmá la dirección exacta y la reserva en la fuente.',
    source: 'https://www.canal26.com/historia/2026/08/08/de-la-tribuna-a-la-mesa-de-villa-crespo-la-historia-del-bodegon-bohemio-que-ya-es-cultura-portena/',
  },
  'chuchu': {
    about: 'Funciona dentro del Museo Nacional Ferroviario, en un edificio ferroviario cerca de la estación de Retiro, con platos clásicos y vagones de época. Es un proyecto del cocinero Facundo Kelemen y recibió un Bib Gourmand de la Guía Michelin 2026.',
    tip: 'Combinalo con una vuelta por Retiro o la Plaza San Martín. Confirmá días, horarios y reservas en la fuente: las notas no coinciden.',
    source: 'https://www.cronista.com/clase/gourmet/el-restaurante-en-el-museo-ferroviario-premiado-por-michelin-por-su-relacion-precio-calidad/',
  },
  'garabato-bistro': {
    about: 'Un bistró de Núñez, a pocos pasos de la estación, que en la edición 2026 de la Guía Michelin entró con Bib Gourmand. Es una opción para comer bien fuera del circuito de Palermo.',
    tip: 'Se llega fácil en tren hasta la estación Núñez. Reservá y confirmá horarios en sus canales.',
    source: 'https://turismo.buenosaires.gob.ar/es/turismo-noticias/gu%C3%ADa-michelin-la-gastronom%C3%ADa-de-la-ciudad-de-buenos-aires-reafirma-su',
  },
  'acido': {
    about: 'Un restaurante moderno y animado de Chacarita, de cocinero joven, que la Guía Michelin distingue con Bib Gourmand por su buena relación entre calidad y precio.',
    tip: 'Según la guía no toma reservas por su sitio: llegá temprano. Confirmá días y horarios en la fuente.',
    source: 'https://guide.michelin.com/en/ciudad-autonoma-de-buenos-aires/buenos-aires_777009/restaurant/acido',
  },
  'mn-santa-ines': {
    about: 'Un bodegón de autor en una antigua panadería industrial de La Paternal, con carta que cambia cada pocas semanas. La Guía Michelin lo incluye con Bib Gourmand.',
    tip: 'Pensalo como plan de almuerzo (la guía lo muestra con servicio de mediodía). Reservá y confirmá en la fuente.',
    source: 'https://guide.michelin.com/en/ciudad-autonoma-de-buenos-aires/buenos-aires_777009/restaurant/mn-santa-ines',
  },
  'bis-bistro': {
    about: 'Un bistró porteño de ambiente retro al fondo del Pasaje del Correo, en Recoleta, distinguido con Bib Gourmand por la Guía Michelin por su buena relación entre calidad y precio.',
    tip: 'Queda a pasos del Cementerio de la Recoleta: sirve para cerrar un paseo por la zona. Confirmá días y horarios en la fuente.',
    source: 'https://guide.michelin.com/en/ciudad-autonoma-de-buenos-aires/buenos-aires_777009/restaurant/bis-bistro',
  },
  'la-alacena-trattoria': {
    about: 'Una trattoria de cocina italiana en la esquina de Gascón, en Palermo, reconocida con Bib Gourmand por la Guía Michelin por su buena relación entre calidad y precio.',
    tip: 'Es un plan tranquilo de barrio: confirmá días, horarios y reservas en la fuente.',
    source: 'https://guide.michelin.com/en/ciudad-autonoma-de-buenos-aires/buenos-aires_777009/restaurant/la-alacena-trattoria',
  },
  'mengano': {
    about: 'Un restaurante sin pretensiones al que se entra tocando el timbre, con tapas informales y platos de estilo tradicional como empanaditas picantes y tostadas de tartar de cordero. Tiene Bib Gourmand de la Guía Michelin.',
    tip: 'Según la guía no se reserva desde su sitio: confirmá cómo conseguir mesa y los horarios en la fuente.',
    source: 'https://guide.michelin.com/en/ciudad-autonoma-de-buenos-aires/buenos-aires_777009/restaurant/mengano',
  },
  'reliquia': {
    about: 'Un restaurante en una casona antigua, en una esquina clásica de Palermo, que la Guía Michelin distingue con Bib Gourmand por su buena cocina a buen precio.',
    tip: 'Se pide reservar con anticipación para los horarios más buscados. Confirmá en la fuente.',
    source: 'https://guide.michelin.com/en/ciudad-autonoma-de-buenos-aires/buenos-aires_777009/restaurant/reliquia',
  },
  // Gastronomía con sello, primera tanda del proceso nuevo (09/12/2026). Fuentes: Turismo BA, Guía Michelin y 50 Top Pizza.
  chiquilin: {
    about: 'Nació en 1927 como Bachín, en el viejo Mercado Modelo, y ese local inspiró el tango «Chiquilín de Bachín», de Piazzolla y Ferrer. Desde 1986 está en la esquina de Sarmiento y Montevideo, con cocina de bodegón, carnes a la parrilla, pescados y una buena carta de vinos. La Ciudad lo distinguió como Restaurante Icónico.',
    tip: 'Queda a una cuadra de la avenida Corrientes: sirve para cenar antes o después de una función de teatro. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/gastronomico/chiquil%C3%ADn',
  },
  'el-globo': {
    about: 'Funciona en un edificio de fines del siglo XIX donde en 1902 abrió un bar con billares. El nombre se lo sugirió en 1908 el aviador Jorge Newbery, un año después de cruzar el Río de la Plata en globo. Su plato insignia es el puchero de tres carnes, y la carta suma pescados, arroces y paella.',
    tip: 'Combinalo con una caminata por la Avenida de Mayo, entre el Cabildo y el Congreso. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/gastronomico/el-globo',
  },
  miramar: {
    about: 'Abrió en 1950 y tomó el nombre de una rotisería de Mar del Plata muy conocida en esa época. Es bodegón y rotisería a la vez, con cocina de raíz española: picadas, tortilla de papas, guisos, mondongo y rabo de toro. La Ciudad lo reconoce como Bar Notable y como Restaurante Icónico.',
    tip: 'Ideal para ir en grupo y pedir varios platos al centro para compartir. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/gastronomico/miramar',
  },
  'los-galgos': {
    about: 'Abrió en 1930 como café en la esquina de Lavalle y Callao, donde antes funcionaba un local de máquinas de coser Singer, y desde 1948 lo atendió la familia Ramos. Después de un tiempo cerrado, reabrió en 2015 de la mano de Julián Díaz y Flor Capella, los creadores del bar 878. Es Bar Notable y la Legislatura porteña lo declaró Sitio de Interés Cultural.',
    tip: 'Queda a una cuadra de la avenida Corrientes: sirve para un café de tarde o para comer algo antes del teatro. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/gastronomico/los-galgos',
  },
  'atte-pizzeria': {
    about: 'Una pizzería de estilo napolitano en Palermo Hollywood, con masa de centro tierno y borde bien levado. Además de las pizzas tiene entradas y pastas. En 2026 quedó en el puesto 14 del ranking 50 Top Pizza Latinoamérica: es una de las dos pizzerías de la Ciudad entre las 50 mejores de la región.',
    tip: 'Conviene reservar. Confirmá días, horarios y reservas en sus canales oficiales antes de ir.',
    source: 'https://www.50toppizza.it/50-top-pizza-latin-america-2026-leggera-pizza-napoletana-is-the-best-pizzeria-in-latin-america-for-the-year-2026/',
  },
  'siamo-nel-forno': {
    about: 'Una pizzería de estilo napolitano en Palermo Hollywood, con el horno a leña que le da el nombre. La masa es tierna y liviana, con el borde algo alto, y su pizza más conocida es la de tres quesos con nueces. También hay entradas, platos de cocina italiana y postres. En 2026 quedó en el puesto 21 del ranking 50 Top Pizza Latinoamérica.',
    tip: 'Si no conseguís mesa, tiene pizza para llevar. Confirmá días y horarios en sus canales oficiales.',
    source: 'https://www.50toppizza.it/referenza/siamo-nel-forno-2026/',
  },
  'ajo-negro': {
    about: 'Una barra de tapas de pescados y mariscos argentinos, en un local de estilo industrial sobre la avenida Córdoba. Nació de la mano de los cocineros Gaspar Natiello y Damián Giammarino González, inspirados en las barras de tapas de Madrid. La Guía Michelin 2026 le dio un Bib Gourmand por su buena relación entre calidad y precio.',
    tip: 'Pensalo para compartir varias tapas al centro. Las notas viejas no coinciden en los datos de contacto: confirmá días, horarios y reservas en la fuente.',
    source: 'https://guide.michelin.com/ar/es/ciudad-autonoma-de-buenos-aires/buenos-aires_777009/restaurante/ajo-negro-mar-de-tapas',
  },
  'cerveceria-lopez': {
    about: 'Un bodegón grande de Villa Ortúzar, abierto en 1943, con porciones abundantes para compartir. El plato de la casa es el bife de chorizo Asturias, con morrones, panceta y dos huevos fritos, y también es famosa su tortilla española. La Ciudad lo sumó a los Restaurantes Icónicos en 2026.',
    tip: 'Andá con hambre y en grupo: las porciones son grandes. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/gastronomico/cervecer%C3%ADa-l%C3%B3pez',
  },
  'oviedo-restaurante': {
    about: 'Lo fundó en 1986 Emilio Garip, que a fines de los setenta tenía una rotisería en Billinghurst y Mansilla. Es un restaurante de tradición española, especializado en pescados y mariscos, con una cava de más de 18.000 botellas. La Ciudad lo reconoce como Restaurante Icónico.',
    tip: 'Es un buen plan para una comida especial con pescados y mariscos. Confirmá días, horarios y reservas en su sitio oficial.',
    source: 'https://turismo.buenosaires.gob.ar/es/gastronomico/restaurante-oviedo',
  },
  caseros: {
    about: 'Un restaurante de cocina tradicional y casera, con recetas argentinas, en un salón clásico con toques retro y mesas juntas. Tiene una terraza agradable y ventanales que hacen de vidriera para el pan y la pastelería de la casa. La Guía Michelin 2026 le dio un Bib Gourmand por su buena relación entre calidad y precio.',
    tip: 'Queda cerca del Parque Lezama: combinalo con una caminata por San Telmo. Confirmá días y horarios en la fuente.',
    source: 'https://guide.michelin.com/ar/es/ciudad-autonoma-de-buenos-aires/buenos-aires_777009/restaurante/caseros',
  },
  'il-matterello': {
    about: 'Lo abrió Juan Bautista, un ex mecánico naval que a los 60 años compró un viejo conventillo de La Boca y lo convirtió en restaurante, con las recetas de su esposa Carmela, nacida en Módena. Hoy lo llevan sus hijos y sigue con pastas frescas hechas a mano, como la lasaña a la boloñesa y los tortelli. Tiene opciones sin gluten.',
    tip: 'Combinalo con una vuelta por La Boca: Caminito y la Usina del Arte quedan a pocas cuadras. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/gastronomico/il-matterello',
  },
  'spiagge-di-napoli': {
    about: 'Una cantina de cocina italiana de inmigrantes que fundó Giovanni Ranieri, llegado de Italia en 1926, y que hoy atienden sus nietos. Las pastas se hacen en la casa y se venden por peso, al estilo de las viejas cantinas. La Ciudad la sumó a los Restaurantes Icónicos en 2026.',
    tip: 'Queda sobre la avenida Independencia, en el límite con Boedo: combinalo con la esquina de San Juan y Boedo. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/gastronomico/spiagge-di-napoli',
  },
  pucara: {
    about: 'Abrió en 1960 en Caballito y sus fundadores trajeron las recetas de Galicia. Es un salón chico, especializado en pescados, mariscos y cocina española, con platos como el abadejo a la gallega y la cazuela de mariscos. La Ciudad lo sumó a los Restaurantes Icónicos en 2026.',
    tip: 'El salón es chico y suele haber espera en la vereda: llegá temprano. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/gastronomico/pucar%C3%A1',
  },
  'piegari-ristorante': {
    about: 'Abrió en 1994 en La Recova, sobre Posadas, y se hizo conocido por la pasta artesanal, los risottos y los pescados de cocina italiana. Es un salón de ambiente familiar, pensado tanto para cenas con amigos como para festejos. La Ciudad lo distinguió como Restaurante Icónico.',
    tip: 'Tiene una carnicería hermana, Piegari Carnes, en Posadas 1089, por si preferís carne a las brasas. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/gastronomico/piegari-ristorante',
  },
  'estilo-campo': {
    about: 'Abrió su sede de Puerto Madero en 1998 y se volvió un clásico de la costanera: parrilla a carbón y leña, asador y horno de barro, con carnes maduradas al menos 21 días, achuras, pastas caseras y una cava de vinos argentinos. Mira al río y la Ciudad lo distinguió como Restaurante Icónico.',
    tip: 'Tiene salones grandes, así que sirve para grupos; igual conviene reservar y confirmar días y horarios en la fuente.',
    source: 'https://www.canal26.com/turismo/2026/08/23/carnes-maduradas-y-fuego-lento-la-parrilla-frente-al-rio-que-se-convirtio-en-un-clasico-de-puerto-madero/',
  },
  'marcelo-restaurante': {
    about: 'Lo fundó Marcelo Piegari con sus hermanos y abrió en Puerto Madero a principios de los 2000. Sirve cocina italiana adaptada al gusto porteño: entradas, pastas frescas hechas en la casa, risottos, pescados y milanesa a la italiana, y cierra con un licor casero. Mira al dique y la Ciudad lo distinguió como Restaurante Icónico.',
    tip: 'Queda sobre el dique, así que sirve para combinar con una caminata por Puerto Madero. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/gastronomico/marcelo-restaurante',
  },
  'club-saber-vermuteria': {
    about: 'Funciona en el buffet de la Sociedad de Fomento Agronomía y Biblioteca El Resplandor, un club fundado en 1926. Después de la pandemia, dos vecinos que lo frecuentaban lo convirtieron en vermutería, con vermut de la casa servido con hielo y pomelo, tortilla de papas y picadas para compartir.',
    tip: 'Cuando el clima acompaña, las mesas se extienden a la vereda. Confirmá días y horarios en la fuente.',
    source: 'https://www.canal26.com/general/una-vermuteria-escondida-en-buenos-aires-es-furor-por-su-tortilla-tapeos-y-picadas-donde-queda-y-cual-es-su-origen--414160',
  },
  'bodegon-club-kimberley': {
    about: 'Ocupa el viejo buffet del Kimberley Atlético Club y abrió en 2016. Tiene cocina porteña casera con foco en la parrilla a carbón (chorizo, morcilla, provoleta, achuras y cortes), además de milanesas con varias guarniciones, pastas caseras y entradas para compartir. El patio es amplio.',
    tip: 'El patio admite mascotas, así que sirve para ir con perro. Confirmá días y horarios en la fuente.',
    source: 'https://www.c5n.com/lifestyle/el-bodegon-club-villa-devoto-que-sorprende-parrilla-carbon-y-platos-abundantes-n230726',
  },
  'los-campeones-barracas': {
    about: 'La fundaron en 1954 cuatro amigos hinchas de fútbol que eligieron un nombre con el que todos coincidieran, y hoy es un emblema de Barracas. Prepara pizza artesanal en horno a leña, a la piedra o al molde, y la de provolone es de las más pedidas.',
    tip: 'Queda a pocas cuadras de La Bombonera, así que muchos hinchas paran antes o después de los partidos. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/gastronomico/los-campeones',
  },
  'chichilo-cantina': {
    about: 'La abrieron en 1956 Francesco Russo y María Rosa, inmigrantes calabreses, y sigue en manos de la familia. Su cocina es de cantina italiana: pastas caseras como los fusillis al fierrito, entradas de la casa y dos platos raros en un bodegón, los caracoles a la bordalesa y las ranas a la provenzal.',
    tip: 'No toman reservas, así que conviene llegar temprano. Varias notas la ubican en La Paternal, pero queda en el límite con Villa General Mitre. Confirmá días y horarios en la fuente.',
    source: 'https://www.lanacion.com.ar/sabado/de-1956-la-tradicional-cantina-de-barrio-que-cautivo-a-maradona-nid01082026/',
  },
  'la-ochavita-mataderos': {
    about: 'Funciona desde hace unos diez años en la esquina de Pieres y Bragado, en un edificio de 1938 que antes fue un bar del mercado Demarchi. Es famoso por los sándwiches y las milanesas enormes, y también sirve empanadas fritas, guisos, parrilla y pastas caseras con varias salsas.',
    tip: 'Las porciones están pensadas para compartir: pedí de a poco y sumá después. Confirmá días y horarios en la fuente.',
    source: 'https://www.canal26.com/turismo/2026/01/15/bueno-bonito-y-barato-el-bodegon-de-mataderos-con-milanesas-gigantes-y-precios-accesibles-para-toda-la-familia/',
  },
  tancat: {
    about: 'Es una tasca española en pleno centro, con la barra y las paredes rojas como sello, que ayudó a instalar la cultura de las tapas en Buenos Aires. La idea nació en 1968, cuando su fundador, Jorge Cavaliere, volvió inspirado de Madrid. La Ciudad la distinguió como Restaurante Icónico y una nota de abril de 2026 la sigue contando entre los clásicos.',
    tip: 'Queda a pocas cuadras de la Plaza San Martín: sirve para picar algo antes de una función o después de caminar el centro. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/gastronomico/tancat',
  },
  'puerto-cristal': {
    about: 'Abrió en 1995, cuando Puerto Madero todavía eran diques abandonados: dos inmigrantes empezaron con pizzas y picadas y mesas al aire libre frente al agua. Con el barrio creció hasta convertirse en un restaurante de cocina internacional con pescados y mariscos como especialidad. Está en Alicia Moreau de Justo 1082 y la Ciudad lo distinguió como Restaurante Icónico.',
    tip: 'Queda sobre el dique 3, a pasos del Puente de la Mujer: sirve para combinar con un paseo por Puerto Madero. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/gastronomico/puerto-cristal',
  },
  happening: {
    about: 'Nació en la década del 60 como un carrito sobre la Costanera y fue creciendo hasta ser una parrilla con fuegos al carbón y platos clásicos, con el río enfrente. Sigue en manos de la familia Brucco y tiene otra sede en Puerto Madero. Está en la Costanera Rafael Obligado 7030 y la Ciudad lo distinguió como Restaurante Icónico.',
    tip: 'Es parrilla para después de caminar la Costanera Norte; hay otra sede en Puerto Madero, así que mirá bien a cuál vas. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/gastronomico/happening',
  },
  'zum-edelweiss': {
    about: 'Abrió en 1907 sobre la calle Cerrito y desde 1933 está en Libertad 431, a pasos del Teatro Colón y del Obelisco, con la boiserie y los reservados de madera de siempre. Es un bodegón de origen suizo-alemán que mezcla especialidades de Europa central con sabores criollos; la familia Masciarelli sigue al frente. La Ciudad lo distinguió como Restaurante Icónico.',
    tip: 'Es el clásico para cenar antes o después de una función en el Colón o en los teatros de la zona. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/zum-edelweiss',
  },
  'el-mirasol-de-boedo': {
    about: 'El primer Mirasol abrió en 1967 en una vieja casona de Boedo y con los años se volvió un emblema de la parrilla porteña, con sucursales en otros puntos de la Ciudad. Está en Boedo 136, en el límite entre Boedo y Almagro, y la Ciudad lo distinguió como Restaurante Icónico. Se destaca por la buena carne y la atención.',
    tip: 'Queda sobre la avenida Boedo: sirve para una parrilla de barrio y para seguir la noche por las esquinas del tango. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/el-mirasol-de-boedo',
  },
  'el-sanjuanino': {
    about: 'Bodegón de cocina norteña en la calle Posadas, a metros de Callao, que Enrique Baudonnet abrió en 1960 con recetas de San Juan y que hoy administra Gladys Mauri, socia fundadora desde 1977. Se hizo conocido por las empanadas, el locro y los platos regionales, en un salón sencillo entre restaurantes y hoteles de lujo.',
    tip: 'Sirve para una comida norteña tradicional cerca de Callao: en el almuerzo hay muchos turistas y a la noche se llena de vecinos. Confirmá días y horarios en la fuente.',
    source: 'https://www.infogastronomica.com.ar/un-clasico-de-recoleta-el-bodegon-famoso-por-sus-empanadas-ubicado-entre-restaurantes-de-lujo-con-precios-accesibles/',
  },
  'la-estancia-asador-criollo': {
    about: 'Es un asador criollo en plena calle Lavalle, a metros del Obelisco, que abrió en noviembre de 1962 de la mano de inmigrantes españoles. En la vidriera se ven el cabrito y el lechón girando a la rueda criolla y, del otro lado, la parrilla con tira de asado, vacío y achuras. La Ciudad lo distinguió como Restaurante Icónico y una nota de 2012 ya festejaba sus primeros cincuenta años.',
    tip: 'Queda sobre la peatonal Lavalle: sirve para comer carne asada antes o después de una función en el centro. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/la-estancia-asador-criollo',
  },
  'el-nuevo-castels': {
    about: 'Es un bodegón de la avenida Entre Ríos, en el límite de Constitución con San Cristóbal, siempre lleno de familias y grupos que piden platos para compartir. Se destacan la milanesa napolitana, el revuelto gramajo, las costillas de cerdo a la riojana, la parrilla y las pastas. Notas de 2022 y de enero de 2025 lo describen como un clásico popular del barrio.',
    tip: 'Queda a pocas cuadras de la estación Entre Ríos de la línea E: sirve para ir en grupo y probar varios platos al centro. Puede haber espera los fines de semana; confirmá días y horarios en la fuente.',
    source: 'https://www.minutouno.com/lifestyle/el-bodegon-buenos-aires-que-ofrece-milanesas-napolitanas-menos-10000-n6106871',
  },
  'el-boliche-de-roberto': {
    about: 'Desde fines del siglo XIX, en la esquina de Bulnes y Presidente Perón funcionó un almacén con despacho de bebidas, al estilo de las viejas pulperías, que con los años se convirtió en bar. Conserva el mostrador de madera y los estantes con botellas antiguas, y en el frente tiene un mural del pintor Crespi con Gardel y una pareja de milongueros. Es Bar Notable de la Ciudad.',
    tip: 'Es un bar chico y de barrio, para una copa tranquila. Confirmá días y horarios en la fuente antes de ir.',
    source: 'https://turismo.buenosaires.gob.ar/es/gastronomico/el-boliche-de-roberto',
  },
  'aramburu': {
    about: 'Es el restaurante del chef y propietario Gonzalo Aramburu en Recoleta, y el único de la Argentina con dos estrellas de la Guía Michelin, que renovó en la edición 2026. Propone un menú de degustación con productos argentinos, con mucha técnica y precisión. Ese mismo año la guía premió a su jefe de salón, Nicolás Cordeiro, por la excelencia en el servicio.',
    tip: 'Es un plan para una ocasión especial: reservá con anticipación y confirmá días y horarios en la fuente.',
    source: 'https://guide.michelin.com/ar/es/ciudad-autonoma-de-buenos-aires/buenos-aires_777009/restaurante/aramburu',
  },
  'crizia': {
    about: 'Es el restaurante del chef Gabriel Oggero en Palermo Hollywood, con una estrella de la Guía Michelin que conservó en la edición 2026. Su cocina de autor parte del producto argentino de temporada, de la tierra, el mar y el fuego, y en el centro del salón se levanta una cava de cuatro pisos con más de 15.000 botellas de vinos de todo el país y del mundo.',
    tip: 'Para una ocasión especial y para quien disfruta del vino: reservá con anticipación y confirmá días y horarios en la fuente.',
    source: 'https://www.crizia.com.ar/crizia/',
  },
  'han': {
    about: 'Abrió en diciembre de 2024 y en la edición 2026 de la Guía Michelin ganó su primera estrella: fue la única estrella nueva de la Ciudad. El chef Pablo Park, nacido en La Plata e hijo de inmigrantes coreanos, propone dos menús de degustación que reinterpretan recetas y técnicas de Corea con productos argentinos de estación y mucha fermentación.',
    tip: 'La entrada es discreta: andá con la dirección a mano. Es un plan para una ocasión especial; reservá con anticipación y confirmá días y horarios en la fuente.',
    source: 'https://guide.michelin.com/ar/es/ciudad-autonoma-de-buenos-aires/buenos-aires_777009/restaurante/han',
  },
  'nika-club-omakase': {
    about: 'Es un restaurante de sushi omakase en Palermo Hollywood, en el primer piso de un edificio chico al que se entra tocando el timbre. Su propuesta es japonesa y sin gluten, con menús que decide el chef, y figura entre los recomendados de la Guía Michelin Buenos Aires 2026.',
    tip: 'Se come en menú cerrado y con reserva: avisá de antemano si tenés alguna restricción y confirmá días y horarios en la fuente antes de ir.',
    source: 'https://www.enprimeurclub.com/restaurants/nika-club-omakase-buenos-aires-restaurant',
  },
  'uni-omakase': {
    about: 'Es un omakase japonés a puertas cerradas en Palermo, con una barra de apenas 12 lugares y un menú de unos 14 pasos con maridaje de bebidas japonesas. Abrió en 2022 y la Guía Michelin lo incluyó entre los recomendados de la edición 2026 de Buenos Aires.',
    tip: 'Hay que reservar con anticipación porque la barra es muy chica; confirmá días, horarios y modalidad en la fuente antes de ir.',
    source: 'https://www.cronista.com/clase/gourmet/como-en-japon-pero-en-buenos-aires-como-es-uni-omakase-recomendado-por-la-guia-michelin/',
  },
  'jose-el-carnicero': {
    about: 'Es una parrilla moderna de Palermo Soho que cocina carnes lentamente sobre brasas, con ventana a la calle, barra con banquetas y una cámara de maduración visible desde el salón. La carta es corta, con bife ancho con hueso y una milanesa grande, y la Guía Michelin lo incluyó entre los recomendados de 2026.',
    tip: 'La carta es chica y se arma alrededor del fuego: mirá el menú vigente y confirmá días, horarios y reservas en la fuente antes de ir.',
    source: 'https://www.enprimeurclub.com/restaurants/jose-el-carnicero-buenos-aires-restaurant',
  },
  'osaka-buenos-aires': {
    about: 'Es el restaurante de cocina fusión entre Perú y Japón que la cadena Osaka tiene en Concepción Arenal al 2900, en Colegiales. Tiene una barra de sushi destacada y una terraza agradable, y la Guía Michelin lo incluyó entre los recomendados de la edición 2026 de Buenos Aires.',
    tip: 'Osaka tiene otro local en Puerto Madero: al reservar elegí «Concepción», que es el de Colegiales. Pedí la terraza si el clima acompaña y confirmá días, horarios y la carta vigente en la fuente antes de ir.',
    source: 'https://osakanikkei.com/es/buenos-aires-es/book-es/',
  },
  'fogon-asado': {
    about: 'Es una parrilla de Palermo Soho que convierte el asado argentino en un menú de pasos, con un sommelier que acompaña cada tiempo con maridaje. La Guía Michelin la incluyó entre los restaurantes recomendados de la edición 2026 de Buenos Aires.',
    tip: 'Es un menú de pasos: conviene reservar y avisar restricciones; confirmá días, horarios y la carta vigente en la fuente antes de ir.',
    source: 'https://www.mozoba.com/es/michelin',
  },
  sacro: {
    about: 'Es un restaurante cien por ciento vegetal de Palermo Hollywood, con platos coloridos, un salón llamativo y una buena carta de cócteles. La Guía Michelin lo incluyó entre los restaurantes recomendados de la edición 2026 de Buenos Aires.',
    tip: 'Es una buena opción si vas con gente que no come carne; confirmá días, horarios y la carta vigente en la fuente antes de ir.',
    source: 'https://www.mozoba.com/es/michelin',
  },
  'el-gato-negro': {
    about: 'Es una casa de especias, cafés y tés de la avenida Corrientes que abrió en 1927 y conserva mostradores y estantes de roble de principios del siglo XX. Además de vender especias de todo el mundo, tiene mesas y sillas Thonet para tomar café o té, y Time Out ubica su cafetería en el primer piso. También lo vas a ver nombrado como Don Victoriano, por su fundador, Victoriano López Robredo: es el mismo lugar.',
    tip: 'Combinalo con una vuelta por la Avenida Corrientes, que concentra teatros y librerías, y llevate especias; confirmá días y horarios en la fuente antes de ir.',
    source: 'https://turismo.buenosaires.gob.ar/es/gastronomico/el-gato-negro-don-victoriano',
  },
  'los-maestros': {
    about: 'Es una pizzería de Barrio Norte y Recoleta que abrió en 1941 y mantiene el espíritu de las pizzerías clásicas de barrio, con elaboración propia y variedad de pizzas al molde y a la piedra. En 2026 entró en la lista de pizzerías emblemáticas de Buenos Aires.',
    tip: 'Tiene dos locales, uno sobre Paraná y otro sobre Uriburu: confirmá cuál te queda más cómodo, y sus días y horarios, en la fuente antes de ir.',
    source: 'https://www.canal26.com/turismo/2026/05/27/las-10-pizzerias-que-entraron-al-salon-de-la-fama-porteno-historia-barrio-por-barrio-direcciones-y-precios-guia-para-ir-ya/',
  },
  'olivera-parque-avellaneda': {
    about: 'Es un bodegón de Parque Avellaneda sobre la avenida Olivera, en un local que desde 1943 fue café de barrio y reabrió en 2022 con mesas de madera. Sirve empanadas fritas, pastas, platos de olla y carnes a la parrilla, y en el subsuelo tiene un bar oculto de estética años cincuenta.',
    tip: 'Los jueves y viernes hay tango en vivo: confirmá en la fuente días y horarios antes de ir, y de paso mirá cerca el Parque Avellaneda.',
    source: 'https://www.canal26.com/turismo/2026/01/28/el-bodegon-que-tiene-un-bar-oculto-en-el-subsuelo-y-combina-historia-tradicion-y-barrio-donde-queda-y-cual-es-su-menu/',
  },
  'yiyo-el-zeneize': {
    about: 'Fundado en 1921 como almacén de ramos generales, hoy lo atiende la familia del fundador, un genovés, y conserva estanterías de madera, botellas de aperitivos antiguos y latas de colección. Se come tortilla de papa, milanesas, guisos, pastas caseras y degustaciones de fiambres y quesos.',
    tip: 'Pedí la degustación de fiambres y quesos para compartir. Confirmá días de apertura en la fuente: no abre todos los días.',
    source: 'https://www.c5n.com/lifestyle/el-bodegon-buenos-aires-barato-que-tiene-empanadas-sandwiches-milanesa-y-chorizos-criollos-n229479',
  },
  'puchero-villa-luro': {
    about: 'Es una cantina familiar de cocina porteña en la esquina de Rivadavia frente a la plaza Ejército de los Andes, abierta desde 2024. La carta mezcla puchero, paella, pastas y milanesas abundantes, y en el primer piso tiene una cava para catas guiadas.',
    tip: 'Es de los lugares para ir en grupo y compartir platos. Reservá y confirmá en la fuente qué días abre.',
    source: 'https://www.infogastronomica.com.ar/en-villa-luro-un-nuevo-restaurante-con-alma-de-bodegon-para-comer-desde-un-buen-puchero-hasta-milanesa/',
  },
  'heladeria-sandro': {
    about: 'Es una heladería clásica de Versalles, sobre la avenida Arregui, con más de cincuenta años en el barrio y un local de helados y café. Los vecinos la consideran un emblema, y queda a pocas cuadras de la casa de Esperando la carroza.',
    tip: 'Combinala con el circuito de Versalles: Roncesvalles y Acacia Negra quedan cerca. Confirmá días de apertura en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/que-hacer-en-versalles-roncesvalles-acacia-negra-sandro-helados-glorieta-de-versalles',
  },
  'gran-pizzeria-jose': {
    about: 'Abrió en 1943 cuando el inmigrante italiano José Pipián compró parte del local, y sus hijos lo ampliaron hasta formar el gran salón actual en la avenida San Martín. Se destaca por la fugazzeta con jamón, la pizza de masa media con mucho queso y la cerveza tirada bien fría.',
    tip: 'Probá la fugazzeta con jamón, que es la especialidad de la casa. Confirmá horarios en la fuente: suele abrir en dos turnos.',
    source: 'https://turismo.buenosaires.gob.ar/es/gastronomico/gran-pizzer%C3%ADa-jos%C3%A9',
  },
  'el-cedron': {
    about: 'Es una esquina histórica de Mataderos: en 1908 fue el bodegón La Primera Curva y en 1935 Manuel Cedrón le dio el nombre actual. Conserva azulejos y mesas de época, y la pizza de verdura con salsa blanca, la fugazzeta rellena y el fainá la hicieron famosa.',
    tip: 'Combinalo con la Feria de Mataderos, que funciona los domingos, a unas cuadras. Confirmá días de apertura en la fuente.',
    source: 'https://www.canal26.com/historia/2025/12/05/la-joya-de-mataderos-la-pizzeria-de-90-anos-que-es-emblema-del-barrio-y-se-destaca-por-un-curioso-sabor/',
  },
  'cafe-de-la-u': {
    about: 'Funciona desde 1986 en la esquina de Triunvirato y Roosevelt, frente a la estación Villa Urquiza del Ferrocarril Mitre. La U del nombre homenajea al barrio. Se renovó en 2018 y hoy combina café de barrio con cocina casera: bife de chorizo, ñoquis, crepe de espinaca y flan casero.',
    tip: 'Se llega en tren Mitre hasta la estación Villa Urquiza, que está enfrente. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/caf%C3%A9-de-la-u?page=1',
  },
  malasangre: {
    about: 'Es un vermubar de la avenida Crámer que elabora sus propios vermuts, con cinco etiquetas, y los sirve solos, con soda o en coctelería de autor, junto a una carta de tapas. Time Out lo pone primero en su lista de vermuterías de Buenos Aires y suele sumar jazz en vivo y noches temáticas.',
    tip: 'Si te gusta el vermut, mirá en sus redes la programación de música y degustaciones antes de ir. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/mejores-vermut-buenos-aires-los-galgos-la-fuerza-sifon-vecinda',
  },
  'bar-don-juan': {
    about: 'Abrió en 1920 en la esquina de Camarones y Condarco y estuvo cerca de cerrar durante la pandemia. Una nueva generación lo reabrió como café de barrio con vermut propio, tapas caseras y una tortilla de papas que las guías destacan. Está reconocido como Bar Notable de la Ciudad.',
    tip: 'Combinalo con El Tokio, a unas cuadras, para una vuelta de bares por Villa Santa Rita. Confirmá días y horarios en la fuente.',
    source: 'https://www.canal26.com/turismo/2026/12/05/abrio-en-1920-cerro-durante-la-pandemia-y-renacio-en-2021-hoy-es-un-bodegon-de-caba-que-conserva-su-cafetera-centenaria-y-una-antigua-heladera-siam/',
  },
  'a-raja-cincha': {
    about: 'Es una parrilla y bodegón de barrio con porciones abundantes: parrilladas, pastas caseras, pizzas y minutas, con platos como el matambre a la pizza y las costillas con papas. Tiene dos locales, este sobre Cuenca y otro sobre Álvarez Jonte, y aparece en notas de 2023, 2024 y 2025.',
    tip: 'Queda en el límite de Villa Santa Rita con Villa del Parque. Confirmá días, horarios y qué local te queda más cerca en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/villa-santa-rita-barrio-buenos-aires-el-tokio-bar-don-juan-a-raja-cincha',
  },
  'bar-aleman': {
    about: 'Es un bodegón de Villa Devoto con más de un siglo de historia y raíces alemanas: nació como cervecería y hoy sirve cocina de bodegón con milanesas enormes, sorrentinos y platos como el goulash. Es un clásico del barrio, con porciones abundantes y salón de mozos de oficio.',
    tip: 'Sobre la avenida San Martín: combinalo con una vuelta por la Plaza Arenales o el Café de García. Confirmá días y horarios en la fuente.',
    source: 'https://www.canal26.com/general/2025/11/02/el-bodegon-de-villa-devoto-que-mantiene-viva-la-gastronomia-alemana-con-recetas-autenticas-y-porciones-abundantes/',
  },
  anasagasti: {
    about: 'Funciona desde 2016 en una casona de estilo Tudor de tres pisos sobre el pasaje Anasagasti, a metros de Santa Fe, y casi no tiene cartel: hay que tocar el timbre. En planta baja está la barra de coctelería, con clásicos y tragos de autor, y arriba el restaurante.',
    tip: 'Entrá por el pasaje y buscá el timbre; sirve reservar por sus redes. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/en/otros-establecimientos/anasagasti',
  },
  'sifon-soderia': {
    about: 'Abrió alrededor de 2019 en una antigua casona de Chacarita con patio y barra circular. Pone al sifón de soda como protagonista: vermut con soda, tinto de verano y cócteles preparados con soda, junto a platitos para compartir. Time Out lo incluye entre las vermuterías de la ciudad.',
    tip: 'Es parte del polo gastronómico de Jorge Newbery: combinalo con otros bares de la zona. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/mejores-vermut-buenos-aires-los-galgos-la-fuerza-sifon-vecinda',
  },
  'la-capitana': {
    about: 'Es un bodegón y vermutería de Almagro ambientado en las décadas del 40 y 50, con homenaje a Eva Perón y al primer peronismo. La carta tiene clásicos porteños con foco en carnes y cocciones en horno de barro, además de vermut, tablita vermutera y cócteles de la casa.',
    tip: 'Reservá si vas de noche y fin de semana: suele llenarse. Confirmá días y horarios en la fuente.',
    source: 'https://www.c5n.com/lifestyle/vermut-al-aire-libre-y-platos-historia-el-corazon-almagro-n227165',
  },
  'reserva-lago-lugano': {
    about: 'Es una reserva ecológica protegida de 36 hectáreas, en el límite entre Villa Soldati y el Riachuelo, sobre el terreno de un antiguo vertedero clandestino que se recuperó. Tiene senderos y miradores, más de 150 especies de aves, algunas migratorias, y funciona también como centro de educación ambiental.',
    tip: 'Es un paseo de naturaleza al aire libre: llevá agua, calzado cómodo y repelente. Confirmá días y horarios de apertura en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/reserva-ecologica-lago-lugano',
  },
  'club-comunicaciones': {
    about: 'El Club Comunicaciones, en Agronomía, tiene un parque acuático que en la temporada 2026/2027 sigue abierto a no socios: según su sitio oficial, quien no es socio paga la entrada al natatorio y también la entrada al club.',
    tip: 'Al 11/12/2026 su sitio decía "próximamente nueva temporada": confirmá la fecha de apertura y los valores diarios en la página del parque acuático antes de ir. Hay boletería digital.',
    source: 'https://www.clubcomunicaciones.com.ar/pileta/',
  },
  'la-quemita-huracan': {
    about: 'La Quemita es el campo de deportes del Club Atlético Huracán, en Villa Soldati: tiene dos piletas de natación, mesas, parrillas y quinchos. La temporada de verano 2026/27 va del 8 de diciembre al 28 de febrero y, según el club, el sistema de ingreso contempla a socios y a no socios con DNI.',
    tip: 'Se entra con reconocimiento facial: bajá la aplicación del club con anticipación y llevá el DNI. La pileta cierra el 24 y el 25 de diciembre, el 31 de diciembre y el 1 de enero. Confirmá horarios y tarifa de no socios en la fuente.',
    source: 'https://cahuracan.com/noticias/temporada-de-verano-2026-27-en-la-quemita',
  },
  'ferro-pileta': {
    about: 'Ferro Carril Oeste abrió la temporada de pileta 2026/27 en su sede de Caballito (Av. Avellaneda 1240) y en Pontevedra. El club publicó valores de bono diario para socios y para invitados, y los bonos diarios solo se venden los fines de semana y feriados.',
    tip: 'En Caballito el club habla de "invitados" y no aclara si hace falta ir con un socio: confirmalo con la oficina de socios antes de ir. En la sede de Pontevedra, la misma publicación tiene una categoría específica de "no socios". Confirmá fechas y valores en la fuente.',
    source: 'https://www.ferrocarriloeste.org.ar/natacion/disfruta-la-pileta-en-ferro-ya-esta-en-marcha-la-temporada-2026-27/',
  },
  'hacoaj-tigre-maliar': {
    about: 'El Club Náutico Hacoaj tiene su sede de Tigre Maliar, en el partido de Tigre, con pileta para la temporada de verano 2026/27. Quien no es socio entra a la pileta como invitado de un socio con carnet de pileta vigente, con la promoción "Amigos a la pile" para jóvenes de 12 a 17 y de 18 a 30 años.',
    tip: 'Para ir sin ser socio hace falta un socio anfitrión con carnet de pileta de Tigre Maliar; los menores necesitan autorización de un adulto responsable. Queda en Tigre, así que se combina con un día de Delta. Confirmá condiciones en la fuente.',
    source: 'https://hacoaj.org.ar/amigos-a-la-pile/',
  },
  'club-lanus-pileta': {
    about: 'El polideportivo del Club Atlético Lanús, en Ramón Cabrero 2007 y Héctor Guidi, abrió su temporada de pileta 2026/27 el 5 de diciembre. El club publicó tarifa para invitados no socios todos los días de la semana, más la entrada general al complejo, y alquila sombrillas y sillas dentro del predio.',
    tip: 'El club cierra la pileta el 25 de diciembre y el 1 de enero. Cada socio puede traer un invitado con descuento: confirmá en la fuente si un no socio puede entrar solo.',
    source: 'https://clublanus.com/temporada-de-pileta-2026-27-valores-y-cuando-comienza/',
  },
  'bien-etre-cafe': {
    about: 'Está en una calle tranquila de Villa del Parque, en Simbrón 3323, lejos del ruido de las avenidas. Sirve café de especialidad con distintos métodos de extracción, pastelería artesanal con opciones sin TACC y platos de brunch, en un patio con plantas donde también reciben mascotas.',
    tip: 'Si el día acompaña, pedí mesa en el patio. Confirmá días y horarios en su Instagram antes de ir.',
    source: 'https://www.canal26.com/turismo/2026/02/17/un-rincon-escondido-en-villa-del-parque-cafe-de-especialidad-mesas-al-aire-libre-y-espacio-pet-friendly/',
  },
  'oss-kaffe-devoto': {
    about: 'Ӧss Kaffe nació en un garaje de 18 metros cuadrados en Belgrano y hoy tiene cafeterías en varios barrios, entre ellas esta de Villa Devoto, en la avenida Lincoln. Sirve los mismos cafés trazables que vende en grano o molidos, y Time Out la ubicó primera en su lista de cafeterías de especialidad.',
    tip: 'Si te gusta lo que tomás, llevate un paquete en grano o molido según cómo lo prepares en casa. Confirmá horarios en la fuente.',
    source: 'https://osskaffe.com/visitanos/',
  },
  'boreal-cafe-devoto': {
    about: 'Boreal Café funciona en Asunción 4011, en Villa Devoto, y se presenta como café de especialidad y pastelería, con café de la tostaduría Boreal Roasters. Time Out lo incluyó entre las cafeterías para tomar café frío en verano; tiene otra sede en Villa Urquiza.',
    tip: 'En verano probá alguna preparación fría. Los horarios cambian entre semana y fin de semana: confirmalos en su Instagram.',
    source: 'https://www.timeout.com/es/buenos-aires/cafeterias-cafe-frio-verano-meme-jisu-jauria-boreal-jaramillo',
  },
  'korto-cafe': {
    about: 'Korto Café está en Pareja 4089, en Villa Devoto, en el local que era el kiosco Martina de la Plaza Arenales y reabrió como cafetería de especialidad en 2021. Ofrece espresso, latte y cappuccino, además de budines, brownies y tostados, y acepta mascotas.',
    tip: 'Combinalo con una vuelta por la Plaza Arenales. Confirmá días y horarios en su Instagram antes de ir.',
    source: 'https://www.cronista.com/clase/gourmet/dia-del-espresso-el-historico-kiosco-de-almagro-que-se-convirtio-en-el-mejor-cafe-de-especialidad-de-la-zona',
  },
  'uga-coffee-house': {
    about: 'Ugá Coffee House está en la avenida Ángel Gallardo 816, en Caballito, a pocas cuadras del Parque Centenario y de la estación Ángel Gallardo de la línea B. Combina café de especialidad con tortas y pastelería casera, y es un punto de encuentro para meriendas y cumpleaños.',
    tip: 'Pedí una torta casera con un café frío o un flat white. Confirmá días y horarios en su Instagram.',
    source: 'https://www.canal26.com/turismo/2026/02/28/el-rincon-dulce-de-caballito-con-cafe-de-especialidad-y-tortas-elaboradas-por-sus-propios-duenos-porciones-generosas-y-sabores-que-conquistan/',
  },
  'tueste-cafe': {
    about: 'Tueste está en Doblas 690, en Caballito, y se define como el café de especialidad del barrio. Es un local compacto con mesas cómodas, bueno para estudiar o trabajar, con una panadería que vale la visita y tortas que se pueden encargar para llevar. Aceptan mascotas.',
    tip: 'Si te gusta su panadería, encargá una torta para llevar. Confirmá horarios en su Instagram.',
    source: 'https://www.timeout.com/es/buenos-aires/cafe-de-especialidad-cafeterias-trabajar-estudiar-mucho-surry-hills-hobby',
  },
  'artifice-cafe': {
    about: 'Artífice Café está en Godoy Cruz 1369, en Villa Crespo, y Time Out lo sumó en febrero de 2026 a su lista de cafés de especialidad nuevos. Tiene un espacio minimalista de diseño cuidado y una barra con café de filtro, espresso y matcha.',
    tip: 'Pedí un filtrado para probar el café de origen. Confirmá días y horarios en su Instagram.',
    source: 'https://www.timeout.com/es/buenos-aires/nuevos-cafes-de-especialidad-solileb-tegui-zulu-haus',
  },
  'cobre-cafe-villa-crespo': {
    about: 'Cobre Café tiene dos locales, uno en Acevedo 727, en Villa Crespo, y otro en Gorriti 5070, en Palermo. Time Out lo incluyó en su selección de cafeterías de especialidad y de café frío para el verano, y mantiene su perfil activo con novedades.',
    tip: 'Probá alguna bebida fría si hace calor. Confirmá días y horarios en su Instagram o en cobrecafe.com.',
    source: 'https://www.timeout.com/es/buenos-aires/cafeterias-cafe-frio-verano-meme-jisu-jauria-boreal-jaramillo',
  },
  'la-filial-cafe': {
    about: 'La Filial Café está en Olaya 1023, en Caballito, y se presenta como café de especialidad con comida y vinos. Time Out lo incluyó entre los mejores cafés de especialidad para llevarse el café, y mantiene su Instagram activo con novedades.',
    tip: 'Si vas con apuro, pedí el café para llevar. Los martes figura cerrado en su Instagram, pero confirmá días y horarios ahí.',
    source: 'https://www.timeout.com/es/buenos-aires/mejores-cafes-de-especialidad-hacer-take-away-la-filial-juani-cafe-zarpado',
  },
  'raiz-cafe': {
    about: 'Raíz está en Aguirre 1015, en Villa Crespo, y se presenta como café de especialidad abierto todos los días. Time Out lo incluyó entre los cafés de especialidad para trabajar o estudiar, y su Instagram sigue activo con publicaciones recientes.',
    tip: 'Es buena opción para llevar la compu un rato. Confirmá días y horarios en su Instagram.',
    source: 'https://www.timeout.com/es/buenos-aires/cafe-de-especialidad-cafeterias-trabajar-estudiar-mucho-surry-hills-hobby',
  },
  'altar-cafe-caballito': {
    about: 'Altar Café, el café del colegio Presencia, tiene un local en Beauchef 834, en Caballito, según su Instagram, y otro en Villa Devoto. Time Out lo incluyó en agosto de 2026 en su lista de cafés que son un plan en la ciudad.',
    tip: 'Confirmá en su Instagram qué local te queda mejor y los días de apertura antes de ir.',
    source: 'https://www.timeout.com/es/buenos-aires/cafes-que-son-un-plan-en-buenos-aires',
  },
  'jaramillo-cafe': {
    about: 'Jaramillo Café se presenta como cafetería de especialidad con almuerzos y tiene dos sedes: una en Manuel Ugarte 2799 y otra en 11 de Septiembre 3700, en Núñez. Time Out la incluyó en su selección de cafés fríos para el verano.',
    tip: 'Probá alguna preparación fría si hace calor. Confirmá días y horarios en su Instagram.',
    source: 'https://www.timeout.com/es/buenos-aires/cafeterias-cafe-frio-verano-meme-jisu-jauria-boreal-jaramillo',
  },
  'kissaten-tostador': {
    about: 'Kissaten Tostador funciona en Arroyo 826, en Retiro, con una propuesta de café de especialidad de inspiración japonesa: seleccionan y tuestan cada origen y sirven filtrados para tomar ahí o llevar. Su Instagram sigue activo con posteos de diciembre.',
    tip: 'Pedí un filtrado y preguntá por el origen del día. Confirmá días y horarios en su Instagram.',
    source: 'https://www.iprofesional.com/guia/368821-10-mejores-lugares-de-cafe-de-especialidad-en-buenos-aires',
  },
  'tres-cafe-colegiales': {
    about: 'Tres es un café de especialidad de Colegiales, en Teodoro García 2806, que aparece en las selecciones de Time Out e iProfesional. Su Instagram, con posteos del 10 de diciembre, ofrece pedidos para retirar y avisa que abre todos los días.',
    tip: 'Podés pedir para retirar desde su Instagram. Confirmá días y horarios ahí antes de ir.',
    source: 'https://www.timeout.com/es/buenos-aires/mejores-cafeterias-de-especialidad',
  },
  'nosso-floresta': {
    about: 'NoSSo es un bodegón de Floresta, en Candelaria 290, de comida casera y porciones abundantes. Lo más pedido son los chinchulines al limón y la milanesa de entraña de unos 50 centímetros, pensada para compartir entre varios. Tiene otra sede, NoSSo Parrilla, en Mataderos.',
    tip: 'Pedí los platos al centro y andá en grupo: la milanesa de entraña rinde para varios. Confirmá días, horarios y reservas en la fuente.',
    source: 'https://www.canal26.com/turismo/2026/05/24/de-floresta-a-mataderos-el-bodegon-que-conquisto-buenos-aires-con-su-milanesa-gigante-y-chinchulines-al-limon/',
  },
  'mondongo-y-coliflor': {
    about: 'Mondongo & Coliflor funciona desde fines de 2022 en Del Barco Centenera 1698, en Parque Chacabuco, en una esquina donde ya hubo otros bodegones. Conserva la arquitectura antigua y su carta junta guiso de mondongo, empanadas de carne cortada a cuchillo, milanesas XL, pastas caseras y parrilla.',
    tip: 'Tiene doble vereda para sentarse afuera cuando el clima acompaña, y la coliflor gratinada es el símbolo de la casa. Confirmá días y horarios en la fuente.',
    source: 'https://www.ambito.com/lifestyle/mondongo-coliflor-una-propuesta-bodegonera-platos-abundantes-precios-accesibles-n6056515',
  },
  'turf-parrilla-boedo': {
    about: 'Turf Parrilla queda en Inclán 3802, en Boedo, y según una nota del Cronista abrió en 1995. Es una parrilla de barrio con aire de bodegón: sirve cortes a la parrilla, pastas caseras, milanesas gigantes y la Fonduita, una cabutiá rellena de queso y crema con milanesa y achuras de cerdo.',
    tip: 'Las porciones son grandes: conviene ir en grupo y compartir varios platos. Confirmá días, horarios y reservas en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/parrillitas-barrio-asado-carne',
  },
  'la-casa-blanca-de-habana': {
    about: 'La Casa Blanca de Habana está en la esquina de Nazca 4301 y Habana, en Villa Pueyrredón. Fue una pizzería muy popular en los años 90 y reabrió en septiembre de 2024: cocina pizzas a leña con masa madre de harina napolitana y fermentación de dos días, y también hace empanadas de estilo armenio.',
    tip: 'Es una esquina de barrio, ideal para una cena tranquila lejos del circuito de Palermo. Confirmá días y horarios en la fuente, que pueden cambiar.',
    source: 'https://www.infogastronomica.com.ar/en-villa-pueyrredon-5-restaurantes-imperdibles-y-para-todo-presupuesto-en-un-barrio-con-cada-vez-mas-y-mejores-propuestas-gastronomicas/',
  },
  'parrilla-don-jorge': {
    about: 'Parrilla Don Jorge ocupa la esquina de Villarroel 1201 y Darwin, en Villa Crespo, y la eligen Time Out y el Cronista como parrilla de barrio. Sirve bife de chorizo, bondiola, tira de asado, provoleta y achuras como mollejas y morcilla, con guarniciones y postres caseros.',
    tip: 'Es una parrilla de barrio sencilla y concurrida: conviene ir con tiempo y compartir las achuras. Confirmá días, horarios y reservas en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/parrillitas-barrio-asado-carne',
  },
  'fantasy-skate': {
    about: 'Fantasy Skate es una pista de patinaje sobre hielo techada en José Pedro Varela 4650, en Villa Devoto, que se presenta como la más grande de Sudamérica. Ofrece patinaje recreativo libre, clases de patinaje artístico y de hockey sobre hielo, curling, torneos, cumpleaños y gastronomía en el mismo predio.',
    tip: 'Es un plan bajo techo para los días de calor o de lluvia. Llevá medias gruesas y confirmá turnos, reservas y horarios en el sitio oficial.',
    source: 'https://www.fantasyskate.com.ar',
  },
  'la-pulperia-del-cotorro': {
    about: 'Funciona en Pepirí 320, en un local que fue establo a principios del 1900 y después fábrica, y que hoy está lleno de objetos antiguos que aportaron vecinos y clientes. Abrió en 2011 y se hizo conocido por sus porciones abundantes, como la milanesa «Endemoniada» y «El nido del cotorro», y por el pizarrón de la entrada con una frase nueva cada día.',
    tip: 'Queda a pocas cuadras del Parque de los Patricios: sirve para ir en grupo y pedir para compartir. Confirmá días, horarios y si conviene reservar en la fuente.',
    source: 'https://www.c5n.com/lifestyle/el-bodegon-barato-buenos-aires-que-vende-una-milanesa-endemoniada-n196387',
  },
  'il-ombu': {
    about: 'Il Ombú es una trattoria italiana de estética de bodegón sobre Patagones 2976, en Parque Patricios. Según una nota de La Nación, abrió en 2020 y su fuerte son las pastas y los risottos; en la entrada hay una foto de Perón y Balbín, y lo eligen vecinos, hinchas y figuras del fútbol y la música.',
    tip: 'Queda a pocos pasos de El Globito y cerca de la cancha de Huracán, así que se puede armar una vuelta por los clásicos del barrio. Confirmá días, horarios y reserva en la fuente.',
    source: 'https://www.lanacion.com.ar/sabado/lo-visitan-tinelli-y-calamaro-el-neobodegon-de-parque-patricios-que-eligen-los-famosos-nid10022025/',
  },
  'bar-el-progreso': {
    about: 'Bar El Progreso ocupa la esquina de Montes de Oca y California, en un edificio de 1911, y es lugar de encuentro de Barracas desde 1942. Conserva mesas y barra de madera, piso damero, fotos antiguas del barrio y objetos como molinillos de café, una balanza y sifones. Es Bar Notable de la Ciudad y aparece en películas como «Puán».',
    tip: 'Es un bar de barrio para un café o una charla tranquila; a veces tiene shows y exposiciones. Confirmá días y horarios en la fuente antes de ir.',
    source: 'https://turismo.buenosaires.gob.ar/es/gastronomico/confiter%C3%ADa-el-progreso',
  },
  'la-farmacia-flores': {
    about: 'La Farmacia funciona en la esquina de Directorio y Rivera Indarte, donde desde 1910 y por décadas estuvo la farmacia Santa Elena, y es el primer Bar Notable de Flores. Conserva las vitrinas y estanterías de madera de la botica y el piso de mosaico, y en la carta hay picadas, panqueques y fondue.',
    tip: 'Está a pocas cuadras de la Plaza Pueyrredón, la de Flores. A veces hay shows en vivo, algunos con reserva: confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/la-farmacia-bar-caf%C3%A9',
  },
  'ahora-buenos-aires': {
    about: 'Ahora es un restaurante de Coghlan, en Ñuñez 3802, que abrió a fines de 2023 de la mano de cuatro amigos. Propone comfort food casero y abundante, con la milanesa de ojo de bife con conchiglie como plato insignia, y un ambiente con música, discos y libros. Time Out lo recomienda en su guía del barrio de febrero de 2026.',
    tip: 'Tiene patio y también opciones vegetarianas y veganas. Confirmá días, horarios y si conviene reservar en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/que-hacer-coghlan-barrio-estacion-restaurantes-plazas-centros-culturales-museos',
  },
  'la-pipeta': {
    about: 'La Pipeta funciona en San Martín 498, en pleno microcentro, y Time Out la incluye entre los bodegones porteños para comer abundante. Según esa guía, nació en 1961, así que tiene más de seis décadas de oficio. Es una casa pensada para el almuerzo de la zona.',
    tip: 'Combinala con una caminata por la peatonal San Martín o por Plaza de Mayo, a pocas cuadras. Confirmá días y horarios en la fuente.',
    source: 'https://www.iprofesional.com/recreo/446966-uno-por-uno-los-10-mejores-bodegones-de-buenos-aires',
  },
  'restaurante-norte': {
    about: 'Restaurante Norte está en Arenales 2600, en Recoleta, y fue fundado en 1975. Time Out lo cuenta entre los bodegones de la ciudad por su cocina casera y de porciones generosas. Es un lugar de barrio, con clientela fiel y carta de platos clásicos de la gastronomía porteña.',
    tip: 'Queda cerca de la Plaza Vicente López y del Museo Nacional de Bellas Artes, ideal para un almuerzo antes o después. Confirmá días y horarios en la fuente.',
    source: 'https://www.canal26.com/turismo/2026/12/04/tiene-mas-de-50-anos-llego-a-ofrecer-26-salsas-para-pastas-y-tiene-su-menu-pintado-a-mano-el-historico-bodegon-de-caba/',
  },
  'el-aleman-devoto': {
    about: 'El Alemán está en la Avenida San Martín 5992, en Villa Devoto. Time Out lo destaca como un bodegón centenario: la guía cuenta que celebra 116 años de historia, lo que lo ubica entre los locales gastronómicos más antiguos del barrio. Es una casa de comida tradicional.',
    tip: 'Villa Devoto es de los barrios más lindos para caminar: pasá por la Plaza Arenales, que ya está en la guía, antes o después de comer. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/bodegones-mejores-propuestas-para-comer-rico-y-barato',
  },
  'montanese': {
    about: 'Montañeses funciona dentro del Club Montañeses, en Avenida Jorge Newbery 2818, en Colegiales. Time Out señala que el club tiene más de 100 años de historia y lo incluye entre los bodegones para comer rico. Es una cocina de club social, abierta a quienes quieran comer ahí.',
    tip: 'Combinalo con una vuelta por Colegiales y su circuito de bares, a pocas cuadras. Confirmá días y horarios en la fuente.',
    source: 'https://noticias.perfil.com/noticias/costumbres/circuito-gourmet-los-mejores-restaurantes-en-clubes.phtml',
  },
  'mamuschka': {
    about: 'Mamuschka tiene local en Honduras 4658, en Palermo, y otro en Vicente López 2050, en Recoleta. Time Out la presenta como pionera del bean to bar en Argentina: es decir que elabora su chocolate desde el grano de cacao y lo lleva también a la heladería. Es una parada distinta para quien busca helado de autor y chocolatería artesanal.',
    tip: 'Palermo Soho queda a pocas cuadras: va bien como postre de una caminata por Plaza Serrano. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/comer-y-beber/mejores-heladerias',
  },
  'tino-helados': {
    about: 'Tino queda en Díaz Vélez 4520, en el límite de Almagro con Caballito. Abrió en 1965 y, según Time Out, elabora sus helados sin conservantes ni colorantes. Es una heladería de barrio de las que atraviesan generaciones, de elaboración artesanal.',
    tip: 'Va bien después de caminar por el Parque Centenario, a unas cuadras. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/comer-y-beber/mejores-heladerias',
  },
  'el-ciervo-helados': {
    about: 'El Ciervo está en Albariño 115, en Villa Luro. Time Out cuenta que la fundó Francisco Maccarrone, un heladero formado en Italia, y la incluye en su lista de heladerías porteñas que respetan lo artesanal. Es un lugar de barrio, al oeste, lejos del circuito turístico, de elaboración artesanal.',
    tip: 'Villa Luro tiene pocas opciones en la guía: combinalo con una vuelta por el Bodegón de Villa Luro, que ya está en la lista. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/comer-y-beber/mejores-heladerias',
  },
  'podio-almagro': {
    about: 'Podio tiene un local en Avenida Rivadavia 3778, en Almagro, y otro en Austria 2289, en Recoleta. Time Out la destaca por trabajar con frutas frescas e ingredientes naturales en sus helados. Es una opción de cadena chica porteña, con helados a base de fruta fresca.',
    tip: 'El local de Almagro queda sobre Rivadavia, cerca de Las Violetas, que ya está en la guía. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/comer-y-beber/mejores-heladerias',
  },
  'finde-helados': {
    about: 'Finde tiene dos locales: Ravignani 1949, en Palermo, y Capitán General Ramón Freire 1424, en Colegiales. Time Out cuenta que nació durante la pandemia y la incluye entre las heladerías porteñas de elaboración artesanal. Representa la camada más nueva de heladerías, con propuesta de sabores de autor.',
    tip: 'Si vas al local de Palermo, podés seguir caminando por el barrio y sumar un café de especialidad. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/comer-y-beber/mejores-heladerias',
  },
  'la-flor-de-almagro': {
    about: 'La Flor de Almagro está en Estado de Israel 4727, en el límite de Almagro con Villa Crespo. Abrió en 1933, la fundó Salvador Di Lieto y hoy la lleva su nieto, Salvador Palazzo, según el proyecto de la Legislatura porteña que la declaró de interés cultural; Time Out la suma entre las heladerías artesanales de la ciudad. Es una heladería con casi un siglo de historia, de las que atraviesan generaciones.',
    tip: 'Queda cerca del Mercado de Pulgas y del Abasto, así que se puede sumar a una tarde por el barrio. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/comer-y-beber/mejores-heladerias',
  },
  'gruta-helados': {
    about: 'Gruta está en Mariscal Sucre 2356, en Belgrano, y es un emprendimiento familiar desde 1977. Según Time Out, ofrece unos 50 sabores y la mitad son cremas clásicas como kinotos al whisky, nocciola y café. Sus sambayones tienen fama mundial y cada día preparan almendras caramelizadas a la antigua, con poca azúcar, en cucharón de cobre hasta que quedan crocantes.',
    tip: 'Está a pocas cuadras de las Barrancas de Belgrano y de Plaza Belgrano. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/comer-y-beber/mejores-heladerias',
  },
  'cadore-villa-del-parque': {
    about: 'Esta Cadore queda en Cuenca 2977, en Villa del Parque. Time Out aclara que no es sucursal de la Cadore de la Avenida Corrientes, que ya está en la guía: es otra heladería, con su propia historia de barrio. La incluye entre las heladerías porteñas de elaboración artesanal.',
    tip: 'Villa del Parque es una zona con pocas opciones en la guía: sumala a una tarde por el barrio. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/comer-y-beber/mejores-heladerias',
  },
  'obrador-florida': {
    about: 'Obrador Florida está en Soler 5063, en Palermo, y nació como un proyecto de jóvenes heladeros con espíritu experimental. Según Time Out, trabaja en lotes pequeños con materias primas de estación, así que los sabores cambian con la temporada, con propuestas como dulce de leche perfumado y queso con membrillo. Además elabora golosinas caseras, desde gomitas hasta chocolates.',
    tip: 'Queda cerca de Plaza Italia y del Jardín Botánico, que ya están en la guía. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/comer-y-beber/mejores-heladerias',
  },
  'cimino-r': {
    about: 'Cimino R está en Rómulo Naón 2186, en Villa Urquiza. Time Out cuenta que su fundadora, Belén Cimino, se formó en Bolonia, y por eso la heladería trae la técnica italiana a un barrio del noroeste porteño. Es una propuesta de helado de autor, para quien quiere salir del circuito de siempre.',
    tip: 'Villa Urquiza tiene su propia vida de bares: sumalo a una caminata por la zona de Plaza Echeverría. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/comer-y-beber/mejores-heladerias',
  },
  'don-antonio-helados': {
    about: 'Don Antonio está en Avenida Emilio Castro 7298, en Mataderos. Time Out cuenta que su caramelo salado obtuvo una medalla como Mejor Helado de Latinoamérica. Es una heladería de barrio, al oeste de la ciudad, con propuesta artesanal que vale el viaje si estás por la zona de la Feria.',
    tip: 'Va muy bien junto a la Feria de Mataderos, que ya está en la guía; confirmá si abre en los días de feria. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/comer-y-beber/mejores-heladerias',
  },
  'buffala': {
    about: 'Búffala está en Avenida Pueyrredón 2100, en Recoleta. Time Out la destaca porque muchas de sus cremas se elaboran con leche de búfala, lo que la distingue de la heladería tradicional. Es una opción de autor en una zona de mucho tránsito, a pasos de la Facultad de Medicina y del Cementerio.',
    tip: 'Queda cerca del Cementerio de la Recoleta y del Centro Cultural Recoleta, ya en la guía. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/comer-y-beber/mejores-heladerias',
  },
  'san-remo-helados': {
    about: 'San Remo está en Avenida Sáenz 1116, en Nueva Pompeya. Según Time Out, se fundó en 1964 y trabaja con tubos de helado Pozzeto, un sistema que hoy casi no se ve. Es una heladería de barrio, de las más tradicionales del sur de la ciudad, de elaboración artesanal.',
    tip: 'Pompeya es el barrio del tango: sumalo a una visita a la Esquina Homero Manzi, que ya está en la guía. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/comer-y-beber/mejores-heladerias',
  },
  'cochinchina': {
    about: 'Cochinchina está en Armenia 1540, en Palermo, y aparece en la lista de mejores bares de Buenos Aires de Time Out. Es un bar de coctelería de autor, con carta propia y barra como protagonista. Funciona como una de las paradas para salir de noche en Palermo, con trago de autor.',
    tip: 'Está en pleno Palermo Soho: podés combinarlo con una cena en la zona antes de ir. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/bares/mejores-bares',
  },
  'kona-corner': {
    about: 'Kōnā Corner está en Castañeda 1899, en Belgrano. Time Out cuenta que ofrece un omakase de cócteles: una secuencia de siete tragos pensada como una degustación, al estilo de los restaurantes japoneses. Es una propuesta de coctelería de autor más íntima y pensada para quien quiere probar sin elegir.',
    tip: 'También tiene una sala privada de karaoke, ideal para grupos de cinco a diez: se reserva aparte de la mesa.',
    source: 'https://www.timeout.com/es/buenos-aires/bares/mejores-bares',
  },
  'elepeve': {
    about: 'ElePeVe está en Paunero 2880, en Palermo Chico. Time Out lo incluye entre los mejores bares de la ciudad y cuenta que ofrece música en vivo los martes y miércoles. Es una opción de coctelería para salir de noche en una zona más tranquila de Palermo, con propuesta de tragos y espectáculo.',
    tip: 'Chequeá la programación de música en vivo antes de ir, porque cambia por semana. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/bares/mejores-bares',
  },
  'sofa-bar': {
    about: 'Sofá está en Avenida Dorrego 1301, en Chacarita. Time Out lo incluye entre los mejores bares de Buenos Aires y destaca que los bartenders también sirven en las mesas, un trato cercano poco habitual. Los mismos coctelistas abrieron después Secuaz, en Devoto. Es una buena parada para una noche sin apuro.',
    tip: 'Chacarita y Colegiales concentran muchos bares: podés sumar una caminata por la zona. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/bares/mejores-bares',
  },
  'le-club-bacan': {
    about: 'Le Club Bacán funciona en el hotel Casa Lucía, en Arroyo 841, en Retiro. Time Out cuenta que su menú de tragos está inspirado en el tango, el rock y el folklore. Es un bar de hotel con carácter, para tomar algo antes o después de cenar en la zona, con una propuesta de coctelería temática.',
    tip: 'Queda a metros de Florería Atlántico, que ya está en la guía: podés hacer un recorrido de bares por Arroyo. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/bares/mejores-bares',
  },
  'casa-cavia': {
    about: 'Casa Cavia está en Cavia 2985, junto a la Plaza Alemania, en Palermo. Time Out cuenta que la casa fue construida como palacete en 1920 y hoy funciona como bar y restaurante con coctelería de autor. Es un lugar para tomar un trago en una casa con historia.',
    tip: 'Queda cerca del MALBA y del Rosedal, ya en la guía. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/bares/mejores-bares',
  },
  'milion': {
    about: 'Milión está en Paraná 1048, en Recoleta, dentro de una mansión histórica. Time Out cuenta que tiene casi 25 años y lo incluye entre los mejores bares de la ciudad. Es un clásico de la noche porteña: una casona con coctelería.',
    tip: 'Queda cerca de Plaza Vicente López y la Avenida Santa Fe. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/bares/mejores-bares',
  },
  'trade-sky-bar': {
    about: 'Trade Sky Bar funciona en el piso 19 del edificio Comega, en Avenida Corrientes 222, en el centro. Time Out cuenta que está a 88 metros de altura y que tiene tres niveles. Es de las terrazas con mejor vista del microcentro, para tomar algo mirando los techos del centro porteño y el río.',
    tip: 'Conviene reservar, sobre todo en la hora del atardecer y los fines de semana. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/bares/mejores-bares',
  },
  'secuaz': {
    about: 'Secuaz está en Pedro Morán 3782, en Villa Devoto, y lo abrió el dúo de coctelería que está detrás de Sofá. Time Out lo cuenta tanto entre los mejores bares como entre los lugares con espacio al aire libre. Tiene música en vivo y opciones vegetarianas, veganas y sin TACC.',
    tip: 'Villa Devoto tiene pocos bares de autor: va bien para una noche lejos del centro. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/bares/mejores-bares',
  },
  'el-limon': {
    about: 'El Limón está en Castillo 590, en Villa Crespo, en el límite con Chacarita. Time Out lo incluye entre los mejores bares de la ciudad y destaca que sus cócteles usan perfumes en lugar de la guarnición clásica. Es una coctelería de autor con una idea sensorial.',
    tip: 'La zona del Mercado Villa Crespo y de Chacarita queda a pocas cuadras. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/bares/mejores-bares',
  },
  'rey-de-copas': {
    about: 'Rey de Copas está en Gorriti 5176, en Palermo. Time Out cuenta que exhibe más de 100 obras de arte y lo incluye entre los mejores bares de Buenos Aires. Es un bar para tomar un trago entre cuadros, en una zona de bares y restaurantes de Palermo Hollywood.',
    tip: 'Está a pasos de Las Flores y otros locales de Gorriti, ideal para un recorrido. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/bares/mejores-bares',
  },
  'mixtape': {
    about: 'Mixtape está en Roosevelt 1806, en Belgrano, muy cerca del Barrio Chino. Time Out lo presenta como el primer listening bar de Buenos Aires: un lugar pensado para escuchar música con buena calidad de sonido mientras se toma una copa. Es una propuesta para los amantes de la música. Roosevelt 1806, Belgrano.',
    tip: 'Queda cerca del Barrio Chino, que ya está en la guía. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/bares/mejores-bares',
  },
  'boticario': {
    about: 'Boticario está en Honduras 5207, en Palermo. Time Out cuenta que su menú está armado alrededor de los siete pecados capitales, con coctelería de autor temática. Es una opción para una salida de noche en Palermo Soho, con tragos de concepto.',
    tip: 'Podés combinarlo con una cena por las calles de Honduras, muy cerca de Plaza Serrano. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/bares/mejores-bares',
  },
  'verne': {
    about: 'Verne Cocktail Club está en Medrano 1475, en el límite entre Palermo y Almagro. Time Out lo incluye entre los mejores bares de Buenos Aires y destaca que sus cócteles no llevan azúcar agregada. Es una opción de coctelería de autor para una noche cerca de Plaza Italia.',
    tip: 'Queda cerca del Jardín Botánico y de Plaza Italia, que ya están en la guía. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/bares/mejores-bares',
  },
  'brukbar': {
    about: 'Brukbar está en Fray Justo Santa María de Oro 1801, en Palermo. Time Out cuenta que el concepto del bar nació en Noruega y lo incluye entre los mejores bares de la ciudad. Es una coctelería de autor con perfil internacional, en una zona de bares de Palermo Hollywood.',
    tip: 'Está cerca de Plaza Italia y del Jardín Botánico, ya en la guía. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/bares/mejores-bares',
  },
  'pony-line': {
    about: 'Pony Line está dentro del hotel Four Seasons, en Posadas 1086, en Retiro. Time Out lo incluye entre los mejores bares de Buenos Aires. Es un bar de hotel de alto nivel, con coctelería de autor, para tomar algo en un ambiente sofisticado de la zona de la Recoleta.',
    tip: 'El hotel queda a pocas cuadras de la Plaza San Martín, que ya está en la guía. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/bares/mejores-bares',
  },
  'gran-bar-danzon': {
    about: 'Gran Bar Danzón está en Libertad 1161, en Barrio Norte. Time Out lo incluye entre los mejores bares de la ciudad y cuenta que lleva 27 años funcionando. Es un clásico de la noche del centro-norte porteño, con propuesta de cócteles.',
    tip: 'Queda cerca del Teatro Colón y de la Avenida Santa Fe, ya en la guía. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/bares/mejores-bares',
  },
  'punto-mona': {
    about: 'Punto Mona está en Fraga 93, en Chacarita. Time Out lo presenta como el primer sound lounge bar de Buenos Aires: un espacio donde la música y la coctelería se piensan juntas. Es una opción para salir de noche en el circuito de Chacarita, con propuesta sonora cuidada.',
    tip: 'La zona de Chacarita y Villa Crespo tiene muchos bares cerca para seguir la noche. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/bares/mejores-bares',
  },
  'napoles-bar': {
    about: 'Nápoles está en Avenida Caseros 449, en San Telmo. Time Out cuenta que ocupa las antiguas caballerizas de un edificio, y lo incluye entre los mejores bares de la ciudad. Es un bar de coctelería con arquitectura histórica, en la zona del Parque Lezama.',
    tip: 'Queda cerca del Parque Lezama y del Bar Británico, que ya están en la guía. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/bares/mejores-bares',
  },
  'oak-bar': {
    about: 'Oak Bar está en Avenida Alvear 1661, en Recoleta. Time Out cuenta que su ambientación incluye paneles de madera del siglo XVII traídos de un castillo de Normandía. Es un bar de hotel clásico, para tomar un trago en uno de los salones más elegantes de Recoleta.',
    tip: 'Queda en la zona de Alvear, a pocas cuadras del Cementerio de la Recoleta. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/bares/mejores-bares',
  },
  'felicia': {
    about: 'Felicia funciona en el hotel Sofitel, en Posadas 1232, en Retiro. Time Out cuenta que fue diseñado por Mona Gallosi y lo incluye entre los mejores bares de la ciudad. Es un bar de hotel con diseño, para tomar un trago de autor en la zona de Recoleta.',
    tip: 'Está cerca de la Plaza San Martín y de la Avenida Alvear. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/bares/mejores-bares',
  },
  'chabres': {
    about: 'Chabrés está en Marcelo T. de Alvear 554, en Retiro, cerca de la Plaza San Martín. Time Out cuenta que está a cargo de Oscar Chabrés, quien fue barman del hotel Claridge. Es un bar de coctelería clásica, de los que trabajan el trago de oficio .',
    tip: 'Combinalo con una caminata por la Plaza San Martín, que ya está en la guía. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/bares/mejores-bares',
  },
  'lo-de-jesus': {
    about: 'Lo de Jesús está en Gurruchaga 1406, en Palermo. Time Out cuenta que empezó en 1953 como almacén y bodegón español, y que hoy sus carnes maduran entre 15 y 21 días. Es una parrilla clásica, que combina historia de barrio con asado de calidad.',
    tip: 'Queda cerca de la zona de Plaza Serrano, ideal para una caminata antes o después. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/gastronomico/lo-de-jes%C3%BAs',
  },
  'cauce-de-los-fuegos': {
    about: 'Cauce de los Fuegos está en Alicia Moreau de Justo 440, en Puerto Madero. Time Out cuenta que su Asado Emperador es una costilla entera asada durante unas seis horas. Es una parrilla de autor frente a los diques, para quien quiere probar un asado de cocción lenta con vista al puerto.',
    tip: 'Va bien con un paseo por los Diques de Puerto Madero y el Puente de la Mujer, ya en la guía. Confirmá días y horarios en la fuente.',
    source: 'https://www.canal26.com/general/2025/05/07/no-es-don-julio-cuanto-sale-el-ojo-de-bife-en-la-parrilla-de-buenos-aires-recomendada-por-la-guia-michelin/',
  },
  'el-pobre-luis': {
    about: 'El Pobre Luis está en Arribeños 2393, en Belgrano. Time Out cuenta que su parrilla tiene un piso de arena y tierra en lugar de ladrillos refractarios, y que ese piso se renueva cada enero. Es un detalle de oficio que define el estilo de la casa: carne a las brasas, en la zona de Arribeños.',
    tip: 'Queda cerca del Barrio Chino y de las Barrancas de Belgrano, que ya están en la guía. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/gastronomico/el-pobre-luis',
  },
  'corte-comedor': {
    about: 'Corte Comedor está en Olazábal 1391, en Belgrano. Time Out cuenta que tiene carnicería propia y una amplia variedad de chorizos elaborados en la casa. Es una parrilla de barrio con cortes de carnicero, para quien disfruta del asado bien trabajado desde la carne.',
    tip: 'Queda cerca del Barrio Chino y de las Barrancas de Belgrano. Confirmá días y horarios en la fuente.',
    source: 'https://guide.michelin.com/en/ciudad-autonoma-de-buenos-aires/buenos-aires_777009/restaurant/corte-comedor',
  },
  'la-carniceria': {
    about: 'La Carnicería está en Thames 2317, en Palermo. Time Out cuenta que es muy chiquita, que suele tener fila para entrar y que sirve carne de animales criados por el chef Germán Sitz. Es una parrilla de propuesta de autor, con la carne como protagonista.',
    tip: 'Conviene llegar temprano o reservar si se puede, por la poca capacidad del salón. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/la-carnicer%C3%ADa',
  },
  'la-glorieta-de-quique': {
    about: 'La Glorieta de Quique está en Brandsen 810, en La Boca, frente a la Bombonera. Así lo cuenta Time Out, que la incluye entre las parrillas de la ciudad. Es una parrilla de barrio futbolero, para comer cerca de la cancha.',
    tip: 'Combinala con La Bombonera y su museo, que ya están en la guía. En día de partido, conviene ir con tiempo. Confirmá días y horarios en la fuente.',
    source: 'https://www.lanacion.com.ar/sabado/fue-creada-por-quique-el-carnicero-cuando-se-alejo-de-la-hinchada-de-boca-juniors-hoy-52-anos-nid31102025/',
  },
  'el-secretito': {
    about: 'El Secretito está en Dorrego 2720, en el límite entre Colegiales y Palermo. Time Out cuenta que no tiene cartel, que se entra con reserva y que es conocida por su ojo de bife de un kilo. Es una parrilla de culto, de culto.',
    tip: 'Conviene reservar con anticipación. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/el-secretito',
  },
  'don-zoilo': {
    about: 'Don Zoilo está en Avenida Honorio Pueyrredón 1406, en Caballito. Time Out cuenta que sus carnes maduran entre 45 y 60 días a la vista de los comensales, a la vista. Es una parrilla para quien quiere probar carne madurada, en un salón de barrio.',
    tip: 'Queda cerca del Parque Centenario, que ya está en la guía. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/don-zoilo',
  },
  'madre-rojas': {
    about: 'Madre Rojas está en Rojas 1600, en Villa Crespo. Time Out cuenta que se especializa en carne Wagyu. Es una parrilla de autor, distinta del asado clásico, para quien busca probar otro tipo de corte en una esquina del barrio.',
    tip: 'Está cerca del Mercado Villa Crespo y de Chacarita. Confirmá días y horarios en la fuente.',
    source: 'https://www.infobae.com/tendencias/2026/03/25/la-gastronomia-argentina-en-lo-mas-alto-que-parrillas-de-buenos-aires-estan-entre-las-101-mejores-del-mundo/',
  },
  'cabana-las-lilas': {
    about: 'Cabaña Las Lilas está en Alicia Moreau de Justo 516, en Puerto Madero. Time Out cuenta que es conocida por su picaña y que produce su propia carne en campos familiares. Es una de las parrillas clásicas de los diques, frente al agua.',
    tip: 'Va bien con un paseo por los Diques de Puerto Madero, ya en la guía. Confirmá días y horarios en la fuente.',
    source: 'https://www.lanacion.com.ar/sociedad/5-lugares-para-comer-un-buen-asado-nid16102026/',
  },
  'el-trebol-1969': {
    about: 'Nació en septiembre de 1969 en la esquina de Corrientes y Ángel Gallardo, donde la familia fundadora trabajaba desde principios del siglo XX con una lotería: de ahí el trébol del nombre. Es una pizzería de barrio con horno a la vista, y en 2026 figuró entre las diez pizzerías emblemáticas que sumó la lista de la asociación del rubro.',
    tip: 'Queda justo en el límite entre Villa Crespo y Almagro, cerca de Corrientes; sirve para una pizza antes o después de una función. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/gastronomico/el-trebol',
  },
  'torino-norte': {
    about: 'Funciona desde 1968 en la esquina de Juan B. Justo y San Martín y es punto de encuentro del barrio. Hace pizza al molde y a la piedra, con muzzarella abundante, fugazzetas rellenas y variedades gourmet. En 2026 la asociación de pizzerías la incluyó entre las diez emblemáticas de la Ciudad.',
    tip: 'Las notas la ubican en La Paternal, pero OpenStreetMap la pone del lado de Villa Crespo: es la esquina de los dos barrios. Confirmá días y horarios en la fuente.',
    source: 'https://www.lanacion.com.ar/sabado/cuales-son-las-10-que-se-suman-a-la-lista-de-pizzerias-emblematicas-de-buenos-aires-nid26052026/',
  },
  'cantina-pierino': {
    about: 'Se inauguró en 1909 en Lavalle 3499, a pocas cuadras del Abasto, y fue de la familia Capalbo. La Legislatura porteña la declaró Sitio de Interés Histórico y sus dueños la describen como la última cantina italiana de Buenos Aires. Las pastas, como sorrentinos y ravioles, son lo más pedido.',
    tip: 'Queda a pocas cuadras del Abasto Shopping, así que sirve para una cena de barrio antes de una función. Los horarios varían según la fuente: confirmalos antes de ir.',
    source: 'https://turismo.buenosaires.gob.ar/es/gastronomico/pierino',
  },
  'narda-comedor': {
    about: 'Comedor de la chef Narda Lepes en Belgrano, sobre la calle Mariscal Antonio José de Sucre. Su propuesta pone los vegetales y los productos de estación en el centro, con platos inspirados en viajes y pan de masa madre horneado en el local, aunque no es exclusivamente vegetariano. Figura entre los recomendados de la Guía Michelin 2026.',
    tip: 'Sirve desayuno, almuerzo y cena, así que sirve para un brunch largo o para una cena tranquila en Belgrano. Los horarios varían según la fuente: confirmalos antes de ir.',
    source: 'https://vidrierabuenosaires.com/gastronomia/narda-comedor',
  },
  'nino-gordo': {
    about: 'Parrilla asiática de Palermo Soho que abrió a fines de 2017 en la calle Thames. Cocina con fuego y ingredientes argentinos, con sabores y técnicas de Japón, Corea, Vietnam y Tailandia, a cargo de los chefs Pedro Peña y Germán Sitz. Figura entre los recomendados de la Guía Michelin 2026.',
    tip: 'Es un lugar de moda en Palermo Soho y suele llenarse de noche: reservá con tiempo. Los horarios cambian según la fuente: confirmalos antes de ir.',
    source: 'https://www.c5n.com/lifestyle/el-espectacular-restaurante-buenos-aires-que-ofrece-un-menu-exquisito-n113441',
  },
  'mishiguene': {
    about: 'Restaurante de cocina argentino-judía e israelí en Lafinur, en Palermo Botánico. Combina tradiciones sefardíes, israelíes y de Medio Oriente en una carta de platos para compartir. Figura entre los recomendados de la Guía Michelin 2026 y venía con el mismo reconocimiento en ediciones anteriores.',
    tip: 'Queda a pocas cuadras de los Bosques de Palermo, ideal para una cena después de caminar por el parque. Confirmá horarios y reservas en la fuente antes de ir.',
    source: 'https://joinpearl.co/restaurants/buenos-aires/mishiguene',
  },
  'casa-veltri': {
    about: 'Casa Veltri funciona en una mansión de Juncal 1642, en Recoleta. Reúne restaurante, café, pastificio y mercato, con una carta ítalo-porteña pensada por el chef boloñés Sebastián Raggiante, que abre durante todo el día. Figura entre los recomendados de la Guía Michelin 2026.',
    tip: 'Sirve todo el día y tiene pastas frescas: Time Out destaca los agnolotti del plin y el risotto. Confirmá horarios y reservas en la fuente antes de ir.',
    source: 'https://www.timeout.com/buenos-aires/best-restaurants-to-eat-pasta-evelia-raggio-osteria-hierro-bodegon',
  },
  'casa-palanti': {
    about: 'Casa Palanti funciona en la Casa Redonda, una residencia de 1922 que diseñó el arquitecto Mario Palanti, el del Palacio Barolo, en Ortiz de Ocampo 2901, Barrio Parque. Cocina argentina con toques italianos, a cargo del chef Juan Ventureyra. Recomendado por la Guía Michelin 2026.',
    tip: 'Es un buen plan para ver por dentro una casa de autor de Barrio Parque. Parte del menú es sin gluten y hay opciones veganas; confirmá horarios y reservas en la fuente.',
    source: 'https://www.forbesargentina.com/lifestyle/el-chef-argentino-estrella-michelin-transformo-una-mansion-culto-italiana-nuevo-iman-barrio-parque-n92174',
  },
  'ness': {
    about: 'Ness está en Grecia 3691, Núñez, en un antiguo taller de reparación de una sodería con salón de varias alturas. El chef Leo Lanussol y Esteban Cigliutti lo abrieron en octubre de 2024. Figura entre los recomendados de la Guía Michelin 2026.',
    tip: 'Tiene una barra al frente donde, según la guía 50 Best, se puede pasar a tomar algo y comer rápido sin reserva. Confirmá días y horarios en la fuente.',
    source: 'https://www.the50.com/discovery/Establishments/Argentina/Buenos-Aires/Ness.html',
  },
  'presencia': {
    about: 'Presencia queda en Montevideo 1789, sobre la esquina con Avenida Alvear. Lo abrió en 2025 una familia holandesa con el chef Rodrigo Da Costa: cocina francesa clásica con toques actuales, en un salón arriba y un café abajo. Recomendado por la Guía Michelin 2026.',
    tip: 'Es una salida de ocasión: el salón principal está en el primer piso y la planta baja funciona como café. Confirmá horarios y reservas en la fuente antes de ir.',
    source: 'https://caras.perfil.com/noticias/gourmet/mesa-caras-presencia-salon-parisino.phtml',
  },
  'sorrento': {
    about: 'Sorrento es un restaurante de cocina mediterránea, con pescados, mariscos y pastas frescas, frente a la dársena de Puerto Madero, sobre Alicia Moreau de Justo. Figura entre los Restaurantes Icónicos de la Ciudad. Las fuentes no coinciden en el número de la puerta ni en el año de apertura.',
    tip: 'Tiene terraza sobre el dique y salones; el sitio oficial permite reservar. La numeración difiere entre fuentes: confirmá la dirección antes de ir.',
    source: 'https://turismo.buenosaires.gob.ar/es/gastronomico/sorrento-0',
  },
  'pizzeria-san-antonio': {
    about: 'San Antonio está en Avenida Juan de Garay 3602, en Boedo. Time Out cuenta que su pizza tiene casi 5 centímetros de altura y que la de jamón y morrones lleva aceitunas bajo el queso. Es una pizzería de barrio, de masa alta.',
    tip: 'Boedo tiene muchos cafés notables cerca: podés combinar la pizza con una vuelta por el barrio. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/san-antonio',
  },
  'imperial-beerhouse': {
    about: 'Imperial Beerhouse está en Avenida del Libertador 4096, frente al Campo Argentino de Polo, en Palermo. Time Out cuenta que tiene una terraza con vista al campo y eventos al atardecer con música en vivo y DJ. Es una propuesta para tomar cerveza al aire libre, con buen plan para el verano.',
    tip: 'Chequeá la agenda de eventos antes de ir. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/mejores-cervecerias-donde-tomar-cerveza',
  },
  'jerome': {
    about: 'Jerome tiene local en Malabia 1401, en Palermo. Time Out la presenta como una cervecería con más de diez años en el circuito gastronómico porteño y cuenta que en la sucursal de Malabia hay DJ en vivo jueves, viernes y sábados. Es una opción de pub con cerveza tirada, para salir en Palermo.',
    tip: 'Queda cerca de Plaza Serrano y de la zona de Palermo Soho. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/mejores-cervecerias-donde-tomar-cerveza',
  },
  'blest-palermo': {
    about: 'Blest tiene locales en Gorriti 4857 (Palermo), Presidente Manuel Ortiz 1827 (Recoleta) y Arribeños 3302 (Núñez). Time Out cuenta que fue fundada en 1989 y que tiene 28 canillas. Es una cervecería de tradición, con muchas variedades de cerveza tirada, en un ambiente de pub.',
    tip: 'Elegí el local según la zona: el de Palermo queda sobre Gorriti, en pleno Palermo Hollywood. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/mejores-cervecerias-donde-tomar-cerveza',
  },
  '70-30-bar': {
    about: '70 30 Bar está en Vicente López 2116, en Recoleta, y tiene otro local en Arribeños 3486, en Núñez. Time Out cuenta que el nombre sale de la proporción del fernet con Coca y que empezó a elaborar su propia cerveza en 2017. Es una cervecería de barrio, con identidad bien porteña.',
    tip: 'Queda cerca del Cementerio de la Recoleta, ya en la guía. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/mejores-cervecerias-donde-tomar-cerveza',
  },
  'darsena-cerveceria': {
    about: 'Dársena está en José A. Cabrera 4354, en Palermo. Time Out cuenta que tiene un container volador como símbolo del lugar y un patio amplio. Es una cervecería con patio y perfil informal, en una zona de bares de Palermo. Cabrera 4354, Palermo.',
    tip: 'Va bien en tardes de buen clima, por el patio. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/mejores-cervecerias-donde-tomar-cerveza',
  },
  'club-de-la-birra': {
    about: 'Club de la Birra tiene local en Zapiola 131, en Colegiales, y otro en la Avenida Pedro Goyena 60, en Caballito. Time Out cuenta que nació en 2015 como una página en redes sociales. Es una propuesta de cerveza artesanal de barrio con carta variada y ambiente de grupo.',
    tip: 'Colegiales tiene varios bares cerca para seguir la noche. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/mejores-cervecerias-donde-tomar-cerveza',
  },
  'somma': {
    about: 'SOMMA está en Avenida Dorrego 3550, en Palermo. Time Out cuenta que su terraza ofrece vista de 360 grados de la ciudad, y por eso la incluye entre los lugares con espacio al aire libre. Es una buena opción para tomar algo con vista en un día de buen clima, entre techos de Palermo.',
    tip: 'Conviene ir con buen clima y consultar la reserva. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/donde-comer-aire-libre-terrazas-patios-rooftops-restaurantes-bares-almuerzos-cenas',
  },
  'cielo-sky-bar': {
    about: 'Cielo Sky Bar está en el piso 13 del Hotel Grand Brizo, en Cerrito 180, en el centro. Time Out lo incluye entre los lugares con aire libre y terrazas. Tiene vista directa del Obelisco y del centro, y es una buena parada para tomar algo con panorama al atardecer.',
    tip: 'Queda a pasos del Obelisco y de la Avenida 9 de Julio. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/donde-comer-aire-libre-terrazas-patios-rooftops-restaurantes-bares-almuerzos-cenas',
  },
  'salon-1923': {
    about: 'Salón 1923 está en el piso 16 del Palacio Barolo, en Avenida de Mayo 1370, en Monserrat. Time Out lo incluye entre las terrazas y rooftops de la ciudad. Es una terraza con vista a la Avenida de Mayo y al Congreso, dentro de uno de los edificios más fotografiados del centro.',
    tip: 'Combinalo con una visita al Palacio Barolo, que ya está en la guía; confirmá si hay reserva. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/donde-comer-aire-libre-terrazas-patios-rooftops-restaurantes-bares-almuerzos-cenas',
  },
  'chill-garden': {
    about: 'Chill Garden está en Pujol 935, en Caballito. Time Out cuenta que tiene más de 120 plantas y que acepta mascotas, y lo incluye entre los lugares con patio y aire libre. Es un espacio verde para comer o tomar algo, con muchas plantas.',
    tip: 'Sirve para ir en días de buen clima, con amigos o con tu perro. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/donde-comer-aire-libre-terrazas-patios-rooftops-restaurantes-bares-almuerzos-cenas',
  },
  'las-flores': {
    about: 'Las Flores está en Gorriti 5870, en Palermo. Time Out cuenta que ocupa un antiguo taller de locomotoras y lo incluye entre los lugares con espacio al aire libre. Es un restaurante amplio, con patio, para comer o tomar algo en un edificio con pasado ferroviario.',
    tip: 'Queda en una zona de varios bares y restaurantes de Gorriti: podés caminar el barrio. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/donde-comer-aire-libre-terrazas-patios-rooftops-restaurantes-bares-almuerzos-cenas',
  },
  'ambrosia': {
    about: 'Ambrosía está en Pierina Dealessi 1320, en Puerto Madero. Time Out cuenta que sirve cocina del sur de Italia y que su carbonara lleva guanciale y pecorino. Es un restaurante con espacio al aire libre, junto a los diques, para una comida italiana con vista.',
    tip: 'Va bien después de un paseo por los diques. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/donde-comer-aire-libre-terrazas-patios-rooftops-restaurantes-bares-almuerzos-cenas',
  },
  'casa-chillado-biaus': {
    about: 'La Casa de los Chillado Biaus está en Rodríguez Peña 1224, en Recoleta. Según La Nación, tiene 24 años y fue declarada sitio de Interés Cultural. Su fundador es Juan Chillado Biaus, y la propuesta es folklore durante toda la noche, con vino, empanadas y clases de baile.',
    tip: 'Conviene confirmar la programación y reservar si vas en grupo. Confirmá días y horarios en la fuente.',
    source: 'https://www.lanacion.com.ar/que-sale/el-folklore-inunda-el-after-porteno-con-penas-empanadas-y-cachengue-nid28072025/',
  },
  'tamarisco': {
    about: 'Tamarisco está en Uriburu 1073, en Recoleta. La Nación cuenta que su peña abrió hace más de 14 años, cuando estudiantes de Agronomía de la UBA buscaban fondos, y que su fundador es Juan Marcenac. El bar ofrece su espacio a grupos que quieren organizar peñas propias.',
    tip: 'Revisá la programación en las redes del lugar, porque las peñas cambian según el grupo que las organice. Confirmá días y horarios en la fuente.',
    source: 'https://www.lanacion.com.ar/que-sale/el-folklore-inunda-el-after-porteno-con-penas-empanadas-y-cachengue-nid28072025/',
  },
  'pal-que-guste': {
    about: 'Pal Que Guste está en Talcahuano 949, en el centro. La Nación cuenta que los jueves funciona ahí la Peña de Pancho Guevara. Es una opción de folklore en vivo en el centro, para quien quiere salir de noche con guitarra y música argentina.',
    tip: 'La peña va los jueves según la nota; confirmá la programación vigente antes de ir. Confirmá días y horarios en la fuente.',
    source: 'https://www.lanacion.com.ar/que-sale/el-folklore-inunda-el-after-porteno-con-penas-empanadas-y-cachengue-nid28072025/',
  },
  'la-poesia': {
    about: 'La Poesía está en Chile 502, en la esquina con Bolívar, en San Telmo. El sitio de turismo de la Ciudad cuenta que su historia empieza en 1982, cuando el poeta Rubén Derlis abrió el café. Fue punto de encuentro de poetas de la Generación del 60 y sigue siendo un bar notable de ambiente literario.',
    tip: 'Queda a pocas cuadras de Plaza Dorrego y de la Feria de San Telmo, ya en la guía. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/la-poes%C3%ADa',
  },
  'la-puerto-rico': {
    about: 'La Puerto Rico está en Adolfo Alsina 416, en Monserrat, a una cuadra al sur de la Plaza de Mayo. El sitio de turismo de la Ciudad cuenta que abrió en 1887, con lo que es uno de los cafés más antiguos de Buenos Aires. Es un bar notable de salón con historia y clima de otra época.',
    tip: 'Combinalo con una caminata por Plaza de Mayo y la Manzana de las Luces, ya en la guía. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/gastronomico/la-puerto-rico',
  },
  'thibon': {
    about: 'Thibon está en Montevideo 723. Time Out cuenta que su origen se remonta a 1938 y que fue restaurado por los dueños de Gato Negro tras una amenaza de cierre en 2023. Es un bar notable que sigue abierto y conserva su espíritu, en una zona de teatros y de la Avenida Corrientes.',
    tip: 'Queda cerca de la Avenida Corrientes, ya en la guía. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/bares-notables-de-buenos-aires-que-tenes-que-conocer-las-violetas-confiteria-ideal-bar-britanico',
  },
  'la-perla-boca': {
    about: 'La Perla está en Avenida Pedro de Mendoza 1899, en La Boca. Time Out cuenta que tiene más de 80 años y que Bill Clinton la visitó en 1997. Es un bar notable que abre la entrada a Caminito, con historia.',
    tip: 'Combinala con Caminito, que ya está en la guía. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/bares-notables-de-buenos-aires-que-tenes-que-conocer-las-violetas-confiteria-ideal-bar-britanico',
  },
  'montecarlo-bar': {
    about: 'Montecarlo está en Paraguay 5499, en Palermo. Time Out cuenta que Che Guevara era cliente frecuente y que reabrió a fines de 2021. Es un bar notable de esquina, en una zona residencial de Palermo, con historia que se remonta a 1922.',
    tip: 'Queda cerca de la Plaza Güemes y de Plaza Italia. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/bares-notables-de-buenos-aires-que-tenes-que-conocer-las-violetas-confiteria-ideal-bar-britanico',
  },
  'shelter-coffee': {
    about: 'Shelter Coffee tiene local en Virrey Loreto 2035, en Belgrano, y otros en Balvanera, Recoleta y Martínez. Time Out destaca que en el local de Belgrano sirven scones y tortas caseras. Es una opción de café de especialidad, con propuesta de desayuno y merienda.',
    tip: 'Va bien para una pausa después de caminar por las Barrancas de Belgrano. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/mejores-cafeterias-de-especialidad',
  },
  'hobby-cafe': {
    about: 'Hobby Café tiene local en Malabia 1343, en Palermo, y otro en Guevara 91, en Chacarita. Time Out cuenta que es popular para el brunch y para trabajar un rato. Es una opción de café de especialidad, con propuesta de desayuno y brunch.',
    tip: 'Sirve para un brunch o una tarde tranquila en Palermo. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/mejores-cafeterias-de-especialidad',
  },
  'la-kitchen': {
    about: 'La Kitchen está en Roseti 1360, en Villa Ortúzar, en el límite con Chacarita. Time Out cuenta que prepara cold brew, un café frío más suave y de menor acidez. Es una buena opción de café de especialidad en una esquina del barrio, para quien busca algo fresco.',
    tip: 'Queda cerca del Parque Los Andes y de la zona de Chacarita. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/mejores-cafeterias-de-especialidad',
  },
  'clorindo': {
    about: 'Clorindo está en Talcahuano 1261, en Retiro, dentro de la biblioteca Ricardo Güiraldes, y tiene otro local en La Pampa 2215, en Belgrano. Time Out cuenta que su nombre rinde homenaje al arquitecto Clorindo Testa. Es un café de especialidad entre libros, para una pausa tranquila.',
    tip: 'Combinalo con una visita a la biblioteca y un paseo por la Plaza Vicente López. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/mejores-cafeterias-de-especialidad',
  },
  'blanca-cafe': {
    about: 'Blanca está en Avenida Álvarez Thomas 758, en el límite entre Chacarita y Colegiales. Time Out cuenta que es chiquito, con lugar para unas ocho personas, y que pasan música en vinilos. Es un café de especialidad con ambiente íntimo, para tomar un café con calma.',
    tip: 'Es chico: conviene ir en horarios tranquilos. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/mejores-cafeterias-de-especialidad',
  },
  'cuadra-cafe': {
    about: 'Cuadra tiene su local original en O\'Higgins 3202, en Núñez, y otros en San Isidro y Colegiales. Time Out cuenta que arrancó en una esquina de Núñez. Es una opción de café de especialidad de barrio, con propuesta de desayuno y merienda.',
    tip: 'Queda en una zona tranquila de Núñez, cerca del Parque Sarmiento. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/mejores-cafeterias-de-especialidad',
  },
  'lab-tostadores': {
    about: 'Lab Tostadores está en Humboldt 1542, en Palermo. Time Out cuenta que tuesta sus propios granos, hace su propio chocolate y ofrece cursos de café. Es una opción de café de especialidad con mirada de tostador, para quien quiere aprender o probar variedades.',
    tip: 'Podés combinarlo con una caminata por Palermo Hollywood. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/mejores-cafeterias-de-especialidad',
  },
  'malcriada': {
    about: 'Malcriada está en Emilio Ravignani 1338, en Palermo. Time Out cuenta que se mudó a un local más grande sobre Ravignani aproximadamente un año antes de su nota. Es una opción de café de especialidad en una zona de varias cafeterías y de fácil caminata.',
    tip: 'Queda cerca de Finde y de Plaza Italia: podés seguir con un helado. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/mejores-cafeterias-de-especialidad',
  },
  'basilio-mataderos': {
    about: 'Basilio está en la Avenida Juan Bautista Alberdi 6402, en Mataderos. Canal26 lo presenta como un bodegón clásico del barrio, de cocina casera y platos para compartir: parrilladas, pastas caseras, milanesas grandes y guarniciones tradicionales. Tiene mesas en el salón y en un espacio exterior, y sirve platos como la bondiola braseada, las mollejas al verdeo y el matambre a la bartola.',
    tip: 'Queda en el oeste de la ciudad: combinalo con la Feria de Mataderos, que ya está en la guía. Confirmá días y horarios en la fuente.',
    source: 'https://www.canal26.com/turismo/2026/05/07/los-mejores-platos-abundantes-estan-en-mataderos-cual-es-el-bodegon-reconocido-por-su-exquisito-matambre-a-la-bartola/',
  },
  'museo-casa-rogelio-yrurtia': {
    about: 'Era la casa y el taller del escultor Rogelio Yrurtia y de su esposa, la pintora Lía Correa Morales. Ambos donaron la casa y su colección a la Ciudad en 1942. Se ven bocetos y estudios, obras en bronce y yeso, pinturas y mobiliario, en una casona de estilo neocolonial en Belgrano.',
    tip: 'Queda a pasos de la barranca de Belgrano: combinalo con una vuelta por el barrio y un café en la zona. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/museo-casa-de-rogelio-yrurtia',
  },
  'museo-marq-arquitectura-y-diseno': {
    about: 'La Sociedad Central de Arquitectos lo creó a fines del año 2000 para preservar y difundir el patrimonio arquitectónico y urbano nacional e internacional. Funciona en el antiguo tanque de agua del complejo ferroviario de Retiro, un edificio de 1915, con 280 m² de exhibición repartidos en cuatro pisos.',
    tip: 'Está al lado del complejo de Retiro: sumalo a un paseo por la plaza y las estaciones históricas. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/museo-de-arquitectura-y-dise%C3%B1o-marq',
  },
  'museo-de-la-casa-rosada': {
    about: 'Ocupa el lugar del fuerte de Buenos Aires del siglo XVIII y de la Aduana Taylor, y conserva muros de ladrillo de un edificio de 1855. Sus salas repasan unos 200 años de historia argentina, de la Revolución de Mayo de 1810 a la actualidad. Un sector de arte exhibe el mural "Ejercicio Plástico" de David Alfaro Siqueiros.',
    tip: 'Queda pegado a Plaza de Mayo: se combina fácil con el Cabildo y la Catedral. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/museo-de-la-casa-rosada',
  },
  'museo-legislatura-portena': {
    about: 'Abrió el 2 de diciembre de 2015, después de más de un año de investigación y restauración de las galerías altas de los salones Dorado y San Martín. Guarda actas del Concejo Deliberante desde 1856, obras de Facio Hebequer, Basaldúa y Larrañaga, esculturas y mobiliario del arquitecto Ayerza, con presentaciones multimedia.',
    tip: 'Está a media cuadra de la Manzana de las Luces: se pueden hacer juntos en una misma salida por el casco histórico. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/museo-de-la-legislatura-porte%C3%B1a',
  },
  'museo-automovil-club-argentino': {
    about: 'Muestra piezas del patrimonio del Automóvil Club Argentino que homenajean a los pioneros del automovilismo deportivo y del turismo en auto. Entre ellas, un Daimler de 1892, un eléctrico Krieger de 1898, un Peugeot de 1903, el Ferrari 166 de Fangio y un Brabham BT 36 de Reutemann de 1971, además de fotos y documentos.',
    tip: 'Si te gustan los fierros, combinalo con los otros museos de la zona de Libertador. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/museo-del-autom%C3%B3vil-club-argentino',
  },
  'museo-convento-franciscano': {
    about: 'Funciona dentro del Convento de San Francisco de Asís, en la Manzana Franciscana, entre Alsina, Balcarce, Moreno y Defensa. Presenta la historia de la orden franciscana y su papel en la evangelización, la cultura y la historia argentina, con piezas artísticas y objetos históricos que documentan el arte franciscano a lo largo de los siglos.',
    tip: 'Está en el casco histórico: va bien con una caminata por Defensa y la Manzana de las Luces. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/museo-del-convento-franciscano',
  },
  'museo-del-mate': {
    about: 'Ocupa el edificio donde funcionaba el Bazar Inglés, sobre Avenida de Mayo, junto al Café Tortoni. Reúne más de 10.000 mates, desde los siglos XVIII y XIX hasta diseños actuales, con yerberas, pavas e historia comercial y cultural de la yerba mate, desde los pueblos originarios y las misiones jesuítico-guaraníes hasta hoy.',
    tip: 'Queda pegado al Tortoni y a unas cuadras de Plaza de Mayo: arma una salida corta por Avenida de Mayo. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/museo-del-mate',
  },
  'museo-etnografico-ambrosetti': {
    about: 'Lo creó en 1904 la Facultad de Filosofía y Letras de la UBA y la Legislatura porteña lo declaró sitio de interés cultural. Sus colecciones arqueológicas y antropológicas van del pasado prehispánico a la Argentina actual, con piezas de otras regiones: arte plumario del Chaco, tejidos andinos, tallas africanas y un ataúd egipcio.',
    tip: 'Está en el casco histórico, a pasos de la Manzana de las Luces: se combina fácil en una misma vuelta. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/museo-etnogr%C3%A1fico-juan-b-ambrosetti',
  },
  'museo-fotografico-simik': {
    about: 'Abrió al público en febrero de 2002, cuando se inauguró su primera vitrina. Su colección recorre la evolución de la fotografía y de las cámaras desde sus orígenes, con una mirada educativa, visual y técnica. Se ven vitrinas de cámaras y equipos históricos en Chacarita, sobre Federico Lacroze.',
    tip: 'Sirve para sumar un plan distinto en Chacarita, cerca del Teatro Vorterix y de la zona de Colegiales. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/museo-fotogr%C3%A1fico-simik',
  },
  'museo-historico-de-cera': {
    about: 'Funciona en una de las primeras casas de cemento de la Vuelta de Rocha, en Caminito: el edificio es de 1902 y el museo abrió en 1980. Muestra figuras de cera a escala humana de personajes y escenas del sur porteño, como Pedro de Mendoza, Juan de Garay y Juan Manuel de Rosas, y tradiciones como el candombe y el tango.',
    tip: 'Queda a metros de Caminito: combinalo con una caminata por la Vuelta de Rocha. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/museo-historico-de-cera',
  },
  'museo-historico-sarmiento': {
    about: 'El edificio lo diseñó Juan A. Buschiazzo y se construyó entre 1869 y 1874; se inauguró en 1871 como sede de la municipalidad de Belgrano. El museo se creó en 1938 en homenaje a Domingo Faustino Sarmiento y guarda sus objetos personales, su biblioteca, su archivo de prensa y sus papeles. Es Monumento Histórico Nacional.',
    tip: 'Queda frente a la plaza de Belgrano: se combina con una vuelta por la zona de Juramento y Cuba. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/museo-hist%C3%B3rico-sarmiento',
  },
  'museo-historico-numismatico-janson': {
    about: 'Reúne más de 15.000 piezas entre monedas, billetes y documentos. Muestra el dinero emitido en Argentina, entre ellos el primer escudo de oro de las Provincias Unidas del Río de la Plata, acuñado por la Asamblea del Año XIII, y monedas de oro y plata de La Rioja, de la Casa de Moneda y de la Confederación Argentina.',
    tip: 'Está en pleno microcentro: va bien con una caminata por la City porteña. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/museo-hist%C3%B3rico-y-numism%C3%A1tico',
  },
  'museo-jacobo-urso-san-lorenzo': {
    about: 'Funciona en el estadio del Club Atlético San Lorenzo de Almagro y se inauguró en 2003. Reúne trofeos, camisetas, medallas, banderas, fotos y recortes de diario de jugadores del club, además de una imagen del Papa Francisco y los meniscos de Sergio Villar conservados en formol. La recorrida suele ser con anécdotas de hinchas y exjugadores.',
    tip: 'Si sos del Ciclón o te gusta el fútbol, es un plan de tarde en el sur de la ciudad. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/museo-jacobo-urso',
  },
  'museo-monte-de-piedad': {
    about: 'Se inauguró en agosto de 2003 y está ligado al antecedente histórico del Banco Ciudad. Su colección incluye fotografías y documentos históricos, libros y objetos de época que muestran la vida cotidiana de los porteños. Tiene además material didáctico y un auditorio donde se hacen capacitaciones, muestras y eventos culturales.',
    tip: 'Queda sobre Avenida Boedo: se combina con una vuelta por los cafés y bares tradicionales del barrio. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/museo-monte-de-piedad',
  },
  'museo-mundial-del-tango': {
    about: 'Ocupa gran parte del Palacio Carlos Gardel y es sede de la Academia Nacional del Tango. Sus salas siguen la historia del tango desde alrededor de 1850 hasta hoy, con una tienda de discos y objetos tangueros. También presenta una muestra fotográfica de Annemarie Heinrich con figuras del tango y del cine.',
    tip: 'Queda sobre Rivadavia, cerca de Avenida de Mayo: combinalo con el Tortoni o una milonga. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/museo-mundial-del-tango',
  },
  'museo-nacional-historia-del-traje': {
    about: 'Funciona en una casona del siglo XIX y conserva unas 8.500 piezas, de fines del siglo XVIII a la actualidad, que muestran la moda y las costumbres de la Argentina, sobre todo de Buenos Aires; la mayoría integra el patrimonio nacional. Tiene salas de exhibición, auditorio, biblioteca, espacio de descanso, tienda y cafetería.',
    tip: 'Está en Monserrat: se puede unir con San Telmo caminando unas cuadras. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/museo-nacional-de-la-historia-del-traje',
  },
  'museo-nacional-ferroviario': {
    about: 'Abrió en 1971 y se renovó entre 2017 y 2019, cuando se modernizó el hall y se sumó un gran entrepiso. Su colección incluye la locomotora a vapor "Patria" de 1896 y una Hunslet de trocha angosta de 1919, además de teléfonos magnéticos, telégrafo Morse, relojes de péndulo y objetos de 160 años de ferrocarril.',
    tip: 'Está al lado de Retiro: combinalo con el MARQ o con la plaza frente a las estaciones. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/museo-nacional-ferroviario-ra%C3%BAl-scalabrini-ortiz',
  },
  'museo-roca': {
    about: 'Se inauguró formalmente en 1964 y está dedicado a la vida de Julio Argentino Roca. Funciona en una casona neoclásica que fue residencia del médico y diplomático José Arce, quien donó el edificio y una colección de documentos y objetos de Roca al Estado. Se recorren sus salas, el jardín y una biblioteca de unos 3.000 ejemplares.',
    tip: 'Queda en Recoleta, a pocas cuadras del cementerio y el Centro Cultural: arma un día de museos por la zona. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/museo-roca',
  },
  'museo-judio-templo-libertad': {
    about: 'Lo fundó en 1967 el doctor Salvador Kibrick y fue el primer museo judío de Latinoamérica. Guarda rollos de la Torá, objetos rituales, pinturas, libros antiguos y monedas, con un área testimonial, una galería de arte y una biblioteca; hay visitas guiadas. Está junto al Templo Libertad, la primera sinagoga del país, Monumento Histórico Nacional desde 2000.',
    tip: 'Queda cerca del Teatro Colón: se combina con una vuelta por la zona de Libertad y Tribunales. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/museo-judio-buenos-aires',
  },
  'centro-cultural-de-la-ciencia-c3': {
    about: 'Invita a los chicos a explorar la ciencia tocando objetos y jugando. Su espacio Lugar a Dudas tiene tres exposiciones permanentes, El Azar, El Tiempo y La Información, con módulos interactivos de física, química, biología, computación y matemática. Los fines de semana hay talleres, como club de científicos, programación de videojuegos y paleontología.',
    tip: 'Es un plan de fin de semana con chicos: combinalo con una vuelta por el Parque Centenario o por Palermo. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/centro-cultural-de-la-ciencia-c3',
  },
  'arthaus-central': {
    about: 'Ocupa el edificio que fue del Banco de Italia y Río de la Plata y luego del Banco Supervielle, remodelado entre 2021 y 2023 por Berdichevsky & Asociados. No tiene colección permanente: es un centro de creación contemporánea con auditorio, salas de exposición, café y terraza en el séptimo piso, con la fachada restaurada y un atrio central.',
    tip: 'Está a pocos pasos de la Catedral y Plaza de Mayo: va bien al final de una caminata por el centro. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/arthaus',
  },
  'buenos-aires-museo-bam': {
    about: 'Ocupa edificios patrimoniales como la Casa de los Altos de Elorriaga y la Casa de los Querubines. Su colección incluye objetos cotidianos como postales, afiches, juguetes, radios y cámaras, y un archivo de más de 8.000 fotografías de la ciudad y unos 35.000 negativos. Hay una muestra permanente y exposiciones temporarias, y un mapa táctil con Braille.',
    tip: 'Queda sobre Defensa, en pleno San Telmo histórico: combinalo con una caminata hasta Plaza Dorrego. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/buenos-aires-museo-bam',
  },
  'museo-fragata-sarmiento': {
    about: 'La fragata fue botada en 1897 y se la considera una de las más avanzadas de su época. Realizó 37 viajes alrededor del mundo y en 1962 fue declarada Monumento Histórico Nacional y museo de sus viajes y misiones. Se ven su casco de acero forrado en madera y cobre, sus tres mástiles y un gran mascarón de proa.',
    tip: 'Está en el dique de Puerto Madero: se combina con la Corbeta Uruguay y un paseo por la costanera. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/buque-museo-ara-fragata-sarmiento',
  },
  'museo-corbeta-uruguay': {
    about: 'Fue construida en Inglaterra en 1874 y es la nave argentina más antigua que aún flota. Fue buque escuela de la Armada entre 1877 y 1880 y se convirtió en museo en 1960. Los visitantes recorren camarotes y salas para conocer cómo era la vida de un marinero en alta mar.',
    tip: 'Combinala con la Fragata Sarmiento y una caminata por los diques de Puerto Madero. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/buque-museo-corbeta-uruguay',
  },
  'centro-metropolitano-de-diseno': {
    about: 'Se creó en 2001 como institución de gobierno que promueve el diseño y desde 2010 ocupa el ex Mercado del Pescado, un edificio de 14.000 m². Tiene un museo de sitio, un centro de interpretación y pequeños locales con productos nuevos. Se hacen visitas guiadas y se puede ver la muestra que esté en cartel.',
    tip: 'Está en Barracas: combinalo con el circuito de galerías y murales del barrio. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/centro-metropolitano-de-dise%C3%B1o',
  },
  'museo-nacional-del-cabildo': {
    about: 'El edificio ocupa el mismo lugar desde 1580 y fue sede de la administración colonial. Su museo abrió al público en 1939 y guarda documentos, pinturas y objetos de los siglos XVII al XX. Se ven el Estandarte Real, el Arca de Caudales y el Reglamento de Milicias de 1801, y dos pantallas táctiles muestran Buenos Aires en 1810 y en 2010.',
    tip: 'Está sobre Plaza de Mayo: combinalo con la Casa Rosada y la Catedral en una misma recorrida. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/el-cabildo',
  },
  'margen-del-mundo-museo-periodismo': {
    about: 'Es un museo dedicado exclusivamente al periodismo argentino, creado por iniciativa del periodista Luis Majul. Incluye proyecciones sobre hitos de los últimos 40 años, pantallas táctiles con biografías de 40 periodistas influyentes y un salón con teleprompter para simular que leés las noticias, además de una biblioteca de crónicas y reportajes.',
    tip: 'Queda en Chacarita: se combina con una vuelta por Villa Crespo o Colegiales. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/margen-del-mundo',
  },
  'centro-cultural-borges': {
    about: 'Se inauguró en 1995, lleva el nombre del escritor Jorge Luis Borges y ocupa más de 10.000 m² dentro de Galerías Pacífico. Hace exposiciones, espectáculos, seminarios, charlas y talleres, además de tener un cine y muestras itinerantes que van de las artes visuales al tango.',
    tip: 'Está en plena peatonal Florida: combinalo con las Galerías Pacífico y el centro. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/centro-cultural-borges',
  },
  'centro-cultural-de-la-cooperacion': {
    about: 'Es un espacio de encuentro cultural, social y político con orientación de izquierda, que lleva el nombre de una figura central del cooperativismo argentino. Tiene una biblioteca y ofrece talleres y cursos. Está sobre Avenida Corrientes, en el corredor de teatros y librerías del centro.',
    tip: 'Queda sobre Corrientes: combinalo con una función de teatro o una vuelta por las librerías. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/centro-cultural-de-la-cooperaci%C3%B3n',
  },
  'centro-cultural-luzuriaga': {
    about: 'Está en Barracas y funciona como punto de encuentro para celebrar la cultura nacional, con noches de tango, folklore y jazz, y talleres de artes visuales, teatro y música. Los visitantes pueden disfrutar de las actividades con empanadas calientes y bebidas del bar del lugar.',
    tip: 'Sirve para una noche de música en el sur: mirá la cartelera antes de ir. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/centro-cultural-luzuriaga',
  },
  'museo-el-angel': {
    about: 'Es un espacio de arte que presenta pinturas de grandes maestros en formatos multimedia y digitales. Sus 50 pantallas de alta definición son el eje de las visitas guiadas. También recibe exposiciones y eventos de pintura, escultura, literatura y música.',
    tip: 'Queda sobre Perú, entre San Telmo y Monserrat: combinalo con Plaza Dorrego. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/museo-el-angel',
  },
  'marco-museo-arte-contemporaneo-la-boca': {
    about: 'Lo fundó en 2014 la Fundación Tres Pinos. Reúne unas 800 obras de arte contemporáneo en dos salas de exposición que suman 700 m². El edificio es una construcción protegida de 1913, de estilo art nouveau con elementos art déco, sobre la Avenida Almirante Brown, en La Boca.',
    tip: 'Combinalo con Fundación Proa y la Vuelta de Rocha en la misma tarde. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/marco-museo-de-arte-contemporaneo-de-la-boca',
  },
  'miju-museo-imaginacion-y-juego': {
    about: 'Es el primer espacio lúdico de la ciudad pensado para tres grupos de edad infantil (0 a 3, 4 a 7 y 8 a 12 años), repartido en tres pisos. Funciona en el edificio de la ex Cervecería Munich, sobre la Costanera Sur, en Puerto Madero.',
    tip: 'Está al lado de la Reserva Ecológica: arma un día de aire libre y juego con chicos. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/miju-museo-de-la-imaginaci%C3%B3n-y-el-juego',
  },
  'macba-museo-arte-contemporaneo': {
    about: 'Se fundó el 1 de septiembre de 2012 para mostrar la expresión artística actual de Argentina y del exterior. Su colección explora nuevos lenguajes visuales, en especial la abstracción geométrica latinoamericana, y busca generar espacios de diálogo sobre el arte contemporáneo.',
    tip: 'Queda sobre Avenida San Juan: combinalo con el Museo Moderno y San Telmo a pie. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/museo-de-arte-contempor%C3%A1neo',
  },
  'auditorio-de-belgrano': {
    about: 'Se construyó en 1965, obra del arquitecto Eduardo Lagos, como salón de actos del colegio La Misericordia; se rediseñó a comienzos de los años 80 y se renovó en 2014. Tiene 1.087 butacas y es conocido por tener una de las mejores acústicas de Buenos Aires. Recibe obras de teatro y grandes espectáculos musicales.',
    tip: 'Está en Belgrano: se arma bien con una cena o un café antes de la función. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/auditorio-de-belgrano',
  },
  'el-camarin-de-las-musas': {
    about: 'Lo fundaron en 2001 los primos Emilio Gutierez y Daniel Genaud y lleva casi dos décadas en funcionamiento. Combina una cartelera activa de obras con una escuela de actuación, salas de ensayo, talleres, shows, exposiciones y un bar que sirve de punto de encuentro después de las funciones.',
    tip: 'Quedate en el bar después de la función: es parte del plan. Está cerca del Abasto. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/el-camar%C3%ADn-de-las-musas',
  },
  'nd-ateneo-teatro': {
    about: 'ND Ateneo abrió en 2002, en plena crisis económica y política del país, y está en Paraguay 918, cerca del Obelisco y de las avenidas 9 de Julio y Corrientes. Es una sala de música con escenario y platea donde tocan artistas consagrados y emergentes. Según la Ciudad, por su escenario pasaron Spinetta, Pablo Milanés, Gilberto Gil, Divididos, Mercedes Sosa, León Gieco, Pedro Aznar y Jorge Drexler.',
    tip: 'Queda en pleno centro: combinalo con una cena en el área de Corrientes. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/nd-ateneo',
  },
  'teatro-coliseo': {
    about: 'Quedó inaugurado con su estructura actual en 1961, tras una obra larga. Tiene un amplio foso orquestal, apto para óperas, y capacidad para unas 1.700 personas. Es conocido además por la primera transmisión de radio de Argentina, hecha desde su terraza en 1920, y está frente a la Plaza Libertad.',
    tip: 'Queda en Retiro, cerca de Recoleta: puede ser un plan de noche con cena antes. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/teatro-coliseo',
  },
  'teatro-de-la-ribera': {
    about: 'Se inauguró en 1971 y forma parte del Complejo Teatral de Buenos Aires. Es un centro cultural multidisciplinario con obras para adultos e infantiles; su Espacio Fotográfico es conocido por sus muestras. Se pueden ver murales de Benito Quinquela Martín en el hall y, en su programación, milongas y shows de tango.',
    tip: 'Combinalo con el Museo Quinquela Martín y la Fundación Proa, todos sobre la ribera. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/teatro-de-la-ribera',
  },
  'teatro-gran-rivadavia': {
    about: 'El Gran Rivadavia se inauguró el 12 de mayo de 1949, con diseño del arquitecto Alberto Prebisch, el mismo del Obelisco y del Gran Rex; su estilo racionalista se nota en el hall, las escalinatas y la fachada. Cerró en 2004 y reabrió el 22 de abril de 2015, con unas 1.500 butacas. Está en Avenida Rivadavia 8636 y programa música, teatro, cine y espectáculos infantiles.',
    tip: 'Es una de las salas del oeste: combinalo con una cena en Liniers o Vélez. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/teatro-gran-rivadavia',
  },
  'teatro-liceo': {
    about: 'Se inauguró en 1872 con el nombre de El Dorado y es la sala teatral más antigua de la ciudad que se mantiene en pie. Una restauración de 2006 recuperó su estructura y sus materiales originales y en 1986 fue reconocido como testimonio vivo de la memoria porteña. Se va a ver las obras en cartel.',
    tip: 'Está frente al Congreso: se combina con una vuelta por la Avenida de Mayo. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/teatro-liceo',
  },
  'chacarerean-teatre': {
    about: 'Nació en 2003 como teatro bar en una ex carpintería, de la mano de la productora Sin Contactos. En 2012 se sumó Marcelo Zitelli a la sociedad y la sala se remodeló y se amplió. Hoy ofrece teatro y música para artistas consagrados y emergentes, y ayudó a lanzar la zona de Palermo Hollywood.',
    tip: 'Queda en Palermo Hollywood: se combina con una cena o un trago en la zona. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/chacarerean-teatre',
  },
  'teatro-multiescena-cpm': {
    about: 'Abrió en 1947 como Cine Los Ángeles, con 1.400 butacas, y más tarde se dividió en varias salas de cine. Después de un período cerrado, CPM Cinemas lo renovó como un complejo de tres salas teatrales de 90, 220 y 370 butacas, con un living bar.',
    tip: 'Queda en el corredor de Corrientes: combinalo con una pizza en la zona. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/teatro-multiescena-cpm',
  },
  'teatro-multitabaris': {
    about: 'Desde fines de 2019 funciona como un complejo de tres salas con capacidad para casi 1.200 espectadores, tras una renovación integral. El edificio empezó como cabaret a principios del siglo XX, reabrió en 1924 como Ta-Ba-Rís y volvió a ser teatro en 2005. Su fachada recupera el estilo art déco original.',
    tip: 'Está sobre Corrientes: combinalo con una caminata por la calle de los teatros. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/teatro-multitabar%C3%ADs',
  },
  'teatro-premier': {
    about: 'Se inauguró en 1944 y en 1980 recibió un match de ajedrez entre Korchnoi y Polugayevski, para el cual se adaptó toda la sala. Conserva la decoración original del foyer y un estilo art déco en sus líneas y materiales; su última renovación recuperó las arañas originales y sumó un techo LED bajo la marquesina.',
    tip: 'Queda en el corazón de Corrientes: sumalo a una salida de teatro y cena. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/teatro-premier',
  },
  'teatro-regina': {
    about: 'Fue fundado en 1938 según un proyecto del arquitecto Alejandro Virasoro y funciona en el segundo piso de la Casa del Teatro. En 2022 tuvo una puesta en valor con nuevo escenario y telón y la renovación de sus 350 butacas. En el hall se conservan dos murales de Benito Quinquela Martín, de 1928.',
    tip: 'Está sobre Santa Fe: se combina con una vuelta por la zona de Retiro. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/teatro-regina',
  },
  'teatro-regio': {
    about: 'Abrió sus puertas el 24 de mayo de 1929 por iniciativa de un empresario de la zona. Su edificio conserva un estilo barroco español y un techo corredizo, y su cúpula tiene un mural de 2009, "La Bienvenida", del artista Ariel Mlynarzewicz. La sala está abierta y su cartelera se renueva constantemente.',
    tip: 'Queda sobre Córdoba, cerca de Chacarita y Villa Crespo: sirve para un plan de noche en la zona. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/teatro-regio',
  },
  'teatro-sarmiento': {
    about: 'Funcionó durante años como depósito de alimento para animales de un antiguo zoológico; la Municipalidad lo reacondicionó en 1955 y volvió a ser sala de arte. Reabrió en el año 2000 tras una reconstrucción integral, con una propuesta centrada en la investigación y la creación experimental.',
    tip: 'Queda en los bosques de Palermo: combinalo con una caminata por el Rosedal. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/teatro-sarmiento',
  },
  'el-emergente-balvanera': {
    about: 'Time Out lo incluye entre los mejores lugares de música emergente de Buenos Aires. Es un espacio autogestionado, con capacidad para 150 personas, que forma parte de un polo cultural en la zona de Almagro. Está en Gallo 333 y sirve para ver bandas nuevas en un formato chico.',
    tip: 'Revisá la agenda de bandas antes de ir: es una sala chica y sale por función. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/musica-emergente-mejores-lugares',
  },
  'humboldt-sala-palermo': {
    about: 'Time Out la ubica entre los mejores lugares de música emergente de Buenos Aires. Funciona detrás de Niceto y está conectada con ese club por un pasillo. Queda en Humboldt 1358, en el circuito nocturno de Palermo, y se usa para ver bandas y artistas que están empezando.',
    tip: 'Armá la noche junto con Niceto: están conectados y comparten la zona. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/musica-emergente-mejores-lugares',
  },
  'galpon-b-san-cristobal': {
    about: 'Time Out lo cita entre los mejores lugares de música emergente de la ciudad. Lo gestiona como cooperativa cultural la Orquesta Típica Ciudad Baigón y funciona en Cochabamba 2536, en San Cristóbal. Es un espacio independiente para ver bandas y propuestas de música en vivo fuera del circuito grande.',
    tip: 'Es un plan de barrio, lejos del circuito de Palermo: revisá qué hay en la agenda. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/musica-emergente-mejores-lugares',
  },
  'uniclub-balvanera': {
    about: 'Time Out lo incluye entre los mejores lugares de música emergente de Buenos Aires. Tiene capacidad para más de 600 personas y está en Guardia Vieja 3360, en Balvanera. Es una de las salas intermedias del circuito de recitales, un escalón arriba de los clubes chicos.',
    tip: 'Revisá la banda y el horario de puertas antes de ir, porque varía con cada show. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/musica-emergente-mejores-lugares',
  },
  'la-tangente-palermo': {
    about: 'La Tangente está en Honduras 5317, en Palermo, y la fundó Kevin Johansen. Es un espacio íntimo, con capacidad para algunas centenas de personas según el armado, y su acústica es un rasgo distintivo. Time Out la ubica entre los mejores lugares de música emergente. Además de conciertos, programa stand-up, obras de teatro y charlas, y tiene barra de bebidas.',
    tip: 'Combinala con una cena en Palermo Hollywood; mirá la cartelera de cada noche. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/musica-emergente-mejores-lugares',
  },
  'el-teatrito-san-nicolas': {
    about: 'El Teatrito está en Sarmiento 1752, en San Nicolás, entre Rodríguez Peña y Callao, a pocos metros de Corrientes. Es el hermano menor de El Teatro, en Flores, y Time Out lo cuenta entre los mejores lugares de música emergente. Con el tiempo se sumó al circuito de música independiente y pesada: rock, metal, punk y hardcore, con bandas internacionales de gira por Sudamérica.',
    tip: 'Está en pleno centro: se combina bien con una cena antes del show. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/musica-emergente-mejores-lugares',
  },
  'the-roxy-live-palermo': {
    about: 'Time Out lo incluye entre los lugares para escuchar música emergente. Se inauguró en los años 90 en Balvanera y tuvo cierres y reaperturas, y hoy funciona en Niceto Vega 5542, en Palermo. Es una sala de shows en vivo del circuito nocturno de la zona.',
    tip: 'Queda al lado de Niceto y Humboldt: se puede encadenar una noche de bandas. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/musica-emergente-mejores-lugares',
  },
  'lucille-palermo': {
    about: 'Lucille queda en Gorriti 5520, en Palermo, a pocos pasos de Makena, y lo manejan los mismos dueños, Pitu Ruso y Mati Ramos. Es un bar con escenario, un miniteatro y buen sonido, con jazz, blues y música afro, además de whisky y tablas de mar. Según La Nación, apunta a espectáculos más sofisticados y menos concurridos que los de Makena. Charly García lo eligió para sus aniversarios.',
    tip: 'Queda cerca de Makena y de otros bares de Palermo: se arma una noche por la zona. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/musica-emergente-mejores-lugares',
  },
  'marquee-session-live-villa-crespo': {
    about: 'Time Out lo incluye entre los mejores lugares de música emergente. Queda en Avenida Raúl Scalabrini Ortiz 666, en Villa Crespo, y organiza una convocatoria abierta anual para bandas, algo útil para quienes quieren ver artistas que recién salen al circuito.',
    tip: 'Revisá la cartelera de cada semana: la programación cambia. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/musica-emergente-mejores-lugares',
  },
  'teatro-flores-el-teatro': {
    about: 'Abrió como Cine-Teatro Fénix en 1927 y tiene capacidad para hasta 1.874 personas. Time Out lo incluye entre los lugares para escuchar rock en Buenos Aires. Queda sobre Avenida Rivadavia 7806, en Floresta, y recibe recitales de bandas de rock y metal.',
    tip: 'Fijate el horario de puertas del show y llegá con tiempo: es una sala grande. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/notas/donde-escuchar-rock-buenos-aires-makena-cafe-berlin-strummer-bar-071024',
  },
  'strummer-bar-palermo': {
    about: 'Strummer Bar abrió en 2018, en Godoy Cruz 1631, Palermo, fundado por dos integrantes de Attaque 77 como club para bandas underground y consagradas. Time Out lo incluye entre los lugares para escuchar rock e Indie Hoy lo define como referente del under porteño: ambiente de dive bar, rock clásico, punk y música independiente, con cerveza artesanal, tragos de autor y tapas, y shows en vivo.',
    tip: 'Mirá la agenda de bandas y combinalo con una cena en Palermo. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/notas/donde-escuchar-rock-buenos-aires-makena-cafe-berlin-strummer-bar-071024',
  },
  'makena-palermo': {
    about: 'Makena Cantina Club nació en 2007, después de un asado, y abrió un mes más tarde. Lo manejan Fernando Pitu Ruso y su socio Matías Ramos. Es una cantina y bar de estilo honky tonk, con música en vivo todos los días, tragos y comida. Time Out lo incluye entre los lugares para escuchar rock; según La Nación, es refugio de músicos del rock nacional y sus paredes muestran fotos de conciertos que pasaron por ahí.',
    tip: 'Combinalo con Lucille: pertenecen a los mismos dueños y quedan cerca. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/notas/donde-escuchar-rock-buenos-aires-makena-cafe-berlin-strummer-bar-071024',
  },
  'moscu-teatro-escuela': {
    about: 'Time Out la incluye en su selección de teatros alternativos de Buenos Aires. Queda en Ramírez de Velasco 535, en Villa Crespo, y combina la cartelera con la formación en teatro, como indica su nombre. Es una sala independiente de barrio.',
    tip: 'Revisá la cartelera: las obras independientes suelen programarse por temporada. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/buenos-aires/alternative-theatre-plays-to-see-in-buenos-aires',
  },
  'espacio-callejon-almagro': {
    about: 'Espacio Callejón está en Humahuaca 3759, en Almagro, un barrio con mucha oferta de teatro independiente. Time Out la incluyó en su selección de teatros alternativos de noviembre de 2026, con la obra Delfina, de Cecilia Gamboa, dirigida por Pilar Fridman y Guido Turtula: una aventura poética que cruza la selva amazónica en busca de un reencuentro con un padre en los Alpes suizos.',
    tip: 'Se combina con un café o una cena por Almagro; mirá antes la cartelera. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/buenos-aires/alternative-theatre-plays-to-see-in-buenos-aires',
  },
  'teatro-border-palermo': {
    about: 'Teatro Border queda en Godoy Cruz 1838, en Palermo. En su selección de teatros alternativos de noviembre de 2026, Time Out destacó Café Japón, dirigida por Lucien Gilabert: una artista con bloqueo creativo que intenta adaptar Hamlet y viaja con sus Musas. Es teatro musical contemporáneo que mezcla música argentina con poesía japonesa, con una banda en vivo que acompaña el montaje.',
    tip: 'Combinalo con una cena o un trago por Palermo antes o después de la función. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/buenos-aires/alternative-theatre-plays-to-see-in-buenos-aires',
  },
  'el-excentrico-de-la-18': {
    about: 'El Excéntrico de la 18 está en Lerma 420, en Villa Crespo, un barrio con varias salas independientes. En su selección de teatros alternativos de noviembre de 2026, Time Out destacó Los Acantilados, dirigida por Ignacio Apolo: una familia atravesada por secretos en la Argentina de los años 80, con una herencia por dividir y dos hermanos enfrentados en un partido de tenis.',
    tip: 'Villa Crespo tiene buena oferta de bares: armá la salida completa por la zona. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/buenos-aires/alternative-theatre-plays-to-see-in-buenos-aires',
  },
  'almagna-teatro': {
    about: 'Almagna Teatro queda en Guardia Vieja 3783, en Almagro, cerca del Abasto. Time Out lo incluyó en noviembre de 2026 entre los teatros alternativos con La lengua es un músculo, pero el lenguaje es un virus, dirigida por Leandro Aita y con Diego Carreño: un experimento teatral humorístico sobre un hombre que lleva 24 años escribiendo una tesis sobre la idea de Burroughs de que el lenguaje es un virus.',
    tip: 'Está cerca del Abasto: combinalo con una cena en el barrio. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/buenos-aires/alternative-theatre-plays-to-see-in-buenos-aires',
  },
  'el-porton-de-sanchez': {
    about: 'El Portón de Sánchez queda en Sánchez de Bustamante 1034, a pocas cuadras del Abasto. Time Out lo incluyó en su selección de teatros alternativos de noviembre de 2026 con La máquina electoral, dirigida por Cintia Miraglia: una comedia absurda ambientada en el día de elecciones de la ciudad de Nueva Armilla, con conspiraciones, supersticiones y rumores en el equipo de campaña.',
    tip: 'Está a pocas cuadras del Abasto: combinalo con un paseo por la zona. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/buenos-aires/alternative-theatre-plays-to-see-in-buenos-aires',
  },
  'area-623-teatro': {
    about: 'Área 623 queda en Pasco 623, cerca del Congreso. Time Out la incluyó en su selección de teatros alternativos de noviembre de 2026 con Paseo, dirigida por Maga Rosu: dos amigas, Martina y Luisa, se reencuentran en Pueblo Infinito, una ciudad costera, y una amistad que parecía terminada empieza a mostrar lo que quedó sin resolver. El mar y el calor son el telón del drama.',
    tip: 'Queda cerca del Congreso: se arma bien con una cena en la zona. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/buenos-aires/alternative-theatre-plays-to-see-in-buenos-aires',
  },
  'el-metodo-kairos': {
    about: 'El Método Kairós está en El Salvador 4530, en Palermo. Time Out lo incluyó en su selección de teatros alternativos de noviembre de 2026 con J+R+E, Historia de un trío, dirigida por Joaquín Ochoa: una mujer cercana a los 40 y dos hombres de 25 forman un vínculo que parece basarse solo en el deseo, hasta que los celos y los secretos lo ponen en duda. Mira de frente las presiones sobre la masculinidad.',
    tip: 'Combinalo con una cena en Palermo Soho; mirá antes qué obras hay en cartel. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/buenos-aires/alternative-theatre-plays-to-see-in-buenos-aires',
  },
  'felisberto-teatro': {
    about: 'Felisberto Teatro queda en Yatay 112, en Almagro. Time Out lo incluyó en su selección de teatros alternativos de noviembre de 2026 con La imagen presunta, dirigida por Adriana Garibaldi: un homenaje a la fotografía analógica con tres episodios, en los años 70, los 90 y el presente, en un mismo escenario y unidos por la lluvia, cada uno con técnicas escénicas distintas.',
    tip: 'Almagro tiene varias salas cerca: podés ver qué más hay en cartel en la zona. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/buenos-aires/alternative-theatre-plays-to-see-in-buenos-aires',
  },
  'teatro-fandango': {
    about: 'Teatro Fandango queda en Luis Viale 108. Time Out lo incluyó en su selección de teatros alternativos de noviembre de 2026 con Soñando que sueño la muerte, dirigida por Malena Tobal: un hombre despierta en un hospital sin saber cómo llegó y, mientras reconstruye lo ocurrido, emergen su pasado siniestro y los traumas que lo marcaron, con el tiempo fuera de orden y límites difusos entre sueño y realidad.',
    tip: 'Está en una zona con varios bares: armá la salida completa por el barrio. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/buenos-aires/alternative-theatre-plays-to-see-in-buenos-aires',
  },
  'codigo-montesco-teatro': {
    about: 'Código Montesco Teatro queda en Gorriti 3956. Time Out lo incluyó en su selección de teatros alternativos de noviembre de 2026 con La muerte ya no es noticia, dirigida por Alejandro Stilman: un periodista de policiales debe reunir a una directora de teatro con el crítico que destroza sus obras, o vuelve a la sección de crímenes. Une periodismo, teatro, crítica y ficción.',
    tip: 'Revisá la cartelera de la semana y combinalo con una cena en la zona. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/buenos-aires/alternative-theatre-plays-to-see-in-buenos-aires',
  },
  'teatro-arriba-palermo': {
    about: 'Teatro Arriba queda en Honduras 4753, en Palermo. Time Out lo incluyó en su selección de noviembre de 2026 con Estela de madrugada, dirigida por Lizardo Laphitz: una obra de Ricardo Halac estrenada en 1965, referente del realismo de la generación de los 60, que vuelve a escena más de seis décadas después con siete personajes de una casa de clase media y sus deseos ocultos.',
    tip: 'Combinalo con una cena en Palermo Soho antes de la función. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/buenos-aires/alternative-theatre-plays-to-see-in-buenos-aires',
  },
  'teatro-el-grito-palermo': {
    about: 'Teatro El Grito queda en Costa Rica 5459, en Palermo Hollywood. Time Out lo incluyó en su selección de noviembre de 2026 con Lo Posible, dirigida por Sol Cintas y Elena Acuña: a partir de un accidente trágico, Sofía recrea escenas de una vida imaginada junto a un elenco que rompe la ilusión teatral. Mezcla teatro documental y ficción, con equilibrio entre dolor y humor.',
    tip: 'Está en Palermo Hollywood: se combina con un trago o una cena por la zona. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/buenos-aires/alternative-theatre-plays-to-see-in-buenos-aires',
  },
  'cc-alberto-olmedo': {
    about: 'Es uno de los centros culturales de la red de la Ciudad de Buenos Aires, que el Gobierno porteño lista con su dirección, barrio y días de atención. Este queda en Luis Viale 1052, en Caballito. Son espacios de cercanía donde se dan talleres, se arman muestras y se programan espectáculos para vecinos y visitantes.',
    tip: 'Mirá la agenda del centro antes de ir y aprovechá para dar una vuelta por Caballito. Confirmá días y horarios en la fuente.',
    source: 'https://buenosaires.gob.ar/cultura/conoce-los-centros-culturales',
  },
  'cc-alfonsina-storni': {
    about: 'Es uno de los centros culturales de la red de la Ciudad de Buenos Aires, que el Gobierno porteño lista con su dirección, barrio y días de atención. Este queda en Tucumán 3233, en Balvanera. Son espacios de cercanía donde se dan talleres, se arman muestras y se programan espectáculos para vecinos y visitantes.',
    tip: 'Mirá la agenda del centro antes de ir y aprovechá para dar una vuelta por Balvanera. Confirmá días y horarios en la fuente.',
    source: 'https://buenosaires.gob.ar/cultura/conoce-los-centros-culturales',
  },
  'cc-anibal-troilo': {
    about: 'Es uno de los centros culturales de la red de la Ciudad de Buenos Aires, que el Gobierno porteño lista con su dirección, barrio y días de atención. Este queda en Gorriti 5740, en Palermo. Son espacios de cercanía donde se dan talleres, se arman muestras y se programan espectáculos para vecinos y visitantes.',
    tip: 'Mirá la agenda del centro antes de ir y aprovechá para dar una vuelta por Palermo. Confirmá días y horarios en la fuente.',
    source: 'https://buenosaires.gob.ar/cultura/conoce-los-centros-culturales',
  },
  'cc-artes-del-parque-chacabuco': {
    about: 'Es uno de los centros culturales de la red de la Ciudad de Buenos Aires, que el Gobierno porteño lista con su dirección, barrio y días de atención. Este queda en Cachimayo 1657, en Parque Chacabuco. Son espacios de cercanía donde se dan talleres, se arman muestras y se programan espectáculos para vecinos y visitantes.',
    tip: 'Mirá la agenda del centro antes de ir y aprovechá para dar una vuelta por Parque Chacabuco. Confirmá días y horarios en la fuente.',
    source: 'https://buenosaires.gob.ar/cultura/conoce-los-centros-culturales',
  },
  'cc-baldomero-f-moreno': {
    about: 'Es uno de los centros culturales de la red de la Ciudad de Buenos Aires, que el Gobierno porteño lista con su dirección, barrio y días de atención. Este queda en Mercedes 1405, en Floresta. Son espacios de cercanía donde se dan talleres, se arman muestras y se programan espectáculos para vecinos y visitantes.',
    tip: 'Mirá la agenda del centro antes de ir y aprovechá para dar una vuelta por Floresta. Confirmá días y horarios en la fuente.',
    source: 'https://buenosaires.gob.ar/cultura/conoce-los-centros-culturales',
  },
  'cc-belgrano-r': {
    about: 'Es uno de los centros culturales de la red de la Ciudad de Buenos Aires, que el Gobierno porteño lista con su dirección, barrio y días de atención. Este queda en La Pampa 3855, en Villa Urquiza. Son espacios de cercanía donde se dan talleres, se arman muestras y se programan espectáculos para vecinos y visitantes.',
    tip: 'Mirá la agenda del centro antes de ir y aprovechá para dar una vuelta por Villa Urquiza. Confirmá días y horarios en la fuente.',
    source: 'https://buenosaires.gob.ar/cultura/conoce-los-centros-culturales',
  },
  'cc-cepna': {
    about: 'Es uno de los centros culturales de la red de la Ciudad de Buenos Aires, que el Gobierno porteño lista con su dirección, barrio y días de atención. Este queda en Murguiondo 3915, en Villa Lugano. Son espacios de cercanía donde se dan talleres, se arman muestras y se programan espectáculos para vecinos y visitantes.',
    tip: 'Mirá la agenda del centro antes de ir y aprovechá para dar una vuelta por Villa Lugano. Confirmá días y horarios en la fuente.',
    source: 'https://buenosaires.gob.ar/cultura/conoce-los-centros-culturales',
  },
  'cc-colegiales': {
    about: 'Es uno de los centros culturales de la red de la Ciudad de Buenos Aires, que el Gobierno porteño lista con su dirección, barrio y días de atención. Este queda en Conde 943, en Colegiales. Son espacios de cercanía donde se dan talleres, se arman muestras y se programan espectáculos para vecinos y visitantes.',
    tip: 'Mirá la agenda del centro antes de ir y aprovechá para dar una vuelta por Colegiales. Confirmá días y horarios en la fuente.',
    source: 'https://buenosaires.gob.ar/cultura/conoce-los-centros-culturales',
  },
  'cc-del-bajo-flores': {
    about: 'Es uno de los centros culturales de la red de la Ciudad de Buenos Aires, que el Gobierno porteño lista con su dirección, barrio y días de atención. Este queda en Av. Riestra 1650, en Nueva Pompeya. Son espacios de cercanía donde se dan talleres, se arman muestras y se programan espectáculos para vecinos y visitantes.',
    tip: 'Mirá la agenda del centro antes de ir y aprovechá para dar una vuelta por Nueva Pompeya. Confirmá días y horarios en la fuente.',
    source: 'https://buenosaires.gob.ar/cultura/conoce-los-centros-culturales',
  },
  'cc-villa-devoto': {
    about: 'Es uno de los centros culturales de la red de la Ciudad de Buenos Aires, que el Gobierno porteño lista con su dirección, barrio y días de atención. Este queda en Nueva York 4169, en Villa Devoto. Son espacios de cercanía donde se dan talleres, se arman muestras y se programan espectáculos para vecinos y visitantes.',
    tip: 'Mirá la agenda del centro antes de ir y aprovechá para dar una vuelta por Villa Devoto. Confirmá días y horarios en la fuente.',
    source: 'https://buenosaires.gob.ar/cultura/conoce-los-centros-culturales',
  },
  'cc-discepolin': {
    about: 'Es uno de los centros culturales de la red de la Ciudad de Buenos Aires, que el Gobierno porteño lista con su dirección, barrio y días de atención. Este queda en Tronador 4134, en Saavedra. Son espacios de cercanía donde se dan talleres, se arman muestras y se programan espectáculos para vecinos y visitantes.',
    tip: 'Mirá la agenda del centro antes de ir y aprovechá para dar una vuelta por Saavedra. Confirmá días y horarios en la fuente.',
    source: 'https://buenosaires.gob.ar/cultura/conoce-los-centros-culturales',
  },
  'cc-el-eternauta': {
    about: 'Es uno de los centros culturales de la red de la Ciudad de Buenos Aires, que el Gobierno porteño lista con su dirección, barrio y días de atención. Este queda en Eleodoro Lobos 437, en Caballito. Son espacios de cercanía donde se dan talleres, se arman muestras y se programan espectáculos para vecinos y visitantes.',
    tip: 'Mirá la agenda del centro antes de ir y aprovechá para dar una vuelta por Caballito. Confirmá días y horarios en la fuente.',
    source: 'https://buenosaires.gob.ar/cultura/conoce-los-centros-culturales',
  },
  'cc-el-taller': {
    about: 'Es uno de los centros culturales de la red de la Ciudad de Buenos Aires, que el Gobierno porteño lista con su dirección, barrio y días de atención. Este queda en Elpidio González 4967, en Monte Castro. Son espacios de cercanía donde se dan talleres, se arman muestras y se programan espectáculos para vecinos y visitantes.',
    tip: 'Mirá la agenda del centro antes de ir y aprovechá para dar una vuelta por Monte Castro. Confirmá días y horarios en la fuente.',
    source: 'https://buenosaires.gob.ar/cultura/conoce-los-centros-culturales',
  },
  'cc-eladia-blazquez': {
    about: 'Es uno de los centros culturales de la red de la Ciudad de Buenos Aires, que el Gobierno porteño lista con su dirección, barrio y días de atención. Este queda en Av. Rabanal 2275, en Villa Soldati. Son espacios de cercanía donde se dan talleres, se arman muestras y se programan espectáculos para vecinos y visitantes.',
    tip: 'Mirá la agenda del centro antes de ir y aprovechá para dar una vuelta por Villa Soldati. Confirmá días y horarios en la fuente.',
    source: 'https://buenosaires.gob.ar/cultura/conoce-los-centros-culturales',
  },
  'cc-elias-castelnuovo': {
    about: 'Es uno de los centros culturales de la red de la Ciudad de Buenos Aires, que el Gobierno porteño lista con su dirección, barrio y días de atención. Este queda en Montiel 1041, en Liniers. Son espacios de cercanía donde se dan talleres, se arman muestras y se programan espectáculos para vecinos y visitantes.',
    tip: 'Mirá la agenda del centro antes de ir y aprovechá para dar una vuelta por Liniers. Confirmá días y horarios en la fuente.',
    source: 'https://buenosaires.gob.ar/cultura/conoce-los-centros-culturales',
  },
  'cc-fortunato-lacamera': {
    about: 'Es uno de los centros culturales de la red de la Ciudad de Buenos Aires, que el Gobierno porteño lista con su dirección, barrio y días de atención. Este queda en Av. San Juan 353, en San Telmo. Son espacios de cercanía donde se dan talleres, se arman muestras y se programan espectáculos para vecinos y visitantes.',
    tip: 'Mirá la agenda del centro antes de ir y aprovechá para dar una vuelta por San Telmo. Confirmá días y horarios en la fuente.',
    source: 'https://buenosaires.gob.ar/cultura/conoce-los-centros-culturales',
  },
  'cc-homero-manzi': {
    about: 'Es uno de los centros culturales de la red de la Ciudad de Buenos Aires, que el Gobierno porteño lista con su dirección, barrio y días de atención. Este queda en Tilcara 3365, en Nueva Pompeya. Son espacios de cercanía donde se dan talleres, se arman muestras y se programan espectáculos para vecinos y visitantes.',
    tip: 'Mirá la agenda del centro antes de ir y aprovechá para dar una vuelta por Nueva Pompeya. Confirmá días y horarios en la fuente.',
    source: 'https://buenosaires.gob.ar/cultura/conoce-los-centros-culturales',
  },
  'cc-juan-carlos-castagnino': {
    about: 'Es uno de los centros culturales de la red de la Ciudad de Buenos Aires, que el Gobierno porteño lista con su dirección, barrio y días de atención. Este queda en Av. General Paz y 2 de Abril, en Villa Lugano. Son espacios de cercanía donde se dan talleres, se arman muestras y se programan espectáculos para vecinos y visitantes.',
    tip: 'Mirá la agenda del centro antes de ir y aprovechá para dar una vuelta por Villa Lugano. Confirmá días y horarios en la fuente.',
    source: 'https://buenosaires.gob.ar/cultura/conoce-los-centros-culturales',
  },
  'cc-julio-cortazar': {
    about: 'Es uno de los centros culturales de la red de la Ciudad de Buenos Aires, que el Gobierno porteño lista con su dirección, barrio y días de atención. Este queda en O\'Higgins 3050, en Núñez. Son espacios de cercanía donde se dan talleres, se arman muestras y se programan espectáculos para vecinos y visitantes.',
    tip: 'Mirá la agenda del centro antes de ir y aprovechá para dar una vuelta por Núñez. Confirmá días y horarios en la fuente.',
    source: 'https://buenosaires.gob.ar/cultura/conoce-los-centros-culturales',
  },
  'cc-la-casita-de-la-selva': {
    about: 'Es uno de los centros culturales de la red de la Ciudad de Buenos Aires, que el Gobierno porteño lista con su dirección, barrio y días de atención. Este queda en La Selva 4022, en Vélez Sarsfield. Son espacios de cercanía donde se dan talleres, se arman muestras y se programan espectáculos para vecinos y visitantes.',
    tip: 'Mirá la agenda del centro antes de ir y aprovechá para dar una vuelta por Vélez Sarsfield. Confirmá días y horarios en la fuente.',
    source: 'https://buenosaires.gob.ar/cultura/conoce-los-centros-culturales',
  },
  'cc-la-paternal': {
    about: 'Es uno de los centros culturales de la red de la Ciudad de Buenos Aires, que el Gobierno porteño lista con su dirección, barrio y días de atención. Este queda en Caracas 1249, en Villa General Mitre. Son espacios de cercanía donde se dan talleres, se arman muestras y se programan espectáculos para vecinos y visitantes.',
    tip: 'Mirá la agenda del centro antes de ir y aprovechá para dar una vuelta por Villa General Mitre. Confirmá días y horarios en la fuente.',
    source: 'https://buenosaires.gob.ar/cultura/conoce-los-centros-culturales',
  },
  'cc-la-usina': {
    about: 'Es uno de los centros culturales de la red de la Ciudad de Buenos Aires, que el Gobierno porteño lista con su dirección, barrio y días de atención. Este queda en Santo Domingo 2752, en Barracas. Son espacios de cercanía donde se dan talleres, se arman muestras y se programan espectáculos para vecinos y visitantes.',
    tip: 'Mirá la agenda del centro antes de ir y aprovechá para dar una vuelta por Barracas. Confirmá días y horarios en la fuente.',
    source: 'https://buenosaires.gob.ar/cultura/conoce-los-centros-culturales',
  },
  'cc-lino-spilimbergo': {
    about: 'Es uno de los centros culturales de la red de la Ciudad de Buenos Aires, que el Gobierno porteño lista con su dirección, barrio y días de atención. Este queda en Roque Pérez 3545, en Saavedra. Son espacios de cercanía donde se dan talleres, se arman muestras y se programan espectáculos para vecinos y visitantes.',
    tip: 'Mirá la agenda del centro antes de ir y aprovechá para dar una vuelta por Saavedra. Confirmá días y horarios en la fuente.',
    source: 'https://buenosaires.gob.ar/cultura/conoce-los-centros-culturales',
  },
  'cc-lola-mora': {
    about: 'Es uno de los centros culturales de la red de la Ciudad de Buenos Aires, que el Gobierno porteño lista con su dirección, barrio y días de atención. Este queda en Río de Janeiro 986, en Caballito. Son espacios de cercanía donde se dan talleres, se arman muestras y se programan espectáculos para vecinos y visitantes.',
    tip: 'Mirá la agenda del centro antes de ir y aprovechá para dar una vuelta por Caballito. Confirmá días y horarios en la fuente.',
    source: 'https://buenosaires.gob.ar/cultura/conoce-los-centros-culturales',
  },
  'cc-macedonio-fernandez': {
    about: 'Es uno de los centros culturales de la red de la Ciudad de Buenos Aires, que el Gobierno porteño lista con su dirección, barrio y días de atención. Este queda en Martiniano Leguizamón 1470, en Mataderos. Son espacios de cercanía donde se dan talleres, se arman muestras y se programan espectáculos para vecinos y visitantes.',
    tip: 'Mirá la agenda del centro antes de ir y aprovechá para dar una vuelta por Mataderos. Confirmá días y horarios en la fuente.',
    source: 'https://buenosaires.gob.ar/cultura/conoce-los-centros-culturales',
  },
  'cc-nicolas-olivari': {
    about: 'Es uno de los centros culturales de la red de la Ciudad de Buenos Aires, que el Gobierno porteño lista con su dirección, barrio y días de atención. Este queda en Castro 954, en Boedo. Son espacios de cercanía donde se dan talleres, se arman muestras y se programan espectáculos para vecinos y visitantes.',
    tip: 'Mirá la agenda del centro antes de ir y aprovechá para dar una vuelta por Boedo. Confirmá días y horarios en la fuente.',
    source: 'https://buenosaires.gob.ar/cultura/conoce-los-centros-culturales',
  },
  'cc-osvaldo-pugliese': {
    about: 'Es uno de los centros culturales de la red de la Ciudad de Buenos Aires, que el Gobierno porteño lista con su dirección, barrio y días de atención. Este queda en Aráoz 234, en Villa Crespo. Son espacios de cercanía donde se dan talleres, se arman muestras y se programan espectáculos para vecinos y visitantes.',
    tip: 'Mirá la agenda del centro antes de ir y aprovechá para dar una vuelta por Villa Crespo. Confirmá días y horarios en la fuente.',
    source: 'https://buenosaires.gob.ar/cultura/conoce-los-centros-culturales',
  },
  'cc-roberto-arlt': {
    about: 'Es uno de los centros culturales de la red de la Ciudad de Buenos Aires, que el Gobierno porteño lista con su dirección, barrio y días de atención. Este queda en Av. Avellaneda 2547, en Flores. Son espacios de cercanía donde se dan talleres, se arman muestras y se programan espectáculos para vecinos y visitantes.',
    tip: 'Mirá la agenda del centro antes de ir y aprovechá para dar una vuelta por Flores. Confirmá días y horarios en la fuente.',
    source: 'https://buenosaires.gob.ar/cultura/conoce-los-centros-culturales',
  },
  'cc-roberto-santoro': {
    about: 'Es uno de los centros culturales de la red de la Ciudad de Buenos Aires, que el Gobierno porteño lista con su dirección, barrio y días de atención. Este queda en Giribone 1961, en Villa Ortúzar. Son espacios de cercanía donde se dan talleres, se arman muestras y se programan espectáculos para vecinos y visitantes.',
    tip: 'Mirá la agenda del centro antes de ir y aprovechá para dar una vuelta por Villa Ortúzar. Confirmá días y horarios en la fuente.',
    source: 'https://buenosaires.gob.ar/cultura/conoce-los-centros-culturales',
  },
  'cc-saladiyo': {
    about: 'Es uno de los centros culturales de la red de la Ciudad de Buenos Aires, que el Gobierno porteño lista con su dirección, barrio y días de atención. Este queda en Berón de Astrada 5920, en Villa Lugano. Son espacios de cercanía donde se dan talleres, se arman muestras y se programan espectáculos para vecinos y visitantes.',
    tip: 'Mirá la agenda del centro antes de ir y aprovechá para dar una vuelta por Villa Lugano. Confirmá días y horarios en la fuente.',
    source: 'https://buenosaires.gob.ar/cultura/conoce-los-centros-culturales',
  },
  'cc-sebastian-piana': {
    about: 'Es uno de los centros culturales de la red de la Ciudad de Buenos Aires, que el Gobierno porteño lista con su dirección, barrio y días de atención. Este queda en Puán 360, en Caballito. Son espacios de cercanía donde se dan talleres, se arman muestras y se programan espectáculos para vecinos y visitantes.',
    tip: 'Mirá la agenda del centro antes de ir y aprovechá para dar una vuelta por Caballito. Confirmá días y horarios en la fuente.',
    source: 'https://buenosaires.gob.ar/cultura/conoce-los-centros-culturales',
  },
  'cc-tato-bores': {
    about: 'Es uno de los centros culturales de la red de la Ciudad de Buenos Aires, que el Gobierno porteño lista con su dirección, barrio y días de atención. Este queda en Soler 3929, en Palermo. Son espacios de cercanía donde se dan talleres, se arman muestras y se programan espectáculos para vecinos y visitantes.',
    tip: 'Mirá la agenda del centro antes de ir y aprovechá para dar una vuelta por Palermo. Confirmá días y horarios en la fuente.',
    source: 'https://buenosaires.gob.ar/cultura/conoce-los-centros-culturales',
  },
  'cc-versalles': {
    about: 'Es uno de los centros culturales de la red de la Ciudad de Buenos Aires, que el Gobierno porteño lista con su dirección, barrio y días de atención. Este queda en Bruselas 785, en Versalles. Son espacios de cercanía donde se dan talleres, se arman muestras y se programan espectáculos para vecinos y visitantes.',
    tip: 'Mirá la agenda del centro antes de ir y aprovechá para dar una vuelta por Versalles. Confirmá días y horarios en la fuente.',
    source: 'https://buenosaires.gob.ar/cultura/conoce-los-centros-culturales',
  },
  'parque-rivadavia': {
    about: 'Se inauguró en 1928 sobre terrenos de la antigua finca de la familia Lezica. Tiene unas 5,2 hectáreas según el catastro de la Ciudad, un pequeño lago artificial con anfiteatro, la noria original que hoy funciona como fuente y el Monumento a la Madre de Luis Perlotti. Todos los días hay feria de libros, revistas y discos usados, y los domingos la de sellos y monedas.',
    tip: 'Combinalo con el Parque Centenario, que queda a pocos minutos, y buscá la feria de filatelia un domingo. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/parque-rivadavia-0',
  },
  'parque-los-andes': {
    about: 'Ocupa la manzana entre Corrientes, Dorrego, Jorge Newbery y Guzmán. Fue cementerio tras la fiebre amarilla de 1871, se cerró en 1886 y recibió su nombre actual en 1904. Tiene jacarandás, tipas, plátanos y arces, la escultura de bronce de Luis Perlotti sobre Corrientes, un santuario de la Virgen y un templete de la Difunta Correa. Enfrente está el Barrio Parque Los Andes, de 1928.',
    tip: 'Los fines de semana suele haber feria en el parque; después caminá hasta el Mercado de Pulgas o el Cementerio de la Chacarita. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/parque-los-andes',
  },
  'parque-roca': {
    about: 'La Municipalidad lo creó en 1978 sobre terrenos de la vieja Quinta del Molino. Tiene escuelas y canchas de tenis, una escuela de sófbol, canchas de fútbol, básquet y vóley, una pileta y una pista de atletismo. En 2006 se inauguró el estadio Mary Terán de Weiss y en 2018 se sumó el complejo de alto rendimiento de los Juegos Olímpicos de la Juventud.',
    tip: 'Si hay un partido o torneo en el estadio, la zona se anima mucho: sumalo a una vuelta por el sur de la Ciudad. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/parque-roca',
  },
  'plaza-clemente': {
    about: 'Lleva el nombre del personaje de Caloi y nació tras años de pedidos de los vecinos para convertir un baldío en espacio público. Tiene forma de gota y está pensada con criterios de sustentabilidad. Se puede descansar en el anfiteatro y las mesas, mirar el observatorio de mariposas, usar el patio de juegos inclusivo y recorrer una senda con vegetación educativa.',
    tip: 'Queda justo enfrente de la Plaza Mafalda y cerca del Mercado de Pulgas: se arma una tarde de plazas y feria. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/plaza-clemente',
  },
  'parque-de-innovacion': {
    about: 'Combina espacios verdes al aire libre con un nodo tecnológico, educativo y científico, y está abierto de día y de noche. Su símbolo es Arbórea Magna, una escultura de 34 metros de Nicola Costantino hecha con cerámica Nerikomi, que se ilumina con LED y se ve de cerca desde un mirador al que se llega por pasarelas curvas. También funciona el Centro de Inmersividad, con un domo de 20 metros para proyecciones de 360 grados.',
    tip: 'Conviene ir al atardecer para ver la escultura iluminada y seguir con una caminata hacia la costanera. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/parque-de-innovacion',
  },
  'parque-micaela-bastidas': {
    about: 'Se inauguró en enero de 2003 y lo diseñaron los arquitectos Néstor Magariños, Irene Joselevich y Graciela Novoa. Ocupa 5,4 hectáreas y sus sectores se conectan por caminos y escaleras. Se recorre pasando por la Plaza del Huerto, la Plaza de los Niños y la Plaza del Sol, a pocas cuadras de los diques y de la Reserva Ecológica Costanera Sur.',
    tip: 'Es un buen respiro verde para después de caminar por los diques; llevá algo para tomar, porque dentro hay poco. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/parque-micaela-bastidas',
  },
  'parque-carlos-thays': {
    about: 'Ocupa más de cuatro hectáreas sobre Libertador y Callao, donde funcionó el parque de diversiones Italpark hasta 1990. Entre sus esculturas están la de Marta Minujín dedicada a las Naciones Unidas, el Torso Masculino de Fernando Botero y El Árbol de Néstor Basterretxea. En la esquina está la antigua torre de agua de 1915, hoy sede del Museo de Arquitectura.',
    tip: 'Queda a pasos de la Plaza Francia y de la Floralis Genérica, así que entra bien en un recorrido por Recoleta. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/parque-carlos-thays',
  },
  'parque-indoamericano': {
    about: 'Es uno de los grandes espacios verdes del sur. La Ciudad le sumó en 2025 un circuito de futgolf entre la avenida Escalada y Batlle y Ordóñez, en un terreno que estaba en desuso, y un patio de juegos con temática de playa. Tiene canchas deportivas, postas aeróbicas y pista de atletismo, y hay clases gratuitas de gimnasia y ritmos con inscripción.',
    tip: 'Probá el futgolf, que mezcla fútbol y golf y se juega con una pelota común. Confirmá días y horarios en la fuente.',
    source: 'https://buenosaires.gob.ar/gcaba_historico/comuna-8/noticias',
  },
  'parque-rabanal': {
    about: 'Se inauguró en 2023 a lo largo de 13 cuadras del bulevar Francisco Rabanal. La Ciudad lo presenta con un puente colgante y el patio de juegos más grande de Buenos Aires. En diciembre de 2025 se sumó un circuito deportivo y recreativo, y el sector tiene calistenia, canchas de fútbol tenis, mesas de ping pong y postas aeróbicas.',
    tip: 'Es un plan de tarde para ir con chicos o con la pelota: llevá agua y sombrero, porque es un espacio abierto. Confirmá días y horarios en la fuente.',
    source: 'https://buenosaires.gob.ar/gcaba_historico/comuna-8/noticias',
  },
  'plaza-nicolas-granada': {
    about: 'El Gobierno de la Ciudad la renovó por completo en marzo de 2025, en Zelarrayán y Murguiondo. Sumó un patio de juegos para chicos con mejor seguridad, estaciones de ejercicio al aire libre, una cancha de básquet informal para jóvenes y adultos, nuevos caminos y más vegetación con sectores de descanso.',
    tip: 'Es una plaza barrial para ir con chicos; si venís al sur, combinala con el Parque de la Ciudad. Confirmá días y horarios en la fuente.',
    source: 'https://buenosaires.gob.ar/gcaba_historico/noticias/un-espacio-renovado-para-el-juego-y-el-deporte-en-plaza-nicolas-granada',
  },
  'reserva-ciudad-universitaria-costanera-norte': {
    about: 'Cogestionada por la UBA y la Ciudad, abrió al público en 2022. Ocupa 23 hectáreas ganadas al río con escombros en los años 60 y 70, y tiene un golfo artificial al que los estudiantes llaman el pantano. Hay ceibos, sauces criollos, alisos de río y talas, y se ven patos, garzas y coipos. Se entra por detrás del Pabellón 3 de Ciudad Universitaria.',
    tip: 'Llevá agua y repelente en verano; combinala con el Parque de la Memoria, que queda al lado. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/reserva-ecologica-costanera-norte',
  },
  'parque-salguero': {
    about: 'Está en el cruce de Salguero y la avenida Costanera, frente al Aeroparque Jorge Newbery, donde antes funcionaba un club de golf privado. Tiene 14,3 hectáreas con canchas de básquet, mesas de ping pong, pista de patinaje y aparatos de gimnasia. Se camina, se corre o se anda en bici con vista al río, y también se puede pescar o mirar los aviones.',
    tip: 'Se puede seguir caminando hasta el Parque Carrasco, que está pegado, y volver por la costanera. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/como-disfrutar-de-la-nueva-costa-de-la-ciudad-de-la-buenos-aires',
  },
  'parque-carrasco': {
    about: 'Es un espacio costero de 9 hectáreas, vecino del Parque Salguero y frente al Aeroparque, donde antes había boliches. Tiene lugar para jugar al fútbol y andar en skate. El Patio del Hornero Gigante está inspirado en el ave nacional y la fauna del río, con un mangrullo en forma de nido, hamacas, vegetación nativa y una zona para los más chicos.',
    tip: 'Llevá mate y una pelota; en días de viento puede refrescar mucho a la orilla del río. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/mejores-plazas-juegos-infantiles',
  },
  'parque-del-vega': {
    about: 'Está unos 3 kilómetros al norte del Parque Carrasco, sobre la avenida Rafael Obligado. Son 9 hectáreas de tierras ganadas al río con zonas para picnic, bicisendas y espacio para skate. Tiene una colina desde donde se ven la ciudad, el río y los aviones, y se une con el Parque Costero, que suma senderos y un paseo costero de 900 metros con escalinatas junto al agua.',
    tip: 'Ideal para ver el atardecer desde la colina; sumá una vuelta en bici por la costanera. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/como-disfrutar-de-la-nueva-costa-de-la-ciudad-de-la-buenos-aires',
  },
  'parque-norte': {
    about: 'Queda en Cantilo y Güiraldes, frente a Ciudad Universitaria. Según Time Out tiene tres piletas grandes, un sector para chicos, una pileta para adultos, espacios verdes y canchas. Es uno de los planes de verano más buscados de la Ciudad para pasar el día al aire libre. Figura en una guía de Time Out Buenos Aires.',
    tip: 'En los días de calor conviene llegar temprano para conseguir lugar a la sombra. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/piletas-para-disfrutar-verano-open-land-park-parque-norte-parque-chacabuco',
  },
  'parque-manuel-belgrano-kdt': {
    about: 'Funciona en Salguero 3450, en el predio que se conocía como KDT. Time Out destaca sus circuitos de ciclismo y su playón de patín, y la Ciudad lo incluye entre las sedes de las piletas públicas de verano, junto con los polideportivos. Es un espacio pensado para hacer deporte al aire libre en el corazón de Palermo.',
    tip: 'Llevá patines o bici y fijate si la pileta está habilitada en la temporada. Confirmá días y horarios en la fuente.',
    source: 'https://www.buenosaires.gob.ar/noticias/las-piletas-publicas-portenas-extienden-su-horario',
  },
  'plaza-armenia': {
    about: 'Está entre Armenia, Costa Rica, Nicaragua y Malabia. Es un espacio verde tranquilo, rodeado de calles adoquinadas, con una fuente donde sentarse. El patio de juegos tiene dos sectores unidos por un puente y una temática de mar y tierra, y los fines de semana hay una feria de artesanías.',
    tip: 'Va bien después de un café en Palermo Soho; los chicos aprovechan el puente de juegos. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/lugares-ideales-para-tomar-mate-al-aire-libre-en-buenos-aires',
  },
  'plaza-irlanda': {
    about: 'Se extiende entre Gaona, Donato Álvarez, Neuquén y Seguí, en el límite con Flores. Tiene mesas de ping pong, una cancha de básquet, una de fútbol, calistenia y pista de atletismo. La Ciudad dicta ahí clases gratuitas de gimnasia, ritmos y entrenamiento funcional con inscripción previa. Al frente hay un castillo que hoy funciona como escuela.',
    tip: 'Es un buen plan de domingo con mate y pelota; las clases de la Ciudad piden inscripción previa. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/lugares-ideales-para-tomar-mate-al-aire-libre-en-buenos-aires',
  },
  'parque-espana-plaza-portuaria': {
    about: 'En Amancio Alcorta y Baigorri, dentro del Parque España, la Plaza Portuaria recrea el puerto: hay dos grúas para trepar y bajar por toboganes, un resorte en forma de velero, containers de madera, hamacas, un arenero y zonas de descanso. Time Out la incluyó en su lista de mejores plazas para chicos de la Ciudad.',
    tip: 'Llevá agua y algo de comer; cerca hay poco comercio. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/mejores-plazas-juegos-infantiles',
  },
  'plaza-mafalda': {
    about: 'Queda en Conde 145, cerca del Mercado de Pulgas. Tiene un mangrullo hecho con cubos multicolores apilados, con toboganes altos para chicos más grandes, un sector para bebés, hamacas, trepadores y desafíos inspirados en la tira de Quino. Está justo enfrente de la Plaza Clemente, del personaje de Caloi.',
    tip: 'Hacé el combo con la Plaza Clemente y el Mercado de Pulgas, todo en pocas cuadras. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/mejores-plazas-juegos-infantiles',
  },
  'plaza-flor-de-loto': {
    about: 'Funciona en la Plaza Zapiola, en Mariano Acha 2001. Time Out destaca su mangrullo con forma de flor, los paneles sensoriales, las pizarras, los túneles, los resortes y un bosque de palos, con sombra para el verano. Es una de las plazas de juegos más originales del norte de la Ciudad.',
    tip: 'Los paneles sensoriales son para los más chicos; llevá agua en verano. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/mejores-plazas-juegos-infantiles',
  },
  'plaza-lunar': {
    about: 'Está dentro de la Plazoleta García Lorca, en Av. Lincoln 4351. Time Out destaca su laberinto multisensorial, una luna con constelaciones, juegos integradores accesibles, textos en lengua de señas y una pista de autos. Es una plaza pensada para que chicos con y sin discapacidad jueguen juntos.',
    tip: 'Cerca hay varios cafés de Devoto para los adultos. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/mejores-plazas-juegos-infantiles',
  },
  'plaza-olivera': {
    about: 'Se ubica en Remedios 4364. Tiene temática medieval, con un mangrullo tipo castillo, un mirador, un xilofón y un tobogán, y un sector para los más chicos con diseño botánico. Time Out la destaca entre las mejores plazas para chicos. Queda cerca del Parque Avellaneda, la antigua finca de los Olivera.',
    tip: 'Combinala con el Parque Avellaneda y su trencito. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/mejores-plazas-juegos-infantiles',
  },
  'plaza-de-la-estacion-villa-pueyrredon': {
    about: 'Está en Obispo San Alberto al 2600. Combina juegos y deporte: un gusano gigante para recorrer, un tobogán, una tirolesa, canchas de fútbol tenis y básquet, mesas de ping pong y estaciones de calistenia, con iluminación LED. Time Out la menciona entre las plazas más completas para chicos.',
    tip: 'Ideal para ir en familia con pelotas y raquetas. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/mejores-plazas-juegos-infantiles',
  },
  'plaza-de-la-television': {
    about: 'Está en Teniente Benjamín Matienzo y Conesa. El juego central es una gran caja de televisión para trepar, acompañada por una estación de radio, un camión movilero, hamacas y redes. Hay carteles con la historia de los medios. Time Out la incluye entre las plazas más divertidas para chicos de la Ciudad.',
    tip: 'Queda cerca de la Plaza Mafalda y la Plaza Clemente. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/mejores-plazas-juegos-infantiles',
  },
  'plaza-mundialista': {
    about: 'Se encuentra en Nicolás Descalzi y la avenida Soldado de la Frontera. Time Out la describe con estrellas gigantes en las que se puede entrar, toboganes, un piso que reproduce la camiseta de Argentina, un domo para escalar, una calesita y una pelota gigante para trepar.',
    tip: 'Combinala con el Parque de la Ciudad, que queda cerca. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/mejores-plazas-juegos-infantiles',
  },
  'plaza-del-castillo-onega': {
    about: 'Está en la avenida Mosconi y Bahía Blanca, dentro del polideportivo Onega. Tiene un castillo gigante con toboganes y hamacas, un espacio cercado para que los chicos jueguen sin riesgo, una zona de descanso para adultos y juegos dentro del propio castillo. El parque también suma un mini circuito de futgolf.',
    tip: 'Es un plan cómodo para ir con chicos: el cerco permite relajarse. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/mejores-plazas-juegos-infantiles',
  },
  'plaza-el-principito': {
    about: 'Está en Zuviría entre Senillosa y Doblas y hace honor a Saint-Exupéry, cuyo nombre lleva. Tiene una avioneta gigante con toboganes, hamacas, montañas para trepar, un mini anfiteatro y un mural de El Principito que se usa para sacar fotos. Time Out la ubica entre las mejores plazas para chicos.',
    tip: 'Se arma un buen día con el Parque Chacabuco, a pocas cuadras. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/mejores-plazas-juegos-infantiles',
  },
  'plazoleta-ludica-villa-urquiza': {
    about: 'Está en Nahuel Huapí y Holmberg. Tiene un mangrullo de madera de dos pisos de poca altura, una girósfera, redes, una palestra para escalar, un panel sensorial, un pizarrón, hamacas y un tobogán, todo sobre piso antigolpes. Es una plazoleta para los más chicos, según la lista de Time Out.',
    tip: 'El piso antigolpes y la baja altura la hacen cómoda para bebés y nenes chicos. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/mejores-plazas-juegos-infantiles',
  },
  'feria-artesanal-plaza-manuel-belgrano': {
    about: 'Funciona en la Plaza Manuel Belgrano, cerca de Cabildo y Juramento, y es la única feria artesanal histórica del barrio: arrancó en 1984. Se la conoce por la calidad y el detalle de los artesanos, que trabajan oficios tradicionales y urbanos como cuero, metal, madera, telar, textiles, cerámica, vitrofusión y orfebrería. Abre sábados, domingos y feriados.',
    tip: 'Sumala a un paseo por las Barrancas de Belgrano y el Barrio Chino, que están a pocas cuadras. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/atractivo/feria-artesanal-plaza-manuel-belgrano',
  },
  'feria-plaza-houssay': {
    about: 'Está en la Plaza Houssay, en Córdoba y Junín, junto a las facultades de Medicina, Farmacia, Odontología y Económicas de la UBA. Reúne unos 40 puestos de objetos de diseño y artesanías, y en algunos hay talleres donde los artesanos enseñan su oficio. Debajo del nivel de la calle funciona un patio gastronómico con varias opciones. Abre de martes a viernes.',
    tip: 'Como funciona entre semana, es una de las pocas ferias para ir un día de trabajo. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/atractivo/feria-plaza-houssay',
  },
  'feria-plaza-julio-cortazar': {
    about: 'Funciona en la Plaza Julio Cortázar, en el cruce de Honduras y Serrano. Más de 40 artistas visuales exponen y venden sus trabajos en puestos, y se puede charlar con ellos sobre sus técnicas y disciplinas. La organiza la Sociedad de Fomento de Palermo Viejo y es una opción más moderna que las ferias tradicionales de artesanías. Abre viernes, sábados, domingos y feriados.',
    tip: 'Rodeada de bares y locales de diseño, va bien para armar una tarde de Palermo Soho. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/atractivo/feria-de-plaza-julio-cortázar',
  },
  'feria-de-agronomia': {
    about: 'Time Out la incluye en su guía de ferias de enero de 2026. Funciona en Av. San Martín 4453, en Agronomía, el segundo fin de semana de cada mes. Reúne a más de 180 productores de alimentos agroecológicos, además de artesanías y yerba mate. Es una feria grande, pensada para hacer la compra de la semana y pasear.',
    tip: 'Como es mensual, chequeá en la fuente si ese fin de semana se arma. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/que-hacer/ferias-mercados-buenos-aires-compras-artesanias',
  },
  'feria-plaza-italia-libros': {
    about: 'Está sobre la avenida Santa Fe, entre Uriarte y Thames, en el borde de Plaza Italia. Existe desde 1978 y reúne unos 40 puestos de libros nuevos y usados. Además de comprar, se puede llevar libros propios para vender. Según Time Out funciona todos los días, y queda a pasos del Jardín Botánico y de los Bosques de Palermo.',
    tip: 'Vale combinarla con una caminata por el Jardín Botánico, que está al lado. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/que-hacer/ferias-mercados-buenos-aires-compras-artesanias',
  },
  'mercado-bonpland': {
    about: 'Funciona en Bonpland 1660, en Palermo Hollywood. Time Out lo describe como un mercado cooperativo enfocado en el comercio justo, los productos sustentables y los productores locales, y abre martes, miércoles, viernes y sábados. Es una alternativa a las ferias de diseño, con foco en el consumo responsable.',
    tip: 'Se combina con un café en Palermo Hollywood; llevá bolsa propia. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/que-hacer/ferias-mercados-buenos-aires-compras-artesanias',
  },
  'mercado-de-belgrano': {
    about: 'Queda en Av. Juramento 2527. Sus terrenos fueron cedidos por los herederos del escritor José Hernández en 1875, y hoy es un mercado emblemático, completamente renovado, con comercios de productos frescos y un patio exterior con terraza. Es de los mercados de barrio más visitados de la zona norte. La web de turismo de la Ciudad lo incluye en su guía de atractivos.',
    tip: 'Combinalo con las Barrancas de Belgrano y el Barrio Chino, a pocas cuadras. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/mercado-de-belgrano',
  },
  'galeria-solar-de-french': {
    about: 'Está en Defensa 1066, en San Telmo. La ciudad lo destaca como un edificio de estilo neocolonial que alberga tiendas de antigüedades y arte, con un restaurante en el piso superior. Funciona como complemento del paseo de la Feria de San Telmo y de la calle Defensa. La web de turismo de la Ciudad lo incluye en su guía de atractivos.',
    tip: 'Los domingos de feria queda muy cerca de Plaza Dorrego, así que se recorre a pie. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/bapictour/selfies-imperdibles',
  },
  'pasajes-santa-rosa-rusell-soria': {
    about: 'La Ciudad los incluye entre los lugares para sacar fotos: son pasajes angostos de Palermo, a pocos metros de la Plaza Julio Cortázar, con calles de poco tránsito, murales y arte urbano en las fachadas. Se recorren caminando, en pocos minutos, entre las calles de Palermo Soho.',
    tip: 'Hacelos antes de entrar a la feria de la Plaza Cortázar. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/bapictour/selfies-imperdibles',
  },
  'mural-frida-kahlo-palermo': {
    about: 'Está en Av. Dorrego 1735, sobre la medianera de una casa y un local antiguos. Es un mural enorme de Frida Kahlo pintado en agosto de 2015 que la Ciudad incluye entre las atracciones gratuitas. Queda a pocas cuadras del Mercado de Pulgas, así que es parada obligada para fotos si estás por ahí.',
    tip: 'Mejor de día para fotos; combinalo con el Mercado de Pulgas y las plazas de Colegiales. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/article/atracciones-gratuitas-circuito-emergente',
  },
  'fileteado-porteno-abasto': {
    about: 'En la esquina de Jean Jaurès y Zelaya, en la zona del Abasto, hay fileteado porteño, la técnica ornamental típica de Buenos Aires con flores, volutas y marcos. La Ciudad lo incluye entre las atracciones gratuitas. Es un recorrido corto, ideal para ver de cerca el estilo que decoró colectivos y carros.',
    tip: 'Armalo junto al Museo de los Niños del Abasto y la casa de Carlos Gardel, que quedan a pasos. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/article/atracciones-gratuitas-circuito-emergente',
  },
  'avenida-melian-belgrano-r': {
    about: 'La calle Melián, entre Olazábal y La Pampa, está sombreada por tipas altas y flanqueada por mansiones de estilo inglés. En sus comienzos fue sede de un antiguo hipódromo. La Ciudad la incluye entre los paseos gratuitos para caminar sin apuro por Belgrano R.',
    tip: 'Va bien a pie o en bici; cerca hay cafés y la Barranca. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/article/atracciones-gratuitas-circuito-emergente',
  },
  'tranvia-historico-de-caballito': {
    about: 'Los tranvías fueron transporte urbano durante unos 100 años en Buenos Aires, hasta que desaparecieron en 1963. En los años 80 volvieron de la mano de la Asociación Amigos del Tranvía como paseo turístico. El circuito dura unos 20 minutos, sale de Emilio Mitre 500 y recorre Caballito en un tranvía real; se suspende por lluvia.',
    tip: 'Funciona sábados, domingos y feriados con salidas frecuentes; conviene sumar el Barrio Inglés cercano. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/tranvia-historico-de-caballito',
  },
  'torre-monumental': {
    about: 'Se inauguró en 1916 en el sitio de la antigua usina de gas de Retiro, y se la conoció como Torre de los Ingleses porque fue un regalo de la comunidad británica por el centenario del primer gobierno patrio. Reabrió en 2001. Sube a un mirador que domina Retiro, la estación de trenes y el puerto, y en el piso 7 se ve el reloj con péndulo de más de 4 metros.',
    tip: 'Hay días con entrada gratuita, así que fijate en la fuente. Combinala con la Plaza San Martín. Confirmá días y horarios en la fuente.',
    source: 'https://www.iprofesional.com/recreo/438225-buenos-aires-desde-arriba-los-mejores-miradores-para-observar-la-capital-federal',
  },
  'mirador-galeria-guemes': {
    about: 'La Galería Güemes une Florida con San Martín y es un edificio art nouveau de fines del siglo XIX. Su mirador está en el piso 14, a unos 87 metros de altura, y reabrió al público en 2013. Ofrece una vista de 360 grados que incluye el Río de la Plata y, en días despejados, la costa uruguaya. Hoy se visita con recorrido guiado y registro previo.',
    tip: 'Elegí un día despejado para ver el río; combinalo con una caminata por Florida. Confirmá días y horarios en la fuente.',
    source: 'https://www.lanacion.com.ar/lifestyle/los-5-mejores-lugares-para-conocer-a-buenos-aires-desde-arriba-nid09112025/',
  },
  'hipodromo-argentino-de-palermo': {
    about: 'El Hipódromo de Palermo cumplió 150 años en 2026. Con motivo del aniversario hubo jornadas abiertas con shows musicales, actividades para los chicos y puestos de comida durante el Gran Premio República Argentina, del 1 de mayo, con las tribunas llenas. Es un clásico de la ciudad para ver carreras de caballos y vivir el turf de cerca.',
    tip: 'Fijate el calendario de reuniones antes de ir y llevá ropa cómoda para las tribunas. Confirmá días y horarios en la fuente.',
    source: 'https://lanacion.com.ar/deportes/turf/need-you-tonight-tiene-muy-buena-memoria-gano-el-gran-premio-republica-argentina-por-segunda-vez-nid01052026/',
  },
  'experiencia-molino-confiteria': {
    about: 'La Confitería El Molino abrió el 9 de julio de 1916, por el centenario de la Independencia, y cerró en 1997. Pasó más de 25 años cerrada hasta que en 2014 empezó su restauración. La Experiencia Molino es una visita guiada gratuita con cupos limitados y registro previo en la web, que recorre el edificio frente al Congreso.',
    tip: 'Reservá con anticipación porque los cupos son limitados. Confirmá días y horarios en la fuente.',
    source: 'https://www.lanacion.com.ar/lifestyle/los-5-mejores-lugares-para-conocer-a-buenos-aires-desde-arriba-nid09112025/',
  },
  'parque-deportivo-costanera-norte': {
    about: 'El Gobierno de la Ciudad lo hizo para reunir los deportes extremos en un solo lugar. Tiene un skatepark de 2.500 m², una pista de longboard de 500 metros, una snakebowl de 50 metros y dos bowls, área de hockey en línea y de slalom, un circuito de mountain bike de 500 metros, espacio de slackline y varias paredes de escalada. También hay un sector para eventos y conciertos y más de 200 árboles.',
    tip: 'Llevá casco y protecciones si vas a patinar o a andar en bici. Queda sobre la costanera, cerca del Aeroparque. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/parque-deportivo-costanera-norte',
  },
  'polideportivo-colegiales': {
    about: 'Es uno de los polideportivos del Gobierno de la Ciudad y funciona en Freire 120. La Ciudad lo incluye entre las sedes de las piletas públicas que abren cada verano, junto con otros polideportivos y parques de Buenos Aires. Además, la Secretaría de Deportes ofrece actividades en estos espacios con inscripción previa.',
    tip: 'En verano conviene ir temprano: las piletas públicas se llenan los fines de semana. Confirmá días y horarios en la fuente.',
    source: 'https://www.buenosaires.gob.ar/noticias/las-piletas-publicas-portenas-extienden-su-horario',
  },
  'polideportivo-costa-rica': {
    about: 'Es uno de los polideportivos del Gobierno de la Ciudad y está en la avenida de los Constituyentes y Chorroarín. Forma parte de las sedes de las piletas públicas que abren en verano y de la red donde la Secretaría de Deportes dicta actividades con inscripción previa. Queda en el límite entre La Paternal, Villa Pueyrredón y Villa Urquiza.',
    tip: 'Preguntá por las clases abiertas de la Ciudad antes de ir, porque piden inscripción. Confirmá días y horarios en la fuente.',
    source: 'https://www.buenosaires.gob.ar/noticias/las-piletas-publicas-portenas-extienden-su-horario',
  },
  'polideportivo-pomar': {
    about: 'Es un polideportivo del Gobierno de la Ciudad ubicado en Mercedes 1300. La Ciudad lo incluye entre las sedes de las piletas públicas de verano, que se suman a las de los grandes parques. Es una opción del oeste porteño para pasar el día al aire libre sin ir a un club.',
    tip: 'Llevá ojotas, gorra y repelente; es un espacio abierto. Confirmá días y horarios en la fuente.',
    source: 'https://www.buenosaires.gob.ar/noticias/las-piletas-publicas-portenas-extienden-su-horario',
  },
  'polideportivo-santojanni': {
    about: 'Funciona en Patrón 6222 y es una de las sedes de las piletas públicas de verano de la Ciudad. Según el comunicado oficial, para entrar a la pileta de Martín Fierro, Santojanni y Pereyra hace falta reservar un turno. Es una de las alternativas del oeste para refrescarse en los meses de calor.',
    tip: 'Sacá el turno antes de ir: sin reserva no se puede entrar a la pileta. Confirmá días y horarios en la fuente.',
    source: 'https://www.buenosaires.gob.ar/noticias/las-piletas-publicas-portenas-extienden-su-horario',
  },
  'polideportivo-dorrego': {
    about: 'Está en Lisandro de la Torre y Monte y es una de las sedes de las piletas públicas que habilita la Ciudad en verano. Se suma a la red de polideportivos de Buenos Aires donde la Secretaría de Deportes ofrece actividades con inscripción previa.',
    tip: 'Puede combinarse con una vuelta por la Feria de Mataderos, que queda cerca. Confirmá días y horarios en la fuente.',
    source: 'https://www.buenosaires.gob.ar/noticias/las-piletas-publicas-portenas-extienden-su-horario',
  },
  'polideportivo-martin-fierro': {
    about: 'Funciona en Oruro 1300 y es una de las sedes de las piletas públicas de verano de la Ciudad. El comunicado oficial aclara que para ingresar a la pileta de Martín Fierro hace falta reservar un turno, igual que en Santojanni y Pereyra. Queda en San Cristóbal, cerca del límite con Parque Patricios.',
    tip: 'Reservá el turno con anticipación. Confirmá días y horarios en la fuente.',
    source: 'https://www.buenosaires.gob.ar/noticias/las-piletas-publicas-portenas-extienden-su-horario',
  },
  'polideportivo-pereyra': {
    about: 'Está en Vélez Sarsfield 1271 y es una de las sedes de las piletas públicas que abre la Ciudad en verano. Para ingresar a la pileta de Pereyra, Martín Fierro y Santojanni se necesita un turno reservado, según el comunicado oficial. Es una de las opciones del sur de Buenos Aires para pasar un día de calor.',
    tip: 'Reservá con tiempo: los cupos son limitados. Confirmá días y horarios en la fuente.',
    source: 'https://www.buenosaires.gob.ar/noticias/las-piletas-publicas-portenas-extienden-su-horario',
  },
  'skatepark-plaza-haiti': {
    about: 'Es uno de los 16 skateparks públicos que construyó la Ciudad, en la Plaza República de Haití, en Palermo. En mayo de 2026 fue sede de un evento abierto de la Liga de Deportes Urbanos, con competencias y demostraciones de skate, básquet 3x3, parkour, tricking y breaking, con más de 300 deportistas esperados. Es un espacio de acceso libre.',
    tip: 'Mirá la agenda del Gobierno de la Ciudad por si hay una fecha de la liga. Confirmá días y horarios en la fuente.',
    source: 'https://buenosaires.gob.ar/gcaba_historico/noticias/llega-la-liga-de-deportes-urbanos-palermo-y-mas-de-300-deportistas',
  },
  'circuito-ex-velodromo-bowl': {
    about: 'La Ciudad restauró el circuito del ex Velódromo Belisario Roldán, dentro del Parque Tres de Febrero, en Palermo. La obra incluyó un bowl de hormigón de 500 m² pensado para andar en skate. Se suma a la red de skateparks y espacios deportivos de la Ciudad.',
    tip: 'Aprovechá para recorrer los Bosques de Palermo antes o después. Confirmá días y horarios en la fuente.',
    source: 'https://buenosaires.gob.ar/gcaba_historico/noticias/llega-la-liga-de-deportes-urbanos-palermo-y-mas-de-300-deportistas',
  },
  'skatepark-figueroa-alcorta-juramento': {
    about: 'Figura entre los espacios deportivos públicos de la Ciudad como skatepark en el cruce de la avenida Figueroa Alcorta y la avenida Juramento, en Belgrano. Forma parte de la red de skateparks que el Gobierno porteño fue sumando en distintos barrios, junto con el de Núñez y el de Palermo.',
    tip: 'Llevá casco y protecciones; el lugar está sobre una avenida con mucho tránsito. Confirmá días y horarios en la fuente.',
    source: 'https://buenosaires.gob.ar/noticias/crece-la-oferta-deportiva-en-los-espacios-publicos-portenos',
  },
  'skatepark-villa-luro': {
    about: 'Se inauguró el 16 de septiembre de 2023 bajo la autopista, en Rivadavia y Cervantes. Tiene tres pistas: Bowl Pro, Street y una adaptada. En la apertura hubo un sector de comidas con food trucks, música en vivo, demostraciones de skate y skate adaptado, y clases de skate y roller freestyle.',
    tip: 'La pista adaptada lo hace más inclusivo que otros skateparks. Confirmá días y horarios en la fuente.',
    source: 'https://www.buenosaires.gob.ar/noticias/veni-descubrir-el-nuevo-skatepark-de-villa-luro',
  },
  'skatepark-mataderos': {
    about: 'Según la lista oficial de espacios deportivos de la Ciudad, en Av. Directorio 6250, en Mataderos, hay un skatepark acompañado por postas aeróbicas. Es uno de los pocos espacios deportivos con pista de skate en el oeste porteño. Figura en la lista oficial de espacios deportivos al aire libre de la Ciudad.',
    tip: 'Combinalo con una vuelta por la Feria de Mataderos, que queda cerca. Confirmá días y horarios en la fuente.',
    source: 'https://buenosaires.gob.ar/noticias/crece-la-oferta-deportiva-en-los-espacios-publicos-portenos',
  },
  'skatepark-villa-devoto': {
    about: 'Aparece en la lista oficial de espacios deportivos de la Ciudad: un skatepark en la avenida Francisco Beiró y San Nicolás, en Villa Devoto. Es parte de la red de skateparks públicos distribuidos por los barrios, en este caso en el oeste porteño. Figura en la lista oficial de espacios deportivos al aire libre de la Ciudad.',
    tip: 'Podés sumar un café en Devoto después de patinar. Confirmá días y horarios en la fuente.',
    source: 'https://buenosaires.gob.ar/noticias/crece-la-oferta-deportiva-en-los-espacios-publicos-portenos',
  },
  'skatepark-nunez-manuela-pedraza': {
    about: 'Según la lista oficial de la Ciudad, en Manuela Pedraza 2760, en Núñez, hay un skatepark y un playón deportivo. Es uno de los espacios de skate públicos del norte porteño, cercano al polideportivo Manuela Pedraza. Figura en la lista oficial de espacios deportivos al aire libre de la Ciudad.',
    tip: 'Podés combinarlo con el Parque Sarmiento, que está a unas cuadras. Confirmá días y horarios en la fuente.',
    source: 'https://buenosaires.gob.ar/noticias/crece-la-oferta-deportiva-en-los-espacios-publicos-portenos',
  },
  'skatepark-villa-lugano': {
    about: 'En el Barrio Lugano I y II, en Villa Lugano, la Ciudad suma un skatepark en un espacio deportivo que también tiene canchas de fútbol tenis, calistenia y mesas de ping pong. Es parte de la red de espacios deportivos públicos del sur de Buenos Aires.',
    tip: 'Va bien un fin de semana con mate, pelota y tabla. Confirmá días y horarios en la fuente.',
    source: 'https://buenosaires.gob.ar/noticias/crece-la-oferta-deportiva-en-los-espacios-publicos-portenos',
  },
  'jobs-bar-palermo': {
    about: 'Está en El Salvador 4139, en Palermo. Time Out lo incluye entre los bares con juegos de la Ciudad: tiene flippers, arcades como Daytona, máquinas de baile y tejos. Es la sede de Palermo de una cadena de bares de juegos que también tiene locales en Boedo y Núñez. Figura en una guía de Time Out Buenos Aires.',
    tip: 'Funciona mejor en grupo; ir temprano ayuda a conseguir máquinas libres. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/bares-juegos-arcade-maquinitas-pinball-bowling-juegos-mesa',
  },
  'volteretas-circo': {
    about: 'Funciona en Nicasio Oroño 566. Time Out la destaca en su guía de planes con chicos de diciembre de 2025: ofrece clases de circo, con telas, trapecio y equilibrio, y también juego libre para chicos de 1 a 13 años. Es una propuesta distinta de las colonias deportivas clásicas. Figura en una guía de Time Out Buenos Aires.',
    tip: 'Consultá en la fuente qué clases hay por edad. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/que-hacer-con-chicos-verano-ninos-planes-actividades-piletas-parques-diversion',
  },
  'plaza-aristobulo-del-valle': {
    about: 'Es una de las plazas deportivas del oeste: según la lista oficial de la Ciudad tiene calistenia, canchas de fútbol y fútbol tenis y un playón deportivo, y también mesas de ping pong. El programa Plazas Activas dicta ahí clases gratuitas de gimnasia y ritmos, con inscripción previa, con punto de encuentro en Campana y Marcos Sastre.',
    tip: 'Llevá raquetas y pelota; los fines de semana se arma mucho movimiento. Confirmá días y horarios en la fuente.',
    source: 'https://buenosaires.gob.ar/noticias/crece-la-oferta-deportiva-en-los-espacios-publicos-portenos',
  },
  'plaza-las-toscaneras': {
    about: 'Está en Villa Real y es una de las sedes del programa Plazas Activas de la Ciudad, que ofrece clases gratuitas de gimnasia y Newcom con inscripción previa. Time Out la menciona como uno de los espacios donde, de manera ocasional, el club Newbery Combate Medieval entrena en la vía pública.',
    tip: 'Mirá antes si hay entrenamiento de combate medieval, que se ve de afuera. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/que-hacer-plazas-actividades-combate-medieval-voguing-talleres-slackline',
  },
  'estadio-islas-malvinas': {
    about: 'Es el estadio de Club Atlético All Boys, en Monte Castro: el club recibió el terreno en 1959 entre Mercedes, Miranda, Chivilcoy y Álvarez Jonte, y lo inauguró el 28 de septiembre de 1963. Desde 1982 lleva el nombre Islas Malvinas. Además de partidos, es escenario recurrente de recitales.',
    tip: 'Mirá el fixture de All Boys o la cartelera de recitales antes de ir; fuera de esos días es una cancha de barrio para ver desde afuera. Confirmá fechas en la fuente.',
    source: 'https://es.wikipedia.org/wiki/Estadio_Islas_Malvinas',
  },
  'plaza-don-bosco': {
    about: 'Es una plaza de Monte Castro que Billiken cita entre los puntos más representativos del barrio, y como uno de sus espacios verdes más antiguos y renovados. Queda cerca de la zona de Elpidio González, donde también está el Centro Cultural El Taller.',
    tip: 'Combinala con el Centro Cultural El Taller y una pizza de El Fortín para armar una tarde de barrio en Monte Castro.',
    source: 'https://billiken.lat/historia/por-que-el-barrio-de-monte-castro-se-llama-asi/',
  },
  'iglesia-transparente': {
    about: 'Es un templo de la Iglesia Cristiana Evangélica en Tinogasta 5850, Villa Real, obra del arquitecto Murillo Luque, construida entre 1969 y 1970. Tiene arquitectura moderna con hormigón a la vista y recibe su nombre porque sus ventanales de acrílico de colores dejan ver el interior desde la calle.',
    tip: 'Se disfruta desde la vereda, sobre todo con luz natural; es un templo en funcionamiento, así que respetá los cultos y consultá en la fuente.',
    source: 'https://buenosaires.gob.ar/gcaba_historico/noticias/historias-de-mi-comuna-la-iglesia-transparente',
  },
  'plaza-juan-b-teran': {
    about: 'Es la plaza más grande de Villa Real: ocupa más de 21.000 m² entre las calles Nogoyá, Gordillo, Melincué y Juan E. Martínez. Lleva el nombre de Juan B. Terán, fundador y primer rector de la Universidad de Tucumán.',
    tip: 'Es un buen punto de partida para caminar el barrio: de ahí se llega a pie al Museo del Automóvil y a la Plaza Las Toscaneras.',
    source: 'https://es.wikipedia.org/wiki/Villa_Real_(Buenos_Aires)',
  },
  'plaza-de-la-bandera-velez': {
    about: 'Es una plaza de Vélez Sarsfield ubicada entre las avenidas Juan B. Justo y Gaona y la calle Belén, según la lista de lugares de interés del barrio. Es un espacio verde de escala barrial, ideal para una pausa en una zona de casas bajas.',
    tip: 'Sumala a una vuelta por Vélez Sarsfield junto al Teatro Gran Rivadavia o al Centro Cultural La Casita de la Selva.',
    source: 'https://es.wikipedia.org/wiki/V%C3%A9lez_S%C3%A1rsfield_(Buenos_Aires)',
  },
  'plaza-lavalle': {
    about: 'Está entre Talcahuano y Viamonte, frente al Palacio de Tribunales. Según la lista oficial de la Ciudad tiene calistenia, cancha de fútbol tenis y mesas de teqball, y el patio de juegos incluye hamacas con forma de bailarinas. Es una plaza céntrica donde se mezclan empleados, estudiantes y chicos.',
    tip: 'Va bien después de ver el Teatro Colón, que queda a una cuadra. Confirmá días y horarios en la fuente.',
    source: 'https://buenosaires.gob.ar/noticias/crece-la-oferta-deportiva-en-los-espacios-publicos-portenos',
  },
  'parque-de-la-estacion-balvanera': {
    about: 'Está en Perón y Gallo, cerca de la estación Once. La lista oficial de espacios deportivos de la Ciudad le asigna un playón deportivo, y según Time Out en la plaza se practican voguing y ajedrez. Es un espacio verde en un barrio muy comercial, que se usa para actividades al aire libre.',
    tip: 'Combinalo con una vuelta por el Abasto o Once. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/que-hacer-plazas-actividades-combate-medieval-voguing-talleres-slackline',
  },
  'plaza-rusia': {
    about: 'Está en La Pampa y Dragones, cerca del Lago de Regatas. Time Out destaca sus mangrullos de tres torres, las hamacas, las lomadas y los toboganes, con piso antigolpes y zonas separadas por edades. Es una de las plazas de juegos más completas de la zona norte.',
    tip: 'Combinala con el Lago de Regatas o el Parque Saint Tropez. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/mejores-plazas-juegos-infantiles',
  },
  'plaza-las-canitas': {
    about: 'Está en Báez y la avenida Dorrego, en Las Cañitas. Time Out destaca sus montañitas, túneles, juegos de equilibrio, toboganes y hamacas, y su amplio espacio verde para andar en bici, patines o jugar a la pelota. Es un buen punto para una tarde con chicos en la zona.',
    tip: 'Tiene mucho espacio libre para correr; llevá pelota o bici. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/mejores-plazas-juegos-infantiles',
  },
  'casa-gerbera': {
    about: 'Está en Estados Unidos 4167, en Boedo. Time Out la recomendó en su guía de planes con chicos para el verano: ofrece cine club infantil, talleres de teatro y juegos con palabras y cuentos, con actividades para chicos desde los 4 años y con inscripción previa. Es una propuesta chica y barrial, lejos de las colonias grandes.',
    tip: 'Consultá la programación y las vacantes con anticipación, porque la inscripción es previa. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/que-hacer-con-chicos-verano-ninos-planes-actividades-piletas-parques-diversion',
  },
  'plaza-unidad-latinoamericana': {
    about: 'Time Out la incluye en su nota de actividades originales en plazas porteñas porque es uno de los espacios donde ensayan murgas y batucadas. Sirve para cruzarse con grupos barriales que practican percusión y baile al aire libre, algo muy porteño que no figura en las guías clásicas.',
    tip: 'Los ensayos suelen verse mejor a la tarde; llevá mate y paciencia, porque los horarios cambian. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/que-hacer-plazas-actividades-combate-medieval-voguing-talleres-slackline',
  },
  'parque-las-heras': {
    about: 'Ocupa el espacio entre las avenidas Las Heras y Coronel Díaz, y las calles Salguero y Juncal. Time Out lo recomienda por sus grandes zonas de césped, las panaderías cercanas y un banco de respaldo muy alto que se volvió punto de fotos. La Ciudad también lo lista entre los espacios con mesas de ping pong.',
    tip: 'Armá un picnic con algo de las panaderías de la zona. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/lugares-ideales-para-tomar-mate-al-aire-libre-en-buenos-aires',
  },
  'parque-naciones-unidas': {
    about: 'Está entre Figueroa Alcorta, las vías del ferrocarril, la Facultad de Derecho y Brigadier General Juan Facundo Quiroga. Time Out lo recomienda como un espacio abierto frente a la escultura de la Floralis Genérica, buen lugar para tomar mate al aire libre y mirar la flor de acero que cambia con la luz.',
    tip: 'Ideal al atardecer, cuando la flor refleja el cielo. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/lugares-ideales-para-tomar-mate-al-aire-libre-en-buenos-aires',
  },
  'plaza-sucre-parques-nacionales': {
    about: 'Está entre Sucre, la avenida Figueroa Alcorta, Echeverría y Castañeda. Time Out la describe como una plaza de tamaño mediano, buena para chicos y con bares alrededor. En el centro tiene una escultura inconclusa, El sueño del lector, que le da identidad al lugar.',
    tip: 'Aprovechá los bares de la zona para hacer una pausa. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/lugares-ideales-para-tomar-mate-al-aire-libre-en-buenos-aires',
  },
  'plaza-primero-de-mayo': {
    about: 'Está en la avenida Hipólito Yrigoyen y Pasco, en Balvanera. La lista oficial de espacios deportivos de la Ciudad le asigna un playón deportivo y postas aeróbicas, y es sede de Plazas Activas, con clases gratuitas para personas mayores de 50 con inscripción previa. Es un espacio verde cerca del Congreso y del barrio de Once.',
    tip: 'Llevá ropa cómoda si querés sumarte a una clase; piden inscripción antes. Confirmá días y horarios en la fuente.',
    source: 'https://www.iprofesional.com/recreo/405798-en-que-lugares-de-la-ciudad-puedo-hacer-deportes-gratis',
  },

  'rojo-tango': {
    about: 'Espectáculo de tango en Puerto Madero, con propuesta gastronómica propia en el mismo lugar. Queda en Martha Salotti 445, en Puerto Madero. La programación cambia seguido: confirmala en su sitio oficial antes de ir.',
    tip: 'Combinalo con una caminata por los diques de Puerto Madero, que ya está en la guía.',
    source: 'https://www.rojotango.com/',
  },
  'gala-tango': {
    about: 'Show de tango tradicional con cena y clases de tango, en pleno centro porteño. Queda en 5 de Julio 434, en Monserrat. La programación cambia seguido: confirmala en su sitio oficial antes de ir.',
    tip: 'Queda a unas cinco cuadras de Plaza de Mayo: sirve para armar una noche de tango después de caminar el centro histórico.',
    source: 'https://galatango.com/',
  },
  'casa-sofia': {
    about: 'Casa de cultura y política de Palermo, sobre la calle Fitz Roy. Queda en Fitz Roy 1327, en Palermo. Lo que se ve y se hace cambia con el tiempo: mirá la programación actual en su sitio oficial antes de ir.',
    tip: 'Antes de ir, mirá en su sitio qué actividad hay ese día: el espacio funciona por propuestas.',
    source: 'https://casasofia.org.ar/',
  },
  'centro-cultural-rojas': {
    about: 'Centro cultural de la UBA sobre Corrientes, con espacio escénico, sala de cine y talleres. Queda en Av. Corrientes 2038, en Balvanera. Lo que se ve y se hace cambia con el tiempo: mirá la programación actual en su sitio oficial antes de ir.',
    tip: 'Es un plan para armar sobre Corrientes: después podés seguir por las librerías y teatros de la avenida.',
    source: 'https://www.rojas.uba.ar/',
  },
  'emergente-club-almagro': {
    about: 'Centro cultural con tres sedes: shows, fiestas, teatro y comunidad, con base en Almagro. Queda en Francisco Acuña de Figueroa 1030, en Almagro. Lo que se ve y se hace cambia con el tiempo: mirá la programación actual en su sitio oficial antes de ir.',
    tip: 'Tiene más de una sede: confirmá en su sitio cuál es la de la actividad que te interesa.',
    source: 'https://elemergente.com.ar/',
  },
  'congo-club-cultural': {
    about: 'Club cultural con salón grande, jardín arbolado y patio techado: bar con música en vivo y espacio al aire libre. Queda en Honduras 5329, en Palermo. La programación cambia seguido: confirmala en su sitio oficial antes de ir.',
    tip: 'El jardín lo hace buen plan de noche templada; mirá la agenda de shows en su sitio antes de ir.',
    source: 'https://congoclubcultural.com.ar/',
  },
  'chela-parque-patricios': {
    about: 'Espacio de cultura, comunidad y tecnología en Parque Patricios, con música y propuestas colectivas. Queda en Iguazú 451, en Parque Patricios. Lo que se ve y se hace cambia con el tiempo: mirá la programación actual en su sitio oficial antes de ir.',
    tip: 'Parque Patricios es el barrio del Distrito Tecnológico: podés sumar una vuelta por el parque.',
    source: 'https://chela.org.ar/',
  },
  'centro-cultural-espana-buenos-aires': {
    about: 'Centro cultural con programación de cine, diversidad y géneros, y otras propuestas que se consultan por fecha. Queda en Paraná 1159, en Recoleta. Lo que se ve y se hace cambia con el tiempo: mirá la programación actual en su sitio oficial antes de ir.',
    tip: 'Su agenda se filtra por fecha en el sitio oficial: elegí el día y mirá qué hay antes de ir.',
    source: 'https://cceba.aecid.es/',
  },
  'panda-rojo-espacio-cultural': {
    about: 'Espacio cultural cerca de la estación Once, con talleres, clases, seminarios y festivales. Queda en Sarmiento 3096, en Balvanera. Lo que se ve y se hace cambia con el tiempo: mirá la programación actual en su sitio oficial antes de ir.',
    tip: 'Está a metros de la línea Sarmiento: llegar en tren o subte es lo más fácil.',
    source: 'https://pandarojo.com.ar/',
  },
  'sociedad-luz': {
    about: 'Espacio de Barracas con biblioteca y sala escénica, que organiza ciclos de cine y encuentros. Queda en Suárez 1301, en Barracas. Lo que se ve y se hace cambia con el tiempo: mirá la programación actual en su sitio oficial antes de ir.',
    tip: 'Mirá si hay ciclo de cine esa semana y combinalo con una vuelta por Barracas.',
    source: 'https://sociedadluz.org.ar/',
  },
  'calvaresi-contemporaneo': {
    about: 'Galería de arte contemporáneo en San Telmo: un espacio de encuentro entre distintos lenguajes artísticos. Queda en Defensa 1136, en San Telmo. Lo que se ve y se hace cambia con el tiempo: mirá la programación actual en su sitio oficial antes de ir.',
    tip: 'Queda sobre Defensa: sumala a la vuelta por la feria y los anticuarios de San Telmo.',
    source: 'https://www.calvaresicontemporaneo.com/',
  },
  'fundacion-beethoven': {
    about: 'Fundación con auditorio que ofrece espectáculos, talleres, muestras y festivales. Queda en Av. Santa Fe 1452, en Recoleta. Lo que se ve y se hace cambia con el tiempo: mirá la programación actual en su sitio oficial antes de ir.',
    tip: 'Revisá su cartelera: los conciertos y ciclos cambian cada semana.',
    source: 'https://fundacionbeethoven.com.ar/',
  },
  'barro-arte-contemporaneo': {
    about: 'Galería de arte contemporáneo en La Boca, con muestras con curaduría que cambian durante el año. Queda en Caboto 531, en La Boca. Lo que se ve y se hace cambia con el tiempo: mirá la programación actual en su sitio oficial antes de ir.',
    tip: 'Combinala con Caminito, la Fundación Proa y la Usina del Arte, que están cerca.',
    source: 'https://www.barro.cc/',
  },
  'cafe-vinilo': {
    about: 'Café concert de Palermo con shows de música en vivo de distintos géneros todas las noches. Queda en Gorriti 3780, en Palermo. La programación cambia seguido: confirmala en su sitio oficial antes de ir.',
    tip: 'Mirá la programación y comprá la entrada en su sitio oficial antes de ir.',
    source: 'https://cafevinilo.com.ar/',
  },
  'fundacion-klemm': {
    about: 'Fundación de arte en Retiro que organiza muestras y el Premio Klemm. Queda en Av. Marcelo T. de Alvear 626, en Retiro. Lo que se ve y se hace cambia con el tiempo: mirá la programación actual en su sitio oficial antes de ir.',
    tip: 'Queda a pasos de la Plaza San Martín: se combina bien con un paseo por Retiro.',
    source: 'https://www.klemm.org.ar/',
  },
  'artexarte': {
    about: 'Espacio de exposiciones de Villa Crespo, con muestras y el Premio ArtexArte. Queda en Lavalleja 1062, en Villa Crespo. Lo que se ve y se hace cambia con el tiempo: mirá la programación actual en su sitio oficial antes de ir.',
    tip: 'Mirá la muestra actual en su sitio y seguí la tarde por las calles de Villa Crespo.',
    source: 'https://artexarte.com.ar/',
  },
  'galeria-jorge-mara-la-ruche': {
    about: 'Galería de arte de Recoleta con exposición actual, artistas representados y ferias. Queda en Paraná 1133, en Recoleta. Lo que se ve y se hace cambia con el tiempo: mirá la programación actual en su sitio oficial antes de ir.',
    tip: 'Sobre la calle Paraná hay otras galerías: Otto está en la misma cuadra.',
    source: 'https://www.jorgemaralaruche.com.ar/',
  },
  'galeria-rolf-art': {
    about: 'Galería de arte de Retiro con muestras individuales y presencia en ferias internacionales. Queda en Esmeralda 1353, en Retiro. Lo que se ve y se hace cambia con el tiempo: mirá la programación actual en su sitio oficial antes de ir.',
    tip: 'Esmeralda 1357 es la galería Vasari: dos galerías en una misma vereda.',
    source: 'https://rolfart.com.ar/',
  },
  'galeria-vasari': {
    about: 'Galería que exhibe artistas argentinos desde las vanguardias de 1960 hasta la actualidad. Queda en Esmeralda 1357, en Retiro. Lo que se ve y se hace cambia con el tiempo: mirá la programación actual en su sitio oficial antes de ir.',
    tip: 'Queda pegada a Rolf Art: se pueden recorrer las dos en la misma visita.',
    source: 'https://www.galeriavasari.com.ar/',
  },
  'galeria-otto': {
    about: 'Galería de arte de Recoleta sobre la calle Paraná, con muestras de artistas actuales. Queda en Paraná 1158, en Recoleta. Lo que se ve y se hace cambia con el tiempo: mirá la programación actual en su sitio oficial antes de ir.',
    tip: 'Queda a pocos metros de Jorge Mara - La Ruche: podés ver las dos en la misma recorrida.',
    source: 'https://ottogaleria.com/',
  },
  'galeria-praxis': {
    about: 'Galería fundada en 1977 por Miguel Kehayoglu, con sede en Buenos Aires y Nueva York. Queda en Arenales 1311, en Retiro. Lo que se ve y se hace cambia con el tiempo: mirá la programación actual en su sitio oficial antes de ir.',
    tip: 'Queda cerca de la Plaza San Martín y de las galerías de Esmeralda.',
    source: 'https://www.praxis-art.com/',
  },
  'galeria-ruth-benzacar': {
    about: 'Galería fundada en 1965 por Ruth Benzacar, comprometida con el arte contemporáneo argentino. Queda en Juan Ramírez de Velasco 1287, en Villa Crespo. Lo que se ve y se hace cambia con el tiempo: mirá la programación actual en su sitio oficial antes de ir.',
    tip: 'Revisá su sitio: muestra la exposición actual y las próximas.',
    source: 'https://ruthbenzacar.com/',
  },
  'mcmc-galeria': {
    about: 'Galería de Palermo, sobre Figueroa Alcorta, que participa en ferias de arte como arteba. Queda en Av. Figueroa Alcorta 3032, en Palermo. Lo que se ve y se hace cambia con el tiempo: mirá la programación actual en su sitio oficial antes de ir.',
    tip: 'Queda sobre Figueroa Alcorta, cerca del MALBA, que está en la guía.',
    source: 'https://mcmcgaleria.com/',
  },
  'galerias-witcomb': {
    about: 'Galería de arte argentino y latinoamericano que además convoca el Premio Witcomb de las Artes Visuales. Queda en Rodríguez Peña 1050, en Recoleta. Lo que se ve y se hace cambia con el tiempo: mirá la programación actual en su sitio oficial antes de ir.',
    tip: 'Está cerca de Santa Fe y Callao: podés sumarla a una tarde por Recoleta.',
    source: 'https://galeriaswitcomb.com.ar/',
  },
  'museo-barrio-de-flores': {
    about: 'El primer museo dedicado a un barrio de Buenos Aires: historia, objetos y patrimonio de San José de Flores. Queda en Coronel Ramón L. Falcón 1893, en Flores. Antes de ir, mirá en su sitio oficial cómo organizar la visita.',
    tip: 'Combinalo con la Plaza Flores y la Basílica de San José de Flores, que están en la guía.',
    source: 'https://museobarriodeflores.com.ar/',
  },
  'museo-casa-ricardo-rojas': {
    about: 'Casa del escritor Ricardo Rojas convertida en museo, con ciclos de lectura y actividades. Queda en Charcas 2837, en Recoleta. Antes de ir, mirá en su sitio oficial cómo organizar la visita.',
    tip: 'Fijate si hay ciclos de lectura o actividades especiales el día que querés ir.',
    source: 'https://museorojas.cultura.gob.ar/',
  },
  'museo-emigracion-gallega': {
    about: 'Museo de la Federación de Asociaciones Gallegas sobre la historia de la emigración gallega a la Argentina. Queda en Chacabuco 955, en San Telmo. Antes de ir, mirá en su sitio oficial cómo organizar la visita.',
    tip: 'Queda en San Telmo: sumalo a la vuelta por el barrio.',
    source: 'https://www.fsgallegas.org.ar/',
  },
  'museo-del-holocausto': {
    about: 'Museo que recuerda el Holocausto y trabaja la memoria y la educación, con visitas individuales y grupales. Queda en Montevideo 919, en Recoleta. Antes de ir, mirá en su sitio oficial cómo organizar la visita.',
    tip: 'Mirá en su sitio cómo se coordinan las visitas antes de ir.',
    source: 'https://www.museodelholocausto.org.ar/',
  },
  'museo-kosice': {
    about: 'Taller del artista de vanguardia Gyula Kosice, con más de 200 obras originales de escultura cinética y arte con agua. Queda en Humahuaca 4662, en Almagro. Antes de ir, mirá en su sitio oficial cómo organizar la visita.',
    tip: 'Queda en Almagro: sumalo a una vuelta por el Abasto y Palermo.',
    source: 'https://www.kosice.com.ar/',
  },
  'museo-malvinas': {
    about: 'Museo sobre la historia y la causa de Malvinas, con actividades especiales en vacaciones de invierno. Queda en Núñez. Antes de ir, mirá en su sitio oficial cómo organizar la visita.',
    tip: 'Queda en el predio de la ex ESMA, donde también está el Espacio Memoria: hay más para ver en la misma zona.',
    source: 'https://museomalvinas.cultura.gob.ar/',
  },
  'museo-mitre': {
    about: 'Casona colonial de 1785 donde vivió Bartolomé Mitre, convertida en museo con su colección. Queda en San Martín 336, en San Nicolás. Antes de ir, mirá en su sitio oficial cómo organizar la visita.',
    tip: 'Queda en el microcentro: combinalo con la Manzana de las Luces y la Plaza de Mayo.',
    source: 'https://museomitre.cultura.gob.ar/',
  },
  'cinema-devoto': {
    about: 'Cine de barrio en Villa Devoto, con cartelera de estrenos y venta de entradas por internet. Queda en Pedro Varela 4866, en Villa Devoto. Lo que se ve y se hace cambia con el tiempo: mirá la programación actual en su sitio oficial antes de ir.',
    tip: 'Un plan fácil para completar una tarde por Villa Devoto y la Plaza Arenales.',
    source: 'https://web.cinemadevoto.com.ar/',
  },
  'espacio-aguirre': {
    about: 'Sala de teatro y escuela de clown en Villa Crespo, con bar, funciones y muestras. Queda en Aguirre 1270, en Villa Crespo. La cartelera cambia seguido: mirá qué hay en su sitio oficial antes de ir.',
    tip: 'Mirá en su sitio la cartelera y las muestras antes de ir.',
    source: 'https://www.espacioaguirre.com.ar/',
  },
  'teatro-el-alambique': {
    about: 'Centro cultural con teatro y espacio de formación, en Villa Pueyrredón. Queda en Griveo 2350, en Villa Pueyrredón. La cartelera cambia seguido: mirá qué hay en su sitio oficial antes de ir.',
    tip: 'Está en el noroeste de la Ciudad: confirmá el cómo llegar con el mapa antes de ir.',
    source: 'https://teatroelalambique.com/',
  },
  'hasta-trilce': {
    about: 'Sala teatral de Almagro con bar, formación y radio, que también organiza ciclos de tango. Queda en Maza 177, en Almagro. La cartelera cambia seguido: mirá qué hay en su sitio oficial antes de ir.',
    tip: 'El bar sirve para llegar antes de la función; mirá la programación en su sitio.',
    source: 'https://hastatrilce.com.ar/',
  },
  'tadron-teatro': {
    about: 'Sala de teatro de Palermo con cartelera de espectáculos, cursos y talleres. Queda en Coronel Niceto Vega 4802, en Palermo. La cartelera cambia seguido: mirá qué hay en su sitio oficial antes de ir.',
    tip: 'Hay ciclos con entrada libre y gratuita: mirá en su sitio cuáles son.',
    source: 'https://www.tadronteatro.com.ar/',
  },
  'microteatro-buenos-aires': {
    about: 'Obras de 15 minutos para unas 20 personas en salas muy chicas, un formato teatral íntimo. Queda en Serrano 1139, en Villa Crespo. La cartelera cambia seguido: mirá qué hay en su sitio oficial antes de ir.',
    tip: 'Como cada obra dura poco, se pueden ver varias en una misma noche.',
    source: 'https://www.microteatro.com.ar/',
  },
  'teatro-picadero': {
    about: 'Teatro de Balvanera con bar, en una calle que lleva el nombre del autor de tangos. Queda en Enrique Santos Discépolo 1857, en Balvanera. La cartelera cambia seguido: mirá qué hay en su sitio oficial antes de ir.',
    tip: 'Mirá la cartelera en su sitio: cambia de una temporada a otra.',
    source: 'https://www.teatropicadero.com.ar/',
  },
  'casa-brandon': {
    about: 'Espacio cultural de Villa Crespo con proyecciones y actividades por la igualdad de derechos. Queda en Luis María Drago 236, en Villa Crespo. Lo que se ve y se hace cambia con el tiempo: mirá la programación actual en su sitio oficial antes de ir.',
    tip: 'Mirá la programación del día en su sitio: algunas propuestas son a colaboración.',
    source: 'https://brandon.org.ar/',
  },
  'espacio-cultural-san-andres': {
    about: 'Espacio cultural de la Iglesia Presbiteriana San Andrés, en Monserrat, con calendario de eventos. Queda en Perú 352, en Monserrat. Lo que se ve y se hace cambia con el tiempo: mirá la programación actual en su sitio oficial antes de ir.',
    tip: 'Queda cerca de la Manzana de las Luces: se combina con una vuelta por Monserrat.',
    source: 'https://sanandres.org.ar/',
  },
  'archibrazo': {
    about: 'Centro cultural de Almagro que cuenta 60 años de imprenta, de 1966 a 2026. Queda en Mario Bravo 441, en Almagro. Lo que se ve y se hace cambia con el tiempo: mirá la programación actual en su sitio oficial antes de ir.',
    tip: 'Revisá en su sitio la actividad del día antes de ir.',
    source: 'https://www.archibrazo.org/',
  },
  'la-galera-encantada': {
    about: 'Sala de teatro de Palermo con funciones para escuelas y cursos durante el año. Queda en Humboldt 1591, en Palermo. La cartelera cambia seguido: mirá qué hay en su sitio oficial antes de ir.',
    tip: 'Mirá en su sitio qué funciones hay antes de ir; algunas son pensadas para chicos.',
    source: 'https://www.lagaleraencantada.com.ar/',
  },
  'museo-notarial': {
    about: 'Museo del notariado argentino en Recoleta, que participa de la Noche de los Museos. Queda en Av. Callao 1542, en Recoleta. Antes de ir, mirá en su sitio oficial cómo organizar la visita.',
    tip: 'Queda sobre Callao, a pasos del Cementerio de la Recoleta.',
    source: 'https://www.museonotarial.org.ar/',
  },
  'cine-gaumont': {
    about: 'Sala de cine del INCAA, a pocas cuadras del Congreso, con ciclos de cine argentino. Queda en Av. Rivadavia 1635, en San Nicolás. Lo que se ve y se hace cambia con el tiempo: mirá la programación actual en su sitio oficial antes de ir.',
    tip: 'Mirá los ciclos y funciones en el sitio del INCAA antes de ir.',
    source: 'https://www.incaa.gob.ar/',
  },
  'plaza-canada': {
    about: 'Plaza Canadá es una plaza de 1,0 hectáreas en Retiro, registrado en el catastro de espacios verdes públicos de la Ciudad. Queda junto a la estación Retiro, a pasos de las terminales de trenes.',
    tip: 'Va bien para una pausa corta: llevá mate y combinala con otros planes del barrio.',
    source: 'https://data.buenosaires.gob.ar/dataset/espacios-verdes',
  },
  'parque-de-las-victorias': {
    about: 'Parque de las Victorias es un parque de 74,9 hectáreas en Villa Lugano, registrado en el catastro de espacios verdes públicos de la Ciudad. Es uno de los espacios verdes más extensos del sur de la Ciudad.',
    tip: 'Es grande: mirá el mapa para elegir por qué entrada ir y llevá agua y mate.',
    source: 'https://data.buenosaires.gob.ar/dataset/espacios-verdes',
  },
  'plaza-republica-oriental-del-uruguay': {
    about: 'Plaza República Oriental del Uruguay es una plaza de 3,0 hectáreas en Recoleta, registrado en el catastro de espacios verdes públicos de la Ciudad. Es un espacio verde de barrio, para una pausa al aire libre.',
    tip: 'Va bien para una pausa corta: llevá mate y combinala con otros planes del barrio.',
    source: 'https://data.buenosaires.gob.ar/dataset/espacios-verdes',
  },
  'parque-pioneros-de-la-antartida-argentina': {
    about: 'Parque Pioneros de la Antártida Argentina es un parque de 4,1 hectáreas en Saavedra, registrado en el catastro de espacios verdes públicos de la Ciudad. Es un espacio verde de barrio, para una pausa al aire libre.',
    tip: 'Va bien para una pausa corta: llevá mate y combinala con otros planes del barrio.',
    source: 'https://data.buenosaires.gob.ar/dataset/espacios-verdes',
  },
  'parque-de-flora-nativa-benito-quinquela-martin': {
    about: 'Parque de Flora Nativa Benito Quinquela Martín es un parque de 2,4 hectáreas en La Boca, registrado en el catastro de espacios verdes públicos de la Ciudad. Es un espacio verde de barrio, para una pausa al aire libre.',
    tip: 'Va bien para una pausa corta: llevá mate y combinala con otros planes del barrio.',
    source: 'https://data.buenosaires.gob.ar/dataset/espacios-verdes',
  },
  'parque-eva-duarte-de-peron': {
    about: 'Parque Eva Duarte de Perón es un parque de 2,3 hectáreas en Puerto Madero, registrado en el catastro de espacios verdes públicos de la Ciudad. Es un espacio verde de barrio, para una pausa al aire libre.',
    tip: 'Va bien para una pausa corta: llevá mate y combinala con otros planes del barrio.',
    source: 'https://data.buenosaires.gob.ar/dataset/espacios-verdes',
  },
  'parque-padre-carlos-mugica': {
    about: 'Parque Padre Carlos Mugica es un parque de 4,4 hectáreas en Saavedra, registrado en el catastro de espacios verdes públicos de la Ciudad. Es un espacio verde de barrio, para una pausa al aire libre.',
    tip: 'Va bien para una pausa corta: llevá mate y combinala con otros planes del barrio.',
    source: 'https://data.buenosaires.gob.ar/dataset/espacios-verdes',
  },
  'london-city': {
    about: 'El edificio se levantó en 1890 para una sastrería y en 1910 lo reformaron con una fachada de hierro y vidrio y una gran cúpula. Funciona como café desde 1954 y fue punto de encuentro de poetas, artistas, políticos y periodistas. Según la ficha de la Ciudad, Julio Cortázar escribió acá la novela Los Premios.',
    tip: 'Queda en la esquina de Avenida de Mayo y Perú, a pocos pasos de Plaza de Mayo: sirve de parada en un paseo por el Centro histórico. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/gastronomico/london-city',
  },
  'cafe-roma-la-boca': {
    about: 'Abrió a principios del siglo XX (la ficha de la Ciudad lo fecha en 1905) como anexo de un almacén de ramos generales, y desde los años 50 funciona solo como bar. Estuvo cerrado entre 1998 y 2000. Conserva barra y vitrinas de madera, piso damero y ladrillo a la vista, y sus ventanales dan al barrio.',
    tip: 'Es lugar de desayunos y meriendas, con medialunas y tostados: sirve para una pausa en un paseo por La Boca. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/gastronomico/cafe-roma-la-boca',
  },
  'la-giralda': {
    about: 'Abrió en 1930 como una pequeña lechería en el edificio Nordmann y su nombre homenajea a la torre de Sevilla. Cerró a fines de 2018 y, tras una restauración, volvió a abrir el 25 de agosto de 2021. Su producto emblemático es el chocolate caliente con churros, y la carta suma opciones para almorzar y cenar.',
    tip: 'Fue punto de encuentro de artistas y de gente de teatro: sirve para un chocolate antes o después de una función sobre Corrientes. Confirmá días y horarios en la fuente.',
    source: 'https://www.canal26.com/turismo/2026/09/21/abrio-en-1930-marco-las-noches-de-corrientes-y-hoy-es-una-institucion-el-bar-notable-famoso-por-sus-churros/',
  },
  'el-viejo-buzon': {
    about: 'Café y bodegón de barrio en Neuquén 1100, Caballito, reconocido como Bar Notable por la Ciudad. Según el Gobierno porteño nació como panadería hace más de un siglo y se volvió punto de poetas, bohemios y vecinos; una nota de 2025 lo ubica en funcionamiento desde 1987. Su especialidad son los platos a la olla, como el guiso de lentejas, el mondongo y el locro, y su nombre viene de un antiguo buzón rojo en la entrada.',
    tip: 'Sirve para un almuerzo de olla un día de frío, o para mirar las fotos y camisetas de Ferro que cubren las paredes. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/el-viejo-buzon',
  },
  'cafe-roma-balvanera': {
    about: 'Café Roma, también llamado Roma Bar, abrió en 1927 como almacén-bar en Anchorena y San Luis, en Balvanera. La Ciudad lo distinguió como Bar Notable en 2014 y desde la restauración de 2019 sirve pizzas de media masa al molde, con fermentación natural, cocidas en horno a gas y a leña, además de vermú de elaboración propia que se sirve tirado.',
    tip: 'Queda a pocos metros del Museo Casa Carlos Gardel y del Abasto: sirve para una pizza con vermú antes o después de ese paseo. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/gastronomico/cafe-roma-balvanera',
  },
  paulin: {
    about: 'Paulín es un bar histórico del Microcentro, en Sarmiento 635, que funciona desde 1988. Lo fundó un gallego y se hizo conocido por sus sándwiches abundantes de peceto, milanesa, lomito y tortilla. En la hora pico del almuerzo los platos empezaron a pasar sobre la barra para agilizar el servicio, y esa práctica se volvió su marca registrada.',
    tip: 'Es un almuerzo de oficina clásico del centro: conviene ir fuera del pico para no esperar. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/gastronomico/paul%C3%ADn',
  },
  'el-simbolo': {
    about: 'El Símbolo es un café bar de la avenida Corrientes 3787, en Almagro, a pocas cuadras del Abasto. Según una nota de Canal26 de 2026, abrió en 1954 como lechería y heladería del barrio, y con los años pasó a cafetería. Conserva la barra, las mesas, un espejo de tres caras y un reloj con números romanos, al estilo de los bares clásicos porteños.',
    tip: 'Va bien para un café de barra sobre Corrientes, de camino al Abasto o a una función. Confirmá días y horarios en la fuente.',
    source: 'https://turismo.buenosaires.gob.ar/es/gastronomico/el-s%C3%ADmbolo',
  },
  'antonito-boedo': {
    about: 'Antonito es una pizzería de Boedo que nació en los años 70 y era parada obligada de los hinchas después de los partidos de San Lorenzo. Cerró durante décadas y reabrió en abril de 2026 en la misma esquina de Carlos Calvo y avenida La Plata, con una carta corta y pizza al molde.',
    tip: 'Pedí la fugazzeta rellena, que es de lo más destacado de la carta. Confirmá días y horarios en su Instagram antes de ir.',
    source: 'https://www.canal26.com/historia/2026/04/27/boedo-vuelve-a-oler-a-pizza-la-mitica-pizzeria-de-los-anos-70-que-reabrio-y-revive-la-memoria-del-barrio/',
  },
  'bodegon-caballito': {
    about: 'Funciona dentro de las instalaciones del Club Caballito Juniors, sobre Nicasio Oroño, a pocos metros del Parque Centenario. Es un bodegón de comida casera y tradicional: vacío, tortilla de papas, milanesas, ñoquis, rabas y postres caseros.',
    tip: 'Se llena: reservá por teléfono o por sus redes. Después podés caminar al Parque Centenario, que queda cerca. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/mejores-bodegones-mengano-puchero-abreboca-el-globo',
  },
  'del-rio-cantina': {
    about: 'Del Río Cantina está sobre el bulevar de la avenida García del Río, a dos cuadras del Parque Saavedra. Su carta se inspira en los bodegones con acento italiano: provoleta con tomates y nueces, pastas artesanales y un menú de mediodía.',
    tip: 'Sirve para combinar con una vuelta por el Parque Saavedra. Reservá y confirmá días y horarios en su Instagram.',
    source: 'https://www.c5n.com/lifestyle/la-cantina-que-conquisto-saavedra-y-sigue-sumando-platos-emblematicos-n229990',
  },
  'umbral-devoto': {
    about: 'Umbral es una sandwichería de inspiración francesa que abrió a fines de julio de 2026 en Seis Esquinas, a tres cuadras de la Plaza Arenales. Tiene fachada bordó y mesas de madera, sándwiches artesanales con opción sin gluten y mucho pedido para llevar.',
    tip: 'Combinalo con una caminata por las calles arboladas de Villa Devoto. Confirmá días y horarios en su Instagram antes de ir.',
    source: 'https://www.c5n.com/lifestyle/donde-comer-sandwiches-artesanales-inspiracion-francesa-devoto-n251771',
  },
  'el-boliche-de-nico': {
    about: 'Parrilla de barrio sobre la avenida de los Incas, cerca de la estación De los Incas - Parque Chas de la línea B. Su plato estrella es el bife de chorizo mariposa, y también hay matambre a la pizza, milanesas, sándwiches y pastas en porciones grandes, pensadas para compartir.',
    tip: 'Se llena al mediodía y a la noche: reservá por WhatsApp. Confirmá días y horarios en la fuente.',
    source: 'https://www.timeout.com/es/buenos-aires/parrillitas-barrio-asado-carne',
  },
  'hell-experiment': {
    about: 'HELL Experiment es un experimento teatral de terror en Sarmiento 1666, a unas cuadras del Obelisco. El grupo entra como voluntario de un supuesto estudio del sueño y, de a poco, las pesadillas toman el control, con escenarios inspirados en el cine de terror, luces inquietantes y actores que rompen la cuarta pared. Es para mayores de 16.',
    tip: 'Va mejor en grupo de amigos con ganas de asustarse. Los días y horarios de función y las reservas se confirman en su sitio oficial, hell.com.ar.',
    source: 'https://bairessecreta.com/mejores-experiencias-inmersivas-buenos-aires/',
  },
  'margal-pista-de-hielo': {
    about: 'Margal es una pista de patinaje sobre hielo en Yerbal 1617, en Caballito, abierta al público con un sector de bar y restaurante. No trabaja con reserva: el ingreso es por orden de llegada, y hay patines en distintos talles, así que sirve para ir en grupo, en pareja o con chicos.',
    tip: 'Los días de vacaciones se llena: conviene ir temprano. Los horarios y las promociones del momento se confirman en su Instagram, @margal.caballito.',
    source: 'https://www.iprofesional.com/turismo/460792-las-3-mejores-pistas-para-patinar-sobre-hielo-en-buernos-aires-y-precio-por-hora',
  },
  'vr-parque-villa-crespo': {
    about: 'La sede de Villa Crespo de VR Parque, la cadena que antes se llamaba VR Arena, queda en Antezana 45. Tiene una arena de realidad virtual donde los jugadores se mueven libremente con cascos, sin cables, en grupos de varias personas, y un sector de PlayStation 5. Sirve para cumpleaños y salidas grupales.',
    tip: 'Rinde más en grupos de cuatro o más. La otra sede de la ciudad está frente al Abasto (VR Parque, Corrientes 3266). Reservá en su sitio oficial.',
    source: 'https://culturageek.com.ar/vr-parque-vr-arena-franquicias/',
  },
  'chebonche': {
    about: 'CheBonche es un bar de Villa Crespo, en Serrano 701, pensado para jugar. Tiene más de cien juegos de mesa a disposición, un metegol y una carta de comida y cócteles con opciones vegetarianas y veganas. Admite mascotas. Es un plan para amigos, para una cita distinta o para un cumpleaños.',
    tip: 'Los fines de semana a la noche se llena: conviene ir temprano o reservar. Los horarios se confirman en su Instagram.',
    source: 'https://bairessecreta.com/bares-juegos-de-mesa-buenos-aires/',
  },
  'conexion-berlin': {
    about: 'Conexión Berlín es un bar de juegos de mesa de Recoleta, en Ayacucho 1571. Su catálogo supera los mil trescientos juegos, ordenados por categoría, autor y cantidad de jugadores, y el personal explica las reglas del que elijas. Sirve para ir en grupo, en pareja o a probar algo nuevo sin tener que leer el manual.',
    tip: 'Si no conocen ninguno, pidan una recomendación según cuántos son y cuánto tiempo tienen. Los horarios se confirman en su sitio o en sus redes.',
    source: 'https://bairessecreta.com/bares-juegos-de-mesa-buenos-aires/',
  },
  'perro-negro': {
    about: 'Perro Negro es una cervecería de Villa Crespo, en Galicia 528, a pocas cuadras del Parque Centenario. Combina cerveza artesanal y cocina con máquinas arcade clásicas, entre ellas Galaga, Ms. Pac-Man, Mortal Kombat y Street Fighter II. Solo para mayores de 18.',
    tip: 'Abre de jueves a sábado a la tarde-noche, según una nota previa: confirmá días y horarios en su Instagram antes de ir.',
    source: 'https://www.timeout.com/es/buenos-aires/bares-juegos-arcade-maquinitas-pinball-bowling-juegos-mesa',
  },
  'piba-nunez': {
    about: 'PIBÄ Núñez es la sede de Núñez de un bar de pinball y cerveza, en Quesada 1605. Mezcla máquinas de pinball, una zona para sacarse fotos y una terraza con DJ. Es un plan para una noche con amigos del lado norte de la ciudad.',
    tip: 'Los horarios y las noches con DJ cambian: se confirman en el Instagram del bar antes de ir.',
    source: 'https://www.lanacion.com.ar/que-sale/cinco-actividades-para-que-los-adultos-disfruten-como-ninos-en-el-mes-de-las-infancias-nid05082026/',
  },
  'sigue-al-conejo-blanco': {
    about: 'Sigue al Conejo Blanco es un bar inspirado en Alicia en el País de las Maravillas, en Godoy Cruz 1554. La decoración y la carta siguen el tema, con pizzas en forma de corazón por la Reina Roja, y los viernes hay sesiones de tarot y astrología. También festejan cumpleaños.',
    tip: 'Abre a la noche: confirmá días y horarios en su Instagram antes de ir.',
    source: 'https://bairessecreta.com/mejores-bares-tematicos-buenos-aires/',
  },
  'bestial-skybar': {
    about: 'Bestial Skybar es un rooftop en el piso 11 de un edificio de Humboldt 2495, en Palermo. Se destaca por los cócteles de autor, que se acompañan con aperitivos y platos pequeños con ingredientes locales. Es un plan para una tarde con vista o una noche de verano.',
    tip: 'Con buen clima las mesas de la terraza se llenan: conviene reservar. Los horarios se confirman en sus redes.',
    source: 'https://bairessecreta.com/mejores-rooftop-bars-buenos-aires/',
  },
  'cima-rooftop-orno': {
    about: 'CIMA es el rooftop de la pizzería Orno, en Guatemala 4701, Palermo. Ofrece tragos de autor con productos frescos para acompañar, y la casa organiza noches de bingo con drag queens. Es una salida distinta para amigos, con terraza.',
    tip: 'Las noches de bingo y el horario de la terraza cambian: se confirman en el Instagram de Orno.',
    source: 'https://bairessecreta.com/mejores-rooftop-bars-buenos-aires/',
  },
  'tradition-rebellion': {
    about: 'Tradition & Rebellion es un rooftop de estilo elegante en el cuarto piso de Olga Cossettini 731, en Puerto Madero. Combina cocina creativa y cócteles con vista a las grúas del dique, el río y el Puente de la Mujer. Va bien para un atardecer o una cena distinta.',
    tip: 'Conviene reservar y ir al atardecer para aprovechar la vista. Los horarios se confirman en sus redes.',
    source: 'https://bairessecreta.com/mejores-rooftop-bars-buenos-aires/',
  },
  'almacen-bar-lavalle': {
    about: 'Almacén y Bar Lavalle es un Bar Notable de San Nicolás, en Lavalle 1693, a pocas cuadras de Tribunales. Un grupo de amigos lo recuperó y hoy suma música en vivo a la mesa de café. En octubre de 2026 fue sede de un concierto por el Día de los Cafés de Buenos Aires.',
    tip: 'Las noches con música se anuncian con poca anticipación: conviene mirar sus redes antes de ir.',
    source: 'https://www.lanacion.com.ar/que-sale/dia-de-los-cafes-de-buenos-aires-2026-cuando-y-donde-habra-conciertos-gratis-en-los-bares-notables-nid20102026/',
  },
  'barbaro-bar': {
    about: 'Bárbaro Bar funciona en la calle Tres Sargentos, en Retiro. Lo fundó en 1969 un grupo de artistas de la Nueva Figuración encabezado por Luis Felipe Noé, y todavía conserva obras y un interior de madera de dos niveles. En la Noche de los Bares Notables de 2026 tuvo una muestra colectiva y música en vivo.',
    tip: 'El entrepiso mira a la barra y es el rincón más tranquilo. Los días con música se confirman en sus redes.',
    source: 'https://www.fondodeolla.com/nota/barbaro-el-bar-o-bar-tres-sargentos-retiro/',
  },
  'lobby-bar-alvear': {
    about: 'El Lobby Bar del Alvear Palace es el Bar Notable que funciona dentro del hotel, sobre la avenida Alvear, en Recoleta. Recibe gente desde 1932 y conserva la boiserie original de estilo francés. Se va por un aperitivo o un cóctel clásico y no hace falta estar alojado para conocerlo.',
    tip: 'Es un salón formal: sirve para una ocasión especial. Reservas y horarios, por teléfono con el hotel.',
    source: 'https://alvearpalace.com/en/restaurants-bars/lobby-bar',
  },
  'bar-iberia': {
    about: 'Bar Iberia ocupa la esquina de Avenida de Mayo y Salta, en Monserrat, desde 1897. Durante la Guerra Civil Española fue el punto de reunión de los republicanos, enfrentado al bar de los franquistas, cruzando la calle. Cerró en 2020, lo restauraron y volvió con una carta de bodegón en la que mandan las tortillas de papa, en más de quince versiones.',
    tip: 'Las tortillas son muy grandes: pedí una para compartir. Queda bien para cerrar una caminata por Avenida de Mayo.',
    source: 'https://www.lanacion.com.ar/revista-lugares/de-refugio-republicano-a-templo-de-la-tortilla-el-historico-bar-iberia-vuelve-a-abrir-sus-puertas-nid06012025/',
  },
  'bar-plaza-dorrego': {
    about: 'Bar Plaza Dorrego está en la esquina de Defensa y Humberto Primo, frente a la plaza más conocida de San Telmo. Funciona en una construcción de estilo italianizante de alrededor de 1880. Estuvo cinco años cerrado y reabrió en marzo de 2026 con el piso damero, el mostrador y las mesas originales recuperados.',
    tip: 'Los domingos, con la feria de San Telmo en la puerta, se llena: un día de semana se disfruta más.',
    source: 'https://www.canal26.com/historia/2026/05/03/san-telmo-revive-su-historia-el-bar-frente-a-una-plaza-emblematica-con-bodegas-de-jamones-y-el-legado-de-borges-y-sabato/',
  },
  'bar-quintino': {
    about: 'Bar Quintino es un Bar Notable de Boedo que lleva el nombre de una de sus calles, Quintino Bocayuva. Empezó como pulpería y después fue almacén con despacho de bebidas y billares. Conserva carpinterías originales y objetos que donaron los vecinos, y suma tango en vivo en fechas especiales.',
    tip: 'Combinalo con una caminata por la avenida Boedo y sus esquinas tangueras.',
    source: 'https://www.buenosaires123.com.ar/noche-de-los-bares-notables.html',
  },
  'bar-seddon': {
    about: 'Bar Seddon está en Defensa 695, en el borde de Monserrat con San Telmo. Su dueño, anticuario, lo ambientó con objetos rescatados de comercios que cerraban, y en las paredes hay obras de artistas argentinos. En la Noche de los Bares Notables de 2026 programó música y una cena show de tango.',
    tip: 'Está sobre la calle de la feria: los domingos podés pasar antes o después de recorrer Defensa.',
    source: 'https://www.buenosaires123.com.ar/noche-de-los-bares-notables.html',
  },
  'bar-cabildo-de-buenos-aires': {
    about: 'Cabildo de Buenos Aires es un Bar Notable de Monserrat, en Perú 86, a la vuelta de la Avenida de Mayo y cerca de la Legislatura porteña. Antes se llamó Los Dos Cabildos; la familia que lo atiende desde los años setenta le puso el nombre actual. No hay que confundirlo con el museo del Cabildo, que está a pocas cuadras.',
    tip: 'Sirve de parada para un café si estás recorriendo la Plaza de Mayo y la Manzana de las Luces.',
    source: 'https://buenosaires.gob.ar/bar-cabildo',
  },
  'cafe-tabac': {
    about: 'Café Tabac ocupa la esquina de avenida del Libertador y Coronel Díaz, en el límite de Palermo con Recoleta. Es un Bar Notable conocido por sus reuniones políticas y de negocios, y en 2026 también lo tomó un público más joven que va a conocer gente. Se va a tomar algo mirando la avenida.',
    tip: 'Queda a pocas cuadras del MALBA y de los parques de Palermo: buena parada después de un museo.',
    source: 'https://noticias.perfil.com/noticias/informacion-general/cafe-tabac-la-nueva-meca-del-levante.phtml',
  },
  'celta-bar': {
    about: 'Celta Bar está en Sarmiento 1701, en San Nicolás. Lo abrió en 1941 el asturiano Claudio Fernández y desde 1998 tiene un subsuelo que funciona como café concert. Mantiene la vida de bar de esquina durante el día y suma shows los fines de semana, a una cuadra de los teatros de la avenida Corrientes.',
    tip: 'Buen plan completo: algo para picar arriba y un show en el subsuelo. La cartelera se confirma en sus redes.',
    source: 'https://www.canal26.com/historia/2026/01/03/entre-un-subsuelo-historico-y-el-fantasma-de-gardel-el-bar-notable-que-atesora-los-secretos-de-buenos-aires-en-pleno-microcentro/',
  },
  'claridges-bar': {
    about: 'Claridge’s Bar es el piano bar del Hotel Claridge, en pleno Microcentro, y está en el catálogo de Bares Notables. Se inauguró en 1946 y en 2026 reabrió después de tres meses de obras que restauraron la boiserie de estilo Tudor, los vitrales, el piso damero y la barra. Tiene ciclos de jazz y de literatura.',
    tip: 'Fijate qué noches hay jazz antes de ir: cambia la experiencia. No hace falta estar alojado en el hotel.',
    source: 'https://www.infogastronomica.com.ar/el-legendario-bar-del-hotel-claridge-reabrio-despues-de-una-puesta-a-punto-80-anos-de-historias-famosos-y-tragos-en-microcentro/',
  },
  'clasica-y-moderna': {
    about: 'Clásica y Moderna es una librería con bar en la avenida Callao, en Recoleta. Está en esa dirección desde 1938 y en los años ochenta le sumó el café, nacido de las tertulias literarias que se hacían entre los libros. Reabrió en diciembre de 2023 y tiene una agenda cargada de shows de tango, jazz y musicales.',
    tip: 'La cartelera y las reservas de los shows están en su página: si vas por la música, mirala antes.',
    source: 'https://clasicaymoderna.com.ar/',
  },
  'confiteria-saint-moritz': {
    about: 'Confitería Saint Moritz está en la esquina de Esmeralda y Paraguay, en Retiro, y funciona desde 1959. Jorge Luis Borges y su madre, que vivían a pocas cuadras, venían seguido. Forma parte del catálogo de Bares Notables y en octubre de 2026 recibió un concierto por el Día de los Cafés.',
    tip: 'Combina con una vuelta por la plaza San Martín y las galerías de la zona.',
    source: 'https://www.lanacion.com.ar/que-sale/dia-de-los-cafes-de-buenos-aires-2026-cuando-y-donde-habra-conciertos-gratis-en-los-bares-notables-nid20102026/',
  },
  'el-hipopotamo': {
    about: 'El Hipopótamo está en la esquina de Brasil y Defensa, frente al Parque Lezama. Nació en 1909 con otro nombre, La Estrella del Sur, y volvió a abrir en diciembre de 2024. Conserva la barra de madera y publicidades antiguas en las paredes, con una carta de bodegón en la que se destaca el bife de lomo a caballo.',
    tip: 'En la misma esquina, cruzando, está el Bar Británico: se pueden conocer los dos en una tarde.',
    source: 'https://www.canal26.com/turismo/2026/04/20/que-comer-en-san-telmo-el-historico-bar-con-aire-de-bodegon-que-es-famoso-por-su-bife-con-lomo-a-caballo/',
  },
  'florida-garden': {
    about: 'Florida Garden abrió en 1962 en la esquina de Florida y Paraguay, en Retiro, y fue punto de encuentro de artistas y escritores de la vanguardia de esa década. Tiene dos plantas unidas por una escalera curva, columnas y barras con cobre, y una barra para tomar el café de parado, como hacen los habitués.',
    tip: 'Pedí el café en la barra si estás de paso; si tenés tiempo, subí a la planta alta.',
    source: 'https://www.infobae.com/sociedad/2025/11/30/cafetines-de-buenos-aires-el-origen-de-un-sitio-que-fue-vanguardia-y-rompio-con-lo-establecido-en-medio-de-un-entorno-conservador/',
  },
  'bar-imperio-savoy': {
    about: 'El Bar Imperio es el salón notable del Hotel Savoy, sobre la avenida Callao y a pasos del Congreso. Funciona desde 1910 y conserva molduras y esculturas de esa época. Es un lugar tranquilo para un café, un té o un cóctel, y en septiembre de 2026 tuvo música en vivo por la Noche de los Bares Notables.',
    tip: 'Combina bien con una visita a la zona del Congreso y la Confitería del Molino.',
    source: 'https://turismo.buenosaires.gob.ar/es/gastronomico/lobby-bar-imperio',
  },
  'la-flor-de-barracas': {
    about: 'La Flor de Barracas está en la esquina de Suárez y Arcamendia y cumplió 120 años en 2026. Fue fonda, bar y punto de encuentro de trabajadores del puerto y las fábricas. Cerró en 2020 y volvió en 2023, con los pisos y muebles originales, cocina de bodegón, un patio y tango.',
    tip: 'Las milanesas son enormes: alcanzan para compartir. Los fines de semana a la noche conviene reservar.',
    source: 'https://www.canal26.com/turismo/2026/11/23/cerro-en-2020-tras-114-anos-de-historia-y-reabrio-en-2023-el-bodegon-de-barracas-fundado-en-1906-que-conserva-pisos-originales-milanesas-gigantes-y-tango/',
  },
  'le-caravelle': {
    about: 'Le Caravelle es un café a la italiana de la peatonal Lavalle, en el Microcentro, que parece detenido en 1962, el año en que abrió. El café se toma en la barra, de parado o en banquetas altas, y el capuchino con mucha espuma es la especialidad. Sus relojes marcan la hora de Buenos Aires, Roma, Madrid y Atenas.',
    tip: 'Es una parada corta, no un lugar para quedarse horas: ideal entre un trámite y un paseo por el Centro.',
    source: 'https://www.canal26.com/turismo/2026/07/14/el-bar-escondido-de-buenos-aires-que-parece-detenido-en-los-anos-60-y-sirve-un-capuchino-legendario/',
  },
  'cafe-mar-azul': {
    about: 'Café Mar Azul abrió en 1939 en la esquina de Tucumán y Rodríguez Peña y nunca cambió de nombre ni de lugar. Estuvo cerrado un tiempo, hasta que un nuevo dueño lo recuperó. Conserva la barra y un sector con vidrios pintados, y en octubre de 2026 fue parte del circuito musical por el Día de los Cafés.',
    tip: 'Queda a pocas cuadras de los teatros de Corrientes: sirve para un café antes de una función.',
    source: 'https://www.lanacion.com.ar/que-sale/dia-de-los-cafes-de-buenos-aires-2026-cuando-y-donde-habra-conciertos-gratis-en-los-bares-notables-nid20102026/',
  },
  'ocho-esquinas': {
    about: '8 Esquinas funciona en Forest 1186, en un cruce donde se tocan Chacarita, Colegiales y Villa Ortúzar. Los vecinos lo conocieron como «el bar alemán» por una carta que mezcla goulash y salchichas con platos de bodegón porteño, picadas y vermut. En 2026 fue sede de conciertos de tango de los Bares Notables.',
    tip: 'La picada de quesos y fiambres es su marca de siempre: ideal para compartir con una cerveza tirada.',
    source: 'https://ochoesquinas.com.ar/',
  },
  'stylo-cafe': {
    about: 'Stylo Café es un Bar Notable de Villa Devoto con entrada por la calle Fernández de Enciso y también desde la Gran Galería Devoto. Lo abrió Guillermo Paladino en 1976 como una whiskería de amigos, y los socios que lo remodelaron en 2016 le mantuvieron el estilo. Es el café de siempre para la gente del barrio.',
    tip: 'Combinalo con una vuelta por la plaza Arenales y el polo gastronómico de Devoto.',
    source: 'https://www.canal26.com/turismo/2026/03/07/un-viaje-al-pasado-el-bar-notable-de-villa-devoto-con-mas-de-70-anos-que-mantiene-viva-la-tradicion-del-cafe-de-pocillo/',
  },
  'the-new-brighton': {
    about: 'The New Brighton ocupa el local de una sastrería inglesa abierta en 1908 en Sarmiento 645, donde se vistió el príncipe de Gales. A comienzos de los 2000 reabrió como restaurante, con los vitrales, la boiserie y la barra restaurados. Es un Bar Notable con música en vivo, y sus responsables aclararon en 2026 que sigue abierto.',
    tip: 'Mirá los vitrales y la boiserie de la vieja sastrería. Conviene confirmar la reserva antes de ir.',
    source: 'https://www.baenegocios.com/negocios/the-new-brighton-historias-y-anecdotas-del-famoso-restaurante-que-se-salvo-de-la-quiebra/',
  },
  'varela-varelita': {
    about: 'Varela Varelita es un café de barrio en la esquina de Scalabrini Ortiz y Paraguay, en Palermo. El nombre viene de su primer dueño, Varela, y de su hijo, Varelita. Fue la mesa habitual del escritor Héctor Libertella y la oficina informal de Chacho Álvarez. Mantiene el clima de bar porteño sin maquillaje.',
    tip: 'Buscá una mesa junto a la ventana y quedate a leer: acá nadie apura.',
    source: 'https://www.canal26.com/historia/2026/06/19/la-costumbre-que-vuelve-en-caba-los-bares-historicos-donde-ahora-podes-enviar-una-postal-escrita-a-mano/',
  },
  'watsons-belgrano': {
    about: 'Watson’s funciona en la vieja recova de Belgrano, al lado de la iglesia de la Inmaculada Concepción, la Redonda. En la década de 1860 el inglés Thomas Watson levantó ahí un hotel con su apellido, y el edificio está protegido como patrimonio. En septiembre de 2026 tuvo música en vivo por la Noche de los Bares Notables.',
    tip: 'Mirá la recova antes de entrar: es de lo más antiguo del barrio. Los museos Sarmiento y Larreta quedan a pasos.',
    source: 'https://www.buenosaires123.com.ar/noche-de-los-bares-notables.html',
  },
  'jw-bradley': {
    about: 'J.W. Bradley es un speakeasy de Godoy Cruz 1875, en Palermo, dedicado al Orient Express. La entrada es un vagón de época; adentro hay ladrillo a la vista, relojes antiguos, faroles y sillones ingleses. La carta imita un boleto de tren de los años 20 y cada cóctel es una estación. También se come.',
    tip: 'Al lado está The Rouge, otro bar temático: se pueden hacer los dos en la misma noche. Reservá antes de ir.',
    source: 'https://noticias.perfil.com/noticias/informacion-general/experiencias-el-auge-de-los-bares-tematicos.phtml',
  },
  'the-rouge': {
    about: 'The Rouge recrea en Palermo la atmósfera del Moulin Rouge de París. Hay terciopelo, luces rojas, rosas y un molino que por dentro es la cava de vinos. La propuesta es de coctelería y abrió en 2023. Es un plan pensado para una cita o un festejo con fotos.',
    tip: 'Se reserva desde su página, y ahí te confirman la dirección y el turno.',
    source: 'https://noticias.perfil.com/noticias/informacion-general/experiencias-el-auge-de-los-bares-tematicos.phtml',
  },
  'airport-bar': {
    about: 'Airport Bar convierte la salida en un viaje: al llegar se hace un check-in y recibe personal vestido de tripulación. Hay sectores como sala vip y cabinas, tragos con nombres de aeropuertos del mundo y, en la terraza, un avión de verdad, un Aero-45. Está en la esquina de Cabello al 3600, en Palermo.',
    tip: 'Pedí mesa en la terraza para estar cerca del avión. Conviene reservar para el fin de semana.',
    source: 'https://noticias.perfil.com/noticias/informacion-general/experiencias-el-auge-de-los-bares-tematicos.phtml',
  },
  'bar-de-la-tia-polly': {
    about: 'El bar de la Tía Polly lleva a Liniers la estética de Peaky Blinders, la serie inglesa. Los muebles y la iluminación recrean los pubs de Birmingham de entreguerras, y algunos clientes van vestidos como los personajes. Abrió en 2022, con tragos de autor y comida, lejos del circuito habitual de Palermo.',
    tip: 'Animate a la boina: es parte del juego. Horarios y reservas, en sus redes.',
    source: 'https://noticias.perfil.com/noticias/informacion-general/experiencias-el-auge-de-los-bares-tematicos.phtml',
  },
  'la-calle-bar': {
    about: 'La Calle se esconde detrás de una pizzería La Guitarrita, en Niceto Vega 4942, Palermo. Al cruzar la puerta aparece un bar que imita una calle, con grafitis, neones, plantas y luces de kermés, y música casi siempre latina. Por el ritmo es más para ir con amigos que para una charla tranquila.',
    tip: 'Tiene otra sede en Gurruchaga 732: fijate cuál elegís al reservar en su página.',
    source: 'https://lacallebar.com/',
  },
  'bar-magico': {
    about: 'Bar Mágico es un café concert de Constitución dedicado por completo a la magia. Abrió en septiembre de 1997 y se presenta como el primero de su tipo en Latinoamérica. Lo conduce el mago Marcelo Insúa y funciona como bar y como teatro, con funciones para poco público en las que los trucos pasan muy cerca.',
    tip: 'Las entradas se compran por función en su página. Llegá con tiempo para tomar algo antes del show.',
    source: 'https://www.barmagico.com.ar/',
  },
  'bar-invernadero': {
    about: 'Bar Invernadero está al pie de la Biblioteca Nacional, en Agüero 2502, Recoleta. De día es un café y de noche se vuelve un bar especializado en gin tonic tirado, que sale de varias canillas, con platitos para compartir. Es de los pocos lugares para tomar algo con el edificio de Clorindo Testa enfrente.',
    tip: 'Sumalo después de una muestra gratis en la Biblioteca Nacional o de un paseo por las plazas de Recoleta.',
    source: 'https://bairessecreta.com/mejores-bares-tematicos-buenos-aires/',
  },
  bocabajo: {
    about: 'Bocabajo, también conocido como Boca Arriba-Boca Abajo, es un restaurante a puertas cerradas en Maipú 872, en el Centro. La fachada es una lavandería y el salón está en el subsuelo, iluminado solo con velas. Se come un menú por pasos con maridaje, acompañado de recursos audiovisuales, en muy pocas mesas.',
    tip: 'Solo con reserva, que se hace por Instagram. Avisá ahí si tenés alguna restricción con la comida.',
    source: 'https://mercado.com.ar/vida-y-estilo/bocabajo-propone-experiencias-sensoriales-a-puertas-cerradas-en-el-microcentro-de-buenos-aires',
  },
  frenessi: {
    about: 'Frenessi es una cena inmersiva en Puerto Madero. Los comensales comparten una mesa central mientras las paredes cambian con proyecciones en 360 grados y hay actuaciones entre plato y plato. El menú es por pasos y una pantalla ayuda a quienes hablan otros idiomas. Es un plan de los que se hacen una vez y se cuentan.',
    tip: 'Se reserva con anticipación en su página: confirmá ahí el turno y la dirección.',
    source: 'https://frenessi.ar/',
  },
  'el-molino-dorado': {
    about: 'El Molino Dorado es un restaurante de cocina eslava en una esquina tranquila de Almagro. Lo atiende una familia llegada de Járkov, Ucrania, con recetas de la casa: sopa borsch, pelmeni y golubtsí. El salón es muy chico, con lugar para unas veinte personas, y hay más de treinta variedades de vodka para probar.',
    tip: 'Por el tamaño del salón conviene llamar y reservar antes de ir.',
    source: 'https://www.timeout.com/es/buenos-aires/restaurantes-tematicos-comer-sentirte-viaje',
  },
  'nola-palermo': {
    about: 'Nola trae a Palermo la cocina cajún y del sur de Estados Unidos, con Nueva Orleans como faro: el nombre es la sigla de la ciudad. El pollo frito es la especialidad, y también hay gumbo, pan de maíz y waffles. El local es chico, informal y suena jazz, soul y funk.',
    tip: 'Es informal y se llena rápido: temprano se consigue lugar más fácil. Ideal para compartir varios platos.',
    source: 'https://www.timeout.com/es/buenos-aires/restaurantes-tematicos-comer-sentirte-viaje',
  },
  'orei-ramen-bar': {
    about: 'Orei Ramen Bar es una barra para unas diez personas en el local 8 del Pasaje Echeverría, en el Barrio Chino de Belgrano. Nació como una ventanilla para llevar durante la pandemia y hoy el chef Roy Asato sirve unas quince variedades de ramen. Se come codo a codo, como en los locales chicos de Japón.',
    tip: 'Hay muy pocos lugares: andá temprano o en un horario raro, y evitá los domingos al mediodía.',
    source: 'https://www.timeout.com/es/buenos-aires/restaurantes-tematicos-comer-sentirte-viaje',
  },
  sarkis: {
    about: 'Sarkis es un clásico de la cocina armenia y de Medio Oriente en la esquina de Thames y Jufré, en Villa Crespo. Lo maneja la segunda generación de la familia y tiene unas cuatro décadas de historia. Se va en grupo a pedir varios platos al centro: hummus, cordero y mante, los ravioles armenios al horno.',
    tip: 'No toma reservas y suele haber fila: llegá antes de que abra o andá un día de semana.',
    source: 'https://www.timeout.com/es/buenos-aires/restaurantes-tematicos-comer-sentirte-viaje',
  },
  'valhalla-bar-vikingo': {
    about: 'Valhalla es un bar vikingo de San Telmo, en Bolívar 825. El salón está ambientado con la cultura nórdica y la carta sigue la misma idea: cerveza, tragos servidos en cuernos e hidromiel, la bebida de miel fermentada que se asocia con los vikingos. También se come, así que da para ir en grupo y quedarse.',
    tip: 'Probá la hidromiel si nunca la tomaste. El fin de semana conviene reservar desde sus redes.',
    source: 'https://www.instagram.com/valhallabarvikingo/',
  },
  'momo-manga': {
    about: 'Momo Manga se presenta como el primer manga café de la Argentina y funciona desde 2020 en un primer piso de la calle Uruguay, en San Nicolás. Se va a leer manga, tomar algo y merendar en un espacio ambientado con ese universo. Es un plan distinto para fanáticos del animé y también para quienes recién empiezan.',
    tip: 'Abre pocos días por semana y trabaja con reserva: sacala desde los enlaces de su Instagram antes de ir.',
    source: 'https://www.instagram.com/momomangaofficial/',
  },
  'cat-cafe-buenos-aires': {
    about: 'Cat Café Buenos Aires funciona en un departamento con jardín cerca del Abasto, pensado como la casa de los once gatos que viven ahí. Se entra por turnos de alrededor de una hora, con algo para tomar y algo dulce, mientras los gatos se acercan si tienen ganas. El proyecto nació en la pandemia y colabora con la adopción responsable.',
    tip: 'No tiene cartel y no se puede caer sin aviso: la reserva se hace por Instagram.',
    source: 'https://www.canal26.com/turismo/2026/09/15/un-espacio-sonado-para-hacer-gatoterapia-el-curioso-cafe-de-buenos-aires-que-es-furor-entre-los-amantes-de-los-michis/',
  },
  'cocktail-80': {
    about: 'Cocktail 80 rinde homenaje a la cultura pop de los años 70, 80 y 90. Nació en Saavedra y en 2026 se mudó a Honduras 5551, en Palermo. Hay teléfonos públicos que funcionan, televisores antiguos, casetes y tocadiscos, y la carta juega con esos recuerdos: una hamburguesa que evoca a Pumper Nic y un sándwich llamado Flaco Spinetta.',
    tip: 'Muchas guías todavía dan la dirección vieja de Saavedra: ahora está en Palermo.',
    source: 'https://bairessecreta.com/en/from-la-llama-que-llama-to-the-pumper-nic-burger-discover-this-hidden-gem-in-palermo-where-you-can-travel-back-in-time-amid-cassette-tapes-drinks-and-memories/',
  },
  'bar-rebelion': {
    about: 'Rebelión es una cantina de esquina en Gurruchaga 1795, Palermo, con terraza y mesas en la vereda. Está abierta tanto de día como de noche, así que sirve para un café, un almuerzo o un trago. Además arma talleres, eventos y encuentros ligados a la luna llena, con lecturas de tarot en algunas fechas.',
    tip: 'Mirá el calendario de eventos en su Instagram: la noche de luna llena es la más distinta.',
    source: 'https://www.instagram.com/rebelion_ba/',
  },
  'peron-peron': {
    about: 'Perón Perón es un restaurante temático inspirado en la historia del peronismo, con objetos, afiches y mensajes que los propios clientes dejan en las paredes. El primer local abrió en 2010 y el de Palermo está en Lavalleja 1388. Los platos llevan nombres alusivos y también hay actividades culturales. Tiene otras sedes, una de ellas en San Telmo.',
    tip: 'Reservá por la página eligiendo la sede de Palermo, porque hay más de una.',
    source: 'https://peronperon.ar/palermo-peron-peron/',
  },
  'arte-de-mafia': {
    about: 'Arte de Mafia es un restaurante temático de Palermo que juega con el cine y las historias de la mafia italiana. Lleva 23 años abierto, según cuenta la casa, y cocina recetas del sur de Italia: pastas caseras, ossobuco, carnes de caza y frutos de mar. Hasta los platos tienen nombres de familias y personajes.',
    tip: 'Es un plan de noche y con reserva: pedila desde su página.',
    source: 'https://artedemafia.com.ar/',
  },
  'el-buen-sabor-africano': {
    about: 'El Buen Sabor Africano está en Camargo 296, Villa Crespo, y es de los pocos restaurantes de cocina africana de Buenos Aires. Sirve platos de Camerún y de África Central, y suma cultura, historia y tradición del continente a la salida. Hay notas de prensa sobre el lugar desde hace más de quince años.',
    tip: 'Preguntá qué recomiendan para compartir si es tu primera vez. Confirmá días de apertura en sus redes.',
    source: 'https://www.instagram.com/elbuensaborafricano/',
  },
  'a-fuego-fuerte': {
    about: 'A Fuego Fuerte es la propuesta del chef Julio Lunghi en Palermo: un menú degustación de 17 pasos guiado por el fuego y los productos argentinos. Reciben a dieciséis comensales por noche, así que se parece más a una función que a un restaurante común. El menú cambia con las estaciones.',
    tip: 'Son tres horas de cena, así que andá sin apuro. Solo con reserva; la dirección actual es la de su página.',
    source: 'https://afuego-fuerte.com/',
  },
  '4ta-pared': {
    about: '4ta Pared abrió en noviembre de 2017 en la esquina de Habana y Concordia, en Villa Devoto. El chef Pablo Cerne piensa la cena como una puesta en escena: la cocina está a la vista, no hay carta y el menú por pasos cambia según la estación. Recibe a unas veinte personas por noche y está recomendado en la Guía Michelin 2026.',
    tip: 'La reserva es obligatoria. Avisá al hacerla si hay algo que no comés, porque el menú es único.',
    source: 'https://guide.michelin.com/ar/es/ciudad-autonoma-de-buenos-aires/buenos-aires_777009/restaurante/4ta-pared',
  },
  'apu-nena': {
    about: 'Apu Nena es el restaurante de tapas asiáticas de Christina Sunae y Flor Ravioli, en Aguirre 1600, Chacarita. La cocina tiene mucha influencia filipina, algo muy poco común en Buenos Aires, y trabaja con productos locales. Se puede comer en la barra, mirando la cocina, en el salón o en la terraza.',
    tip: 'Sentate en la barra si van dos: se ve cómo sale cada plato.',
    source: 'https://www.somosohlala.com/lifestyle/gastronomia/jefas-de-cocina-recorrido-por-cocinas-imperdibles-con-mujeres-al-frente-nid13032026',
  },
  albur: {
    about: 'Albur es un restaurant concert escondido en el subsuelo de un edificio de los años veinte, sobre Callao. Ahí funcionaba el teatro El 35, que pasó unas cuatro décadas cerrado hasta que lo restauraron y volvió a abrir en noviembre de 2024. Se cena mirando shows de tango y jazz en vivo, con dirección musical de Damián Mahler.',
    tip: 'Piden ir elegante. Los días de show cambian: confirmalos en su página antes de reservar.',
    source: 'https://alburrestaurantconcert.com.ar/',
  },
  'the-cavern-buenos-aires': {
    about: 'The Cavern Buenos Aires es la sede local del mítico club de Liverpool donde empezaron The Beatles, en el Paseo La Plaza. Tiene café, terraza y salas con nombres de los cuatro músicos, donde hay bandas y otros shows. Ahí mismo está el Museo Beatle, con objetos de la colección de Rodolfo Vázquez, reconocida por el Guinness.',
    tip: 'Podés hacer todo en la misma salida: museo a la tarde y show a la noche. La entrada del museo va aparte.',
    source: 'https://thecavern.com.ar',
  },
  'restaurant-armenia': {
    about: 'Restaurant Armenia funciona desde 1984 en el primer piso de la Asociación Cultural Armenia, en Palermo. Sirve recetas de familia: mante crocante con yogur, tabule, brochettes de cordero y baklava de postre. La casa también ofrece lectura de la borra del café, una costumbre de la colectividad, así que la cena se vuelve un plan completo.',
    tip: 'Preguntá qué noches hay lectura de la borra cuando reserves, si no te la querés perder.',
    source: 'https://www.instagram.com/restaurant.armenia/',
  },
  'saigon-noodle-bar': {
    about: 'Saigón Noodle Bar nació en 2016 y fue de los primeros en traer la cocina de Vietnam a Buenos Aires. En el local de San Telmo se cocina a la vista y salen sopas pho, fideos salteados, curries y nems, los arrolladitos fritos que se envuelven en hojas de lechuga. Tiene otras sedes en Palermo y Retiro.',
    tip: 'Cerrá con un café vietnamita. Si los platos te suenan desconocidos, pedí la carta con fotos.',
    source: 'https://www.instagram.com/saigonnoodlebar/',
  },
  'gibraltar-bar': {
    about: 'The Gibraltar es el pub que Alex Fullin abrió en 2001 en San Telmo, con espíritu de club inglés y paredes cubiertas de fotos de historia militar. Se va por la cerveza tirada, el fish and chips, el curry y las hamburguesas, y también a mirar partidos. Es de los bares donde más se mezclan porteños y viajeros.',
    tip: 'Si juega un equipo importante, llegá temprano: los partidos llenan la barra.',
    source: 'https://www.lanacion.com.ar/sabado/el-bar-con-impronta-inglesa-que-se-transformo-en-el-mas-iconico-de-san-telmo-nid19062026/',
  },
  'mash-british-curry-house': {
    about: 'Mash es una curry house británica, el tipo de restaurante donde los ingleses comen cocina de la India a su manera. La abrieron en 2008 Gustavo Lozano y Martyn, un argentino y un británico, en la parte más tranquila de la calle Defensa. Hay doce curries, del korma suave al panang de Malasia, y varios se pueden pedir sin carne.',
    tip: 'Trabaja de noche. Avisá si no tolerás el picante: te orientan con cuál empezar.',
    source: 'https://www.lanacion.com.ar/sabado/san-telmo-etnico-el-otro-circuito-foodie-que-convive-con-los-bares-notables-y-ofrece-cocinas-de-todo-nid02042026/',
  },
  'nikkai-shokudo': {
    about: 'Nikkai Shokudo lleva más de 25 años dentro de la Asociación Japonesa Argentina, en el límite de San Telmo. Tiene varios salones de estética tradicional y una barra chica frente al cocinero. Además de sushi, la carta suma gyozas, ramen, curry japonés, salteados y bentos, las cajas que traen varios platos en compartimentos.',
    tip: 'Si es tu primera vez, un bento sirve para probar de todo un poco.',
    source: 'https://www.lanacion.com.ar/sabado/san-telmo-etnico-el-otro-circuito-foodie-que-convive-con-los-bares-notables-y-ofrece-cocinas-de-todo-nid02042026/',
  },
  'casal-de-catalunya-restaurante': {
    about: 'El restaurante del Casal de Catalunya está dentro de un edificio de 1886 con aires de Barcelona, que comparte con el Teatro Margarita Xirgu. La cocina es catalana y mediterránea: pan con tomate, fideuá, paellas y cochinillo. Reabrió renovado después de un incendio, a cargo de Samuel Luque, que antes había sido cliente de la casa.',
    tip: 'Combina muy bien con una función en el Xirgu, que está en el mismo edificio.',
    source: 'https://www.instagram.com/elcasalrestaurante/',
  },
  'je-suis-raclette': {
    about: 'Je Suis Raclette trajo al Mercado de San Telmo una costumbre suiza: derretir el queso y rasparlo directo sobre el plato. Lo creó Alejandro Tomatis después de vivir años en ese país, y ya lleva nueve en el mercado. Hay papas con raclette, un choripán con ese queso, rösti y fondue para compartir.',
    tip: 'Los fines de semana el mercado se llena: para conseguir lugar, probá un día de semana.',
    source: 'https://www.instagram.com/jesuisraclette/',
  },
  'cang-tin': {
    about: 'Cang Tin quiere decir cantina en vietnamita. La abrieron José Delgado y Thomas Nguyen, dos cocineros que venían de trabajar en Saigón, en una esquina medio escondida al borde de las vías, cerca de Puente Carranza. La carta ronda los cuarenta platos de Vietnam y Tailandia: pho, pad thai, khao soi, dumplings y panceta crocante.',
    tip: 'Se puede ir con reserva o sin ella. Con buen tiempo, pedí mesa en la vereda.',
    source: 'https://www.instagram.com/cang.tin/',
  },
  'gran-dabbang': {
    about: 'Gran Dabbang es el restaurante que Mariano Ramón abrió en 2014, después de cocinar en la India, Tailandia y Vietnam. Mezcla esas especias con ingredientes de acá en platos pensados para compartir. El salón es chico, sobre una avenida ruidosa, con afiches de cine indio. En 2026 quedó en el puesto 20 de los mejores de América Latina.',
    tip: 'No toman reservas: conviene llegar cuando abren o ir en grupo chico.',
    source: 'https://www.theworlds50best.com/latinamerica/en/the-list/Gran-Dabbang.html',
  },
  'yatai-yatoi': {
    about: 'Yatai Yatoi toma su nombre de los puestos callejeros japoneses y arma alrededor un mundo de neones y carteles. El local del Pasaje Echeverría, en el Barrio Chino, mezcla platos de Japón, Corea, Vietnam, China y Tailandia: baos, ramen, pad thai y brochettes. En Palermo tiene otra sede, con una sala privada de karaoke.',
    tip: '¿Querés cantar? El karaoke está en la sede de Palermo, en Costa Rica 5802, y va con reserva.',
    source: 'https://www.instagram.com/yataiyatoi/',
  },
  'ao-kuma-cafe': {
    about: 'Ao Kuma, oso azul en japonés, es un café de Palermo que abrió en 2019 y mira todo con ojos de animé. La pastelería sale con caras y formas de animales, y se puede acompañar con matcha, tés o café. En el mismo lugar funciona una tienda de la editorial Ivrea, así que la merienda termina entre mangas.',
    tip: 'Abre pocos días por semana: mirá los horarios en su Instagram antes de ir.',
    source: 'https://www.instagram.com/aokumacafe/',
  },
  'knowhere-cafe': {
    about: 'Knowhere es un café montado dentro de una tienda de coleccionables de cine, series, historietas y animé. Se come rodeado de estatuas de Marvel, Star Wars y otros mundos, y arriba hay una terraza con barra y más guiños para descubrir. Sirve desde una merienda hasta una cena con tragos.',
    tip: 'Subí al primer piso aunque no vayas a comprar: ahí están el local de venta y la terraza.',
    source: 'https://www.instagram.com/knowhere.cafe/',
  },
  'malvon-villa-crespo': {
    about: 'Malvón ocupa una casona del siglo XIX en Villa Crespo y todavía parece una casa: espejos, cuadros, sillones y un patio con enredaderas. Tiene panadería y pastelería propias, almuerzos, meriendas y un brunch que se sirve los fines de semana y feriados. Es de esos lugares para ir sin apuro y quedarse charlando.',
    tip: 'Para el brunch del domingo conviene llegar temprano. Si hay sol, pedí el patio.',
    source: 'https://www.instagram.com/malvonba/',
  },
  'w-karaoke': {
    about: 'W Karaoke es un noraebang, el karaoke al estilo coreano: cada grupo reserva su sala, con su propia decoración y buen sonido, y canta sin público. Hay salas para pocos amigos y otras para festejos de hasta 25 personas. Está en un pasaje lleno de restaurantes coreanos, y la carta sigue esa línea: ramen, mandu y pollo picante.',
    tip: 'Reservá con varios días de anticipación. Podés cenar antes en alguno de los restaurantes del pasaje.',
    source: 'https://www.instagram.com/w.karaoke.ba/',
  },
  'mp3-norebang': {
    about: 'MP3 Norebang empezó recibiendo sobre todo a la comunidad coreana de Flores y se abrió al resto de la ciudad cuando el Gangnam Style se hizo famoso, en 2012. Tiene salas privadas para grupos de hasta 15 o 25 personas, así que solo te escuchan tus amigos. También hay comida y bebida a la carta.',
    tip: 'Es solo para mayores de 18. Conviene ir en grupo, porque se alquila la sala entera.',
    source: 'https://www.instagram.com/mp3.norebang/',
  },
  'mastropueblo-karaoke': {
    about: 'Mastropueblo es un clásico para cantar en Colegiales, casi en el límite con Belgrano. Acá no hay salas privadas: se sube al escenario y el salón acompaña. El catálogo pasa las 2.500 canciones, de rock nacional a cumbia y pop. También sirve cenas y tragos, y es habitual encontrarse con cumpleaños y despedidas en las otras mesas.',
    tip: 'Abre los fines de semana y entran unas 90 personas: reservá si van en grupo.',
    source: 'https://mastropueblo.com/m/',
  },
  'kenis-bar': {
    about: 'Keni’s es de los pocos bares porteños donde el karaoke es el plan principal. Tiene un salón grande con escenario, y el que quiere sube a cantar frente a las mesas. Organiza noches temáticas y, cuando termina la ronda de canciones, sube la música y se arma baile. Es una salida sin vueltas para ir con amigos.',
    tip: 'Antes de ir, fijate en su Instagram qué noche temática toca y si hay que reservar.',
    source: 'https://www.instagram.com/kenis.bar/',
  },
  'kronopios-cantobar': {
    about: 'Kronopios es un bar pensado para festejar. La noche arranca con cena y tragos en la mesa, con pizza artesanal y opciones vegetarianas y sin TACC, sigue con karaoke y juegos en el escenario, y termina con DJ y baile. Lo eligen mucho para cumpleaños y despedidas, así que el clima es de fiesta y casi siempre se sube a cantar de a varios.',
    tip: 'Va mejor en grupo y con reserva. Si buscás una noche tranquila, no es este lugar.',
    source: 'https://kronopios.com.ar/karaoke-en-buenos-aires-kronopios-cantobar/',
  },
  'orno-pizzeria': {
    about: 'Orno es una pizzería y cantina italiana en la esquina que en los años 80 fue La Esquina del Sol, un pub donde tocaron Sumo, Soda Stereo y los Redondos. Hace pizzas napolitanas y también al estilo Detroit, más altas y crocantes. Algunas noches hay karaoke: anotás tu canción en un papel y te llaman al escenario.',
    tip: 'El karaoke no es todas las semanas: mirá la agenda en su Instagram. Arriba está CIMA, su terraza.',
    source: 'https://www.lanacion.com.ar/revista-lugares/fue-reducto-del-rock-nacional-y-hoy-es-una-pizzeria-el-detalle-secreto-con-que-le-rinde-tributo-a-su-nid06022024/',
  },
  furaibo: {
    about: 'Furaibo es restaurante, casa de té y templo budista a la vez. Ocupa una de las casas más antiguas de la ciudad, ambientada como un templo japonés, con jardines zen. Se va sobre todo por el ramen, que es la especialidad, aunque también hay sushi y otros platos tradicionales. Pocos lugares del Centro te sacan tanto de Buenos Aires.',
    tip: 'Recorré la casa antes de sentarte. Si te interesan las ceremonias del té, consultá por la agenda.',
    source: 'https://www.instagram.com/furaiboba/',
  },
  'musgo-palermo': {
    about: 'Musgo es el restaurante que Konstantin Voronin y Ksenia Romantsova abrieron en mayo de 2024, después de emigrar desde Rusia. Llaman Patagandi a su cocina: cordero, langostinos y merluza negra de la Patagonia, salsas y cocciones de Asia y la estética simple de los países escandinavos. Los platos son chicos y se comparten, y también hay menú por pasos.',
    tip: 'Si querés conocerlo sin hacer una cena larga, los fines de semana sirven brunch.',
    source: 'https://www.canal26.com/turismo/2026/12/02/en-2024-dos-rusos-abrieron-un-restaurante-en-buenos-aires-dos-anos-despues-ofrecen-un-menu-de-ocho-pasos-con-sabores-de-la-patagonia-y-un-nuevo-concepto-gastronomico/',
  },
  'querida-rosa': {
    about: 'Querida Rosa abrió en octubre de 2023 en Villa Crespo, con una ambientación que recuerda la casa de una abuela armenia. En la mesa hay mante, spanakopita, subereg y un chipá con basterma, que mezcla dos mundos. El café se prepara sobre arena caliente y después te pueden leer la borra. Algunos fines de semana la comida termina en baile.',
    tip: 'Pedí el café en la arena aunque no te leas la borra: ver cómo lo hacen es parte del plan.',
    source: 'https://www.instagram.com/queridarosacafe/',
  },
  'nani-cocina-armenia': {
    about: 'En Naní, Natalia Demirdjian cocina recetas propias y otras heredadas de su madre. Son platos caseros y abundantes: sarma caliente, que son hojas de parra rellenas, lehmeyun, esa masa fina con carne especiada, y baklava de pistacho para el final. Queda en Villa Crespo, el barrio con más mesas armenias de la ciudad, en un salón moderno y tranquilo.',
    tip: 'Pedí varias entradas para compartir antes de elegir un principal: ahí está lo mejor de la carta.',
    source: 'https://www.instagram.com/nanicocinaarmenia/',
  },
  'kefi-estiatorio': {
    about: 'Kéfi es un estiatorio, la palabra griega para un restaurante de comida casera. Lo abrieron en agosto de 2022 dos familias argentinas de origen griego, con una ambientación que recuerda a las islas. La carta empieza por los platitos para compartir, como el tzatziki, los dolmades y la fava, y sigue con musaca, pastitsio y souvlaki.',
    tip: 'Armá la mesa con varios platitos y dejá lugar para un postre con yogur griego.',
    source: 'https://www.instagram.com/kefi.estiatorio/',
  },
  'el-horno-de-medio-oriente': {
    about: 'El Horno de Medio Oriente es una de las panaderías árabes más antiguas de Buenos Aires. Funciona desde 1977 en una esquina de San Cristóbal y la llevan descendientes de sirios. Hay diez variedades de empanadas, sfija, lehmeyun y hummus, y del lado dulce, mamul y lokum, unos bombones de pétalos de rosa. Se puede llevar o comer en las pocas mesas.',
    tip: 'Suele haber mucha gente cerca del mediodía. Llevate una cajita de dulces surtidos para la merienda.',
    source: 'https://www.instagram.com/elhornodemediooriente/',
  },
  'la-conga-once': {
    about: 'La Conga es el restaurante de una familia que llegó desde Trujillo, en Perú, a fines de los años 90. Tiene tres salones grandes en la zona de Once y aun así suele haber que esperar. Los platos son para compartir: ceviche, arroces chaufa, pollo frito y postres como el suspiro limeño. Algunos viernes hay música en vivo y la noche se estira.',
    tip: 'Con un plato suelen comer dos o tres personas: pedí de a poco. Se entra por orden de llegada.',
    source: 'https://www.instagram.com/lacongaresto/',
  },
  'la-catedral-del-pisco': {
    about: 'La Catedral del Pisco recorre casi todo el mapa de la comida peruana: papas a la huancaína, anticuchos, ceviches, causas, caldos y pollo a las brasas. Está en el Abasto, el barrio con más restaurantes de esa colectividad. Como el nombre lo adelanta, la barra trabaja con pisco en versiones clásicas y también en tragos de la casa.',
    tip: 'La carta es larguísima: si van varios, pidan un ceviche, unos anticuchos y algo de arroz para compartir.',
    source: 'https://www.timeout.com/es/buenos-aires/donde-comer-comida-peruana-restaurantes-nikkei',
  },
  'ronconcon-caballito': {
    about: 'Ronconcon junta en una sola carta sabores de Venezuela, Colombia, Perú, México y Argentina. Hay arepas, patacones con carne mechada, ceviche y yuca frita, y postres como la torta de auyama, que es de zapallo. Es una buena opción en Caballito para probar varias cocinas de la región sin moverse de la mesa, con cócteles y clima de encuentro entre amigos.',
    tip: 'Conviene ir con ganas de compartir: los platos se disfrutan más si cada uno elige uno distinto.',
    source: 'https://www.instagram.com/ronconcon.ba/',
  },
  'lula-villa-ortuzar': {
    about: 'Lula ocupa una esquina de Villa Ortúzar donde antes había otro restaurante, y la reconvirtió en un salón íntimo de pocos cubiertos con cocina a la vista. La carta cambia según el mercado y la estación: pastas frescas, pescados y verduras, con un sector en la vereda.',
    tip: 'Es chico y se llena: reservá por su Instagram. Confirmá días y horarios en la fuente, porque abre solo algunas noches.',
    source: 'https://www.canal26.com/turismo/2026/06/06/el-restaurante-de-villa-ortuzar-que-conquista-con-pastas-frescas-cocina-a-la-vista-y-un-clima-intimo/',
  },
  'panton-villa-urquiza': {
    about: 'Pantón abrió en 2024 en una esquina de Villa Urquiza y toma su nombre de un pueblo de Galicia. Es un bodegón de platos generosos para compartir, con chorizo a la sidra, tortilla, rabas y postres como la tarta de Santiago, atendido por sus dueños.',
    tip: 'Para ir con grupo: los platos rinden para compartir. Después podés caminar hasta la zona de Donado y Holmberg, a pocas cuadras. Confirmá días y horarios en su Instagram.',
    source: 'https://www.iprofesional.com/recreo/436760-caba-suma-un-bodegon-con-platos-generosos-precios-accesibles-y-espiritu-gallego',
  },
  'abreboca-chacarita': {
    about: 'Abreboca se define como una neopulpería: reversiona el almacén de ramos generales del interior en una casa de 1920 de Chacarita. Esconde un patio de estilo andaluz, cura sus propios embutidos en una cava y arma una carta de vinos que recorre las regiones del país.',
    tip: 'Pedí platos para compartir y mirá la cava de embutidos. Está en el circuito gastronómico de la avenida Newbery. Reservá y confirmá horarios en la fuente.',
    source: 'https://www.iprofesional.com/actualidad/472762-abreboca-la-pulperia-con-patio-andaluz-escondida-en-chacarita',
  },
  'silvino-chacarita': {
    about: 'Silvino es un bistró de barrio en Chacarita, del chef Gaspar Natiello, instalado donde antes funcionaba un bar. Tiene pisos de mosaico, muebles de madera antigua y luz cálida, con una carta corta y rotativa de cocina de mar y clásicos reinterpretados.',
    tip: 'Funciona sobre todo de noche y suele llenarse: reservá o llegá temprano. Confirmá días y horarios en su Instagram.',
    source: 'https://www.cronista.com/clase/gourmet/silvino-y-su-cocina-disloca-el-nuevo-imperdible-gastronomico-de-chacarita/',
  },
  'kamay-casa-gardel': {
    about: 'Kamay Casa Gardel es el salón del chef peruano Raúl Zorrilla en el pasaje Carlos Gardel, a metros del Abasto. Sirve cocina criolla y nikkei: anticuchos, causas, chicharrones y rolls, en un espacio amplio con música en vivo algunos días.',
    tip: 'Combinalo con el Museo Casa Carlos Gardel, a pocas cuadras. Para la música en vivo y los horarios, consultá su Instagram.',
    source: 'https://www.c5n.com/lifestyle/raul-zorrilla-impulsa-la-alta-cocina-peruana-el-abasto-platos-tecnica-precios-competitivos-n234085',
  },
  'boulder-caba-parque-chas': {
    about: 'Es la sala de boulder del Centro Andino Buenos Aires en Parque Chas, sobre la calle Bucarelli. En el boulder se escala a baja altura, sin cuerdas, sobre colchonetas. Los turnos, pases y abonos se sacan por la tienda online del club.',
    tip: 'Reservá turno online antes de ir. Llevá ropa cómoda y preguntá por las clases para quienes nunca escalaron. Confirmá días y horarios en la fuente.',
    source: 'https://www.caba.org.ar/boulder/boulder-parque-chas/',
  },
  'el-antojo-villa-del-parque': {
    about: 'El Antojo es un bodegón de Villa del Parque que se hizo conocido por las rabas, la provoleta y las milanesas de tamaño enorme. Las porciones son para compartir y el salón es de barrio. Tiene otras sedes en la ciudad, pero esta es la de Villa del Parque.',
    tip: 'Pedí de a dos o tres platos para compartir. Se llena en horarios fuertes: reservá por teléfono o por sus redes y confirmá días y horarios.',
    source: 'https://www.iprofesional.com/recreo/446966-uno-por-uno-los-10-mejores-bodegones-de-buenos-aires',
  },
  'carmen-boedo': {
    about: 'Carmen es un restaurante familiar de Boedo, en una casa de la calle Castro, con aire de bodegón y fama de hacer de los mejores sándwiches de la ciudad. La carta mezcla panes y rellenos elaborados con platos caseros de cocina porteña.',
    tip: 'Es un lugar chico: reservá. Después podés seguir por Boedo hasta el Café Margot, a unas cuadras. Confirmá días y horarios en su Instagram.',
    source: 'https://www.cronista.com/clase/gourmet/dia-del-sandwich-el-acogedor-restaurante-de-boedo-que-prepara-los-mejores-sandwiches-de-caba',
  },
  'bodegon-sahores-villa-del-parque': {
    about: 'El Bodegón Sahores funciona en un club de barrio de Villa del Parque fundado en 1931. Es cocina de club: platos abundantes y caseros en un salón sencillo, pensado para los vecinos y los socios.',
    tip: 'Es de los bodegones de club que tienen su circuito propio: llamá antes para confirmar días y horarios, porque pueden cambiar según la actividad del club.',
    source: 'https://www.canal26.com/general/2025/09/10/el-bodegon-de-villa-del-parque-con-un-sinfin-de-platos-abundantes-por-menos-de-20000/',
  },
  'dona-cocina-almagro': {
    about: 'Doña Cocina es una cantina de esquina en Almagro, sobre Bulnes y Humahuaca, famosa por sus pastas caseras al estilo de la casa de la abuela. Hay sorrentinos, ñoquis y salsas de la casa, y la chocotorta es el postre clásico del lugar.',
    tip: 'Queda cerca de la estación Medrano de la línea B. Se llena de noche: reservá y confirmá días y horarios en su Instagram.',
    source: 'https://www.c5n.com/lifestyle/el-bodegon-buenos-aires-que-hace-unas-pastas-excelentes-y-tiene-precios-modo-ahorro-n230094',
  },
};

/** Introducción de cada barrio con página propia (/barrios/<slug>): los que tienen dos o más lugares en la guía. */
export const BARRIO_INTROS: Readonly<Record<string, string>> = {
  Coghlan:
    'Coghlan es un barrio chico de casas de estilo inglés alrededor de su estación del tren Mitre. Tiene una torre de ladrillo que parece un obelisco, el Centro Ana Frank y el bodegón de club El Tábano, todo a pasos de plazoletas y calles tranquilas.',
  Palermo:
    'Palermo es el barrio más grande de Buenos Aires y el más verde: los Bosques, el Rosedal, el Jardín Japonés y el Botánico conviven con museos como el MALBA y el Planetario, y con Palermo Soho, el centro del diseño y la noche porteña.',
  'La Boca':
    'La Boca es el barrio del puerto, del tango y de Boca Juniors. Caminito, la Fundación Proa, la Usina del Arte y el museo de Quinquela Martín lo convierten en una de las zonas con más arte y color de la ciudad.',
  Recoleta:
    'Recoleta es el barrio de los palacios y del arte: el Cementerio de la Recoleta, el Museo Nacional de Bellas Artes, el Centro Cultural Recoleta y la Floralis Genérica están a pocas cuadras entre sí.',
  Belgrano:
    'Belgrano combina barrancas arboladas, casonas, museos tranquilos como el Larreta y el Barrio Chino, con sus almacenes y su comida asiática. Es un barrio residencial ideal para una tarde distinta.',
  'San Telmo':
    'San Telmo es el barrio más antiguo de Buenos Aires: calles de adoquines, anticuarios, el Mercado de San Telmo, el Parque Lezama y, los domingos, la feria de la calle Defensa.',
  Monserrat:
    'Monserrat es el casco histórico de la ciudad: la Plaza de Mayo, la Casa Rosada, el Cabildo, la Manzana de las Luces y, sobre la Avenida de Mayo, el Café Tortoni y el Palacio Barolo.',
  Caballito:
    'Caballito está en el centro geográfico de la ciudad: el Parque Centenario, el Museo de Ciencias Naturales y el Mercado del Progreso muestran la vida de barrio porteña.',
  Balvanera:
    'Balvanera incluye el Abasto y el Congreso: la Confitería El Molino, el Museo Casa Carlos Gardel y la Ciudad Cultural Konex, entre el tango y la cultura alternativa.',
  'Puerto Madero':
    'Puerto Madero es el antiguo puerto reciclado: diques, docks de ladrillo, el Puente de la Mujer y, al lado, la Reserva Ecológica Costanera Sur, el mejor lugar para caminar junto al río.',
  Almagro:
    'Almagro es barrio de cafés y de tango: la Confitería Las Violetas, el bar El Banderín con sus banderines de fútbol, La Catedral Club para bailar, la sala Timbre 4 y cervecerías para el after office, como Hormiga Negra, sobre Lavalle.',
  Boedo:
    'Boedo es el barrio del tango Sur: la Esquina Homero Manzi en San Juan y Boedo, el Café Margot y, a pasos, Timbre 4, una de las grandes salas del teatro independiente.',
  Mataderos:
    'Mataderos es el barrio más criollo de la ciudad: los domingos, la Feria de Mataderos con folklore y comida regional; al lado, el Museo Criollo de los Corrales y bodegones de barrio.',
  Barracas:
    'Barracas mezcla viejos depósitos y casonas: el Pasaje Lanín pintado por Marino Santa María, el teatro comunitario del Circuito Cultural Barracas, la milonga de Los Laureles y bodegones históricos.',
  'Villa Urquiza':
    'Villa Urquiza es un barrio de casas bajas y vida de vereda: el Centro Cultural 25 de Mayo sobre Triunvirato, la milonga del Club Sunderland, parrillas y bares con terraza.',
  'Núñez':
    'Núñez es el barrio de River Plate y está junto al río: el Monumental con el Museo River, el Museo Sitio de Memoria ESMA, Patrimonio Mundial, el Parque de los Niños sobre la costanera y bares y juegos para salir en el norte.',
  'Villa Crespo':
    'Villa Crespo es el barrio que está de moda sin dejar de ser de barrio: el Café San Bernardo, el Mercat, la pista de swing de Swing City, milongas, el Centro Cultural Matienzo, el Bar 878 sin cartel y la estrella Michelin de Trescha.',
  Flores:
    'Flores tiene dos caras: la plaza y la basílica de San José de Flores, en el corazón del barrio, y el Barrio Coreano sobre Carabobo, con cocina coreana de verdad.',
  'Parque Patricios':
    'Parque Patricios es el sur de los corrales convertidos en parque: el Parque de los Patricios de Carlos Thays, el Palacio Ducó de Huracán y El Globito, el bodegón del club.',
  Liniers:
    'Liniers es la puerta oeste de la ciudad: el barrio boliviano sobre José León Suárez, con salteñas y productos andinos, y El Ferroviario, la parrilla gigante al lado de la cancha de Vélez.',
  'La Paternal':
    'La Paternal es tierra de Maradona: La Casa de D10S, a metros de la cancha de Argentinos Juniors, y planes de barrio como los flippers de Pinbar10.',
  'Parque Chas':
    'Parque Chas es el barrio laberinto: calles en círculo con nombres de ciudades europeas y, en su borde, El Faro, el bodegón y Bar Notable con tango en vivo.',
  Saavedra:
    'Saavedra es el norte verde de la ciudad: el Parque Saavedra, con juegos y pasto, el Parque Sarmiento, el gran polideportivo con pista de atletismo, bicisenda y pileta, y la cocina casera de Raíces.',
  Chacarita:
    'Chacarita es el barrio de moda para comer y tomar algo: el vermut de La Fuerza, Anchoíta, pizzerías y bodegones clásicos, el Bar de Rodney y el enorme Cementerio de la Chacarita.',
  Colegiales:
    'Colegiales es barrio de casas bajas y buenos planes: el Mercado de Pulgas, el Bar Conde, los recitales del Teatro Vorterix y la cocina a las brasas de Anafe.',
  'Villa Devoto':
    'Villa Devoto es el jardín del oeste porteño: la Plaza Arenales, el Café de García con sus billares y su picada famosa, y música en vivo en Café Berlín.',
  'Parque Chacabuco':
    'Parque Chacabuco tiene uno de los grandes parques de la ciudad y, a pocas cuadras, el bodegón del Club Chacabuco, famoso por su tortilla de papas.',
  'Parque Avellaneda':
    'Parque Avellaneda es un barrio del oeste con parque grande, casonas y bodegones de más de cien años. Yiyo El Zeneize, un almacén de 1921, y Olivera, con su bar oculto en el subsuelo, son dos buenas razones para venir a comer.',
  'Villa Santa Rita':
    'Villa Santa Rita es un barrio de casas bajas y bares de esquina: El Tokio, con su toldo histórico, el Bar Don Juan, abierto desde 1920 y con vermut propio, y la parrilla A Raja Cincha.',
  Versalles:
    'Versalles es un barrio de casas bajas y calles arboladas del oeste porteño, conocido por Esperando la carroza: la casa de Mamá Cora y el Paseo Versalles, más Sandro, una heladería de más de cincuenta años.',
  'Villa del Parque':
    'Villa del Parque es un barrio del oeste porteño con salidas de barrio: Lacadé, el bodegón de la sede de Racing, y La Caña, una vermutería con tapas españolas, para una salida de barrio sin cruzar la ciudad.',
  'Villa Luro':
    'Villa Luro corre a lo largo de la avenida Rivadavia, con cocina porteña de toda la vida: El Bodegón de Villa Luro, con guisos y milanesas, y Puchero, una cantina familiar con puchero, paella y milanesas.',
  'Villa Ortúzar':
    'Villa Ortúzar es un barrio de bodegones y pizzerías de esquina, a pasos de Chacarita y Parque Chas: La Mezzetta, con su fugazzeta de pie en la barra desde 1939, y Cervecería López, de 1943, famosa por su bife de chorizo.',
  Floresta:
    'Floresta es un barrio tranquilo del oeste, pegado al Barrio Coreano de Flores, con bodegones de platos grandes para compartir como La Cocina de Batata\'s y NoSSo, famoso por su milanesa de entraña de 50 centímetros.',
  'Villa Pueyrredón':
    'Villa Pueyrredón queda en el límite con Villa Urquiza y Saavedra, y suma propuestas de barrio como el Bodegón 17 de Agosto y la pizzería a leña La Casa Blanca de Habana, en la esquina de Nazca y Habana.',
  'Villa Soldati':
    'Villa Soldati es el barrio del Parque de la Ciudad, con la Torre Espacial y entrada libre, y de la Reserva Ecológica Lago Lugano, con senderos, miradores y más de 150 especies de aves: dos paseos al aire libre para ir con chicos.',
  'Villa Riachuelo':
    'Villa Riachuelo es el barrio más austral de la ciudad, sobre el Riachuelo: el Autódromo Oscar y Juan Gálvez, inaugurado en 1952, y el Kartódromo, un circuito para manejar un kart sin salir de la Capital.',
  'Nueva Pompeya':
    'Nueva Pompeya es el barrio del tango: el santuario, las esquinas que nombran las letras y bares de barrio como El Buzón.',
  Retiro:
    'Retiro es la puerta del centro y de los trenes: la Plaza San Martín en barranca, el Museo Fernández Blanco en el Palacio Noel, el Museo de la Inmigración, cafés de especialidad y coctelerías como Florería Atlántico o el Sky Bar del Pulitzer.',
  'San Nicolás':
    'San Nicolás es el barrio del teatro y de la noche del centro: el Teatro Colón, los teatros de Corrientes como el Gran Rex y el Maipo, pizzerías de siempre como Güerrín y Las Cuartetas, y bares notables como La Ideal.',
  'San Cristóbal':
    'San Cristóbal es un barrio de bodegones y esquinas con historia: la heladería Saverio, abierta desde 1909, el Bar de Cao, Miramar sobre la avenida San Juan y el Club Gricel, con milongas durante la semana.',
  Constitución:
    'Constitución es el portal del sur: la estación y la Plaza Constitución, terminal del tren Roca, y el bodegón El Nuevo Castel\'s sobre la avenida Entre Ríos, con porciones para compartir.',
  Agronomía:
    'Agronomía es un barrio tranquilo del oeste con dos planes muy distintos: el Barrio Rawson, el rincón de Cortázar, con sus casitas de los años treinta y calles curvas, y el parque acuático del Club Comunicaciones.',
  'Villa General Mitre':
    'Villa General Mitre es un barrio de pizzerías y cantinas de toda la vida: Gino, con su torta de ricota desde 1943, Chichilo, la cantina italiana de 1956 sobre la calle Camarones, y el Centro Cultural La Paternal, sobre Caracas.',
  'Monte Castro':
    'Monte Castro es un barrio de casas bajas del oeste porteño con varios planes de cercanía: El Fortín, la pizzería familiar de 1962 en Álvarez Jonte y Lope de Vega, famosa por su torta de ricota al horno de leña, el Centro Cultural El Taller, de la red de centros culturales de la Ciudad, sobre Elpidio González, la Plaza Don Bosco y el Estadio Islas Malvinas de All Boys, inaugurado en 1963.',
  'Vélez Sarsfield':
    'Vélez Sarsfield es un barrio del oeste con una sala de teatro de las grandes, un centro cultural y una plaza de barrio: el Teatro Gran Rivadavia, cine teatro de 1949 reabierto en 2015 sobre la avenida Rivadavia, el Centro Cultural La Casita de la Selva, sobre la calle La Selva y la Plaza de la Bandera.',
  'Villa Lugano':
    'Villa Lugano es un barrio del sur porteño de plazas y centros culturales: la Plaza Mundialista, con estrellas gigantes y calesita, la Plaza Nicolás Granada, el skatepark del Barrio Lugano I y II y tres centros culturales de la Ciudad, CEPNA, Castagnino y Saladiyo.',
  'Villa Real':
    'Villa Real es un barrio tranquilo del oeste con planes muy distintos: el Museo del Automóvil, en Irigoyen 2265, con coches de época y los de Fangio y Oscar Gálvez, la Plaza Las Toscaneras, sede de Plazas Activas con clases gratuitas al aire libre, la Plaza Juan B. Terán, la más grande del barrio, y la Iglesia Transparente, de hormigón a la vista y ventanales de colores, en Tinogasta 5850.',
};
