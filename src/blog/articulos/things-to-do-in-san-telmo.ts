import type { Post } from '../posts';

// Versión en inglés (no traducción literal) de que-hacer-en-san-telmo, para quien visita la ciudad (check de turismo,
// 08/12/2026). Todo sale de las fichas verificadas de src/places/details.ts y de sus fuentes: sin horarios ni precios.
const post: Post = {
  slug: 'things-to-do-in-san-telmo',
  title: 'Things to do in San Telmo: fair, market and old Buenos Aires',
  description:
    'A local guide to San Telmo, the oldest part of Buenos Aires: the Sunday fair, the iron market, Parque Lezama, museums, historic bars, tango and La Boca.',
  published: '2026-12-08',
  lang: 'en',
  alternate: 'que-hacer-en-san-telmo',
  sources: [
    { name: 'Turismo BA: San Telmo fair', url: 'https://turismo.buenosaires.gob.ar/es/atractivo/feria-de-san-telmo' },
    { name: 'Turismo BA: San Telmo market', url: 'https://turismo.buenosaires.gob.ar/es/atractivo/mercado-de-san-telmo' },
    { name: 'Turismo BA: Parque Lezama', url: 'https://turismo.buenosaires.gob.ar/es/atractivo/parque-lezama' },
    { name: 'Turismo BA: Bar Sur', url: 'https://turismo.buenosaires.gob.ar/es/gastronomico/bar-sur' },
    { name: 'Turismo BA: Calle Lanín', url: 'https://turismo.buenosaires.gob.ar/es/atractivo/calle-lanin' },
  ],
  status: 'published',
  query: 'things to do in san telmo',
  cover: 'mercado-san-telmo',
  tags: ['barrios', 'visita'],
  blocks: [
    {
      type: 'p',
      text: 'San Telmo is the oldest part of Buenos Aires: cobbled streets, old mansions, antique shops and tango. Walk it from Plaza Dorrego along Defensa street to the iron market and on to Parque Lezama. Go on a Sunday for the street fair, or on a weekday to see the market and the antique shops in peace.',
    },
    { type: 'h2', text: 'What are the must-sees in San Telmo?' },
    {
      type: 'p',
      text: 'Three places explain the neighborhood. The San Telmo fair, on Sundays, fills Defensa street and Plaza Dorrego with antiques, crafts, street musicians and tango dancers. The San Telmo market is a late 19th-century iron structure where old produce and antique stalls sit next to places to eat and drink.',
    },
    {
      type: 'p',
      text: 'And Parque Lezama, on a slope at the edge of La Boca, has huge trees, sculptures and the National History Museum; by tradition, the city was first founded around there.',
    },
    {
      type: 'places',
      ids: ['feria-san-telmo', 'mercado-san-telmo', 'parque-lezama'],
      notes: {
        'feria-san-telmo': 'Antiques, crafts, music and tango along Defensa street and Plaza Dorrego, every Sunday. Free to browse.',
        'mercado-san-telmo': 'A late 19th-century iron market with produce, antiques and places to eat in the middle of your walk.',
        'parque-lezama': 'A historic park on a slope, with huge trees and the National History Museum. Free.',
      },
    },
    {
      type: 'table',
      caption: 'San Telmo at a glance',
      head: ['Place', 'What it is', 'Time to spend', 'Best for'],
      rows: [
        ['San Telmo fair', 'Antiques, crafts and street tango', 'Two hours', 'Sundays, first-timers'],
        ['San Telmo market', 'Iron market with food stalls', 'One hour', 'Lunch in the middle of the walk'],
        ['Parque Lezama', 'Historic park on a slope', 'One hour', 'Ending the afternoon'],
        ['Museo Moderno', 'Modern and contemporary art', 'Two hours', 'Art lovers, rainy days'],
        ['Mafalda on her bench', 'Comic strip sculptures on the street', 'Twenty minutes', 'Photos, families'],
      ],
    },
    { type: 'h2', text: 'How to plan a walk through San Telmo' },
    {
      type: 'list',
      items: [
        'Start at the corner of Defensa and Chile, where Mafalda, the comic strip girl, sits on a bench: it is the first stop of the Comic Strip Walk.',
        'Walk south along Defensa street to Plaza Dorrego, looking at the facades and the antique shops.',
        'Go into the San Telmo market for a look at the stalls and a break.',
        'Keep going south to Parque Lezama and the National History Museum, and end with a coffee at Bar Británico, across from the park.',
        'Wear comfortable shoes: the cobblestones are part of the charm and hard on your feet.',
      ],
    },
    {
      type: 'p',
      text: 'The whole walk is short in distance but takes half a day if you stop along the way. On Sundays arrive early, because by mid-afternoon the fair gets crowded. The photo with Mafalda has a line on weekends, so it is a good first stop before the crowds.',
    },
    { type: 'h2', text: 'Museums in San Telmo' },
    {
      type: 'p',
      text: 'The Museo de Arte Moderno de Buenos Aires is one of the most important modern and contemporary art museums in the country, in an old industrial building, with several shows at the same time. At the other end of the neighborhood, the National History Museum is in the old Lezama family mansion and covers Argentina from colonial times to the 20th century. Across from it you will see the blue domes of the Russian Orthodox church.',
    },
    {
      type: 'places',
      ids: ['museo-moderno', 'museo-historico-nacional', 'paseo-de-la-historieta'],
      notes: {
        'museo-moderno': 'Modern and contemporary art in an old industrial building, with several shows at once.',
        'museo-historico-nacional': 'Argentina’s main history museum, in the old Lezama mansion inside the park.',
        'paseo-de-la-historieta': 'Outdoor sculptures of Argentine comic characters, starting with Mafalda. Free and great with kids.',
      },
    },
    { type: 'h2', text: 'Where can you eat and drink in San Telmo?' },
    {
      type: 'p',
      text: 'San Telmo has some of the most atmospheric bars in the city. Bar El Federal is a historic bar on a 19th-century corner, with a carved wooden counter and hearty food. Bar Británico, across from Parque Lezama, has been open since 1928 and keeps its original oak paneling.',
    },
    {
      type: 'p',
      text: 'For steak, La Brigada is the classic, where waiters cut the meat with a spoon at your table, and El Desnivel is a no-frills grill full of neighbors and visitors. Both get full: book or go early.',
    },
    {
      type: 'places',
      ids: ['bar-el-federal', 'bar-britanico', 'la-brigada', 'el-desnivel'],
      notes: {
        'bar-el-federal': 'A historic bar on a 19th-century corner, with a carved wooden counter and hearty food.',
        'bar-britanico': 'A corner café across from Parque Lezama, open since 1928, with its original oak paneling.',
        'la-brigada': 'The classic San Telmo steakhouse, where waiters cut the meat with a spoon. Book ahead.',
        'el-desnivel': 'A busy, no-frills grill near Plaza Dorrego, good for groups. Fills up on fair Sundays.',
      },
    },
    { type: 'h2', text: 'Where can you see tango in San Telmo?' },
    {
      type: 'p',
      text: 'Tango is everywhere in San Telmo, from the dancers at the Sunday fair to small venues with live music. Bar Sur opened in 1967 as a private club and is now a tango venue with a small room; the city tourism site lists shows with dinner and an introductory class.',
    },
    {
      type: 'p',
      text: 'Torquato Tasso, on Defensa street near Parque Lezama, is a historic room for tango, folk music and jazz. Check the program and book before you go.',
    },
    {
      type: 'places',
      ids: ['bar-sur', 'torquato-tasso'],
      notes: {
        'bar-sur': 'A small, historic tango venue with shows and an introductory class. Book ahead.',
        'torquato-tasso': 'Live tango, folk music and jazz in a historic room near Parque Lezama.',
      },
    },
    { type: 'h2', text: 'What is near San Telmo?' },
    {
      type: 'p',
      text: 'San Telmo borders two southern neighborhoods worth adding the same day. In La Boca, Caminito’s colorful tin houses, Fundación Proa and the Usina del Arte are a short walk south of Parque Lezama; visit during the day and stay around Caminito, the Vuelta de Rocha and Proa.',
    },
    {
      type: 'p',
      text: 'In Barracas, Pasaje Lanín is a whole block whose facades are covered in colorful mosaics by the artist Marino Santa María. Puerto Madero and the Costanera Sur nature reserve are a few blocks east.',
    },
    {
      type: 'places',
      ids: ['caminito', 'proa', 'pasaje-lanin'],
      notes: {
        caminito: 'The colorful tin houses of La Boca, with tango on the street. Go during the day. Free.',
        proa: 'Contemporary art across from the Vuelta de Rocha, with a terrace over the Riachuelo.',
        'pasaje-lanin': 'A residential block covered in mosaics in Barracas. Free; be respectful of neighbors.',
      },
    },
    { type: 'cta', to: '/blog/3-days-in-buenos-aires', label: 'Plan 3 days in Buenos Aires' },
    { type: 'cta', to: '/en', label: 'More of Buenos Aires in English' },
    {
      type: 'faq',
      items: [
        {
          q: 'What day is best to visit San Telmo?',
          a: 'Sunday, for the street fair on Defensa street and Plaza Dorrego; arrive early, because it gets crowded by mid-afternoon. On weekdays the neighborhood is quieter and better for the market, the museums and the antique shops.',
        },
        {
          q: 'What can I do for free in San Telmo?',
          a: 'Walk the Sunday fair and Defensa street, see Plaza Dorrego, take a photo with Mafalda on the Comic Strip Walk and spend the afternoon in Parque Lezama. None of them charge entry.',
        },
        {
          q: 'Is San Telmo close to La Boca?',
          a: 'Yes. Parque Lezama sits on the border between the two neighborhoods, and Caminito is a short walk further south. Many visitors do San Telmo in the morning and La Boca in the afternoon.',
        },
        {
          q: 'Where can I see tango in San Telmo?',
          a: 'On the street at the Sunday fair, and at venues such as Bar Sur and Torquato Tasso, which have shows with live music. Check the program on each official website and book ahead.',
        },
      ],
    },
  ],
};

export default post;
