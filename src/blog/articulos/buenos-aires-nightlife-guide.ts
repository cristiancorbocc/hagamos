import type { Post } from '../posts';

// Versión en inglés de que-hacer-en-buenos-aires-de-noche, para visitantes. Días y horarios verificados el 2/12/2026
// con las mismas fuentes de la guía en español; lugares de src/places/places.ts.
const post: Post = {
  slug: 'buenos-aires-nightlife-guide',
  title: 'Buenos Aires nightlife: tango, jazz, bars and late nights',
  description:
    'Buenos Aires at night: what time people go out, milongas, jazz clubs, historic bars, world-class cocktails, shows and free night plans, with checked times.',
  published: '2026-12-02',
  updated: '2026-12-27',
  verified: '2026-12-02',
  lang: 'en',
  alternate: 'que-hacer-en-buenos-aires-de-noche',
  sources: [
    { name: 'Turismo BA: Mirador Obelisco', url: 'https://turismo.buenosaires.gob.ar/es/article/mirador-obelisco' },
    { name: 'Planetario Galileo Galilei: telescope nights', url: 'https://planetario.buenosaires.gob.ar/telescopios' },
    { name: 'Ciudad Cultural Konex: La Bomba de Tiempo', url: 'https://www.cckonex.org/espectaculo/la-bomba-de-tiempo/' },
    { name: 'Casa de la Cultura: Milonga de campeones', url: 'https://casadelaculturaba.org/actividad/milonga-de-campeones/' },
    { name: 'Teatro Ciego: A ciegas gourmet', url: 'https://teatrociego.org/a-ciegas-gourmet/' },
    { name: 'Turismo BA: Fuerza Bruta', url: 'https://turismo.buenosaires.gob.ar/es/article/fuerza-bruta' },
  ],
  status: 'published',
  query: 'buenos aires nightlife',
  cover: 'palermo-soho',
  tags: ['visita', 'amigos', 'pareja'],
  blocks: [
    {
      type: 'p',
      text: 'Buenos Aires goes out late: dinner starts after 21 h, bars fill around midnight and milongas and clubs keep going until dawn. The best nights mix a tango dance in Palermo, live jazz, a historic bar or a world-class cocktail, and free plans like telescope nights at the Planetarium. Here is how to plan them, with checked days and times.',
    },
    { type: 'h2', text: 'How does a night out work in Buenos Aires?' },
    {
      type: 'p',
      text: 'Timing is the first thing visitors get wrong. Theater shows start around 20 h, restaurants are half empty before 21 h and only get busy after 22 h. Bars fill around midnight, and dance clubs and milongas are at their best between 1 and 4 in the morning.',
    },
    {
      type: 'p',
      text: 'If you arrive early, you will often have the place to yourself.',
    },
    {
      type: 'list',
      items: [
        'Have a late lunch or a merienda (afternoon coffee and pastries) so you can dine late.',
        'Use the subway early in the evening; late at night, taxis and ride-hailing services are the usual way home.',
        'Palermo is the main nightlife area; San Telmo and Almagro feel more bohemian; the center is for theater and historic bars.',
        'Tuesday to Thursday nights are calmer and easier for shows; Friday and Saturday are the big nights.',
      ],
    },
    { type: 'h2', text: 'Night plans by day of the week' },
    {
      type: 'table',
      caption: 'Night plans with day and time (schedules published for December 2026)',
      head: ['Plan', 'Where', 'When', 'Price'],
      rows: [
        ['La Bomba de Tiempo (percussion show)', 'Ciudad Cultural Konex, Balvanera', 'Mondays, 20 h', 'Ticket'],
        ['Milonga de campeones (tango)', 'Casa de la Cultura, Monserrat', 'Mondays, 18 to 21 h', 'Free'],
        ['Obelisco viewpoint', 'Obelisco, San Nicolás', 'Sunday to Wednesday until 21 h; Thursday to Saturday until 23:45', 'Ticket'],
        ['Fuerza Bruta Aven (aerial show)', 'Sala SinPiso, Palermo', 'Thursday and Friday 21 h, Saturday 20 h, Sunday 19 h', 'Ticket'],
        ['Teatro Ciego: dinner in the dark', 'Teatro Ciego, Palermo', 'Thursday 21:30, Friday 21 h, Saturday 22 h, Sunday 20 h', 'Ticket'],
        ['Telescope night', 'Planetario Galileo Galilei, Palermo', 'Saturday and Sunday at dusk (if the sky is clear)', 'Free'],
      ],
    },
    {
      type: 'p',
      text: 'Times are the ones each organizer published for early December 2026 and may change on holidays. Fuerza Bruta, a show where the audience stands in the middle of the action, and Teatro Ciego, where you eat in total darkness, need little or no Spanish to enjoy.',
    },
    { type: 'h2', text: 'Where can you find tango and live music?' },
    {
      type: 'p',
      text: 'A milonga is where locals dance tango, and it is the most porteño night out there is. Salón Canning and La Viruta in Palermo are among the best known, and several milongas offer a beginner class before the dance, so you don’t need to know the steps.',
    },
    {
      type: 'p',
      text: 'La Catedral Club, in an old warehouse in Almagro, has a more bohemian feel. On Monday nights, La Bomba de Tiempo fills the Konex with improvised drumming.',
    },
    {
      type: 'places',
      ids: ['salon-canning', 'la-viruta', 'la-catedral-club', 'konex'],
      notes: {
        'salon-canning': 'One of the most famous milongas in town, where locals and visitors dance together.',
        'la-viruta': 'A Palermo milonga with beginner classes before the dance, open until very late.',
        'la-catedral-club': 'A bohemian milonga in an Almagro warehouse, with classes to start dancing.',
        konex: 'A former factory turned cultural center; home of La Bomba de Tiempo on Mondays.',
      },
    },
    {
      type: 'p',
      text: 'If you would rather listen sitting down, Palermo has two jazz clubs with shows almost every night: Thelonious Club, known for its acoustics, and Borges 1975, a bookshop and bar in an old house in Palermo Soho. For concerts and parties, Niceto Club is a classic of the city’s nightlife.',
    },
    {
      type: 'places',
      ids: ['thelonious', 'borges-1975', 'niceto-club'],
      notes: {
        thelonious: 'A Palermo jazz club with shows almost every night and great acoustics.',
        'borges-1975': 'Bookshop, bar and jazz club in an old house in Palermo Soho.',
        'niceto-club': 'A Palermo concert hall and party venue, a classic of Buenos Aires nights.',
      },
    },
    { type: 'h2', text: 'Which historic bars and cocktail bars should you try?' },
    {
      type: 'p',
      text: 'The city protects its bares notables, historic cafés and bars with more than a century behind them. 36 Billares on Avenida de Mayo has pool tables and tango; Bar El Federal in San Telmo serves classic bodegón food in a 19th-century building.',
    },
    {
      type: 'p',
      text: 'For a signature cocktail, Florería Atlántico hides under a flower shop in Retiro and is regularly ranked among the best bars in Latin America.',
    },
    {
      type: 'places',
      ids: ['36-billares', 'bar-el-federal', 'floreria-atlantico', 'don-julio'],
      notes: {
        '36-billares': 'A historic bar on Avenida de Mayo with pool tables, tango and over a century of history.',
        'bar-el-federal': 'A San Telmo classic in a 19th-century building, with a wooden bar and hearty food.',
        'floreria-atlantico': 'A cocktail bar hidden under a flower shop, ranked among Latin America’s best bars.',
        'don-julio': 'The most celebrated steakhouse in town, with a Michelin star; book well ahead.',
      },
    },
    { type: 'h2', text: 'Free things to do at night' },
    {
      type: 'list',
      items: [
        'Telescope night at the Planetarium: Saturdays and Sundays at dusk, if the sky is clear.',
        'Milonga de campeones at the Casa de la Cultura: Mondays from 18 to 21 h, free entry.',
        'Walk Puerto Madero after dark, cross the lit Puente de la Mujer and follow the docks.',
        'Wander Plaza Serrano and the streets of Palermo Soho, which fill with people at night.',
      ],
    },
    { type: 'cta', to: '/en/whats-on', label: 'What’s on this week, in English' },
    { type: 'cta', to: '/en', label: 'More of Buenos Aires in English' },
    {
      type: 'faq',
      items: [
        {
          q: 'What time do people go out in Buenos Aires?',
          a: 'Late. Dinner starts after 21 h, bars fill around midnight, and milongas and clubs are at their best between 1 and 4 in the morning.',
        },
        {
          q: 'Where is the best nightlife in Buenos Aires?',
          a: 'Palermo has the most bars, clubs, jazz and milongas. San Telmo and Almagro are more bohemian, and the center is the place for theater and historic bars.',
        },
        {
          q: 'What can I do on a Monday night in Buenos Aires?',
          a: 'Monday is La Bomba de Tiempo night at the Konex, at 20 h. There is also the free Milonga de campeones at the Casa de la Cultura, from 18 to 21 h.',
        },
        {
          q: 'Do I need to know how to dance to go to a milonga?',
          a: 'No. Several milongas, such as La Viruta and La Catedral Club, offer a beginner class before the dance, and watching from a table is perfectly normal.',
        },
      ],
    },
  ],
};

export default post;
