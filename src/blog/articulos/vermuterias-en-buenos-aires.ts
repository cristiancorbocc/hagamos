import type { Post } from '../posts';

// Guía de vermuterías (30/12/2026). Tarea fija 7 del dueño (noche y bares). Sin guía propia en el sitio: la de bares ocultos
// habla de speakeasies, no de vermut. Solo datos ya verificados en las fichas de src/places; sin precios ni horarios.
const post: Post = {
  slug: 'vermuterias-en-buenos-aires',
  title: 'Vermuterías en Buenos Aires: dónde tomar vermut con picada',
  description:
    'Dónde tomar vermut en Buenos Aires: vermuterías en Chacarita, Belgrano, Almagro, Villa del Parque y Parque Chas, con vermut de la casa, tapas y picadas.',
  published: '2026-12-30',
  verified: '2026-12-30',
  sources: [
    { name: 'Time Out Buenos Aires: las mejores vermuterías', url: 'https://www.timeout.com/es/buenos-aires/mejores-vermut-buenos-aires-los-galgos-la-fuerza-sifon-vecinda' },
    { name: 'El Cronista: La Fuerza y el vermut en Chacarita', url: 'https://www.cronista.com/pyme/garage/empezaron-con-un-bar-en-chacarita-fueron-premiados-por-la-revista-time-y-revolucionaron-la-forma-de-tomar-vermut' },
    { name: 'Canal 26: Club S.A.B.E.R., la vermutería escondida', url: 'https://www.canal26.com/general/una-vermuteria-escondida-en-buenos-aires-es-furor-por-su-tortilla-tapeos-y-picadas-donde-queda-y-cual-es-su-origen--414160' },
    { name: 'Canal 26: Bar Don Juan, Villa Santa Rita', url: 'https://www.canal26.com/turismo/2026/12/05/abrio-en-1920-cerro-durante-la-pandemia-y-renacio-en-2021-hoy-es-un-bodegon-de-caba-que-conserva-su-cafetera-centenaria-y-una-antigua-heladera-siam/' },
    { name: 'C5N: vermut al aire libre en Almagro (La Capitana)', url: 'https://www.c5n.com/lifestyle/vermut-al-aire-libre-y-platos-historia-el-corazon-almagro-n227165' },
  ],
  status: 'published',
  query: 'vermuterías en buenos aires',
  cover: 'la-fuerza',
  tags: ['amigos', 'pareja'],
  blocks: [
    {
      type: 'p',
      text: 'Para tomar vermut en Buenos Aires las opciones más buscadas son La Fuerza y Sifón Sodería, en Chacarita, Malasangre, en Belgrano, y La Capitana, en Almagro. Hay también vermuterías de barrio, como La Caña y Club S.A.B.E.R. En casi todas el vermut es de la casa y se sirve con soda o hielo, junto a tapas o una picada.',
    },
    { type: 'h2', text: '¿Dónde tomar vermut en Buenos Aires?' },
    {
      type: 'p',
      text: 'La vermutería es un formato simple: un lugar donde el aperitivo es el protagonista y no hace falta cenar. Hay dos polos claros. Uno es Chacarita, sobre la zona de Dorrego y Jorge Newbery, con La Fuerza y Sifón Sodería a pocas cuadras. El otro son los barrios del oeste y el norte, donde un bar antiguo o un club de barrio se reconvirtió en vermutería.',
    },
    {
      type: 'table',
      caption: 'Vermuterías de Buenos Aires: qué ofrece cada una (datos de cada ficha; confirmá en su fuente)',
      head: ['Lugar', 'Barrio', 'Qué tiene', 'Ideal para'],
      rows: [
        ['La Fuerza', 'Chacarita', 'Vermut propio, rojo y blanco, con uvas de una bodega de Mendoza; abrió en 2018', 'Arrancar la noche y probar el vermut de la casa'],
        ['Sifón Sodería', 'Chacarita', 'Casona con patio y barra circular; vermut con soda, tinto de verano y platitos', 'Grupos y noches largas'],
        ['Malasangre', 'Belgrano', 'Cinco vermuts propios, tapas, coctelería de autor y a veces jazz en vivo', 'Quien quiere comparar etiquetas'],
        ['La Capitana', 'Almagro', 'Bodegón y vermutería de los años 40 y 50, carnes al horno de barro, tablita vermutera', 'Cenar y tomar vermut en el mismo lugar'],
        ['La Caña Vermutería', 'Villa del Parque', 'Vermut blanco propio y tapas españolas como croquetas y tortilla', 'Aperitivo de barrio'],
        ['Club S.A.B.E.R.', 'Parque Chas', 'Buffet de un club de 1926, vermut con hielo y pomelo, tortilla y picadas; mesas en la vereda', 'Tarde de verano al aire libre'],
        ['Bar Don Juan', 'Villa Santa Rita', 'Bar de 1920, Bar Notable, con vermut propio y tortilla de papas', 'Vuelta de bares de barrio'],
      ],
    },
    { type: 'places', ids: ['la-fuerza', 'sifon-soderia', 'malasangre', 'la-capitana'] },
    { type: 'h2', text: '¿Qué vermutería conviene según el plan?' },
    {
      type: 'p',
      text: 'Depende de lo que busques: para empezar la noche conviene La Fuerza, para comparar etiquetas Malasangre y para cenar después La Capitana. Si preferís algo de barrio, La Caña y Bar Don Juan son tranquilas, y Club S.A.B.E.R. saca mesas a la vereda cuando el clima acompaña.',
    },
    {
      type: 'list',
      items: [
        'Para empezar la noche: La Fuerza, en Chacarita; pedí el vermut de la casa con soda y algo para picar.',
        'Para probar varios vermuts: Malasangre, en Belgrano, elabora cinco etiquetas propias.',
        'Para cenar después: La Capitana, en Almagro, es bodegón y vermutería a la vez.',
        'Para algo de barrio y sin vueltas: La Caña, en Villa del Parque, o Bar Don Juan, en Villa Santa Rita.',
        'Para un día de calor: Club S.A.B.E.R., en Parque Chas, saca mesas a la vereda cuando el clima acompaña.',
      ],
    },
    { type: 'h2', text: '¿Qué vermutería elegir si me gusta el plan de barrio?' },
    {
      type: 'p',
      text: 'Las tres más tranquilas son de barrio: La Caña, Club S.A.B.E.R. y Bar Don Juan. Sirven vermut de elaboración propia con tapas caseras, y las guías destacan la tortilla de papas. Son una buena excusa para salir del circuito de Palermo.',
    },
    { type: 'places', ids: ['la-cana-vermuteria', 'club-saber-vermuteria', 'bar-don-juan'] },
    { type: 'h2', text: '¿Hay que reservar una vermutería?' },
    {
      type: 'p',
      text: 'Depende del lugar y del día. De jueves a sábado a la noche conviene reservar en las más buscadas, como La Capitana, que suele llenarse. En las de barrio alcanza con llegar temprano. Antes de ir, mirá las redes de cada una: ahí avisan cambios de horario y propuestas especiales.',
    },
    {
      type: 'list',
      items: [
        'Noche de viernes o sábado: en La Capitana conviene reservar porque suele llenarse.',
        'Música en vivo: Malasangre suma jazz y degustaciones; mirá su programación en sus redes antes de ir.',
        'Días y horarios: cambian; confirmalos en la fuente de cada lugar.',
        'Precios: no los fijamos acá porque varían; confirmalos en cada carta.',
      ],
    },
    { type: 'h2', text: '¿Qué hacer después del vermut?' },
    {
      type: 'p',
      text: 'Si querés seguir la noche, sumá un bar oculto o un plan con amigos. Estos planes del sitio salen bien después de un aperitivo.',
    },
    { type: 'plans', audience: 'friends', setting: 'out', limit: 4 },
    { type: 'cta', to: '/blog/bares-tematicos-y-ocultos-en-buenos-aires', label: 'Bares temáticos y ocultos, por barrio' },
    { type: 'cta', to: '/blog/bodegones-de-buenos-aires', label: 'Bodegones de Buenos Aires para cenar después' },
    { type: 'cta', to: '/blog/que-hacer-en-buenos-aires-de-noche', label: 'Qué hacer en Buenos Aires de noche' },
    {
      type: 'faq',
      items: [
        {
          q: '¿Dónde tomar vermut en Buenos Aires?',
          a: 'En La Fuerza y Sifón Sodería (Chacarita), Malasangre (Belgrano), La Capitana (Almagro), La Caña (Villa del Parque), Club S.A.B.E.R. (Parque Chas) y Bar Don Juan (Villa Santa Rita). Confirmá días y horarios en la fuente de cada uno.',
        },
        {
          q: '¿Qué es una vermutería?',
          a: 'Es un bar donde el vermut, un vino aromatizado, es el centro de la carta. Suele servirse con soda o con hielo y se acompaña con tapas, tortilla de papas o picadas. Muchas elaboran su propio vermut.',
        },
        {
          q: '¿Qué vermuterías hay en Chacarita?',
          a: 'La Fuerza, en la esquina de Dorrego y Castillo, y Sifón Sodería, sobre la avenida Jorge Newbery. Las dos están en el polo gastronómico de Chacarita y se pueden combinar en una misma noche.',
        },
        {
          q: '¿Hace falta cenar para ir a una vermutería?',
          a: 'No: el plan típico es un aperitivo con tapas o una picada. Si querés cenar en el mismo lugar, La Capitana es bodegón y vermutería a la vez.',
        },
      ],
    },
  ],
};

export default post;
