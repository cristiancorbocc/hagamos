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
    about: 'Un conjunto de edificios coloniales en pleno Monserrat que incluye la Iglesia de San Ignacio, la más antigua de la ciudad, y el Colegio Nacional de Buenos Aires. Las visitas guiadas incluyen túneles históricos que corren bajo el barrio.',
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
  },
  malba: {
    about: 'El Museo de Arte Latinoamericano de Buenos Aires reúne una de las colecciones más importantes de arte moderno y contemporáneo de la región, con obras de Frida Kahlo, Diego Rivera, Xul Solar y Antonio Berni. Tiene muestras temporarias y un cine propio.',
    tip: 'Combinalo con los Bosques de Palermo y el Jardín Japonés, que quedan a pocas cuadras.',
  },
  'jardin-botanico': {
    about: 'El Jardín Botánico Carlos Thays reúne miles de especies de plantas de todo el mundo, esculturas e invernaderos históricos en plena Palermo. Es un lugar fresco y tranquilo para caminar a la sombra.',
    tip: 'Es una buena parada en un día de calor; los invernaderos de hierro y vidrio son de lo más fotogénico.',
  },
  'palermo-soho': {
    about: 'La zona alrededor de Plaza Serrano, en Palermo, es el centro del diseño, los bares y la vida nocturna porteña. Calles empedradas, casas bajas, murales y tiendas de diseño independiente se recorren a pie sin rumbo fijo.',
    tip: 'De día es para caminar y mirar vidrieras; de noche, para salir. Los fines de semana hay ferias de diseño en la plaza.',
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
    about: 'Una flor gigante de acero diseñada por Eduardo Catalano en la Plaza de las Naciones Unidas, en Recoleta. Fue pensada para abrirse de día y cerrarse de noche, y es una de las imágenes más reconocibles de la ciudad.',
    tip: 'Al atardecer la luz es la mejor para las fotos; alrededor hay parque para sentarse.',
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
  },
  'parque-memoria': {
    about: 'Un espacio de memoria a orillas del río, en Núñez, dedicado a las víctimas del terrorismo de Estado. Incluye un monumento con miles de nombres, esculturas y una sala de exposiciones.',
    tip: 'Es un lugar para recorrer con calma y en silencio; la vista al río acompaña la reflexión.',
  },
  'parque-saavedra': {
    about: 'Un parque amplio en Saavedra, con árboles, un lago y espacio para correr y hacer picnic, lejos del ruido del centro. Lo eligen las familias del barrio para pasar la tarde.',
    tip: 'Es un buen plan de fin de semana con chicos si vivís o te quedás en la zona norte.',
  },
  caminito: {
    about: 'El pasaje de casas de chapa pintadas de colores, en La Boca, es una de las postales de Buenos Aires. Hay tango en la calle, artistas, fileteado y el recuerdo del puerto y de Benito Quinquela Martín, que impulsó su creación.',
    tip: 'Recorrelo de día y quedate en el circuito de Caminito, la Vuelta de Rocha y la Fundación Proa.',
  },
  'feria-san-telmo': {
    about: 'Los domingos, la calle Defensa y la Plaza Dorrego se llenan de puestos de antigüedades, artesanías, músicos y bailarines de tango. Es el paseo de domingo por excelencia en la parte más antigua de la ciudad.',
    tip: 'Llegá temprano: a media tarde se llena. Terminá en el Parque Lezama o en el Mercado de San Telmo.',
  },
  'mercado-san-telmo': {
    about: 'Un mercado con estructura de hierro de fines del siglo XIX, donde conviven puestos de verdura y antigüedades de toda la vida con lugares para comer y tomar algo. Es una parada clave para recorrer San Telmo.',
    tip: 'Es ideal para almorzar en medio del recorrido por San Telmo, sobre todo un domingo de feria.',
  },
  'usina-del-arte': {
    about: 'Una antigua usina eléctrica de La Boca convertida en centro cultural, con una sala sinfónica de gran acústica. Tiene conciertos, muestras y actividades para chicos, muchas veces gratuitas.',
    tip: 'Para los conciertos gratuitos suelen entregarse entradas antes: mirá la agenda y las condiciones en el sitio oficial.',
  },
  proa: {
    about: 'La Fundación Proa es un centro de arte contemporáneo frente a la Vuelta de Rocha, en La Boca, con muestras internacionales y una librería especializada. Su terraza tiene vista al Riachuelo.',
    tip: 'Combinala con Caminito: quedan a pocos metros y equilibra lo turístico con arte de primer nivel.',
  },
  quinquela: {
    about: 'El museo ocupa la casa y el taller del pintor Benito Quinquela Martín, que retrató el puerto de La Boca. Además de su obra, tiene terrazas con esculturas y una vista única del barrio.',
    tip: 'Subí a las terrazas: la vista del puerto explica la pintura de Quinquela mejor que cualquier cartel.',
  },
  'pasaje-lanin': {
    about: 'Una cuadra de Barracas donde el artista Marino Santa María cubrió las fachadas de las casas con mosaicos de colores. Es una galería de arte a cielo abierto, gratuita y siempre abierta.',
    tip: 'Es una parada corta: sumala a un recorrido por La Boca o San Telmo.',
  },
  'parque-lezama': {
    about: 'Un parque histórico en barranca, en el límite entre San Telmo y La Boca, con árboles enormes, esculturas y el Museo Histórico Nacional. Según la tradición, en esa zona se fundó por primera vez la ciudad.',
    tip: 'Es el cierre ideal de un domingo en la feria de San Telmo.',
  },
  'museo-pasion-boquense': {
    about: 'La Bombonera es el estadio de Boca Juniors, uno de los más famosos del mundo por su forma y su ambiente. El museo del club cuenta su historia y suele incluir recorridos por el estadio.',
    tip: 'Los días de partido la zona cambia por completo: para la visita, elegí un día sin fútbol y confirmá en el sitio oficial.',
  },
  'feria-mataderos': {
    about: 'Una feria criolla en Mataderos con artesanías, comida típica, música folclórica y, a veces, destrezas gauchas. Es la forma de conocer el lado más tradicional de la ciudad sin salir de ella.',
    tip: 'Funciona según la temporada y el día: confirmá antes de ir. Andá con hambre de empanadas y locro.',
  },
  'parque-centenario': {
    about: 'Un parque circular en el centro geográfico de la ciudad, en Caballito, con un lago, ferias de fin de semana y el Museo de Ciencias Naturales enfrente. Es un clásico de las familias del barrio.',
    tip: 'Los fines de semana hay feria de libros usados y artesanías alrededor del parque.',
  },
  'museo-ciencias-naturales': {
    about: 'El Museo Argentino de Ciencias Naturales Bernardino Rivadavia, frente al Parque Centenario, tiene esqueletos de dinosaurios, fósiles, minerales y animales de todo el país. Es uno de los planes favoritos para ir con chicos.',
    tip: 'La sala de dinosaurios es la que más disfrutan los chicos: empezá por ahí.',
  },
  'mercado-progreso': {
    about: 'Un mercado tradicional de Caballito, en un edificio histórico, con puestos de frutas, carnes, quesos y comida. Es el mercado de barrio de toda la vida, con algunos lugares nuevos para comer.',
    tip: 'Es un buen refugio para un día de lluvia: se recorre bajo techo y se come rico.',
  },
  'homero-manzi': {
    about: 'La esquina de San Juan y Boedo, inmortalizada por Homero Manzi en el tango “Sur”, con su bar notable y su historia tanguera. Es el corazón del barrio de Boedo.',
    tip: 'Sentate en el bar con calma: el lugar se disfruta más que se recorre.',
  },
  'plaza-flores': {
    about: 'La plaza principal del barrio de Flores, con la Basílica de San José de Flores enfrente. Es el centro de un barrio con mucha historia y una de las zonas comerciales más activas de la ciudad.',
    tip: 'Desde ahí se puede seguir hasta el barrio de casas bajas de Flores Norte, ideal para caminar.',
  },
  'parque-avellaneda': {
    about: 'Un parque grande del oeste porteño, con árboles centenarios, la casona histórica de los Olivera y actividades culturales. Es un lugar tranquilo para pasar el día al aire libre.',
    tip: 'Ideal para un picnic de fin de semana lejos de los parques más concurridos.',
  },
  'plaza-arenales': {
    about: 'El centro del barrio de Villa Devoto, con árboles, bancos y casas señoriales alrededor. Es una muestra de la Buenos Aires residencial y tranquila del oeste.',
    tip: 'Caminá las calles alrededor de la plaza: Devoto es uno de los barrios más arbolados de la ciudad.',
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
  'paintball-la-colina': {
    about: 'Un campo de paintball al aire libre en General Rodríguez, con escenarios para jugar por equipos y equipo de protección incluido. Es una salida de día completo para despedidas, cumpleaños o grupos de amigos con ganas de adrenalina.',
    tip: 'Llevá ropa que se pueda manchar y calzado firme; organizá el viaje en grupo porque queda fuera de la ciudad.',
    source: 'https://bairessecreta.com/en/paintball-buenos-aires/',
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
  'parque-de-la-costa': {
    about: 'El parque de diversiones más conocido del Gran Buenos Aires, en Tigre. Según su sitio oficial reúne atracciones de adrenalina, juegos familiares, juegos infantiles y shows, con seguro de lluvia en los pasaportes.',
    tip: 'Mirá en el sitio oficial qué atracciones están en mantenimiento y comprá solo por el canal oficial; combinalo con un paseo por el Delta.',
    source: 'https://www.parquedelacosta.com.ar',
  },
};

/** Introducción de cada barrio con página propia (/barrios/<slug>): los que tienen dos o más lugares en la guía. */
export const BARRIO_INTROS: Readonly<Record<string, string>> = {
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
};
