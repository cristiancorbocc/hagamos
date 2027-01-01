import type { Post } from '../posts';

const post: Post = {
  slug: 'que-hacer-en-pareja-en-buenos-aires',
  title: 'Planes en pareja en Buenos Aires: ideas originales para salir',
  description:
    'Planes en pareja en Buenos Aires para salir de la rutina: citas originales, paseos, cultura, planes en casa y la agenda de la semana, sin gasto obligatorio.',
  published: '2026-11-30',
  updated: '2026-12-23',
  verified: '2026-12-23',
  sources: [
    { name: 'Turismo Buenos Aires: sitio oficial de la Ciudad', url: 'https://turismo.buenosaires.gob.ar' },
    { name: 'Time Out Buenos Aires: planes originales en pareja', url: 'https://www.timeout.com/es/buenos-aires/san-valentin-planes-originales-para-celebrar-dia-de-los-enamorados-spa-de-cerveza-cine-al-aire-libre' },
    { name: 'Ámbito: planes creativos y alternativos en la Ciudad', url: 'https://www.ambito.com/lifestyle/dia-los-enamorados-alternativo-planes-romantizar-la-vida-la-ciudad-n6112824' },
  ],
  status: 'published',
  query: 'qué hacer en pareja en buenos aires',
  cover: 'puerto-madero',
  tags: ['pareja'],
  blocks: [
    { type: 'p', text: 'Respuesta corta: para una cita en Buenos Aires, lo más fácil es un paseo al atardecer (Puerto Madero, el Rosedal o la Costanera Sur), un museo o una librería con café, y un show o una cena si querés cerrar la noche. Sirve un plan sin reserva y otro de respaldo por lluvia o calor. Hay ideas para todos los presupuestos.' },
    { type: 'table', caption: 'Qué plan elegir según el momento y el clima', head: ['Situación', 'Plan que funciona', 'Por qué'], rows: [
      ['Primera cita, de día', 'Caminar por el Rosedal o el Jardín Japonés y tomar un café', 'Espacio abierto, sin presión y fácil de cortar o estirar.'],
      ['Atardecer', 'Puerto Madero o la Reserva Ecológica Costanera Sur', 'Paseo junto al agua, sin entrada ni reserva.'],
      ['Llueve o hace mucho calor', 'Museo, librería con café o Planetario', 'Bajo techo y fresco; confirmá horarios en el sitio oficial.'],
      ['Noche', 'Teatro, stand-up o recital de la agenda', 'Se elige juntos y da tema de conversación.'],
      ['Fin de semana largo', 'Escapada corta a Tigre y el Delta', 'Cambio de aire a media hora en auto o una hora en tren.'],
    ] },
    { type: 'h2', text: '¿Qué paseos lindos hay para caminar de la mano?' },
    { type: 'p', text: 'Caminar sin rumbo es el plan más subestimado. Puerto Madero al atardecer, el Rosedal de Palermo o las calles empedradas de San Telmo funcionan igual para una primera cita que para festejar años juntos. Son espacios abiertos, sin entrada, y dan tema de conversación a cada cuadra.' },
    { type: 'places', ids: ['puerto-madero', 'rosedal', 'jardin-japones', 'reserva-costanera-sur'] },
    { type: 'h2', text: '¿Qué plan cultural se puede hacer de a dos?' },
    { type: 'p', text: 'Un museo o un centro cultural sirve para descubrir qué le gusta al otro. Recorran por separado una sala y después cuéntense qué obra se llevarían a casa y por qué. El MALBA, el Bellas Artes o el Centro Cultural Recoleta tienen muestras que cambian, así que siempre hay algo nuevo.' },
    { type: 'places', ids: ['malba', 'bellas-artes', 'centro-cultural-recoleta', 'cafe-tortoni'] },
    { type: 'h2', text: 'Planes armados para hacer juntos' },
    { type: 'p', text: 'Si no saben por dónde empezar, estos planes ya vienen pensados para dos: qué hacer, cuánto dura y qué necesitan. La mayoría no obliga a gastar y todos tienen una variante por si llueve.' },
    { type: 'plans', audience: 'couple', limit: 6 },
    { type: 'cta', to: '/ideas', label: 'Armar un plan en pareja' },
    { type: 'h2', text: '¿Qué hacer en pareja si llueve o hace calor?' },
    { type: 'p', text: 'Buenos Aires tiene tormentas de verano y días de mucho calor: conviene tener un plan bajo techo. Una librería con café, el Planetario o un museo funcionan como cita, y todos se pueden resolver sin reserva previa, aunque conviene confirmar días y horarios en cada sitio oficial.' },
    { type: 'places', ids: ['ateneo-grand-splendid', 'planetario', 'usina-del-arte'], notes: { 'ateneo-grand-splendid': 'Librería en un teatro de 1919: café entre libros, plan de pareja que no falla.', planetario: 'Funciones en la cúpula, un plan fresco y distinto.', 'usina-del-arte': 'Centro cultural en La Boca con conciertos y muestras; mirá su programación.' } },
    { type: 'h2', text: '¿Hay una escapada corta para ir en pareja?' },
    { type: 'p', text: 'Sí. Tigre y el Delta quedan a media hora en auto o una hora en tren y combinan paseos en lancha, islas y comidas junto al agua. Si buscás pasar una noche, la agenda de Escapadas junta destinos a menos de cuatro horas en auto.' },
    { type: 'places', ids: ['tigre'], notes: { tigre: 'Ríos e islas del Delta del Paraná, a media hora en auto o una hora en tren.' } },
    { type: 'cta', to: '/escapadas', label: 'Ver todas las escapadas' },
    { type: 'cta', to: '/blog/que-hacer-un-dia-de-calor-en-buenos-aires', label: 'Qué hacer un día de calor' },
    { type: 'cta', to: '/blog/que-hacer-en-buenos-aires-con-lluvia', label: 'Ver qué hacer si llueve' },
    { type: 'cta', to: '/agenda/san-valentin', label: 'Planes para San Valentín' },
    { type: 'h2', text: 'Lo que hay esta semana' },
    { type: 'p', text: 'Teatro, recitales, cine y muestras: la agenda de la ciudad se actualiza todos los días con actividades de fuentes oficiales. Muchas son gratis. Elegir juntos qué ver ya es parte del plan.' },
    { type: 'cta', to: '/agenda', label: 'Ver la agenda de la semana' },
    { type: 'h2', text: 'Tres consejos para que la salida salga bien' },
    {
      type: 'list',
      items: [
        'Elijan algo que ninguno de los dos haya hecho antes: lo nuevo se recuerda más.',
        'Confirmen días y horarios en el sitio oficial del lugar antes de salir, porque cambian.',
        'Dejen un hueco libre después: un café o una caminata para charlar lo que vieron.',
      ],
    },
    {
      type: 'faq',
      items: [
        { q: '¿Qué hacer en pareja en Buenos Aires sin gastar?', a: 'Caminar Puerto Madero al atardecer, recorrer el Rosedal y los Bosques de Palermo, pasear por la Reserva Ecológica Costanera Sur o aprovechar las actividades gratis de la agenda de la Ciudad.' },
        { q: '¿Qué hacer en pareja un día de lluvia?', a: 'Un museo como el MALBA o el Bellas Artes, un café notable como el Tortoni, o un plan en casa: todos los planes de Che, hagamos traen su variante para lluvia.' },
        { q: '¿Qué plan en pareja conviene en verano?', a: 'Paseos a la mañana o al atardecer, museos o librerías con aire para el mediodía y una escapada corta a Tigre. Con alerta por calor, evitá las horas de más sol.' },
        { q: '¿Dónde ver qué hay para hacer esta semana?', a: 'En la agenda de Che, hagamos, que junta actividades de fuentes oficiales de la ciudad y se puede filtrar por día, zona y gratis.' },
      ],
    },
  ],
};

export default post;
