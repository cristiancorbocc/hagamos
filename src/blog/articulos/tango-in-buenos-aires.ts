import type { Post } from '../posts';

// Guía en inglés sobre tango para visitantes: dónde bailar, ver y aprender, y la ruta de Gardel. Lugares de
// src/places/places.ts; el único horario (Milonga de campeones) es el verificado el 2/12/2026 con su fuente.
const post: Post = {
  slug: 'tango-in-buenos-aires',
  title: 'Tango in Buenos Aires: where to dance, watch and learn',
  description:
    'Where to experience tango in Buenos Aires: milongas with beginner classes, free tango, shows in historic cafés, milonga etiquette and the Gardel route.',
  published: '2026-12-02',
  updated: '2026-12-04',
  verified: '2026-12-04',
  lang: 'en',
  sources: [
    { name: 'Casa de la Cultura: Milonga de campeones', url: 'https://casadelaculturaba.org/actividad/milonga-de-campeones/' },
    { name: 'Turismo Buenos Aires: Bar Sur', url: 'https://turismo.buenosaires.gob.ar/es/gastronomico/bar-sur' },
    { name: 'Turismo Buenos Aires: El Querandí', url: 'https://turismo.buenosaires.gob.ar/es/gastronomico/el-querandi' },
    { name: 'Turismo Buenos Aires: El Viejo Almacén', url: 'https://turismo.buenosaires.gob.ar/en/atractivo/el-viejo-almac%C3%A9n' },
    { name: 'Turismo Buenos Aires: La Ventana', url: 'https://turismo.buenosaires.gob.ar/es/gastronomico/la-ventana' },
    { name: 'Turismo Buenos Aires: Madero Tango', url: 'https://turismo.buenosaires.gob.ar/es/gastronomico/madero-tango' },
  ],
  status: 'published',
  query: 'tango in buenos aires',
  cover: 'museo-casa-gardel',
  tags: ['visita', 'pareja'],
  blocks: [
    {
      type: 'p',
      text: 'To experience tango in Buenos Aires, go to a milonga, the dance halls where locals dance late into the night. Salón Canning and La Viruta in Palermo are the best known, and several offer a beginner class before the dance. For free tango, try Caminito and the Monday milonga at the Casa de la Cultura; for a seated show, a historic café.',
    },
    { type: 'h2', text: 'Milonga, show or class: which one is for you?' },
    {
      type: 'table',
      caption: 'Ways to experience tango in Buenos Aires',
      head: ['Option', 'What it is', 'Best for', 'Where'],
      rows: [
        ['Milonga', 'A social dance where locals dance', 'Seeing real tango up close, or dancing', 'Salón Canning, La Viruta, La Catedral Club'],
        ['Beginner class', 'A group class before the milonga starts', 'Trying your first steps', 'La Viruta, La Catedral Club'],
        ['Tango show', 'A staged performance, often with dinner', 'Watching professionals', 'Bar Sur, El Querandí, El Viejo Almacén, La Ventana, Madero Tango, Café de los Angelitos'],
        ['Street tango', 'Dancers and musicians performing outdoors', 'A free first taste', 'Caminito, San Telmo on Sundays'],
      ],
    },
    {
      type: 'p',
      text: 'A milonga is not a show: it is where porteños of all ages go to dance, and visitors are welcome to sit, have a drink and watch. A show is the opposite, a polished performance on a stage. If you have one night, go to a milonga; if you want spectacle, book a show.',
    },
    { type: 'h2', text: 'Which are the best milongas to start with?' },
    {
      type: 'p',
      text: 'Salón Canning, in Palermo, is one of the most famous milongas in the city, where locals and visitors share the floor. La Viruta Tango Club, also in Palermo, offers classes for beginners before the dance and stays open very late. La Catedral Club, in an old warehouse in Almagro, has a bohemian atmosphere and classes to start dancing.',
    },
    {
      type: 'p',
      text: 'Milongas get going late: arrive after 23 h to see the floor full.',
    },
    {
      type: 'places',
      ids: ['salon-canning', 'la-viruta', 'la-catedral-club'],
      notes: {
        'salon-canning': 'One of the most famous milongas in town, where locals and visitors dance together.',
        'la-viruta': 'A Palermo milonga with beginner classes before the dance, open until very late.',
        'la-catedral-club': 'A bohemian milonga in an Almagro warehouse, with classes to start dancing.',
      },
    },
    { type: 'h2', text: 'Milonga etiquette for first-timers' },
    {
      type: 'list',
      items: [
        'Invitations happen with the eyes: the cabeceo is a look and a nod from across the room. Accept with a nod back; look away to decline.',
        'Music comes in tandas, sets of three or four songs, separated by a short non-tango break called the cortina. You usually dance a whole tanda with the same partner.',
        'Couples move counterclockwise around the floor, in a ring called the ronda. Don’t cross the middle of the floor or stop in the way.',
        'Watching is perfectly normal. Take a table, order a drink and enjoy; nobody expects visitors to dance.',
        'Ask before filming people dancing, and never use flash.',
      ],
    },
    { type: 'h2', text: 'Where can you see free tango in Buenos Aires?' },
    {
      type: 'p',
      text: 'The easiest free tango is in the street: dancers perform in Caminito, in La Boca, and musicians play along Defensa street during the San Telmo fair on Sundays. For a real milonga at no cost, the Milonga de campeones at the Casa de la Cultura is free on Mondays from 18 to 21 h.',
    },
    {
      type: 'p',
      text: 'The Casa de la Cultura is in the old La Prensa building on Avenida de Mayo.',
    },
    {
      type: 'p',
      text: 'For a seated show, the Café de los Angelitos, a historic café at Rivadavia and Rincón linked to Carlos Gardel, stages tango performances. On Avenida de Mayo, 36 Billares is a century-old bar with pool tables where tango is part of the program.',
    },
    {
      type: 'places',
      ids: ['caminito', 'feria-san-telmo', 'cafe-de-los-angelitos', '36-billares'],
      notes: {
        caminito: 'La Boca’s colorful street, with tango dancers performing outdoors. Go during the day.',
        'feria-san-telmo': 'The Sunday fair on Defensa street, with tango musicians among the stalls.',
        'cafe-de-los-angelitos': 'A historic café linked to Gardel, with tango shows.',
        '36-billares': 'A century-old bar on Avenida de Mayo with pool tables and tango.',
      },
    },
    { type: 'h2', text: 'Where can you see dinner shows in San Telmo, Monserrat and Puerto Madero?' },
    {
      type: 'p',
      text: 'The city tourism board lists several long-running dinner-show venues. Bar Sur, in San Telmo, is a notable bar open since 1967 with a small room and an optional introductory class. El Querandí, on the corner of Perú and Moreno in Monserrat, opened in 1920 and tells the history of tango in its show.',
    },
    {
      type: 'p',
      text: 'El Viejo Almacén, in a San Telmo building dating to 1769, runs a nightly dinner show. La Ventana is a restored tenement house in San Telmo, and Madero Tango offers several dinner-show formats in Puerto Madero. Book ahead and confirm days, times and prices at the source.',
    },
    {
      type: 'places',
      ids: ['bar-sur', 'el-querandi', 'el-viejo-almacen', 'la-ventana', 'madero-tango'],
      notes: {
        'bar-sur': 'A notable bar since 1967 with a small tango room; classes are optional.',
        'el-querandi': 'A 1920 notable bar whose dinner show traces the history of tango.',
        'el-viejo-almacen': 'A San Telmo classic in a building from 1769, with a nightly dinner show.',
        'la-ventana': 'A restored tenement house with tango and folklore on stage.',
        'madero-tango': 'A Puerto Madero dinner show with several packages and an optional class.',
      },
    },
    { type: 'h2', text: 'What is the Carlos Gardel route?' },
    {
      type: 'p',
      text: 'Carlos Gardel, the voice of tango, lived in the Abasto neighborhood: the Museo Casa Carlos Gardel is his house, decorated with fileteado, the city’s traditional ornamental painting. He is buried at the Chacarita Cemetery, the largest in the city.',
    },
    {
      type: 'p',
      text: 'In Boedo, the Esquina Homero Manzi café stands on the corner of San Juan and Boedo that the tango “Sur” sings about.',
    },
    {
      type: 'places',
      ids: ['museo-casa-gardel', 'cementerio-chacarita', 'homero-manzi'],
      notes: {
        'museo-casa-gardel': 'The house where Gardel lived, in the Abasto, among fileteado and tango.',
        'cementerio-chacarita': 'The city’s largest cemetery, where Gardel is buried.',
        'homero-manzi': 'A historic café on San Juan and Boedo, the corner named in the tango “Sur”.',
      },
    },
    { type: 'cta', to: '/blog/buenos-aires-nightlife-guide', label: 'Buenos Aires nightlife guide' },
    { type: 'cta', to: '/en', label: 'More of Buenos Aires in English' },
    {
      type: 'faq',
      items: [
        {
          q: 'Where can I dance tango in Buenos Aires as a beginner?',
          a: 'At milongas that offer a beginner class before the dance, such as La Viruta in Palermo and La Catedral Club in Almagro. Group classes usually rotate partners, so you can go alone.',
        },
        {
          q: 'Where can I see tango for free in Buenos Aires?',
          a: 'On the street in Caminito and at the San Telmo fair on Sundays, and at the Milonga de campeones at the Casa de la Cultura, free on Mondays from 18 to 21 h.',
        },
        {
          q: 'What is the difference between a milonga and a tango show?',
          a: 'A milonga is a social dance where locals dance and visitors can watch or join. A tango show is a staged performance by professionals, often with dinner.',
        },
        {
          q: 'Where can I see a tango dinner show in Buenos Aires?',
          a: 'The city tourism board lists Bar Sur, El Viejo Almacén and La Ventana in San Telmo, El Querandí in Monserrat and Madero Tango in Puerto Madero. Reserve in advance and check the current schedule at each venue.',
        },
        {
          q: 'What time do milongas start in Buenos Aires?',
          a: 'Many open in the evening with a class, but the floor fills after 23 h and the dancing goes on into the early morning.',
        },
      ],
    },
  ],
};

export default post;
