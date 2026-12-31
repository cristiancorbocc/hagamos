import type { Post } from '../posts';

// Guía de rooftops y terrazas (31/12/2026). Tarea fija 2 (temáticas de verano: rooftops) y tarea fija 7 (noche y
// entretenimiento pago). Solo datos ya verificados en las fichas de src/places; sin precios ni horarios.
const post: Post = {
  slug: 'rooftops-y-terrazas-en-buenos-aires',
  title: 'Rooftops y terrazas en Buenos Aires: 10 con vista y tragos',
  description:
    'Los mejores rooftops y terrazas de Buenos Aires para el verano: Puerto Madero, Recoleta, Palermo, el centro y San Telmo, con qué ofrece cada uno y cómo elegir.',
  published: '2026-12-31',
  verified: '2026-12-31',
  sources: [
    { name: 'Time Out Buenos Aires: terrazas, patios y rooftops', url: 'https://www.timeout.com/es/buenos-aires/donde-comer-aire-libre-terrazas-patios-rooftops-restaurantes-bares-almuerzos-cenas' },
    { name: 'Time Out Buenos Aires: los mejores bares', url: 'https://www.timeout.com/es/buenos-aires/bares/mejores-bares' },
    { name: 'Baires Secreta: mejores rooftop bars de Buenos Aires', url: 'https://bairessecreta.com/mejores-rooftop-bars-buenos-aires/' },
    { name: 'Alvear Icon Hotel (sitio oficial)', url: 'https://www.alvearicon.com/' },
    { name: 'Alvear Palace Hotel (sitio oficial)', url: 'https://www.alvearpalace.com/' },
    { name: 'Turismo Buenos Aires Ciudad: Sky Bar, Hotel Pulitzer', url: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/sky-bar-%E2%80%93-hotel-pulitzer' },
  ],
  status: 'draft',
  query: 'rooftops en buenos aires',
  cover: 'crystal-bar',
  tags: ['amigos', 'pareja', 'temporada'],
  blocks: [
    {
      type: 'p',
      text: 'Para tomar algo con vista en Buenos Aires los rooftops más buscados están en Puerto Madero (Crystal Bar y Tradition & Rebellion), Recoleta (Alvear Roof Bar), el centro (Trade Sky Bar, Cielo Sky Bar y Salón 1923), Retiro (Sky Bar del Pulitzer) y Palermo (SOMMA, Bestial Skybar y CIMA). En verano conviene ir al atardecer y reservar con anticipación.',
    },
    { type: 'h2', text: '¿Qué rooftops y terrazas hay en Buenos Aires?' },
    {
      type: 'p',
      text: 'Hay dos tipos. Los bares de hotel o de edificio alto, en pisos 11 a 32, que ofrecen vista abierta del río, el Obelisco o los techos de la ciudad. Y las terrazas de barrio, más bajas y informales, pensadas para grupos de amigos, con platos para compartir y a veces DJ. Todos los de esta guía están en nuestras fichas, con la fuente de cada dato.',
    },
    {
      type: 'table',
      caption: 'Rooftops y terrazas de Buenos Aires: dónde está cada uno y qué los distingue (datos de cada ficha; confirmá en su fuente)',
      head: ['Lugar', 'Barrio', 'Qué tiene', 'Ideal para'],
      rows: [
        ['Crystal Bar (Alvear Icon)', 'Puerto Madero', 'Piso 32, tragos y tapas, vista al río y a la Reserva Ecológica', 'Una ocasión especial o mostrarle la ciudad a alguien de afuera'],
        ['Tradition & Rebellion', 'Puerto Madero', 'Cuarto piso, cocina creativa y cócteles, vista a las grúas y al Puente de la Mujer', 'Atardecer o cena distinta'],
        ['Alvear Roof Bar', 'Recoleta', 'Terraza del Alvear Palace, tragos clásicos sobre los techos de Recoleta', 'After office elegante'],
        ['Sky Bar del Pulitzer', 'Retiro', 'Piso 13, tragos de autor, vista al atardecer', 'Empezar la noche con panorama'],
        ['Trade Sky Bar', 'San Nicolás', 'Piso 19 a 88 metros, tres niveles', 'Vista del microcentro y el río'],
        ['Cielo Sky Bar', 'San Nicolás', 'Piso 13 del Hotel Grand Brizo, vista al Obelisco', 'Atardecer en pleno centro'],
        ['Salón 1923', 'Monserrat', 'Piso 16 del Palacio Barolo, vista a Avenida de Mayo y al Congreso', 'Combinar con la visita al Barolo'],
        ['SOMMA', 'Palermo', 'Terraza con vista de 360 grados', 'Tomar algo con buen clima'],
        ['Bestial Skybar', 'Palermo', 'Piso 11, cócteles de autor y platos pequeños', 'Tarde con vista o noche de verano'],
        ['CIMA (rooftop de Orno)', 'Palermo', 'Tragos de autor y noches de bingo', 'Salida distinta entre amigos'],
        ['Bocanada', 'San Telmo', 'Terraza, platos para picar, DJ algunas noches', 'Grupos de amigos'],
      ],
    },
    { type: 'h2', text: '¿Cuáles son los mejores rooftops de Puerto Madero, Recoleta y Retiro?' },
    {
      type: 'p',
      text: 'En Puerto Madero, Crystal Bar se presenta como el rooftop más alto de la ciudad y mira al río y a la Reserva Ecológica; Tradition & Rebellion, a pocas cuadras, suma cocina creativa. En Recoleta, el Alvear Roof Bar es el clásico de hotel tradicional, y en Retiro el Sky Bar del Pulitzer es conocido por la vista al atardecer.',
    },
    { type: 'places', ids: ['crystal-bar', 'tradition-rebellion', 'alvear-roof-bar', 'sky-bar-pulitzer'] },
    { type: 'h2', text: '¿Qué terrazas con vista hay en el centro?' },
    {
      type: 'p',
      text: 'El centro concentra tres terrazas en edificios altos: Trade Sky Bar, en el piso 19; Cielo Sky Bar, con vista directa al Obelisco, y Salón 1923, en el Palacio Barolo, con la Avenida de Mayo y el Congreso de frente. Sirven para salir después de la oficina sin cruzar la ciudad.',
    },
    { type: 'places', ids: ['trade-sky-bar', 'cielo-sky-bar', 'salon-1923'] },
    { type: 'h2', text: '¿Dónde hay terrazas en Palermo y en los barrios?' },
    {
      type: 'p',
      text: 'Palermo reúne tres rooftops con perfiles distintos: SOMMA, con vista de 360 grados; Bestial Skybar, con cócteles de autor, y CIMA, sobre la pizzería Orno, con bingo en algunas noches. Para algo más informal, Bocanada en San Telmo y Geppetto Bar en Villa Urquiza tienen terraza de barrio, y Chill Garden, en Caballito, es un jardín con más de 120 plantas.',
    },
    { type: 'places', ids: ['somma', 'bestial-skybar', 'cima-rooftop-orno', 'bocanada', 'geppetto-bar', 'chill-garden'] },
    { type: 'h2', text: '¿Cómo elegir un rooftop según el plan?' },
    {
      type: 'list',
      items: [
        'Cita o aniversario: Crystal Bar o Tradition & Rebellion, a la hora del atardecer.',
        'After office: Alvear Roof Bar, Trade Sky Bar o Cielo Sky Bar, que quedan a mano del centro y Recoleta.',
        'Amigos y plan largo: CIMA, Bocanada o Geppetto Bar, de ambiente más relajado.',
        'Con visita de afuera: Salón 1923 sumado a una recorrida por el Palacio Barolo, o el Sky Bar del Pulitzer.',
        'Con perro: Chill Garden acepta mascotas, según Time Out.',
      ],
    },
    { type: 'h2', text: '¿Hay que reservar y qué pasa si llueve o hace mucho calor?' },
    {
      type: 'p',
      text: 'Las fichas de Crystal Bar, Trade Sky Bar, Bestial Skybar y Tradition & Rebellion recomiendan reservar, sobre todo para el atardecer y los fines de semana. Como son espacios al aire libre, con lluvia o alerta por calor fuerte conviene confirmar en sus redes si abren la terraza. Si el clima falla, hay alternativas bajo techo en nuestras guías de bares temáticos y de qué hacer de noche.',
    },
    {
      type: 'cta',
      to: '/blog/bares-tematicos-y-ocultos-en-buenos-aires',
      label: 'Ver bares temáticos y ocultos, por barrio',
    },
    { type: 'plans', audience: 'friends', setting: 'out', limit: 4 },
    {
      type: 'cta',
      to: '/blog/que-hacer-en-buenos-aires-de-noche',
      label: 'Ver qué hacer de noche en Buenos Aires',
    },
    {
      type: 'faq',
      items: [
        {
          q: '¿Cuál es el rooftop más alto de Buenos Aires?',
          a: 'Crystal Bar, en el piso 32 del hotel Alvear Icon, en Puerto Madero, se presenta como el rooftop bar más alto de la ciudad. Trade Sky Bar, en el piso 19 del edificio Comega, está a 88 metros de altura, según Time Out.',
        },
        {
          q: '¿Qué rooftop conviene para ver el atardecer?',
          a: 'Las fichas recomiendan ir al atardecer en Crystal Bar, Alvear Roof Bar, Sky Bar del Pulitzer y Tradition & Rebellion. Llegá con tiempo y reservá, porque las mesas con mejor vista se llenan primero.',
        },
        {
          q: '¿Hay rooftops en Palermo?',
          a: 'Sí: SOMMA (vista de 360 grados), Bestial Skybar (piso 11, cócteles de autor) y CIMA, el rooftop de la pizzería Orno, que organiza noches de bingo. Confirmá días y horarios en sus redes.',
        },
        {
          q: '¿Se puede ir a un rooftop con perro?',
          a: 'Chill Garden, en Caballito, acepta mascotas según Time Out. En los rooftops de hotel conviene consultar antes; no todos lo permiten.',
        },
      ],
    },
  ],
};

export default post;
