import type { Post } from '../posts';

// Versión en inglés de bib-gourmand-buenos-aires (roadmap #20, 11/12/2026). Sin precios ni horarios. Verificado el 11/12/2026
// contra el comunicado oficial de Michelin (13/07/2026): 11 Bib Gourmand en la edición 2026, todos en la Ciudad; Chuchú y
// Garabato son las dos altas. Las fichas individuales vienen de las fuentes ya citadas en cada lugar (src/places/details.ts).
const post: Post = {
  slug: 'michelin-bib-gourmand-restaurants-in-buenos-aires',
  title: 'Michelin Bib Gourmand restaurants in Buenos Aires',
  description:
    'The 11 Michelin Bib Gourmand restaurants in Buenos Aires (2026 guide), by neighborhood, with a short note on each, how to plan around them and how to book.',
  published: '2026-12-11',
  lang: 'en',
  alternate: 'bib-gourmand-buenos-aires',
  status: 'published',
  query: 'michelin bib gourmand buenos aires',
  cover: 'chuchu',
  tags: ['barrios', 'visita'],
  sources: [
    {
      name: 'Michelin press release: MICHELIN Guide Buenos Aires & Mendoza 2026 (July 13, 2026)',
      url: 'https://www.michelin.com/en/publications/products-and-services/the-number-of-restaurants-with-stars-has-already-reached-14-in-the-michelin-guide-buenos-aires-mendoza-2026',
    },
    { name: 'MICHELIN Guide Argentina (official site)', url: 'https://guide.michelin.com/en/ar' },
  ],
  blocks: [
    {
      type: 'p',
      text: 'The Bib Gourmand is the Michelin Guide’s distinction for restaurants that cook well and offer good value. The 2026 edition for Buenos Aires and Mendoza lists 11, all of them in the city of Buenos Aires. Below they are grouped by neighborhood, with a short note on each. List checked on December 11, 2026.',
    },
    { type: 'h2', text: 'What is a Bib Gourmand, and how is it different from a star?' },
    {
      type: 'p',
      text: 'A star rewards high-level cooking; a Bib Gourmand recognizes places where you eat very well without a luxury tasting menu. That is why the list mixes author-style bodegón cooking, bistros and tapas bars. The selection changes with every edition, so check the official Michelin Guide before you book. Michelin’s own announcement says these restaurants are recognized for their excellent value for money.',
    },
    {
      type: 'table',
      caption: 'Michelin Bib Gourmand 2026 restaurants in Buenos Aires, by neighborhood (checked December 11, 2026)',
      head: ['Neighborhood', 'Restaurant', 'Style'],
      rows: [
        ['Retiro', 'Chuchú', 'Classic dishes inside the National Railway Museum'],
        ['Núñez', 'Garabato Neo-Bistró', 'Neo-bistro next to the Núñez station'],
        ['Chacarita', 'Ácido', 'Modern, lively cooking'],
        ['Chacarita', 'Ajo Negro', 'Tapas bar focused on fish and seafood'],
        ['La Paternal', 'MN Santa Inés', 'Author-style bodegón in a former bakery'],
        ['Recoleta', 'Bis Bistró', 'Retro Buenos Aires bistro'],
        ['Palermo', 'La Alacena Trattoria, Mengano and Reliquia', 'Neighborhood trattoria, informal tapas and a classic house'],
        ['Colegiales', 'Anafe', 'Fire and grill with mixed influences'],
        ['Barracas', 'Caseros', 'Traditional home-style cooking'],
      ],
    },
    { type: 'h2', text: 'Where to eat at a Bib Gourmand in Palermo and Colegiales' },
    {
      type: 'p',
      text: 'Palermo has three: La Alacena Trattoria (neighborhood Italian cooking), Mengano (you get in by ringing a doorbell, with informal tapas) and Reliquia (an old house on a classic corner). Colegiales adds Anafe, where fire and the grill lead and dishes are meant to be shared.',
    },
    {
      type: 'places',
      ids: ['la-alacena-trattoria', 'mengano', 'reliquia', 'anafe'],
      notes: {
        'la-alacena-trattoria': 'An Italian trattoria on a Palermo corner: a calm neighborhood plan.',
        mengano: 'An unpretentious spot you enter by ringing the bell, with informal tapas and traditional dishes.',
        reliquia: 'A restaurant in an old house on a classic Palermo corner.',
        anafe: 'Fire, smoke and grill in Colegiales, with dishes to share; go with a group.',
      },
    },
    { type: 'h2', text: 'Which Bib Gourmand restaurants are outside the Palermo circuit?' },
    {
      type: 'p',
      text: 'Chacarita has Ácido and Ajo Negro, and La Paternal has MN Santa Inés, an author-style bodegón in a former industrial bakery. Further north, Garabato is steps from the Núñez station, and Chuchú is inside the National Railway Museum near Retiro. According to Michelin, these last two are the new entries for 2026. They are neighborhood plans, away from the usual tourist routes.',
    },
    {
      type: 'places',
      ids: ['acido', 'ajo-negro', 'mn-santa-ines', 'garabato-bistro', 'chuchu'],
      notes: {
        acido: 'A modern, lively restaurant in Chacarita from a young chef.',
        'ajo-negro': 'A tapas bar for Argentine fish and seafood, inspired by Madrid’s tapas bars. Order several dishes to share.',
        'mn-santa-ines': 'An author-style bodegón in a former industrial bakery, with a menu that changes every few weeks.',
        'garabato-bistro': 'A relaxed neo-bistro a few steps from Núñez station, new in the 2026 guide.',
        chuchu: 'Inside the National Railway Museum, with a terrace and a train-themed dining room. New in the 2026 guide.',
      },
    },
    { type: 'h2', text: 'Is there a Bib Gourmand near the main sights?' },
    {
      type: 'p',
      text: 'Yes. Bis Bistró is at the back of the Pasaje del Correo in Recoleta, close to the Recoleta Cemetery, and Caseros is near Parque Lezama, on the edge of San Telmo and Barracas. Both are an easy way to end a walk through those areas with a good meal.',
    },
    {
      type: 'places',
      ids: ['bis-bistro', 'caseros'],
      notes: {
        'bis-bistro': 'A retro bistro at the back of the Pasaje del Correo, steps from the Recoleta Cemetery.',
        caseros: 'Traditional, home-style Argentine recipes in a classic dining room with a pleasant terrace, near Parque Lezama.',
      },
    },
    { type: 'h2', text: 'How to plan a day around a Bib Gourmand' },
    {
      type: 'p',
      text: 'The easiest way is to choose the neighborhood first and the table second. In Recoleta, a visit to the cemetery and the cultural center ends well at Bis Bistró. Around San Telmo and Barracas, Parque Lezama and the Defensa street fair put Caseros a few blocks away. In Núñez, a walk along the Costanera and the Parque de los Niños pairs with Garabato.',
    },
    {
      type: 'p',
      text: 'For a group of friends, tapas bars and restaurants built around shared plates, such as Ajo Negro or Anafe, work better than a menu of starters and mains. For a date, a quiet bistro or a neighborhood trattoria is usually more comfortable than a big dining room.',
    },
    { type: 'h2', text: 'How to book a table' },
    {
      type: 'list',
      items: [
        'According to the guide, some places, such as Ácido and Mengano, do not take bookings through their website: arrive early.',
        'MN Santa Inés appears with lunch service, so think of it as a lunch plan.',
        'Days, hours and how to get a table change: always confirm on each restaurant’s official page or channels, and on the Michelin Guide.',
      ],
    },
    {
      type: 'p',
      text: 'We do not list prices or opening hours, because they change from one season to the next.',
    },
    {
      type: 'faq',
      items: [
        { q: 'How many Bib Gourmand restaurants are there in Buenos Aires?', a: 'The 2026 MICHELIN Guide Buenos Aires & Mendoza recognizes 11 Bib Gourmand restaurants, all of them in the city of Buenos Aires. Two are new this year: Chuchú and Garabato.' },
        { q: 'Is a Bib Gourmand restaurant expensive?', a: 'The distinction rewards good value for money, but we do not publish prices because they change. Check the restaurant’s own channels before you go.' },
        { q: 'Do I need to book?', a: 'It depends on the place: some do not take bookings through their website, and others ask you to book ahead for the busiest times. Check each restaurant’s official channels.' },
      ],
    },
    { type: 'cta', to: '/en/places', label: 'See all places in English' },
  ],
};

export default post;
