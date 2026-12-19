import type { Post } from '../posts';

// Versión en inglés (no traducción literal) de que-hacer-en-palermo, para quien visita la ciudad (check de turismo,
// 08/12/2026). Todo sale de las fichas verificadas de src/places/details.ts: sin horarios ni precios.
const post: Post = {
  slug: 'things-to-do-in-palermo',
  title: 'Things to do in Palermo, Buenos Aires: parks, museums and nights',
  description:
    'A local guide to Palermo in Buenos Aires: the Rosedal and Japanese Garden, MALBA, Palermo Soho, famous steakhouses, jazz clubs and milongas.',
  published: '2026-12-08',
  lang: 'en',
  alternate: 'que-hacer-en-palermo',
  status: 'published',
  query: 'things to do in palermo buenos aires',
  cover: 'jardin-botanico',
  tags: ['barrios', 'visita'],
  blocks: [
    {
      type: 'p',
      text: 'Palermo is the biggest and most varied neighborhood in Buenos Aires: the city’s largest parks, first-rate museums and cobbled streets full of bars, design shops and murals. Spend the morning in the Rosedal or the Japanese Garden, the afternoon at MALBA or in Palermo Soho, and the night at a steakhouse, a jazz club or a milonga.',
    },
    { type: 'h2', text: 'Which parks and gardens are worth visiting in Palermo?' },
    {
      type: 'p',
      text: 'The Bosques de Palermo are the biggest green space in the city, with lakes, bridges and room to walk, run or have a picnic. At their center, the Rosedal gathers thousands of rose bushes by the lake, with the Poets’ Garden next to it; roses are at their best in spring, and weekend mornings are calmer.',
    },
    {
      type: 'p',
      text: 'A few blocks away, the Japanese Garden is one of the largest outside Japan, with a koi pond, bridges and waterfalls. The Carlos Thays Botanical Garden has thousands of plant species and iron and glass greenhouses, a cool, shady stop on a hot day.',
    },
    {
      type: 'places',
      ids: ['rosedal', 'jardin-japones', 'jardin-botanico', 'ecoparque'],
      notes: {
        rosedal: 'Thousands of roses by the lake in the Bosques de Palermo, the city’s biggest park. Free.',
        'jardin-japones': 'One of the largest Japanese gardens outside Japan, with a koi pond and bridges.',
        'jardin-botanico': 'Thousands of plant species, sculptures and historic greenhouses in the shade. Free.',
        ecoparque: 'The old zoo, now a park for conservation and environmental education, next to the Japanese Garden.',
      },
    },
    { type: 'h2', text: 'Which museums should you visit in Palermo?' },
    {
      type: 'p',
      text: 'MALBA, the Museum of Latin American Art of Buenos Aires, holds one of the region’s most important collections of modern and contemporary art, with works by Frida Kahlo, Diego Rivera, Xul Solar and Antonio Berni, plus temporary shows and its own cinema.',
    },
    {
      type: 'p',
      text: 'The Museo Evita tells the life of Eva Perón in an early 20th-century mansion, with dresses, documents and personal objects. The National Museum of Decorative Art is in the Palacio Errázuriz, with rooms decorated in different European styles. And the Planetarium, shaped like a spaceship, has dome shows about the sky for adults and kids.',
    },
    {
      type: 'places',
      ids: ['malba', 'museo-evita', 'museo-arte-decorativo', 'planetario'],
      notes: {
        malba: 'Latin American modern art: Frida Kahlo, Diego Rivera, Xul Solar and Antonio Berni.',
        'museo-evita': 'The life of Eva Perón, with her dresses and personal objects, in an early 1900s mansion.',
        'museo-arte-decorativo': 'A palace with rooms in European styles, decorative art and period pieces.',
        planetario: 'The spaceship-shaped icon of Palermo, with dome shows. Weekend shows sell out: book ahead.',
      },
    },
    {
      type: 'table',
      caption: 'Palermo at a glance',
      head: ['Plan', 'Where', 'Time to spend', 'Best for'],
      rows: [
        ['A walk in the park', 'Rosedal and Bosques de Palermo', 'Two hours', 'Mornings, picnics, families'],
        ['A quiet garden', 'Japanese Garden or Botanical Garden', 'One hour', 'Couples, kids, hot days'],
        ['Latin American art', 'MALBA', 'Two hours', 'Art lovers, rainy days'],
        ['Shops and murals', 'Plaza Serrano and Palermo Soho', 'Two hours', 'Afternoons, browsing'],
        ['Steak dinner', 'Don Julio or La Cabrera', 'Two hours', 'A special night out'],
      ],
    },
    { type: 'h2', text: 'Where should you walk in Palermo Soho?' },
    {
      type: 'p',
      text: 'The area around Plaza Serrano, known as Palermo Soho, is the center of design, bars and nightlife: cobbled streets, low houses, murals and independent design shops that you can walk without a plan. By day it is for browsing; by night, for going out, and on weekends there are design fairs on the square.',
    },
    {
      type: 'p',
      text: 'Toward Colegiales, the Mercado de Pulgas is a huge shed full of antique furniture, lamps and vintage objects; take your time and ask, because many stalls keep more than they show.',
    },
    { type: 'h2', text: 'Where can you eat and drink in Palermo?' },
    {
      type: 'p',
      text: 'Palermo has the most famous steakhouses in the city. Don Julio, on a Palermo corner, has a Michelin star and a place on the list of the world’s 50 best restaurants, with dry-aged beef and a huge cellar of Argentine wine; book well ahead.',
    },
    {
      type: 'p',
      text: 'La Cabrera, opened in 2002 by the chef Gastón Riveira, is known for big cuts to share. For a drink, Tres Monos is a small, lively bar that ranked 21st on The World’s 50 Best Bars 2026, with spirits and flavors from Argentina.',
    },
    {
      type: 'places',
      ids: ['don-julio', 'la-cabrera', 'tres-monos', 'palermo-soho', 'mercado-de-pulgas'],
      notes: {
        'don-julio': 'The most acclaimed steakhouse in Buenos Aires, with a Michelin star. Book well ahead.',
        'la-cabrera': 'A famous Palermo steakhouse with big cuts to share. It fills up: book.',
        'tres-monos': 'A small, lively cocktail bar on The World’s 50 Best Bars list, with Argentine spirits.',
        'palermo-soho': 'Cobbled streets with murals, design shops and bars around Plaza Serrano. Free to walk.',
        'mercado-de-pulgas': 'A huge shed of antiques and vintage objects in Colegiales, for browsing slowly.',
      },
    },
    { type: 'h2', text: 'Where can you hear jazz and tango at night in Palermo?' },
    {
      type: 'p',
      text: 'Palermo is also the best neighborhood for live music. Bebop Club, run by the sommelier Aldo Graziani, has shows every night, from jazz to big bands, soul and blues. Thelonious Club is known for its sound and for having the stage a few meters from the tables.',
    },
    {
      type: 'p',
      text: 'For tango, Salón Canning is one of the most famous milongas in the city, a good place to watch real social dancing, and La Viruta has beginner classes before each milonga, the easiest way to try tango for the first time.',
    },
    {
      type: 'places',
      ids: ['bebop-club', 'thelonious', 'salon-canning', 'la-viruta'],
      notes: {
        'bebop-club': 'One of the busiest jazz clubs in the city, with shows every night. Shows sell out.',
        thelonious: 'Jazz up close, with great sound and tables a few meters from the band. Book a table.',
        'salon-canning': 'One of the most famous milongas, with dancers of every level. Check the week’s program.',
        'la-viruta': 'A tango club with beginner classes before each milonga, popular with visitors.',
      },
    },
    { type: 'cta', to: '/blog/buenos-aires-nightlife-guide', label: 'Buenos Aires nightlife guide' },
    { type: 'cta', to: '/en', label: 'More of Buenos Aires in English' },
    {
      type: 'faq',
      items: [
        {
          q: 'What can I do in Palermo in one day?',
          a: 'Morning in the Rosedal or the Japanese Garden, lunch and a walk around Palermo Soho, the afternoon at MALBA and dinner at a steakhouse, with a jazz club or a milonga to close the night. Check hours on each official website.',
        },
        {
          q: 'Is Palermo good for families?',
          a: 'Yes. The Rosedal, the Botanical Garden, the Japanese Garden, the Ecoparque and the Planetarium all work well with kids, with space to run and things to look at.',
        },
        {
          q: 'What is free in Palermo?',
          a: 'The Rosedal and the Bosques de Palermo, the Botanical Garden and the streets of Palermo Soho, with their murals and design fairs, are free. For museums, check each official website.',
        },
        {
          q: 'Where can I try tango in Palermo?',
          a: 'La Viruta has beginner classes before each milonga, and Salón Canning is one of the most famous places to watch social tango. Programs change by night, so check them before you go.',
        },
      ],
    },
  ],
};

export default post;
