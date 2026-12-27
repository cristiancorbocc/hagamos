import type { Post } from '../posts';

// Itinerario en inglés de tres días para una primera visita, armado con los lugares de src/places/places.ts y
// agrupado por zonas para caminar poco. Sin horarios ni precios: cada lugar tiene su página con cómo llegar.
const post: Post = {
  slug: '3-days-in-buenos-aires',
  title: '3 days in Buenos Aires: a first-timer’s itinerary',
  description:
    'A three-day Buenos Aires itinerary: the historic center and San Telmo, La Boca and Puerto Madero, Recoleta and Palermo, plus a day trip for a fourth day.',
  published: '2026-12-02',
  updated: '2026-12-27',
  lang: 'en',
  status: 'published',
  query: '3 days in buenos aires itinerary',
  cover: 'plaza-de-mayo',
  tags: ['visita', 'barrios'],
  blocks: [
    {
      type: 'p',
      text: 'Three days are enough for a first visit to Buenos Aires if you group the city by area: day one for the historic center and San Telmo, day two for La Boca and Puerto Madero, day three for Recoleta and Palermo. Each day is walkable, mixes free and paid stops, and ends where the night begins.',
    },
    { type: 'h2', text: 'The plan at a glance' },
    {
      type: 'table',
      caption: 'Three days in Buenos Aires, area by area',
      head: ['Day', 'Area', 'Highlights', 'Evening'],
      rows: [
        ['Day 1', 'Centro and San Telmo', 'Plaza de Mayo, Avenida de Mayo, Palacio Barolo, Mercado de San Telmo', 'A historic bar in San Telmo'],
        ['Day 2', 'La Boca and Puerto Madero', 'Caminito, Fundación Proa, Costanera Sur reserve, the docks', 'Sunset at Puerto Madero, then tango'],
        ['Day 3', 'Recoleta and Palermo', 'Recoleta Cemetery, Bellas Artes, Rosedal, Japanese Garden, MALBA', 'Dinner and bars in Palermo'],
        ['Extra day', 'Out of town', 'Tigre Delta by train, or Colonia (Uruguay) by ferry', 'Back in the city for a late dinner'],
      ],
    },
    {
      type: 'p',
      text: 'If your trip includes a Sunday, swap so that day one falls on it: the San Telmo fair only runs on Sundays and is worth planning around. Opening hours change, so check each place’s official website the day before.',
    },
    { type: 'h2', text: 'What should you do on day 1 in the historic center and San Telmo?' },
    {
      type: 'p',
      text: 'Start at Plaza de Mayo, with the Casa Rosada, the Cabildo and the Cathedral around one square. Walk west along Avenida de Mayo, stop for coffee at Café Tortoni, and book a guided visit to the Palacio Barolo, a building inspired by the Divine Comedy with a view from the top.',
    },
    {
      type: 'p',
      text: 'In the afternoon, head south to San Telmo, the oldest neighborhood: cobbled streets, antique shops and the Mercado de San Telmo, a 19th-century iron market with food stalls.',
    },
    {
      type: 'places',
      ids: ['plaza-de-mayo', 'cafe-tortoni', 'palacio-barolo', 'mercado-san-telmo', 'bar-el-federal'],
      notes: {
        'plaza-de-mayo': 'Start here: Casa Rosada, Cabildo and Cathedral around the country’s main square.',
        'cafe-tortoni': 'The most famous historic café in the city, on Avenida de Mayo. Good for a mid-morning coffee.',
        'palacio-barolo': 'A building inspired by Dante, with guided tours to its viewpoint over Avenida de Mayo.',
        'mercado-san-telmo': 'A 19th-century iron market: lunch at a food stall and browse the antiques.',
        'bar-el-federal': 'End the day at this San Telmo classic, in a 19th-century building with hearty food.',
      },
    },
    { type: 'h2', text: 'What should you do on day 2 in La Boca and Puerto Madero?' },
    {
      type: 'p',
      text: 'Go to La Boca in the morning. Walk Caminito, the street of colorful tin houses with tango on the sidewalk, then visit Fundación Proa for contemporary art by the Vuelta de Rocha, or the Museo Benito Quinquela Martín, the port painter’s house.',
    },
    {
      type: 'p',
      text: 'Football fans can visit La Bombonera and the Boca Juniors museum, and save another morning for River Plate’s Monumental in Núñez, the largest stadium in South America, with its museum and a tour that ends on the pitch. Stay around these streets and go during the day.',
    },
    {
      type: 'p',
      text: 'In the afternoon, head to the Costanera Sur Ecological Reserve, trails between lagoons and grassland a few blocks from the skyscrapers, and finish at the docks of Puerto Madero at sunset, crossing the Puente de la Mujer. At night, go dancing or just watching at a milonga.',
    },
    {
      type: 'places',
      ids: ['caminito', 'proa', 'museo-pasion-boquense', 'reserva-costanera-sur', 'puerto-madero'],
      notes: {
        caminito: 'The colorful tin houses of La Boca, with street tango. Go in the morning.',
        proa: 'Contemporary art facing the Vuelta de Rocha, with a terrace over the Riachuelo.',
        'museo-pasion-boquense': 'Boca Juniors’ stadium and museum, for football fans.',
        'reserva-costanera-sur': 'A riverside nature reserve next to the skyscrapers. Free.',
        'puerto-madero': 'Old docks turned into a promenade; time it for sunset. Free.',
      },
    },
    { type: 'h2', text: 'What should you do on day 3 in Recoleta and Palermo?' },
    {
      type: 'p',
      text: 'Begin at the Recoleta Cemetery, a city of mausoleums and sculptures where Eva Perón is buried. Next door is the Centro Cultural Recoleta, and a short walk away the Museo Nacional de Bellas Artes and the giant steel flower of the Floralis Genérica.',
    },
    {
      type: 'p',
      text: 'After lunch, cross into Palermo: the Rosedal and its lakes, the Japanese Garden and, if you still have energy, the MALBA. End the day in Palermo Soho, the heart of the city’s nightlife.',
    },
    {
      type: 'places',
      ids: ['cementerio-recoleta', 'bellas-artes', 'rosedal', 'jardin-japones', 'malba', 'palermo-soho'],
      notes: {
        'cementerio-recoleta': 'Mausoleums, sculptures and Eva Perón’s tomb. Start the day here.',
        'bellas-artes': 'Argentina’s main art collection, a short walk from the cemetery.',
        rosedal: 'Lakes, roses and the biggest park in the city. Free.',
        'jardin-japones': 'Ponds with koi and bridges, one of the largest Japanese gardens outside Japan.',
        malba: 'Modern Latin American art, from Frida Kahlo to Xul Solar.',
        'palermo-soho': 'Cobbled streets with bars and murals around Plaza Serrano: where the night starts.',
      },
    },
    { type: 'h2', text: 'What can you do if you have a fourth day?' },
    {
      type: 'p',
      text: 'Leave the city. The Tigre Delta is about an hour by train from Retiro: islands and canals you explore by boat, and the Puerto de Frutos market. Or cross the river by ferry to Colonia del Sacramento in Uruguay, a colonial old town listed by UNESCO; bring your passport.',
    },
    {
      type: 'places',
      ids: ['tigre', 'colonia'],
      notes: {
        tigre: 'Rivers and islands an hour by train from Retiro: boats, Puerto de Frutos and riverside spots.',
        colonia: 'Uruguay’s UNESCO-listed colonial town, a ferry ride away. Bring your passport.',
      },
    },
    { type: 'cta', to: '/blog/free-things-to-do-in-buenos-aires', label: 'Free things to do in Buenos Aires' },
    { type: 'cta', to: '/en/whats-on', label: 'What’s on this week, in English' },
    {
      type: 'faq',
      items: [
        {
          q: 'Are three days enough for Buenos Aires?',
          a: 'Yes, for a first visit. Grouping the city by area, you can see the historic center, San Telmo, La Boca, Puerto Madero, Recoleta and Palermo without rushing. A fourth day lets you add Tigre or Colonia.',
        },
        {
          q: 'Which day is best for San Telmo?',
          a: 'Sunday, for the street fair along Defensa street. Arrive before noon, because it gets crowded in the afternoon.',
        },
        {
          q: 'Is La Boca safe for tourists?',
          a: 'Stay within Caminito, the Vuelta de Rocha and Fundación Proa, and go during the day, as locals recommend.',
        },
        {
          q: 'Can I visit Uruguay on a day trip from Buenos Aires?',
          a: 'Yes. Ferries cross the river to Colonia del Sacramento, a colonial old town listed by UNESCO. You need your passport.',
        },
      ],
    },
  ],
};

export default post;
