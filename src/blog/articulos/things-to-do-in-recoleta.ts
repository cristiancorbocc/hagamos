import type { Post } from '../posts';

// Versión en inglés (no traducción literal) de que-hacer-en-recoleta, para quien visita la ciudad (check de turismo,
// 08/12/2026). Todo sale de la guía en español y de las fichas verificadas de src/places/details.ts: sin horarios ni precios.
const post: Post = {
  slug: 'things-to-do-in-recoleta',
  title: 'Things to do in Recoleta: the cemetery, museums, fair and cafés',
  description:
    'A local guide to Recoleta in Buenos Aires: the cemetery and Eva Perón’s tomb, the Fine Arts Museum, the Plaza Francia fair, the Floralis and historic cafés.',
  published: '2026-12-08',
  lang: 'en',
  alternate: 'que-hacer-en-recoleta',
  status: 'published',
  query: 'things to do in recoleta',
  cover: 'floralis',
  tags: ['barrios', 'visita'],
  blocks: [
    {
      type: 'p',
      text: 'Recoleta is the neighborhood of palaces, museums and the most famous cemetery in Buenos Aires, and you can walk it in an afternoon: the Recoleta Cemetery, the Centro Cultural Recoleta, the Plaza Francia craft fair on weekends, the National Museum of Fine Arts and the Floralis Genérica, ending with a coffee at La Biela.',
    },
    { type: 'h2', text: 'What are the must-sees in Recoleta?' },
    {
      type: 'p',
      text: 'The Recoleta Cemetery comes first, and it is the most visited stop: streets of marble mausoleums, sculptures and family vaults of the people who made Argentine history, including the tomb of Eva Perón. Next to it stand the Basílica del Pilar, a white colonial church, and the Centro Cultural Recoleta, an old convent turned into exhibition rooms.',
    },
    {
      type: 'p',
      text: 'Across the avenue, the National Museum of Fine Arts holds the most important art collection in the country, from Goya, Rembrandt, Monet and Van Gogh to the great Argentine painters.',
    },
    {
      type: 'places',
      ids: ['cementerio-recoleta', 'centro-cultural-recoleta', 'bellas-artes', 'floralis'],
      notes: {
        'cementerio-recoleta': 'A city of marble mausoleums and sculptures, where Eva Perón is buried. Get a map at the entrance.',
        'centro-cultural-recoleta': 'An old convent next to the cemetery, with exhibitions, music and terraces. Many activities are free.',
        'bellas-artes': 'Argentina’s main art collection, from Goya and Van Gogh to Argentine masters.',
        floralis: 'A giant steel flower in Plaza de las Naciones Unidas, best at sunset. Free.',
      },
    },
    {
      type: 'table',
      caption: 'Recoleta at a glance',
      head: ['Place', 'What it is', 'Time to spend', 'Best for'],
      rows: [
        ['Recoleta Cemetery', 'Mausoleums, sculptures and Argentine history', 'An hour or more', 'First-timers, history lovers'],
        ['Centro Cultural Recoleta', 'Old convent with exhibitions and terraces', 'One hour', 'Contemporary art, families'],
        ['National Museum of Fine Arts', 'The country’s great art collection', 'Two hours', 'Art lovers, hot or rainy days'],
        ['Plaza Francia fair', 'Crafts and design in the open air', 'One hour', 'Weekends and holidays'],
        ['Floralis Genérica', 'Giant steel flower sculpture', 'Twenty minutes', 'Photos, sunset'],
      ],
    },
    { type: 'h2', text: 'How do you visit the Recoleta Cemetery?' },
    {
      type: 'p',
      text: 'Go early, when there are fewer people and less sun, and give it at least an hour. Get or download a map at the entrance: without it, the best-known tombs are hard to find among the narrow streets of vaults.',
    },
    {
      type: 'p',
      text: 'The tomb of Eva Perón is the most visited, but the sculptures, stained glass and mausoleums of presidents and historical figures are worth the slow walk. There are official guided tours; check them on the official website before you go.',
    },
    { type: 'h2', text: 'When is the Plaza Francia fair?' },
    {
      type: 'p',
      text: 'The craft fair everyone calls Plaza Francia, although it sits in Plaza Intendente Alvear, opens on Saturdays, Sundays and holidays in front of the Centro Cultural Recoleta. It started in 1970 with hippie craftspeople and today has leather, silver, wood, textiles and mate gourds, with musicians and people lying on the grass.',
    },
    {
      type: 'p',
      text: 'The slopes of the square, under huge trees, are the place to sit and watch. Hours change, so confirm them on the city tourism website.',
    },
    { type: 'h2', text: 'How to plan a walk through Recoleta' },
    {
      type: 'list',
      items: [
        'Start at the Recoleta Cemetery early in the day.',
        'Visit the Basílica del Pilar and step into the Centro Cultural Recoleta, right next door.',
        'On a weekend, browse the Plaza Francia fair and sit on its slopes.',
        'Cross to the National Museum of Fine Arts and walk along Avenida del Libertador to the Floralis Genérica.',
        'Come back for a coffee at La Biela, under the giant rubber tree, or at Josephina’s Café.',
      ],
    },
    {
      type: 'p',
      text: 'The walk is short in distance but long in things to see: half a day is enough, and with a full day you can add El Ateneo Grand Splendid, a theater turned bookshop, or keep walking through the parks to Palermo.',
    },
    { type: 'h2', text: 'Where can you have coffee, browse books or hear music in Recoleta?' },
    {
      type: 'p',
      text: 'La Biela is the traditional café of Recoleta, across from the Basílica del Pilar and a few steps from the cemetery; writers like Borges and Bioy Casares met there, and its walls keep photos of that history. Josephina’s Café joined the city’s list of historic bars in August 2026.',
    },
    {
      type: 'p',
      text: 'El Ateneo Grand Splendid is an old theater turned bookshop that keeps its boxes, curtain and painted dome, and is among the most beautiful bookshops in the world. At night, Prez Jazz & Music Club leans toward hard bop and classic jazz.',
    },
    {
      type: 'places',
      ids: ['la-biela', 'josephinas-cafe', 'ateneo-grand-splendid', 'prez-jazz-club'],
      notes: {
        'la-biela': 'The classic Recoleta café, once a meeting point for Borges and Bioy Casares.',
        'josephinas-cafe': 'A neighborhood café added to the city’s list of historic bars in 2026.',
        'ateneo-grand-splendid': 'An old theater turned bookshop, with its boxes and painted dome. Free to walk in.',
        'prez-jazz-club': 'A jazz club with a great sound and a classic jazz and hard bop program.',
      },
    },
    { type: 'h2', text: 'What is near Recoleta?' },
    {
      type: 'p',
      text: 'Recoleta borders Palermo and Retiro. Walking toward Palermo you reach the Bosques, the Rosedal, the Japanese Garden and MALBA; toward Retiro, Plaza San Martín and its slopes. Inside Recoleta, the National Library, a concrete building suspended over a square, offers free guided tours, and the Museo Xul Solar is in the house where the painter, a friend of Borges, lived.',
    },
    { type: 'cta', to: '/blog/things-to-do-in-palermo', label: 'Things to do in Palermo' },
    { type: 'cta', to: '/en', label: 'More of Buenos Aires in English' },
    {
      type: 'faq',
      items: [
        {
          q: 'What can I do for free in Recoleta?',
          a: 'Browse the Plaza Francia fair on weekends, sit on its slopes, see the Floralis Genérica, walk into El Ateneo Grand Splendid and look at the palaces along Avenida Alvear. For museums and the cemetery, check on the official website whether they charge entry and on which days.',
        },
        {
          q: 'What should I see in the Recoleta Cemetery?',
          a: 'The tomb of Eva Perón, the most visited, and the mausoleums of families and figures of Argentine history, with sculptures and stained glass. Go early, plan at least an hour and get a map at the entrance.',
        },
        {
          q: 'What day is best to visit Recoleta?',
          a: 'A Saturday, Sunday or holiday, to add the Plaza Francia fair. On weekdays the neighborhood is quieter and the cemetery is easier to walk.',
        },
        {
          q: 'What is near Recoleta?',
          a: 'Palermo, with the Bosques, the Rosedal and MALBA, and Retiro, with Plaza San Martín. You can keep walking through the parks without taking transport.',
        },
      ],
    },
  ],
};

export default post;
