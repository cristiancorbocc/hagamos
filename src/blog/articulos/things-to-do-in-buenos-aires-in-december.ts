import type { Post } from '../posts';

// Guía en inglés para visitantes (diciembre es temporada alta de turismo). Mismos datos verificados que las guías en
// español: content/events.json (tba-1m7whpj, tba-qhcs1v, tba-1c9n07h, tba-11hvkvz, tba-brjr4g, tba-qjggum, tba-pf0un,
// tba-kjfp2c, pl-zjlsqs), Parque Norte (parquenorte.com) y el calendario oficial de feriados 2026.
const post: Post = {
  slug: 'things-to-do-in-buenos-aires-in-december',
  title: 'Things to do in Buenos Aires in December 2026',
  description:
    'A local guide to Buenos Aires in December 2026: holidays, free events, pools, tango and night plans, with checked dates and times.',
  published: '2026-12-02',
  verified: '2026-12-02',
  lang: 'en',
  sources: [
    { name: 'Argentina.gob.ar: national holidays 2026', url: 'https://www.argentina.gob.ar/jefatura/feriados-nacionales-2026' },
    { name: 'Turismo BA: Italian Food Festival', url: 'https://turismo.buenosaires.gob.ar/es/article/festival-de-cocina-italiana' },
    { name: 'Usina del Arte: Luthería en Buenos Aires', url: 'https://usinadelarte.ar/actividad/lutheria-en-buenos-aires-25o-edicion-en-la-usina-del-arte/' },
    { name: 'Turismo BA: Feria de Mataderos', url: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/feria-de-mataderos' },
    { name: 'Planetario Galileo Galilei: telescope nights', url: 'https://planetario.buenosaires.gob.ar/telescopios' },
    { name: 'Ciudad Cultural Konex: La Bomba de Tiempo', url: 'https://www.cckonex.org/espectaculo/la-bomba-de-tiempo/' },
    { name: 'Teatro Colón: Die Walküre', url: 'https://teatrocolon.org.ar/produccion/die-walkure/' },
    { name: 'Turismo BA: Mirador Obelisco', url: 'https://turismo.buenosaires.gob.ar/es/article/mirador-obelisco' },
    { name: 'Turismo BA: historic tramway', url: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/tranvia-historico-de-caballito' },
    { name: 'Palacio Libertad: Mercedes Sosa fotógrafa', url: 'https://palaciolibertad.gob.ar/events/mercedes-sosa-fotografa/' },
    { name: 'Parque Norte: summer season', url: 'https://parquenorte.com/tarifas/' },
  ],
  status: 'published',
  query: 'things to do in buenos aires in december',
  cover: 'teatro-colon',
  tags: ['visita', 'temporada'],
  blocks: [
    {
      type: 'p',
      text: 'December is early summer in Buenos Aires: long days, warm nights and the city at its most outdoors. In 2026 it opened with a four-day weekend from Saturday 5 to Tuesday 8 (already over) and still brings free festivals, rooftop and river views, tango until late and pools that are already open. Here is what is still on, with dates checked against official sources.',
    },
    { type: 'h2', text: 'Key dates in December 2026' },
    {
      type: 'table',
      caption: 'Holidays and long weekends in Buenos Aires, December 2026',
      head: ['Date', 'What it is', 'What it means for you'],
      rows: [
        ['Mon 7 December', 'Non-working day for tourism', 'Public offices close; private businesses decide. Many people travel.'],
        ['Tue 8 December', 'Immaculate Conception (national holiday)', 'Closes the long weekend from Saturday 5. Museums may change hours.'],
        ['Thu 24 December', 'Christmas Eve', 'Families gather at night; check opening hours before going out.'],
        ['Fri 25 December', 'Christmas Day (national holiday)', 'A quiet city: parks and walks work best.'],
        ['Thu 31 December', 'New Year’s Eve', 'People toast at midnight; check opening hours before going out.'],
        ['Fri 1 January 2027', 'New Year’s Day (national holiday)', 'Another quiet day; plan outdoor time.'],
      ],
    },
    { type: 'h2', text: 'What was the best free plan of the 5 to 8 December long weekend?' },
    {
      type: 'p',
      text: 'The best free plan of that weekend was the Italian Food Festival at the Palermo Racecourse (Hipódromo de Palermo), on Saturday 5 and Sunday 6 from 12 to 23 h. Entry was free and you paid for what you ate: pizza, pasta, risotto, focaccia and aperitivos in the open air.',
    },
    {
      type: 'p',
      text: 'At the Usina del Arte in La Boca, Luthería en Buenos Aires gathered instrument makers from all over the country from Saturday 5 to Monday 7, 14 to 20 h, free. The Feria de Mataderos fair brings folk music, regional food and crafts on Sundays, and the Planetarium runs free telescope nights on Saturdays and Sundays at 20 h when the sky is clear.',
    },
    {
      type: 'p',
      text: 'For a bigger night out, Wagner’s Die Walküre at the Teatro Colón closed on Sunday 6. On Monday nights, La Bomba de Tiempo plays its improvised percussion show at Ciudad Cultural Konex at 20 h.',
    },
    {
      type: 'places',
      ids: ['usina-del-arte', 'feria-mataderos', 'planetario', 'teatro-colon'],
      notes: {
        'usina-del-arte': 'A former power plant in La Boca turned into a free arts and music venue.',
        'feria-mataderos': 'A Sunday fair of folk music, regional food and crafts on the west side of the city.',
        planetario: 'The spaceship-shaped planetarium in Palermo, with dome shows and free telescope nights.',
        'teatro-colon': 'One of the world’s great opera houses; the season closes in early December.',
      },
    },
    { type: 'h2', text: 'Where can you cool off in December: pools, parks or the river?' },
    {
      type: 'p',
      text: 'Parque Norte, across from the University City on Avenida Cantilo, opened its pool season on 28 November 2026 and stays open until 28 February 2027. Non-members can buy a day pass with pool access; check prices on the official site before going.',
    },
    {
      type: 'p',
      text: 'The city’s own public pools had not announced their 2026-2027 season as of 2 December.',
    },
    {
      type: 'p',
      text: 'Free and always open, the Costanera Sur Ecological Reserve, the Palermo Woods and the Puerto Madero docks are the classic summer walks. On weekends, the historic tramway in Caballito offers free rides on Saturdays and holidays from 17 to 20 h. For a day trip, the Tigre Delta is less than an hour away by train.',
    },
    {
      type: 'places',
      ids: ['reserva-costanera-sur', 'rosedal', 'puerto-madero', 'tigre'],
      notes: {
        'reserva-costanera-sur': 'A riverside nature reserve a few blocks from the skyscrapers; free, ideal by bike.',
        rosedal: 'Lakes, rose gardens and the biggest park in the city, perfect for a picnic.',
        'puerto-madero': 'Old docks turned into a waterfront promenade; go at sunset to see the Puente de la Mujer.',
        tigre: 'Islands and canals of the Paraná Delta by boat, under an hour from the city.',
      },
    },
    { type: 'h2', text: 'Where can you go out at night in December?' },
    {
      type: 'p',
      text: 'Summer nights are made for going out late. Milongas such as Salón Canning and La Viruta in Palermo dance until the early hours, and some offer beginner classes before the dance starts. For views over the city, the Obelisco viewpoint opens until 23:45 from Thursday to Saturday and until 21 h from Sunday to Wednesday, with a ticket.',
    },
    {
      type: 'places',
      ids: ['salon-canning', 'la-viruta', 'thelonious', 'floreria-atlantico'],
      notes: {
        'salon-canning': 'One of the most famous milongas in town, where locals and visitors dance together.',
        'la-viruta': 'A Palermo milonga with beginner tango classes before the dance, open until late.',
        thelonious: 'A Palermo jazz club with shows almost every night and great acoustics.',
        'floreria-atlantico': 'A cocktail bar hidden under a flower shop, ranked among Latin America’s best bars.',
      },
    },
    { type: 'h2', text: 'What can you do on rainy or very hot afternoons?' },
    {
      type: 'p',
      text: 'When the heat peaks, indoor culture is the move. Palacio Libertad, the former central post office by the river, shows Mercedes Sosa as a photographer until May 2027, from Wednesday to Sunday, 14 to 20 h, among several other exhibitions.',
    },
    {
      type: 'p',
      text: 'The site’s full agenda, updated three times a week, lists theater, music, cinema and exhibitions day by day, in Spanish but easy to follow.',
    },
    { type: 'cta', to: '/en', label: 'More of Buenos Aires in English' },
    { type: 'cta', to: '/en/whats-on', label: 'What’s on this week, in English' },
    {
      type: 'faq',
      items: [
        {
          q: 'Is December a good time to visit Buenos Aires?',
          a: 'Yes. December is early summer, with long days and warm nights, outdoor festivals and pools already open. Plan around the holidays on 8 and 25 December and 1 January, when some places close or change hours.',
        },
        {
          q: 'Is there a long weekend in Buenos Aires in December 2026?',
          a: 'There was one, from Saturday 5 to Tuesday 8 December, and it is already over. Monday 7 was a non-working day for tourism and Tuesday 8 a national holiday. The next holidays are 25 December and 1 January.',
        },
        {
          q: 'What is free to do in Buenos Aires in December?',
          a: 'The Feria de Mataderos on Sundays, telescope nights at the Planetarium on weekends and walks at the Costanera Sur Ecological Reserve.',
        },
        {
          q: 'Where can I swim in Buenos Aires in December?',
          a: 'Parque Norte has been open since 28 November 2026, with day passes for non-members (check prices on its official site). The city’s public pools had not announced their summer season as of 2 December 2026.',
        },
      ],
    },
  ],
};

export default post;
