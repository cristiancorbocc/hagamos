import type { Post } from '../posts';

const post: Post = {
  slug: 'que-hacer-en-san-telmo',
  title: 'Qué hacer en San Telmo: feria, mercado, parque y el barrio más antiguo',
  description:
    'Guía de San Telmo para residentes y turistas: la feria, el mercado, el Parque Lezama y qué hay cerca en La Boca y Barracas.',
  published: '2026-11-30',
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
        { q: '¿Qué día conviene ir a San Telmo?', a: 'El domingo, por la feria de la calle Defensa. Entre semana el barrio está más tranquilo y se recorre mejor el mercado y los anticuarios. Confirmá días en el sitio oficial antes de ir.' },
        { q: '¿Qué hacer en San Telmo gratis?', a: 'Recorrer la feria y la calle Defensa, mirar la Plaza Dorrego y pasar la tarde en el Parque Lezama. Ninguno de esos paseos cobra entrada.' },
        { q: '¿Qué queda cerca de San Telmo?', a: 'La Boca, con Caminito y la Fundación Proa, y Barracas, con el Pasaje Lanín. Puerto Madero y la Reserva Ecológica también están a pocas cuadras.' },
      ],
    },
  ],
};

export default post;
