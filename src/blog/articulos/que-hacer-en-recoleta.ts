import type { Post } from '../posts';

const post: Post = {
  slug: 'que-hacer-en-recoleta',
  title: 'Qué hacer en Recoleta: cementerio, museos, feria y cafés',
  description:
    'Guía de Recoleta para residentes y turistas: el Cementerio, el Bellas Artes, la feria de Plaza Francia, la Floralis, cafés notables y cómo armar el recorrido.',
  published: '2026-12-03',
  alternate: 'things-to-do-in-recoleta',
  status: 'published',
  query: 'qué hacer en recoleta',
  cover: 'cementerio-recoleta',
  tags: ['barrios', 'visita'],
  blocks: [
    {
      type: 'p',
      text: 'Recoleta es el barrio de los palacios, los museos y el cementerio más famoso de Buenos Aires. Se recorre a pie en una tarde: el Cementerio de la Recoleta, el Centro Cultural, la feria de Plaza Francia los fines de semana, el Museo Nacional de Bellas Artes y la Floralis Genérica, con un café en La Biela para cerrar.',
    },
    { type: 'h2', text: '¿Qué es lo imperdible de Recoleta?' },
    {
      type: 'p',
      text: 'El Cementerio de la Recoleta es la primera parada y la más visitada: calles de mausoleos de mármol, esculturas y bóvedas de familias que hicieron la historia argentina, entre ellas la tumba de Eva Perón. Pegada al cementerio está la Basílica del Pilar, una iglesia colonial blanca, y al lado el Centro Cultural Recoleta, un antiguo convento convertido en salas de muestras, terrazas y actividades. Cruzando la avenida, el Museo Nacional de Bellas Artes tiene la colección de arte más importante del país.',
    },
    { type: 'places', ids: ['cementerio-recoleta', 'centro-cultural-recoleta', 'bellas-artes', 'floralis'] },
    {
      type: 'table',
      caption: 'Recoleta en un vistazo',
      head: ['Lugar', 'Qué es', 'Cuánto tiempo', 'Ideal para'],
      rows: [
        ['Cementerio de la Recoleta', 'Mausoleos, esculturas e historia argentina', 'Una hora o más', 'Primera vez, curiosos de la historia'],
        ['Centro Cultural Recoleta', 'Ex convento con muestras y terrazas', 'Una hora', 'Arte contemporáneo, jóvenes, familias'],
        ['Museo Nacional de Bellas Artes', 'La gran colección de arte del país', 'Dos horas', 'Amantes del arte, días de calor o lluvia'],
        ['Feria de Plaza Francia', 'Artesanías y diseño al aire libre', 'Una hora', 'Fines de semana y feriados'],
        ['Floralis Genérica', 'Escultura gigante de metal con forma de flor', 'Veinte minutos', 'Fotos, atardecer'],
      ],
    },
    { type: 'h2', text: '¿Cuándo abre la feria de Plaza Francia?' },
    {
      type: 'p',
      text: 'La feria artesanal que todos llaman de Plaza Francia, aunque está en la Plaza Intendente Alvear, abre los sábados, los domingos y los feriados, frente al Centro Cultural Recoleta. Nació en los años setenta con artesanos hippies y hoy tiene cuero, platería, mates, ropa y diseño. Las barrancas de la plaza, con árboles enormes, son el lugar para sentarse a mirar. Los horarios cambian según la fuente, así que confirmalos en el sitio de turismo de la Ciudad.',
    },
    { type: 'h2', text: 'Cómo armar el recorrido por Recoleta' },
    {
      type: 'list',
      items: [
        'Arrancá por el Cementerio de la Recoleta temprano, cuando hay menos gente y menos sol.',
        'Visitá la Basílica del Pilar y entrá al Centro Cultural Recoleta, que está al lado.',
        'Si es fin de semana, recorré la feria de Plaza Francia y sus barrancas.',
        'Cruzá hacia el Museo Nacional de Bellas Artes y seguí por la avenida del Libertador hasta la Floralis Genérica.',
        'Volvé para un café en La Biela o en Josephina’s Café, frente a la plaza.',
      ],
    },
    {
      type: 'p',
      text: 'El recorrido completo es corto en distancia pero largo en cosas para ver: con media jornada alcanza, y con un día entero podés sumar algún palacio de la avenida Alvear o seguir caminando hasta Palermo por los parques.',
    },
    { type: 'h2', text: '¿Dónde tomar un café en Recoleta?' },
    {
      type: 'p',
      text: 'La Biela es el café clásico del barrio, frente al cementerio, con mesas bajo un gomero gigante y un lugar en la lista de bares notables de la Ciudad. Josephina’s Café es otra opción cerca de la plaza. Para algo más largo, Recoleta tiene muchos restaurantes sobre la zona de la plaza; no publicamos precios porque cambian seguido.',
    },
    { type: 'places', ids: ['la-biela', 'josephinas-cafe'] },
    { type: 'h2', text: '¿Qué queda cerca de Recoleta?' },
    {
      type: 'p',
      text: 'Recoleta limita con Palermo y con Retiro. Caminando hacia Palermo aparecen los Bosques, el Rosedal, el Jardín Japonés y el MALBA; hacia Retiro, la Plaza San Martín y sus barrancas. Más al norte, Belgrano tiene sus barrancas y el Barrio Chino. Todo está en la guía de lugares de la Zona Norte.',
    },
    { type: 'placesWhere', zone: 'Norte', limit: 6 },
    { type: 'cta', to: '/barrios/recoleta', label: 'Ver todo Recoleta en Che, hagamos' },
    { type: 'cta', to: '/agenda/zona/norte', label: 'Ver la agenda de la Zona Norte' },
    {
      type: 'faq',
      items: [
        {
          q: '¿Qué hacer en Recoleta gratis?',
          a: 'Recorrer la feria de Plaza Francia los fines de semana, sentarse en sus barrancas, ver la Floralis Genérica y caminar la avenida Alvear mirando palacios. Para museos y el cementerio, confirmá en el sitio oficial si cobran entrada y en qué días.',
        },
        {
          q: '¿Qué ver en el Cementerio de la Recoleta?',
          a: 'La tumba de Eva Perón, la más buscada, y los mausoleos de familias e historia argentina, con esculturas y vitrales. Conviene ir temprano y dedicarle al menos una hora; hay visitas guiadas oficiales que conviene consultar antes.',
        },
        {
          q: '¿Qué día conviene ir a Recoleta?',
          a: 'Un sábado, un domingo o un feriado, para sumar la feria de Plaza Francia. Entre semana el barrio está más tranquilo y el cementerio se recorre mejor.',
        },
        {
          q: '¿Qué queda cerca de Recoleta?',
          a: 'Palermo, con los Bosques, el Rosedal y el MALBA, y Retiro, con la Plaza San Martín. Se puede seguir caminando por los parques sin tomar transporte.',
        },
      ],
    },
  ],
};

export default post;
