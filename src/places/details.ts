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
    source: 'https://buenosairesherald.com/what-to-do-in-argentina/what-to-do-in-buenos-aires/herald-favorites-these-tango-clubs-offer-the-best-milongas-in-buenos-aires',
  },
  'salon-canning': {
    about: 'Una de las milongas más famosas de Buenos Aires, en Palermo, con una pista amplia y bailarines de todos los niveles. Es un buen lugar para ver bailar tango de verdad, no solo como espectáculo.',
    tip: 'Las noches cambian según el organizador: mirá la programación de la semana antes de ir.',
    source: 'https://buenosairesherald.com/what-to-do-in-argentina/what-to-do-in-buenos-aires/herald-favorites-these-tango-clubs-offer-the-best-milongas-in-buenos-aires',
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
    about: 'Un circuito de karting al aire libre en el sur de la ciudad, con alquiler de karts para correr con amigos y escuela de manejo para quien quiere aprender. Es uno de los pocos lugares para manejar un kart sin salir de la Capital.',
    tip: 'Andá con zapatillas cerradas y ropa cómoda; si van en grupo, consultá por tandas privadas en su sitio oficial.',
    source: 'https://bairessecreta.com/kartodromo-buenos-aires/',
  },
  'laser-games': {
    about: 'Partidas de laser tag por equipos en arenas a oscuras, con luces, humo y obstáculos: correr, esconderse y apuntar con chalecos que marcan los puntos. Funciona igual de bien para un cumpleaños, un grupo de amigos o una salida con chicos grandes.',
    tip: 'Es ideal para grupos: reservá turno antes y llegá unos minutos antes para la explicación.',
    source: 'https://www.timeout.com/buenos-aires/kids-activities-fun-original-ideas',
  },
  'eureka-escape': {
    about: 'Salas de escape en Palermo Hollywood: el equipo entra a una habitación temática y tiene una hora para resolver acertijos, encontrar pistas y abrir la puerta. Es un plan distinto para amigos, parejas o familias con chicos grandes.',
    tip: 'Los grupos de 3 a 5 personas suelen disfrutarlo más; reservá horario en su sitio oficial.',
    source: 'https://morty.app/location/eureka-desafio-de-escape/eureka-palermo-hollywood',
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
    about: 'Un parque de trampolines junto a la Costanera, con camas elásticas conectadas, pared de escalada, pileta de goma espuma y zona de parkour. Está pensado para chicos y también para adultos que quieran moverse de una forma distinta.',
    tip: 'Se usan medias antideslizantes; confirmá en el sitio oficial los turnos y la edad mínima.',
    source: 'https://bairessecreta.com/en/trampoline-parks-for-kids-buenos-aires/',
  },
  're-saltar': {
    about: 'Un parque de camas elásticas y trampolines en Boedo, una opción cerca para descargar energía bajo techo. Funciona muy bien para cumpleaños y para días de lluvia con chicos.',
    tip: 'Es un buen plan bajo techo para un día de lluvia; reservá turno los fines de semana.',
    source: 'https://bairessecreta.com/parques-camas-elasticas-ninos-buenos-aires/',
  },
  'paloko-bowling': {
    about: 'El bowling clásico de la ciudad, con muchas pistas en su sede de Belgrano, juegos y equipo liviano pensado para los más chicos. Es una salida que funciona para todas las edades y para cualquier día.',
    tip: 'Los fines de semana a la tarde se llena: conviene ir temprano o reservar pista.',
    source: 'https://bairessecreta.com/en/what-to-do-with-kids-buenos-aires/',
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
    source: 'https://www.airbnb.com/experiences/502285',
  },
  'temaiken': {
    about: 'Un bioparque en Escobar dedicado a la conservación, con animales de todo el mundo en ambientes naturales, un acuario y recorridos para hacer a pie. Es una de las salidas en familia más elegidas desde Buenos Aires.',
    tip: 'Calculá el día entero y llegá temprano; confirmá horarios de la temporada en el sitio oficial.',
    source: 'https://bairessecreta.com/parques-tematicos-buenos-aires/',
  },
  'tecnopolis': {
    about: 'Un parque enorme de ciencia, tecnología y arte en Villa Martelli, pegado a la ciudad, con muestras interactivas, juegos y espectáculos. Abre por temporadas, sobre todo en vacaciones, con muchas actividades gratuitas.',
    tip: 'Abre solo en ciertas temporadas: confirmá fechas y si hay que reservar en el sitio oficial antes de ir.',
    source: 'https://www.argentina.gob.ar/noticias/fin-de-semana-en-tecnopolis',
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
    about: 'Lo dirige el sommelier Aldo Graziani y es uno de los clubes de jazz más activos de la ciudad, con funciones todas las noches. Además de jazz hay big bands, soul, blues y homenajes. Para una salida con buena música y buen vino, en pareja o con amigos.',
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
    about: 'El Club Náutico Hacoaj vende en su sitio el carnet diario de pileta con una categoría "no socios", además del carnet de temporada, para el verano que va del 15 de noviembre de 2026 al 28 de marzo de 2027. Su propuesta de verano con amigos no socios es en la sede de Tigre Maliar, en el partido de Tigre.',
    tip: 'La página del carnet no aclara la sede: confirmá en Hacoaj que el carnet diario vale en Tigre Maliar antes de ir. Queda en Tigre, así que se combina con un día de Delta.',
    source: 'https://hacoaj.org.ar/ponete-en-modo-verano-hacoaj/',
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
    'Monserrat es el casco histórico de la ciudad: la Plaza de Mayo, la Casa Rosada, el Cabildo, la Manzana de las Luces y el Café Tortoni sobre la Avenida de Mayo.',
  Caballito:
    'Caballito está en el centro geográfico de la ciudad: el Parque Centenario, el Museo de Ciencias Naturales y el Mercado del Progreso muestran la vida de barrio porteña.',
  Balvanera:
    'Balvanera incluye el Abasto y el Congreso: el Palacio Barolo, el Museo Casa Carlos Gardel y la Ciudad Cultural Konex, entre el tango y la cultura alternativa.',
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
};
