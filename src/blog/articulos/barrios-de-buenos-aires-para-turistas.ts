import type { Post } from '../posts';

const post: Post = {
  slug: 'barrios-de-buenos-aires-para-turistas',
  title: 'Barrios de Buenos Aires: qué hay en cada zona si estás de visita',
  description:
    'Una guía rápida de los barrios de Buenos Aires para turistas: qué ver en el Centro, Palermo, Recoleta, San Telmo, La Boca y más, y escapadas cerca.',
  published: '2026-11-30',
  status: 'published',
  query: 'barrios de buenos aires para turistas',
  cover: 'caminito',
  tags: ['visita', 'barrios'],
  blocks: [
    { type: 'p', text: 'Buenos Aires se entiende por barrios. Cada uno tiene su personalidad, y elegir bien dónde pasar la tarde cambia el viaje. Esta guía resume cada zona con los lugares que no te podés perder.' },
    { type: 'h2', text: 'Centro: la historia y los grandes edificios' },
    { type: 'p', text: 'Plaza de Mayo, la Avenida de Mayo, el Teatro Colón y Puerto Madero. Es la zona para empezar el primer día.' },
    { type: 'placesWhere', zone: 'Centro', limit: 6 },
    { type: 'h2', text: 'Palermo y Chacarita: parques, museos y bares' },
    { type: 'placesWhere', zone: 'Palermo y Chacarita', limit: 6 },
    { type: 'h2', text: 'Zona Norte: Recoleta y Belgrano' },
    { type: 'placesWhere', zone: 'Norte', limit: 6 },
    { type: 'h2', text: 'Zona Sur: San Telmo, La Boca y Barracas' },
    { type: 'p', text: 'El tango, el puerto y la ciudad más antigua. Los domingos, la feria de San Telmo es un clásico.' },
    { type: 'placesWhere', zone: 'Sur', limit: 6 },
    { type: 'h2', text: 'Zona Oeste: la ciudad de barrio' },
    { type: 'placesWhere', zone: 'Oeste', limit: 6 },
    { type: 'h2', text: 'Escapadas cerca' },
    { type: 'placesWhere', zone: 'Escapadas', limit: 4 },
    { type: 'cta', to: '/de-visita', label: 'Guía para quien está de visita' },
    {
      type: 'faq',
      items: [
        { q: '¿Qué barrios visitar en Buenos Aires?', a: 'Para una primera visita: el Centro (Plaza de Mayo, Avenida de Mayo), San Telmo y La Boca para el tango y la historia, Recoleta por su cementerio y museos, y Palermo por sus parques, bares y diseño.' },
        { q: '¿Qué hacer cerca de Buenos Aires en un día?', a: 'El Delta de Tigre, el casco histórico de San Isidro, La Plata o, cruzando el río en ferry, Colonia del Sacramento en Uruguay.' },
      ],
    },
  ],
};

export default post;
