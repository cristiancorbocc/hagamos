import type { Post } from '../posts';

// English version of the River Plate guide (owner, 08/12/2026: River should show up twice as often as Boca).
// Facts checked on 08/12/2026 with Turismo Buenos Aires and the Bodegón 1901 press. No prices or hours.
const post: Post = {
  slug: 'river-plate-stadium-tour-and-museum',
  title: 'River Plate stadium tour and museum: a visitor’s guide',
  description:
    'How to visit River Plate in Buenos Aires: what is in the River Museum, how the Monumental stadium tour works, where to eat in the stadium and how to get there.',
  published: '2026-12-08',
  verified: '2026-12-08',
  lang: 'en',
  alternate: 'visitar-river-plate-museo-y-monumental',
  status: 'published',
  query: 'river plate stadium tour',
  cover: 'estadio-monumental-river',
  tags: ['visita', 'amigos'],
  blocks: [
    {
      type: 'p',
      text: 'Visiting River Plate is one of the great football plans in Buenos Aires. At the Monumental, in Núñez, you walk through the River Museum, take the guided tour of the largest stadium in South America, which ends on the pitch through the players’ tunnel, and eat at the club’s own bodegón overlooking the field.',
    },
    {
      type: 'places',
      ids: ['estadio-monumental-river', 'bodegon-1901'],
      notes: {
        'estadio-monumental-river': 'River Plate’s stadium and museum, with a guided tour that ends on the pitch.',
        'bodegon-1901': 'River’s own bodegón inside the stadium, under the Belgrano stand, with views of the field.',
      },
    },
    { type: 'h2', text: 'What is the Monumental and why visit?' },
    {
      type: 'p',
      text: 'The Monumental has been the home of Club Atlético River Plate since 1938. The 1978 World Cup final, Argentina’s first title, was played here, and the national team plays many of its home matches here. After its latest renovation, the city’s tourism site describes it as the largest sports venue in South America.',
    },
    {
      type: 'p',
      text: 'Its sponsored name today is Mâs Monumental, but everyone calls it the Monumental, home of the club nicknamed Los Millonarios.',
    },
    {
      type: 'p',
      text: 'River is more than a football team: the club is a whole sports complex on Avenida Figueroa Alcorta, with fields, pools and gyms, and the stadium also hosts the biggest concerts that come to Argentina. For visitors, the plan is the museum and the tour.',
    },
    { type: 'h2', text: 'What is inside the River Museum?' },
    {
      type: 'p',
      text: 'The River Museum opened in 2009 and covers about 3,500 square meters inside the stadium. It is organized by themes that follow key dates in the club’s history: its beginnings in La Boca, the early professional years, the titles and the idols.',
    },
    {
      type: 'p',
      text: 'There is a trophy room, a section of historic shirts, the River Infinito tunnel and a space devoted to the 2018 Copa Libertadores, the final won in Madrid.',
    },
    {
      type: 'list',
      items: [
        'Trophy room with the club’s national and international cups.',
        'Historic shirts of the club.',
        'The River Infinito tunnel and the 2018 Libertadores section.',
        'An immersive cinema about the passion of the fans.',
        'An interactive wall, digital quizzes and a photo booth with the first-team players.',
      ],
    },
    {
      type: 'table',
      caption: 'Visiting River Plate at a glance',
      head: ['Part of the visit', 'What it is', 'Best for'],
      rows: [
        ['River Museum', 'Club history, trophies and shirts', 'Fans, families and football lovers'],
        ['Monumental stadium tour', 'Guided walk through the stadium, ending on the pitch through the tunnel', 'The photo everyone wants'],
        ['Bodegón 1901', 'Classic bodegón restaurant inside the stadium, facing the field', 'Lunch or dinner after the visit'],
        ['Parque de los Niños', 'Riverside park a few blocks away', 'Some fresh air after lunch'],
      ],
    },
    { type: 'h2', text: 'How does the Monumental stadium tour work?' },
    {
      type: 'p',
      text: 'Museum tickets include or let you add the guided stadium tour, depending on the option you choose. The tour goes through the stands and ends with the most photographed moment: walking onto the pitch through the tunnel, like a player.',
    },
    {
      type: 'p',
      text: 'Tour options, days and times change with training sessions, matches and concerts, so check them on River’s official website before you go. On match days the stadium tour can be moved to another day.',
    },
    { type: 'h2', text: 'Where to eat at River Plate' },
    {
      type: 'p',
      text: 'Without leaving the stadium there is Bodegón 1901, which River opened in February 2026 under the Belgrano stand. It has big windows facing the field, an outdoor terrace and room for more than 240 people. The menu is classic Buenos Aires bodegón food: milanesas, steaks, pasta, empanadas, tortilla and desserts, with wine, beer and cocktails. The entrance is on Avenida Udaondo, opposite the Parque de la Innovación, and booking through its Instagram is a good idea. It does not open to the public on match or concert days.',
    },
    {
      type: 'p',
      text: 'To end the day in the neighborhood, La Escuela is one of the city’s official historic bars, in Núñez, where locals go for a drink.',
    },
    {
      type: 'places',
      ids: ['la-escuela-nunez', 'parque-de-los-ninos'],
      notes: {
        'la-escuela-nunez': 'A historic neighborhood bar in Núñez, far from the tourist circuit.',
        'parque-de-los-ninos': 'A large riverside park with a promenade and bike path, a few blocks from the stadium.',
      },
    },
    { type: 'h2', text: 'How do you get to the Monumental?' },
    {
      type: 'p',
      text: 'The museum is at Avenida Presidente Figueroa Alcorta 7597. Technically the stadium is in Belgrano, on the border with Núñez, but everyone places it in Núñez. Several bus lines run along Figueroa Alcorta, Libertador and Lugones, and the Mitre and Belgrano Norte trains have stations nearby; the city’s journey planner gives you the best route from where you are.',
    },
    {
      type: 'p',
      text: 'If you drive, the bodegón offers parking in the stadium lot on Figueroa Alcorta.',
    },
    { type: 'cta', to: '/recorridos/river-plate-y-nunez', label: 'See the River Plate day route in Núñez (Spanish)' },
    { type: 'cta', to: '/en/places/estadio-monumental-river', label: 'River Plate stadium and museum page' },
    {
      type: 'faq',
      items: [
        {
          q: 'Can you visit the River Plate stadium?',
          a: 'Yes. The River Museum offers a guided tour of the Monumental that ends with a walk onto the pitch through the tunnel. Options and times change with matches, training and concerts, so check River’s official website.',
        },
        {
          q: 'Where is the River Plate museum?',
          a: 'Inside the Monumental stadium, Avenida Presidente Figueroa Alcorta 7597, on the border between Belgrano and Núñez, in the north of Buenos Aires.',
        },
        {
          q: 'Can you eat inside the Monumental?',
          a: 'Yes. Bodegón 1901 is under the Belgrano stand, with views of the field and its own entrance on Avenida Udaondo. Booking is a good idea, and it does not open to the public on match or concert days.',
        },
        {
          q: 'How long does a visit to River Plate take?',
          a: 'Allow half a day for the museum and the tour without rushing. Add lunch at the bodegón and a walk by the river and it becomes a full day.',
        },
      ],
    },
  ],
  sources: [
    { name: 'River Plate Stadium and Museum, Turismo Buenos Aires', url: 'https://turismo.buenosaires.gob.ar/en/article/river-plate-stadium-and-museum' },
    { name: 'Museo River, Turismo Buenos Aires', url: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/museo-river' },
    { name: 'Bodegón 1901, El Cronista (10/02/2026)', url: 'https://www.cronista.com/clase/break/como-es-el-nuevo-restaurante-con-vistas-panoramicas-al-campo-de-juego-del-estadio-monumental' },
  ],
};

export default post;
