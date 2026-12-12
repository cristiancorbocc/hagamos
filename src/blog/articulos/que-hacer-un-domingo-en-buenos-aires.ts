import type { Post } from '../posts';

const post: Post = {
  slug: 'que-hacer-un-domingo-en-buenos-aires',
  title: 'Qué hacer un domingo en Buenos Aires: ferias, parques y planes',
  description:
    'Qué hacer un domingo en Buenos Aires: las ferias que abren ese día, parques para la tarde, museos, bares notables y milongas para cerrar.',
  published: '2026-12-03',
  status: 'published',
  query: 'qué hacer un domingo en buenos aires',
  cover: 'feria-mataderos',
  tags: ['gratis', 'barrios', 'amigos'],
  blocks: [
    {
      type: 'p',
      text: 'Un domingo en Buenos Aires se arma con tres cosas: una feria a la mañana, un parque a la tarde y una merienda o una milonga para cerrar. Las dos ferias más famosas del domingo son la de San Telmo, sobre la calle Defensa, y la de Mataderos, con folklore y comida criolla. Las dos son gratis para pasear.',
    },
    { type: 'h2', text: '¿Qué ferias abren los domingos?' },
    {
      type: 'p',
      text: 'El domingo es el día de las ferias porteñas. La Feria de San Telmo ocupa la calle Defensa desde la Plaza Dorrego hacia el centro: antigüedades, artesanías, músicos y bailarines de tango en la calle. Conviene llegar temprano, porque a media tarde se llena.',
    },
    {
      type: 'p',
      text: 'La Feria de Mataderos es otra cosa: un pedazo de campo en la ciudad, con puestos de cuero y platería, empanadas, locro y peñas de folklore donde la gente baila chacarera en la calle. Abre los domingos y los feriados patrios la mayor parte del año; en verano suele cambiar a los sábados a la noche y se suspende si llueve, así que confirmá el calendario en el sitio de turismo de la Ciudad antes de ir.',
    },
    {
      type: 'p',
      text: 'Si estás en el norte, la feria artesanal de Plaza Francia, en Recoleta, abre sábados, domingos y feriados frente al Centro Cultural Recoleta. Y en Colegiales, el Mercado de Pulgas es el lugar para revolver muebles y objetos antiguos con tiempo.',
    },
    { type: 'places', ids: ['feria-san-telmo', 'feria-mataderos', 'mercado-de-pulgas', 'mercado-san-telmo'] },
    {
      type: 'table',
      caption: 'Las ferias del domingo, comparadas',
      head: ['Feria', 'Barrio', 'Qué vas a encontrar', 'Ideal para'],
      rows: [
        ['Feria de San Telmo', 'San Telmo', 'Antigüedades, artesanías, tango en la calle', 'Primera vez en la ciudad, turistas'],
        ['Feria de Mataderos', 'Mataderos', 'Folklore, comida criolla, artesanías de campo', 'Amigos, familias, quien busca algo distinto'],
        ['Feria de Plaza Francia', 'Recoleta', 'Artesanías y diseño, frente al Centro Cultural', 'Combinar con el Cementerio y un museo'],
        ['Mercado de Pulgas', 'Colegiales', 'Muebles y objetos antiguos', 'Revolver sin apuro y decorar la casa'],
      ],
    },
    { type: 'h2', text: '¿Dónde pasar la tarde del domingo al aire libre?' },
    {
      type: 'p',
      text: 'Después de la feria, la tarde es de parque. Los Bosques de Palermo y el Rosedal son el plan clásico: lagos, pasto y mucha gente en bicicleta. La Reserva Ecológica Costanera Sur, junto a Puerto Madero, sirve para caminar entre lagunas y ver el río.',
    },
    {
      type: 'p',
      text: 'Para algo más tranquilo y de barrio, las Barrancas de Belgrano, el Parque Centenario en Caballito o el Parque Lezama en San Telmo, que queda a pasos de la feria. Llevá mate, una manta y algo para comer: así es el domingo porteño.',
    },
    { type: 'placesWhere', free: true, kinds: ['Parque'], limit: 6 },
    { type: 'h2', text: '¿Qué museos y paseos culturales hay un domingo?' },
    {
      type: 'p',
      text: 'La mayoría de los museos grandes abre los domingos, y es un buen plan para el mediodía si hace calor o se nubla. El Museo Nacional de Bellas Artes y el Centro Cultural Recoleta quedan uno al lado del otro; el MALBA está en Palermo; la Fundación Proa y la Usina del Arte, en La Boca.',
    },
    {
      type: 'p',
      text: 'Muchos cierran algún día de semana, así que antes de ir mirá el horario en el sitio oficial de cada uno.',
    },
    { type: 'placesWhere', kinds: ['Museo', 'Cultura'], limit: 6 },
    { type: 'h2', text: '¿Cómo cerrar el domingo?' },
    {
      type: 'p',
      text: 'Para el final del día hay dos caminos. El tranquilo: una merienda en un bar notable, esos cafés históricos protegidos por la Ciudad, como Las Violetas en Almagro o el Café Tortoni en Avenida de Mayo. El que tiene más ritmo: una milonga, donde se baila tango hasta tarde y cualquiera puede mirar desde una mesa.',
    },
    {
      type: 'p',
      text: 'Si no bailás, mirar también es un plan.',
    },
    { type: 'places', ids: ['las-violetas', 'cafe-tortoni', 'la-catedral-club', 'salon-canning'] },
    { type: 'h2', text: 'Un domingo armado, de la mañana a la noche' },
    {
      type: 'list',
      items: [
        'Mañana: Feria de San Telmo por la calle Defensa, con una pausa en el Mercado de San Telmo.',
        'Mediodía: bajar al Parque Lezama y almorzar algo al paso o a la canasta.',
        'Tarde: seguir hacia La Boca, con Caminito y la Fundación Proa, o tomar un colectivo hasta los Bosques de Palermo.',
        'Noche: merienda tardía en un bar notable o una milonga para ver tango de verdad.',
      ],
    },
    {
      type: 'p',
      text: 'Si tenés chicos, cambiá el museo por el Planetario o el Museo de Ciencias Naturales, y la milonga por una tarde larga en el parque. Si sos de afuera, el recorrido de San Telmo a La Boca te muestra en un día lo más típico del sur de la ciudad.',
    },
    { type: 'h2', text: '¿Qué hay con fecha este domingo?' },
    {
      type: 'p',
      text: 'Además de los lugares de siempre, cada domingo hay recitales, obras, ferias especiales y actividades gratis en la calle. La agenda de Che, hagamos junta lo de este fin de semana, verificado en la fuente oficial, y se puede filtrar por gratis o por zona.',
    },
    { type: 'cta', to: '/agenda/este-finde', label: 'Ver qué hay este finde' },
    { type: 'cta', to: '/agenda/gratis', label: 'Ver solo lo gratis' },
    {
      type: 'faq',
      items: [
        {
          q: '¿Qué se puede hacer un domingo en Buenos Aires gratis?',
          a: 'Recorrer la Feria de San Telmo o la de Mataderos, pasar la tarde en los Bosques de Palermo o en la Reserva Ecológica y caminar Caminito en La Boca. Ninguno de esos paseos cobra entrada; la agenda de Che, hagamos suma cada semana actividades gratis con fecha.',
        },
        {
          q: '¿Qué ferias hay los domingos en Buenos Aires?',
          a: 'Las más conocidas son la Feria de San Telmo, sobre la calle Defensa, y la Feria de Mataderos, con folklore y comida criolla. También abren los domingos la feria artesanal de Plaza Francia, en Recoleta, y el Mercado de Pulgas, en Colegiales. Confirmá días en el sitio oficial antes de ir.',
        },
        {
          q: '¿Qué hacer un domingo de lluvia en Buenos Aires?',
          a: 'Un museo, un centro cultural o una merienda larga en un bar notable. La Feria de Mataderos se suspende con lluvia. En Che, hagamos hay una guía entera de planes para días de lluvia.',
        },
        {
          q: '¿Qué hacer un domingo a la noche en Buenos Aires?',
          a: 'Ir a una milonga a ver o bailar tango, buscar un recital en la agenda o cenar en un bar notable. El domingo a la noche la ciudad está más tranquila que el sábado, y es un buen momento para lugares que suelen estar llenos.',
        },
      ],
    },
    { type: 'cta', to: '/blog/que-hacer-en-buenos-aires-con-lluvia', label: 'Leer la guía de planes con lluvia' },
  ],
};

export default post;
