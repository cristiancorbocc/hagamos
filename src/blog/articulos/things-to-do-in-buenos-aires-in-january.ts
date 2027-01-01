import type { Post } from '../posts';

// Guía en inglés para visitantes que llegan en enero de 2027 (temporada alta de turismo). Datos verificados el 11/12/2026:
// Frommer's (enero: muchos porteños se van; negocios turísticos abiertos salvo Navidad y Año Nuevo), argentina.gob.ar/feriados
// (1 de enero), Parque Norte (temporada de piletas hasta el 28/02/2027), Gualeguaychú (Carnaval del País 2027, del 9 de enero
// al 27 de febrero; src/escapadas/escapadas.ts) y Meteored (prohibido bañarse en el Río de la Plata desde 1975).
// Sin precios ni horarios: se confirman en la fuente. Clima: sin cifras, porque no hay una serie oficial abierta a mano.
const post: Post = {
  slug: 'things-to-do-in-buenos-aires-in-january',
  title: 'Things to do in Buenos Aires in January 2027',
  description:
    'A local guide to Buenos Aires in January 2027: heat, what stays open, outdoor days, pools, museums, day trips and a few days planned out.',
  published: '2026-12-11',
  verified: '2026-12-11',
  lang: 'en',
  alternate: 'que-hacer-en-buenos-aires-en-enero',
  sources: [
    { name: 'Argentina.gob.ar: national holidays', url: 'https://www.argentina.gob.ar/feriados' },
    { name: 'Frommer’s: when to go to Buenos Aires', url: 'https://www.frommers.com/destinations/buenos-aires/planning-a-trip/when-to-go' },
    { name: 'Parque Norte: summer pool season', url: 'https://parquenorte.com/tarifas/' },
    { name: 'Municipalidad de Gualeguaychú: 2026/2027 tourist season and Carnaval', url: 'https://gualeguaychu.gov.ar/noticia/32689-gualeguaychu-abrira-la-temporada-turistica-2026/2027-con-musica-y-carnaval' },
    { name: 'Meteored: why swimming in the Río de la Plata is banned', url: 'https://www.meteored.com.ar/noticias/ciencia/por-que-esta-prohibido-banarse-rio-de-la-plata-costa-buenos-aires-san-isidro-quilmes-tigre-vicente-lopez.html' },
    { name: 'Servicio Meteorológico Nacional: forecast', url: 'https://www.smn.gob.ar/' },
  ],
  status: 'published',
  query: 'things to do in buenos aires in january',
  cover: 'reserva-costanera-sur',
  tags: ['visita', 'temporada'],
  blocks: [
    {
      type: 'p',
      text: 'January is peak summer in Buenos Aires: hot, humid, with long evenings and a city that feels emptier because many locals leave on vacation. Most tourist spots stay open. The trick is to plan around the heat: parks and rivers early, museums and pools at midday, terraces and walks after sunset.',
    },
    { type: 'h2', text: 'What is the weather like in Buenos Aires in January 2027?' },
    {
      type: 'p',
      text: 'Expect real summer heat, with humid afternoons and the odd storm. We do not quote a temperature here because it changes a lot from week to week: check the forecast of the national weather service (Servicio Meteorológico Nacional) a few days before each outing and plan the outdoor part for the morning.',
    },
    {
      type: 'p',
      text: 'Many porteños take their vacations in January, so some neighborhood restaurants and small shops close for a few weeks, while the places visitors use (museums, big attractions, hotels, central restaurants) generally stay open. According to Frommer’s, most tourist businesses work through the holidays except Christmas and New Year’s. Prices and bookings are tighter because it is high season for visitors: reserve rooms and popular tours early.',
    },
    {
      type: 'table',
      caption: 'Dates to keep in mind, January 2027',
      head: ['Date', 'What it is', 'What it means for you'],
      rows: [
        ['Fri 1 January', 'New Year’s Day (national holiday)', 'A quiet day: check opening hours before going out and favor parks and the river.'],
        ['Wed 6 January', 'Epiphany (Día de Reyes)', 'Not a day off, but families celebrate; it is a kids’ date.'],
        ['Sat 9 January', 'Carnaval del País starts in Gualeguaychú', 'A big trip across the river into Entre Ríos: see the day trips below.'],
        ['All month', 'Summer vacations', 'Fewer locals in town: the city is easier to move around, but some small places close.'],
      ],
    },
    { type: 'h2', text: 'How do you beat the heat outdoors in January?' },
    {
      type: 'p',
      text: 'Start the day outdoors, before the sun is high. The Costanera Sur Ecological Reserve is a wide wetland right next to the skyscrapers, the Palermo Woods and the Rosedal have lakes and plenty of shade, and the Botanical Garden is a calm, leafy refuge in the middle of the city. Bring water, a hat and sunscreen.',
    },
    {
      type: 'places',
      ids: ['reserva-costanera-sur', 'rosedal', 'jardin-botanico', 'puerto-madero'],
      notes: {
        'reserva-costanera-sur': 'A riverside nature reserve with walking and bike paths, a few blocks from downtown; go early.',
        rosedal: 'The Palermo Woods: lakes, rose gardens, and the biggest green area in the city for a picnic.',
        'jardin-botanico': 'A shady garden in Palermo with greenhouses and quiet paths, good when the sun is strong.',
        'puerto-madero': 'Old brick docks turned into a waterfront walk; best at sunset, when it cools down.',
      },
    },
    {
      type: 'p',
      text: 'One warning about the river: swimming in the Río de la Plata along the city’s shore has been banned since 1975, because of currents, an uneven riverbed and pollution. Walk or bike along the water, but do not go in. To swim, use a pool.',
    },
    { type: 'h2', text: 'Where can you swim in Buenos Aires in January?' },
    {
      type: 'p',
      text: 'Parque Norte, on Avenida Cantilo across from the University City, opened its summer pool season on 28 November 2026 and keeps it until 28 February 2027, so it is open all through January. Non-members can buy a day pass; check the price and conditions on its official site before you go.',
    },
    {
      type: 'p',
      text: 'We keep a separate guide to day-pool options in Spanish.',
    },
    { type: 'cta', to: '/blog/piletas-en-buenos-aires-para-pasar-el-dia', label: 'Pools in Buenos Aires (guide in Spanish)' },
    { type: 'h2', text: 'Where should you go indoors at midday in January?' },
    {
      type: 'p',
      text: 'When the heat peaks, go inside. The MALBA and the Bellas Artes are good for two or three quiet hours, and the Teatro Colón offers guided visits; confirm hours and availability on their official sites, because January schedules change. The Planetarium is a cool, dark option, with free telescope nights when the sky is clear.',
    },
    {
      type: 'places',
      ids: ['malba', 'bellas-artes', 'teatro-colon', 'planetario'],
      notes: {
        malba: 'Latin American modern and contemporary art in Palermo, easy to see in a couple of hours.',
        'bellas-artes': 'The national fine arts museum in Recoleta; confirm current entry conditions on its official site.',
        'teatro-colon': 'The famous opera house; guided visits tour the hall and backstage areas.',
        planetario: 'The spaceship-shaped planetarium in Palermo, with dome shows and telescope nights.',
      },
    },
    { type: 'h2', text: 'Evenings: markets, tango and open-air plans' },
    {
      type: 'p',
      text: 'Summer evenings are the best part of the day. San Telmo has its antiques fair on Sundays and its covered market, La Boca has Caminito for a daytime visit, and many places keep their terraces open late. Our agenda for the month lists dated shows, fairs and free events, updated several times a week; it is in Spanish but easy to follow.',
    },
    {
      type: 'places',
      ids: ['feria-san-telmo', 'mercado-san-telmo', 'caminito', 'feria-mataderos'],
      notes: {
        'feria-san-telmo': 'A Sunday antiques and street-performer fair along Defensa street, crowded but a classic.',
        'mercado-san-telmo': 'A 19th-century iron market with antiques, cafés and food stalls.',
        caminito: 'The colorful street museum in La Boca; go in the morning and stick to the main block.',
        'feria-mataderos': 'A weekend fair of folk music, regional food and crafts on the west side; confirm summer days.',
      },
    },
    { type: 'cta', to: '/agenda/enero-2027', label: 'January 2027 agenda (in Spanish)' },
    { type: 'cta', to: '/en/whats-on', label: 'What’s on this week, in English' },
    { type: 'h2', text: 'Day trips from Buenos Aires in summer' },
    {
      type: 'p',
      text: 'January is a good month to leave the city for a day. Tigre and its Delta are about half an hour away by car or an hour by train, with boat rides, kayak and island lunches; San Isidro, on the river, has a historic center and a long walkway. For a weekend, Gualeguaychú, in Entre Ríos, hosts the Carnaval del País in 2027, from 9 January to 27 February, with parades on Saturday nights; book lodging early and buy tickets in advance.',
    },
    {
      type: 'places',
      ids: ['tigre', 'kayak-delta', 'san-isidro', 'chascomus'],
      notes: {
        tigre: 'Rivers and islands of the Paraná Delta, about half an hour by car or an hour by train; take a boat ride.',
        'kayak-delta': 'Paddle through the Delta channels, a cooler way to spend a summer morning.',
        'san-isidro': 'A historic hill-top center above the river, with a long riverside promenade.',
        chascomus: 'A big lagoon about an hour and a half away: kayak, fishing and an afternoon by the water.',
      },
    },
    { type: 'cta', to: '/en/day-trips', label: 'More day trips from Buenos Aires' },
    { type: 'cta', to: '/escapadas', label: 'Escapadas: all the getaways (Spanish)' },
    { type: 'h2', text: 'Three days in January, planned' },
    {
      type: 'table',
      caption: 'A relaxed three-day plan for January in Buenos Aires',
      head: ['Day', 'Morning', 'Midday', 'Evening'],
      rows: [
        ['Day 1', 'Costanera Sur Ecological Reserve', 'MALBA or Bellas Artes', 'Sunset walk in Puerto Madero'],
        ['Day 2', 'Tigre and the Delta by boat', 'Lunch on the water', 'Back in town: dinner on a terrace'],
        ['Day 3', 'Palermo Woods and the Botanical Garden', 'Pool at Parque Norte', 'San Telmo or a milonga'],
      ],
    },
    {
      type: 'p',
      text: 'Pack light, breathable clothes, a hat, sunscreen, a refillable bottle, a light rain jacket for summer storms and comfortable shoes. If it rains, our rainy-day guide has a full set of plans.',
    },
    { type: 'cta', to: '/blog/what-to-do-in-buenos-aires-when-it-rains', label: 'Rainy-day guide' },
    { type: 'cta', to: '/blog/free-things-to-do-in-buenos-aires', label: 'Free things to do' },
    { type: 'cta', to: '/blog/christmas-and-new-years-in-buenos-aires', label: 'New Year’s plans (1 January)' },
    {
      type: 'faq',
      items: [
        {
          q: 'Is January a good time to visit Buenos Aires?',
          a: 'Yes, if you like summer. It is hot and humid, with long evenings and plenty of outdoor options, and the city is quieter because many locals travel. Plan outdoor time for the morning and evening and use museums or pools at midday.',
        },
        {
          q: 'Is Buenos Aires closed in January?',
          a: 'No. Some neighborhood restaurants and small shops close for a few weeks, but museums, major attractions, hotels and central restaurants generally stay open. New Year’s Day, 1 January, is a national holiday, so confirm hours that day.',
        },
        {
          q: 'Can you swim in the river in Buenos Aires?',
          a: 'No. Swimming in the Río de la Plata along the city’s shore has been banned since 1975. Use a pool such as Parque Norte, which is open from 28 November 2026 to 28 February 2027.',
        },
        {
          q: 'What are the best day trips from Buenos Aires in January?',
          a: 'Tigre and the Delta, San Isidro and Chascomús for the day, and Gualeguaychú for a weekend during the Carnaval del País, which runs from 9 January to 27 February 2027.',
        },
      ],
    },
  ],
};

export default post;
