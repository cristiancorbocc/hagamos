import type { Post } from '../posts';

// Versión en inglés de que-hacer-en-buenos-aires-con-lluvia, para visitantes. Sin horarios ni precios (cambian):
// solo lugares de src/places/places.ts y lo que dice su ficha.
const post: Post = {
  slug: 'what-to-do-in-buenos-aires-when-it-rains',
  title: 'What to do in Buenos Aires when it rains',
  description:
    'Rainy day in Buenos Aires? Great museums, guided tours of the Teatro Colón and Palacio Barolo, covered markets, historic cafés and indoor games.',
  published: '2026-12-02',
  updated: '2026-12-29',
  lang: 'en',
  alternate: 'que-hacer-en-buenos-aires-con-lluvia',
  status: 'published',
  query: 'what to do in buenos aires when it rains',
  cover: 'bellas-artes',
  tags: ['bajo-techo', 'visita'],
  blocks: [
    {
      type: 'p',
      text: 'When it rains in Buenos Aires, go indoors and go big: the Museo Nacional de Bellas Artes and the MALBA, a guided tour of the Teatro Colón or the Palacio Barolo, a covered market for lunch and a historic café for the afternoon. Summer storms are usually short, so keep a park in reserve for when the sun comes back.',
    },
    { type: 'h2', text: 'Which museums are worth a rainy afternoon?' },
    {
      type: 'p',
      text: 'Recoleta and Palermo hold the heavyweight museums, close enough to combine. The Museo Nacional de Bellas Artes has the country’s main art collection, from European masters to Argentine painting. The MALBA shows modern Latin American art, with names like Frida Kahlo and Xul Solar, and has its own cinema.',
    },
    {
      type: 'p',
      text: 'In La Boca, Fundación Proa shows contemporary art facing the Riachuelo, and the Museo Benito Quinquela Martín is the house of the painter of the port.',
    },
    {
      type: 'places',
      ids: ['bellas-artes', 'malba', 'proa', 'quinquela'],
      notes: {
        'bellas-artes': 'Argentina’s main art collection, from European classics to Argentine art, in Recoleta.',
        malba: 'Modern and contemporary Latin American art in Palermo, with its own cinema.',
        proa: 'Contemporary art by the Vuelta de Rocha in La Boca, with a terrace over the Riachuelo.',
        quinquela: 'The home and studio of La Boca’s port painter, full of color and sculptures.',
      },
    },
    { type: 'h2', text: 'Which guided tours are worth it on a rainy day?' },
    {
      type: 'p',
      text: 'Rain is the perfect excuse for the tours you would skip on a sunny day. The Teatro Colón, one of the world’s great opera houses, runs guided visits through its halls and auditorium. The Palacio Barolo, a building inspired by Dante’s Divine Comedy, has tours that end at the top with a view over Avenida de Mayo.',
    },
    {
      type: 'p',
      text: 'The Manzana de las Luces, a block of colonial buildings, offers guided tours; its 17th-century tunnels are closed for restoration, so confirm what the tour includes on the official site.',
    },
    {
      type: 'places',
      ids: ['teatro-colon', 'palacio-barolo', 'manzana-de-las-luces', 'centro-cultural-recoleta'],
      notes: {
        'teatro-colon': 'One of the world’s great opera houses; the guided tour shows the halls and the auditorium.',
        'palacio-barolo': 'A building inspired by the Divine Comedy, with guided tours up to its viewpoint.',
        'manzana-de-las-luces': 'A block of colonial buildings, seen on a guided tour (the tunnels are closed for restoration).',
        'centro-cultural-recoleta': 'Exhibitions, music and activities in a former convent next to the cemetery.',
      },
    },
    { type: 'h2', text: 'What can you do with kids on a rainy day?' },
    {
      type: 'p',
      text: 'The Planetarium in Palermo, the building shaped like a spaceship, has dome shows for all ages. In Caballito, the Museo Argentino de Ciencias Naturales is the classic for dinosaurs, minerals and animals. The Usina del Arte, a former power plant in La Boca, often programs concerts and activities for kids.',
    },
    {
      type: 'p',
      text: 'For burning energy, there are trampoline parks and laser tag arenas across the city.',
    },
    {
      type: 'places',
      ids: ['planetario', 'museo-ciencias-naturales', 'estadio-monumental-river', 'usina-del-arte', 'altitude-trampoline'],
      notes: {
        planetario: 'Dome shows for kids and adults in Palermo’s spaceship-shaped planetarium.',
        'museo-ciencias-naturales': 'Dinosaurs, minerals and animals: the science museum to visit with kids.',
        'estadio-monumental-river': 'River Plate’s museum inside the Monumental: trophies, historic shirts and an immersive cinema, all indoors.',
        'usina-del-arte': 'A former power plant turned arts venue, with concerts and activities for kids.',
        'altitude-trampoline': 'A trampoline park with a climbing wall, a foam pit and a parkour zone, in Belgrano.',
      },
    },
    { type: 'h2', text: 'Where can you wait out the rain at a market or café?' },
    {
      type: 'p',
      text: 'Wait out the storm the porteño way, at a table. The Mercado de San Telmo is a 19th-century iron market with food stalls and antiques, and the Mercado del Progreso in Caballito is a neighborhood market with more than a hundred years of history.',
    },
    {
      type: 'p',
      text: 'For the afternoon, the city’s historic cafés are made for rainy days: Café Tortoni on Avenida de Mayo, La Biela in Recoleta, where Borges used to sit, and Las Violetas in Almagro, famous for its afternoon tea and stained glass.',
    },
    {
      type: 'places',
      ids: ['mercado-san-telmo', 'cafe-tortoni', 'la-biela', 'las-violetas'],
      notes: {
        'mercado-san-telmo': 'A 19th-century iron market with food stalls and antiques. Covered.',
        'cafe-tortoni': 'The most famous historic café in the city, on Avenida de Mayo.',
        'la-biela': 'Recoleta’s classic café, facing the Pilar church, once a favorite of Borges.',
        'las-violetas': 'A century-old café in Almagro, known for its afternoon tea and stained glass.',
      },
    },
    { type: 'h2', text: 'Theater, cinema and shows' },
    {
      type: 'p',
      text: 'For a group of friends, indoor games turn a rainy day into a plan. Palermo has several escape room companies, where a team gets one hour to solve puzzles and get out of a themed room, and Paloko in Belgrano is a bowling alley with plenty of lanes. Laser Games runs team laser tag in dark arenas, in Caballito and Núñez.',
    },
    {
      type: 'p',
      text: 'Rain is also a good reason to book a show. Our agenda lists theater, music, cinema and exhibitions from official city sources, day by day. It is in Spanish, but categories, dates and venues are easy to follow, and your browser can translate any page.',
    },
    { type: 'cta', to: '/en/whats-on', label: 'What’s on this week, in English' },
    { type: 'cta', to: '/en', label: 'More of Buenos Aires in English' },
    {
      type: 'faq',
      items: [
        {
          q: 'What can I do in Buenos Aires on a rainy day?',
          a: 'Visit the Museo Nacional de Bellas Artes or the MALBA, take a guided tour of the Teatro Colón or the Palacio Barolo, have lunch at the Mercado de San Telmo and spend the afternoon in a historic café like the Tortoni.',
        },
        {
          q: 'What can I do with kids in Buenos Aires when it rains?',
          a: 'The Planetarium, the Museo Argentino de Ciencias Naturales and the Usina del Arte are good indoor options, and trampoline parks and laser tag arenas help burn energy.',
        },
        {
          q: 'Does it rain a lot in Buenos Aires in summer?',
          a: 'Summer brings heavy but usually short storms. Plan an indoor activity for the worst hours and keep a park or a walk for when it clears.',
        },
      ],
    },
  ],
};

export default post;
