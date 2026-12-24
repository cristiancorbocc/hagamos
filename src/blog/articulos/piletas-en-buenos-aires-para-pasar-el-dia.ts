import type { Post } from '../posts';

// Fuentes (consultadas el 02/12/2026 y verificadas de nuevo el 11/12/2026):
// - Parque Norte: parquenorte.com (temporada de piletas 28/11/2026 al 28/02/2027) y parquenorte.com/tarifas (precios PARTICULAR).
// - Piletas de la Ciudad: buenosaires.gob.ar, noticia del 02/02/2026 "Desde este lunes las piletas de la Ciudad pueden
//   disfrutarse todo el día" (sedes, direcciones, horarios, precios y turnos del verano 2026) y La Nación, 07/01/2026
//   (apertura el 05/01/2026 y turnos con miBA). Al 24/12/2026 la Ciudad seguía sin anunciar la temporada 2026-2027 (búsqueda del 24/12 sin nota oficial nueva).
// - Clubes para no socios (verificados el 11/12/2026 en la web oficial de cada club): Club Comunicaciones
//   (clubcomunicaciones.com.ar/pileta), La Quemita de Huracán (cahuracan.com, nota del 01/12/2026), Ferro Carril Oeste
//   (ferrocarriloeste.org.ar, nota del 01/12/2026), Hacoaj (hacoaj.org.ar, carnets 2026-2027) y Club Lanús (clublanus.com,
//   nota del 28/11/2026). Club de Amigos: abonos solo para socios (clubdeamigos.org.ar/piletas).
const post: Post = {
  slug: 'piletas-en-buenos-aires-para-pasar-el-dia',
  title: 'Piletas en Buenos Aires 2026-2027: Parque Norte, clubes y Ciudad',
  description:
    'Piletas para pasar el día en Buenos Aires: Parque Norte, clubes con pileta para no socios y los 12 natatorios públicos de la Ciudad, con direcciones y turnos.',
  published: '2026-12-02',
  updated: '2026-12-24',
  verified: '2026-12-24',
  sources: [
    { name: 'Parque Norte: temporada de verano 2026-2027', url: 'https://www.parquenorte.com/' },
    { name: 'Parque Norte: tarifas', url: 'https://parquenorte.com/tarifas/' },
    { name: 'Club Comunicaciones: parque acuático, temporada 2026/2027', url: 'https://www.clubcomunicaciones.com.ar/pileta/' },
    { name: 'Club Atlético Huracán: temporada de verano 2026/27 en La Quemita', url: 'https://cahuracan.com/noticias/temporada-de-verano-2026-27-en-la-quemita' },
    { name: 'Ferro Carril Oeste: temporada de pileta 2026/27 en Caballito y Pontevedra', url: 'https://www.ferrocarriloeste.org.ar/natacion/disfruta-la-pileta-en-ferro-ya-esta-en-marcha-la-temporada-2026-27/' },
    { name: 'Club Náutico Hacoaj: Amigos a la pile 2026-2027', url: 'https://hacoaj.org.ar/amigos-a-la-pile/' },
    { name: 'Club Atlético Lanús: temporada de pileta 2026/27', url: 'https://clublanus.com/temporada-de-pileta-2026-27-valores-y-cuando-comienza/' },
    { name: 'Buenos Aires Ciudad: piletas de parques y polideportivos (verano 2026)', url: 'https://buenosaires.gob.ar/gcaba_historico/noticias/desde-este-lunes-las-piletas-de-la-ciudad-pueden-disfrutarse-todo-el-dia' },
    { name: 'La Nación: parques con piletas públicas en CABA (enero de 2026)', url: 'https://www.lanacion.com.ar/sociedad/parques-con-piletas-publicas-en-caba-el-listado-completo-para-el-verano-2026-nid07012026/' },
  ],
  status: 'published',
  query: 'piletas en buenos aires para pasar el día',
  cover: 'parque-avellaneda',
  tags: ['temporada', 'familia'],
  blocks: [
    {
      type: 'p',
      text: 'Para pasar el día en una pileta en Buenos Aires hay dos caminos: Parque Norte, abierto del 28 de noviembre de 2026 al 28 de febrero de 2027, y las 12 piletas públicas de la Ciudad, más baratas, que todavía no anunciaron su temporada 2026-2027. Verificado el 11 de diciembre de 2026.',
    },
    { type: 'h2', text: '¿Qué pileta conviene para pasar el día?' },
    {
      type: 'table',
      caption: 'Piletas para pasar el día en la Ciudad de Buenos Aires (datos al 11 de diciembre de 2026)',
      head: ['Opción', 'Estado', 'Precio por día (adulto)', 'Ideal para'],
      rows: [
        ['Parque Norte (Av. Cantilo y Güiraldes)', 'Abierto desde el 28/11/2026', '$20.000 de lunes a viernes, $24.000 fines de semana y feriados', 'Un día completo con tres piletas grandes, sector para chicos y sector solo para mayores de 18'],
        ['Parques Sarmiento y Manuel Belgrano (Ciudad)', 'Temporada 2026-2027 sin anunciar', 'Verano 2026: $5.500 la pileta más $2.500 la entrada al parque', 'Parques grandes con pileta, de 9 a 18 h el verano pasado'],
        ['10 polideportivos de la Ciudad', 'Temporada 2026-2027 sin anunciar', 'Verano 2026: $5.500 la pileta más $2.500 la entrada', 'Ir cerca de casa, de 11 a 19 h el verano pasado'],
      ],
    },
    { type: 'h2', text: '¿Qué pileta me queda cerca según mi zona?' },
    {
      type: 'table',
      caption: 'Piletas para pasar el día según la zona de la Ciudad (sin precios ni horarios: confirmalos en la fuente)',
      head: ['Zona', 'Pileta', 'Barrio o referencia', 'Turno previo (verano 2026)'],
      rows: [
        ['Costanera norte', 'Parque Norte', 'Núñez, frente a Ciudad Universitaria', 'No vende entradas por internet'],
        ['Norte', 'Parque Manuel Belgrano', 'Palermo (Salguero 3450)', 'No'],
        ['Norte', 'Parque Sarmiento', 'Saavedra (Av. Ricardo Balbín 4750)', 'No'],
        ['Norte', 'Polideportivo Colegiales', 'Colegiales (Freire 120)', 'No'],
        ['Norte', 'Polideportivo Costa Rica', 'Constituyentes y Chorroarín', 'No'],
        ['Centro y sur', 'Polideportivo Chacabuco', 'Parque Chacabuco (Av. Eva Perón 1410)', 'No'],
        ['Centro y sur', 'Polideportivo Patricios', 'Parque Patricios (Pepirí 135)', 'No'],
        ['Centro y sur', 'Polideportivo Martín Fierro', 'San Cristóbal (Oruro 1300)', 'Sí'],
        ['Centro y sur', 'Polideportivo Pereyra', 'Barracas (Vélez Sarsfield 1271)', 'Sí'],
        ['Oeste', 'Polideportivo Santojanni', 'Liniers (Patrón 6222)', 'Sí'],
        ['Oeste', 'Polideportivo Avellaneda', 'Junto al Parque Avellaneda (Lacarra 1257)', 'No'],
        ['Oeste', 'Polideportivo Pomar', 'Mercedes 1300', 'No'],
        ['Oeste', 'Polideportivo Dorrego', 'Lisandro de la Torre y Monte', 'No'],
      ],
    },
    { type: 'h2', text: '¿Qué clubes tienen pileta para no socios?' },
    {
      type: 'p',
      text: 'Sí: algunos clubes de barrio venden pileta a no socios en el verano 2026-2027. Comunicaciones (Agronomía) y La Quemita, de Huracán (Villa Soldati), lo confirman en su sitio oficial; Ferro, Lanús y Hacoaj (Tigre) hablan de invitados de socios. Confirmá las condiciones en cada club.',
    },
    {
      type: 'table',
      caption: 'Clubes con pileta para no socios en el verano 2026-2027 (según la web oficial de cada club, verificado el 11 de diciembre de 2026; sin precios ni horarios)',
      head: ['Club', 'Barrio', 'Cómo se entra', 'Lo que confirma el club'],
      rows: [
        ['Club Comunicaciones', 'Agronomía', 'Pase diario: el no socio paga la entrada al natatorio y la entrada al club', 'Parque acuático con temporada 2026/2027; al 11/12/2026 decía "próximamente nueva temporada"'],
        ['La Quemita (Huracán)', 'Villa Soldati', 'Pase diario con DNI y reconocimiento facial, para socios y no socios', 'Del 8/12/2026 al 28/2/2027; dos piletas, parrillas y quinchos'],
        ['Pileta de Ferro Carril Oeste', 'Caballito', 'Bono diario de invitado, solo fines de semana y feriados; también hay abonos', 'Tarifas 2026/27 publicadas el 1/12/2026; no aclara si el invitado puede ir sin un socio'],
        ['Club Náutico Hacoaj', 'Tigre (Gran Buenos Aires)', 'Invitado de socio con carnet de pileta (Amigos a la pile)', 'Temporada del 15/11/2026 al 28/3/2027; sede Tigre Maliar'],
        ['Club Atlético Lanús (polideportivo)', 'Lanús (Gran Buenos Aires)', 'Ingreso de invitado no socio todos los días, más la entrada general al complejo', 'Temporada abierta desde el 5/12/2026; alquiler de sombrillas y sillas'],
      ],
    },
    {
      type: 'p',
      text: 'La condición cambia de un club a otro: en Comunicaciones el no socio tiene su propia tarifa, y en Ferro, Lanús y Hacoaj la fuente habla de invitados, así que conviene preguntar si hace falta ir con un socio. Ferro también tiene pileta en Pontevedra, con una categoría específica de no socios. Y hay clubes que no la abren: en Club de Amigos, por ejemplo, los abonos de pileta son solo para socios.',
    },
    { type: 'places', ids: ['club-comunicaciones', 'la-quemita-huracan', 'ferro-pileta', 'hacoaj-tigre-maliar', 'club-lanus-pileta'] },
    { type: 'h2', text: '¿Cuánto sale y cómo es Parque Norte?' },
    {
      type: 'p',
      text: 'Parque Norte es el parque recreativo del Sindicato de Empleados de Comercio, frente a Ciudad Universitaria. Para los afiliados con la cuota al día la entrada es gratis; el resto de la gente paga entrada, y con ella puede usar las piletas. Tiene tres piletas grandes para adolescentes y adultos, un sector de piletas para chicos y La Mansa, un sector exclusivo para mayores de 18.',
    },
    {
      type: 'list',
      items: [
        'Entrada con pileta, adulto: $20.000 de lunes a viernes y $24.000 los sábados, domingos y feriados.',
        'Entrada con pileta, menores de hasta 11 años: $14.000 de lunes a viernes y $16.000 los fines de semana y feriados.',
        'Grupo familiar (2 adultos y 2 menores de hasta 16 años): $75.000 de lunes a viernes y $86.000 los fines de semana y feriados.',
        'Estacionamiento con pileta: $10.000 el auto y $8.000 la moto. Reposera o silla, $6.500; sombrilla, $7.500.',
        'Horario del parque: todos los días de 8 a 24 h. Se paga en la boletería con efectivo, débito, crédito o sin contacto; no aceptan transferencia ni QR.',
      ],
    },
    {
      type: 'p',
      text: 'Parque Norte no vende entradas por internet: cualquier sitio que las ofrezca no es oficial. Si pensás ir seguido, los abonos quincenales, mensuales y de temporada comprados antes del 22 de diciembre de 2026 tienen un 10% de descuento. Se llega con los colectivos 28, 33, 37, 42, 45, 107 y 160, o con el tren Belgrano Norte hasta la estación Ciudad Universitaria.',
    },
    { type: 'h2', text: '¿Cuándo abren y dónde están las piletas públicas de la Ciudad?' },
    {
      type: 'p',
      text: 'La Ciudad tiene piletas en 2 parques y 10 polideportivos. El verano pasado abrieron el lunes 5 de enero de 2026 y, desde el 2 de febrero, todo el día. Al 11 de diciembre de 2026 la Ciudad todavía no anunció fecha ni precios de la temporada 2026-2027: los datos de abajo son del verano 2026 y sirven de referencia.',
    },
    {
      type: 'table',
      caption: 'Piletas públicas de la Ciudad de Buenos Aires (sedes y horarios del verano 2026)',
      head: ['Sede', 'Dirección', 'Horario verano 2026', 'Turno previo'],
      rows: [
        ['Parque Manuel Belgrano', 'Salguero 3450', '9 a 18 h', 'No'],
        ['Parque Sarmiento', 'Av. Ricardo Balbín 4750', '9 a 18 h', 'No'],
        ['Polideportivo Colegiales', 'Freire 120', '11 a 19 h', 'No'],
        ['Polideportivo Costa Rica', 'Constituyentes y Chorroarín', '11 a 19 h', 'No'],
        ['Polideportivo Chacabuco', 'Av. Eva Perón 1410', '11 a 19 h', 'No'],
        ['Polideportivo Avellaneda', 'Lacarra 1257', '11 a 19 h', 'No'],
        ['Polideportivo Pomar', 'Mercedes 1300', '11 a 19 h', 'No'],
        ['Polideportivo Dorrego', 'Lisandro de la Torre y Monte', '11 a 19 h', 'No'],
        ['Polideportivo Patricios', 'Pepirí 135', '11 a 19 h', 'No'],
        ['Polideportivo Santojanni', 'Patrón 6222', '11 a 19 h', 'Sí'],
        ['Polideportivo Martín Fierro', 'Oruro 1300', '11 a 19 h', 'Sí'],
        ['Polideportivo Pereyra', 'Vélez Sarsfield 1271', '11 a 19 h', 'Sí'],
      ],
    },
    {
      type: 'p',
      text: 'En el verano 2026 la pileta costaba $5.500 para mayores, $2.500 para menores y $2.000 para jubilados, y a eso se sumaba la entrada al parque: $2.500 general y $1.500 menores. Santojanni, Martín Fierro y Pereyra pedían turno previo en el sitio de la Ciudad con la cuenta miBA. Martín Fierro es la única con andariveles para entrenar; las demás son para uso recreativo.',
    },
    { type: 'h2', text: '¿Qué llevar y cómo aprovechar el día de pileta?' },
    {
      type: 'p',
      text: 'Para un día entero de pileta llevá protector solar, gorra, agua, ojotas y algo de comer. Andá temprano los fines de semana y feriados, que es cuando más gente hay, y evitá el sol fuerte del mediodía. Si vas con chicos, Parque Norte tiene sector propio para ellos; en las piletas de la Ciudad, los menores pagan tarifa reducida.',
    },
    {
      type: 'p',
      text: 'Si la pileta queda lejos o se llena, estos lugares al aire libre sirven para un día de verano con poca plata: el Parque Avellaneda, a metros del polideportivo, el Parque Saavedra, la Reserva Ecológica Costanera Sur y, fuera de la Ciudad, el Delta de Tigre.',
    },
    { type: 'places', ids: ['parque-avellaneda', 'parque-saavedra', 'reserva-costanera-sur', 'tigre'] },
    {
      type: 'p',
      text: 'Un dato para no confundirse: la Ciudad ya publica las colonias deportivas gratuitas de enero de 2027 (para chicos de 4 a 12 años), pero eso no es la apertura de las piletas públicas para el público general. Hasta que haya anuncio oficial, tomá los horarios y precios de arriba como los del verano 2026. Si hace mucho calor y todavía no abrieron, mirá la guía de qué hacer en Buenos Aires en enero.',
    },
    { type: 'h2', text: '¿Qué hacer cuando no hay pileta?' },
    {
      type: 'p',
      text: 'Para los días en que no hay pileta, estos planes del sitio funcionan al aire libre y en familia, y la agenda tiene lo que pasa esta semana en la Ciudad.',
    },
    { type: 'plans', audience: 'family', setting: 'out', limit: 3 },
    { type: 'cta', to: '/agenda', label: 'Ver la agenda de esta semana' },
    { type: 'cta', to: '/agenda/este-finde', label: 'Ver qué hacer este finde' },
    { type: 'cta', to: '/blog/que-hacer-un-dia-de-calor-en-buenos-aires', label: 'Leer la guía de qué hacer un día de calor' },
    { type: 'cta', to: '/blog/que-hacer-en-verano-en-buenos-aires', label: 'Leer la guía de qué hacer en verano' },
    { type: 'cta', to: '/blog/que-hacer-en-buenos-aires-en-enero', label: 'Leer la guía de qué hacer en enero' },
    {
      type: 'faq',
      items: [
        {
          q: '¿Hasta cuándo está abierta la pileta de Parque Norte?',
          a: 'La temporada de piletas de Parque Norte va del 28 de noviembre de 2026 al 28 de febrero de 2027. El parque abre todos los días de 8 a 24 h. Confirmá en parquenorte.com antes de ir.',
        },
        {
          q: '¿Cuándo abren las piletas públicas de la Ciudad de Buenos Aires en 2026-2027?',
          a: 'Al 24 de diciembre de 2026 la Ciudad no anunció la fecha. El verano pasado abrieron el lunes 5 de enero de 2026. Parque Norte, que no es de la Ciudad, ya abrió el 28 de noviembre de 2026.',
        },
        {
          q: '¿Cuánto sale pasar el día en la pileta de Parque Norte?',
          a: 'Para quien no es afiliado al Sindicato de Empleados de Comercio, la entrada con pileta cuesta $20.000 de lunes a viernes y $24.000 los fines de semana y feriados. Los menores de hasta 11 años pagan $14.000 y $16.000.',
        },
        {
          q: '¿Las colonias de verano de la Ciudad son lo mismo que abrir las piletas?',
          a: 'No. Las colonias deportivas gratuitas de enero de 2027 son para chicos de 4 a 12 años y tienen su propia inscripción. La apertura de las piletas públicas para el público general se anuncia aparte y, al 24 de diciembre de 2026, no tenía fecha.',
        },
        {
          q: '¿Hay piletas gratis en la Ciudad de Buenos Aires?',
          a: 'No hay piletas públicas gratis para pasar el día. Las de la Ciudad son las más baratas: en el verano 2026 costaban $5.500 para mayores, más la entrada al parque. En Parque Norte la entrada es gratis solo para afiliados al Sindicato de Empleados de Comercio.',
        },
        {
          q: '¿Qué clubes tienen pileta para no socios en Buenos Aires?',
          a: 'Según su web oficial, Club Comunicaciones (Agronomía) y La Quemita de Huracán (Villa Soldati) reciben no socios en la temporada 2026-2027. Ferro (Caballito), Lanús y Hacoaj (Tigre) hablan de invitados: confirmá cada condición con el club.',
        },
      ],
    },
  ],
};

export default post;
