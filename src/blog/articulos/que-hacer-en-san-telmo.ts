import type { Post } from '../posts';

const post: Post = {
  slug: 'que-hacer-en-san-telmo',
  title: 'Qué hacer en San Telmo: feria, mercado, museos y tango',
  description:
    'Guía de San Telmo para residentes y turistas: la feria, el mercado, el Parque Lezama y qué hay cerca en La Boca y Barracas.',
  published: '2026-11-30',
  updated: '2026-12-20',
  alternate: 'things-to-do-in-san-telmo',
  status: 'published',
  query: 'qué hacer en san telmo',
  cover: 'feria-san-telmo',
  tags: ['barrios', 'visita'],
  blocks: [
    { type: 'p', text: 'San Telmo es el barrio con más historia de Buenos Aires: calles de adoquines, casonas antiguas, anticuarios y tango. Lo mejor es recorrerlo a pie, empezando por la Plaza Dorrego, siguiendo por el Mercado de San Telmo y terminando en el Parque Lezama. Los domingos la feria transforma la calle Defensa en un paseo enorme.' },
    { type: 'h2', text: '¿Qué es lo imperdible de San Telmo?' },
    { type: 'p', text: 'Tres lugares alcanzan para entender San Telmo. La feria, con antigüedades, artesanías y músicos en la calle. El mercado, una estructura de hierro donde conviven puestos de toda la vida con lugares para comer. Y el Parque Lezama, en una barranca con árboles enormes, ideal para cerrar la tarde.' },
    { type: 'places', ids: ['feria-san-telmo', 'mercado-san-telmo', 'parque-lezama'] },
    { type: 'h2', text: 'Cómo armar el recorrido' },
    {
      type: 'list',
      items: [
        'Arrancá por la Plaza Dorrego y seguí por la calle Defensa mirando vidrieras y fachadas.',
        'Entrá al Mercado de San Telmo para ver los puestos y hacer una pausa.',
        'Bajá hacia el Parque Lezama y, si te quedan ganas, seguí hasta La Boca.',
        'Andá con calzado cómodo: los adoquines no perdonan.',
      ],
    },
    { type: 'h2', text: '¿Qué museos y paseos hay en San Telmo si llueve o hace calor?' },
    { type: 'p', text: 'El barrio tiene varios museos a pocas cuadras entre sí, ideales para cuando el adoquín no ayuda. El Museo Histórico Nacional está en la casona de los Lezama, dentro del parque; el Moderno ocupa una vieja fábrica de ladrillo; el MACBA se centra en la abstracción geométrica latinoamericana. Además, el Paseo de la Historieta reparte estatuas de Mafalda, Patoruzú e Isidoro por las calles del sur. Confirmá días y horarios en la fuente de cada museo.' },
    { type: 'places', ids: ['museo-historico-nacional', 'museo-moderno', 'macba-museo-arte-contemporaneo', 'paseo-de-la-historieta'] },
    { type: 'h2', text: '¿Dónde comer, tomar algo y escuchar tango en San Telmo?' },
    { type: 'p', text: 'San Telmo concentra parrillas con alma de bodegón, cafés de esquina del siglo XX y salas de tango. El Desnivel y La Brigada son las parrillas clásicas; Bar El Federal y Bar Británico, cafés notables; Doppelgänger sirve solo cócteles. Para la noche, El Viejo Almacén y Torquato Tasso mantienen el tango y la música en vivo. Reservá con anticipación y confirmá en la fuente cada lugar.' },
    { type: 'places', ids: ['el-desnivel', 'la-brigada', 'bar-el-federal', 'bar-britanico', 'doppelganger', 'el-viejo-almacen'] },
    { type: 'h2', text: '¿Cómo combinar un día completo en San Telmo?' },
    { type: 'p', text: 'Una forma simple de ordenar el día: feria o mercado a la mañana, parrilla o café al mediodía, un museo a la tarde y tango o música en vivo de noche. Si el domingo hay mucha gente en la calle Defensa, dejá los museos para un día de semana. Para peñas folklóricas está la Pulpería Argentina, en una casona colonial; para tango con clase introductoria, Bar Sur, abierto desde 1967. Los dos figuran en la sección de lugares del sitio, con su fuente.' },
    { type: 'places', ids: ['pulperia-argentina', 'bar-sur'] },
    { type: 'h2', text: '¿Qué hay cerca de San Telmo, en La Boca y Barracas?' },
    { type: 'p', text: 'San Telmo queda pegado a otros dos barrios del sur que valen la visita. En La Boca están Caminito, la Fundación Proa y la Usina del Arte; en Barracas, el Pasaje Lanín, una cuadra entera cubierta de mosaicos de colores. Se pueden sumar en el mismo día si empezás temprano.' },
    { type: 'placesWhere', zone: 'Sur', limit: 6 },
    { type: 'cta', to: '/lugares?zona=sur', label: 'Ver todos los lugares de la Zona Sur' },
    { type: 'h2', text: 'Qué hay esta semana en el sur' },
    { type: 'p', text: 'Además de los lugares de siempre, en la zona hay recitales, muestras y actividades con fecha. La agenda de Che, hagamos se puede filtrar por zona para ver solo lo que pasa cerca.' },
    { type: 'cta', to: '/agenda/zona/sur', label: 'Ver la agenda de la Zona Sur' },
    {
      type: 'faq',
      items: [
        { q: '¿San Telmo sirve para ir con chicos?', a: 'Sí: el Parque Lezama tiene espacio para correr y el Paseo de la Historieta con sus estatuas gusta a los más chicos. La feria del domingo se llena de gente, así que conviene ir temprano y de la mano.' },
        { q: '¿Qué día conviene ir a San Telmo?', a: 'El domingo, por la feria de la calle Defensa. Entre semana el barrio está más tranquilo y se recorre mejor el mercado y los anticuarios. Confirmá días en el sitio oficial antes de ir.' },
        { q: '¿Qué hacer en San Telmo gratis?', a: 'Recorrer la feria y la calle Defensa, mirar la Plaza Dorrego y pasar la tarde en el Parque Lezama. Ninguno de esos paseos cobra entrada.' },
        { q: '¿Qué queda cerca de San Telmo?', a: 'La Boca, con Caminito y la Fundación Proa, y Barracas, con el Pasaje Lanín. Puerto Madero y la Reserva Ecológica también están a pocas cuadras.' },
      ],
    },
  ],
};

export default post;
