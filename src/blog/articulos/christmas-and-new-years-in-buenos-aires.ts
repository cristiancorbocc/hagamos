import type { Post } from '../posts';

// Versión en inglés de que-hacer-en-navidad-y-ano-nuevo-en-buenos-aires (SEO prioridad #5, 11/12/2026). Sin horarios ni
// precios: lo que abre cada día va en las páginas de fecha de la agenda, que su fuente confirma.
const post: Post = {
  slug: 'christmas-and-new-years-in-buenos-aires',
  title: 'Christmas and New Year’s in Buenos Aires: what is open',
  description:
    'Spending Christmas or New Year’s in Buenos Aires? Outdoor walks, plans confirmed for Dec 24, 25, 31 and Jan 1, and how to check what is open on holidays.',
  published: '2026-12-11',
  lang: 'en',
  alternate: 'que-hacer-en-navidad-y-ano-nuevo-en-buenos-aires',
  status: 'published',
  query: 'christmas in buenos aires',
  cover: 'plaza-de-mayo',
  tags: ['temporada', 'visita'],
  blocks: [
    {
      type: 'p',
      text: 'Christmas and New Year’s fall in the Buenos Aires summer, so the best plans are outdoors and need no booking: a walk by the water, an afternoon in a big park or a stroll through a quieter historic center. Hours change on these dates and many places close, so confirm on each official site before you go.',
    },
    { type: 'h2', text: 'What is open on Christmas Eve, Christmas Day, Dec 31 and Jan 1?' },
    {
      type: 'p',
      text: 'Each of those dates has its own page in our agenda, listing only the plans whose official source confirms them for that day: dinners with a tango show, restaurants and bars open on the holiday, concerts and walks. If a museum or venue is not listed, it is not confirmed as open, so check its official site.',
    },
    {
      type: 'p',
      text: 'The agenda is in Spanish, but event names, venues and source links are easy to follow.',
    },
    { type: 'cta', to: '/agenda/nochebuena', label: 'Christmas Eve plans (Dec 24)' },
    { type: 'cta', to: '/agenda/navidad', label: 'Christmas Day plans (Dec 25)' },
    { type: 'cta', to: '/agenda/fin-de-ano', label: 'New Year’s Eve plans (Dec 31)' },
    { type: 'cta', to: '/agenda/ano-nuevo', label: 'New Year’s Day plans (Jan 1)' },
    { type: 'h2', text: 'Where can you walk outdoors over the holidays?' },
    {
      type: 'p',
      text: 'With long December days, a walk at sunset is a safe bet. Puerto Madero and the Reserva Ecológica Costanera Sur give you water and space, and the large parks are good for stretching out a long lunch. They are open spaces, so they do not depend on a ticket, but bring water and sun protection.',
    },
    {
      type: 'places',
      ids: ['puerto-madero', 'reserva-costanera-sur', 'rosedal', 'parque-centenario'],
      notes: {
        'puerto-madero': 'A waterfront walk between recycled brick docks, ideal at sunset.',
        'reserva-costanera-sur': 'Trails between lagoons and grassland by the river, a few blocks from the skyscrapers.',
        rosedal: 'Lakes, rowboats, thousands of roses and the biggest park in the city.',
        'parque-centenario': 'A lake, an amphitheater and a book fair around it, in the geographic center of the city.',
      },
    },
    { type: 'h2', text: 'The historic center with fewer crowds' },
    {
      type: 'p',
      text: 'If you are visiting, holiday dates are a good time to see the historic center at a calmer pace. Plaza de Mayo, San Telmo and La Boca are easy to walk, but check which museums and venues open each day, because holiday hours often differ from the usual ones.',
    },
    {
      type: 'places',
      ids: ['plaza-de-mayo', 'caminito', 'feria-san-telmo'],
      notes: {
        'plaza-de-mayo': 'The historic heart of the country: the Cabildo, the Cathedral and the Casa Rosada around one square.',
        caminito: 'The lane of colorful sheet-metal houses with street tango, the classic of La Boca.',
        'feria-san-telmo': 'On Sundays, antiques, crafts and music along Defensa street; check that it runs on the holiday.',
      },
    },
    { type: 'cta', to: '/de-visita', label: 'Visitor guide (Spanish)' },
    { type: 'h2', text: 'How do you plan the days around the holidays?' },
    {
      type: 'p',
      text: 'Pick one anchor plan per day, such as a dinner or a concert that its source confirms, and fill the rest of the day with something open-air and flexible. Anything that needs a reservation, like a dinner with a tango show, is worth booking as early as you can, since the holiday dates fill up first.',
    },
    {
      type: 'p',
      text: 'Because it is summer, do the walking in the morning or near sunset and leave the hottest hours for a long lunch or a break indoors.',
    },
    {
      type: 'p',
      text: 'If you are traveling in a group, agree on the plan for Dec 24 and Dec 31 first, then leave the days in between loose. The agenda page for each date links to the official source of every plan, so you can check the details there instead of relying on a screenshot or a friend’s memory.',
    },
    { type: 'h2', text: 'How to avoid being left without a plan on a holiday' },
    {
      type: 'list',
      items: [
        'Confirm on the official site of each place that it opens the day you want to go.',
        'Prioritize open-air spaces: they do not depend on anything being open.',
        'Plan your transport ahead, because services can change on holidays.',
        'Keep a plan B for rain, such as a museum you have checked or a game at your accommodation.',
      ],
    },
    { type: 'p', text: 'For rainy days, see our guide to what to do in Buenos Aires when it rains.' },
    { type: 'cta', to: '/blog/what-to-do-in-buenos-aires-when-it-rains', label: 'Rainy-day guide' },
    { type: 'cta', to: '/agenda', label: 'See the agenda' },
    {
      type: 'faq',
      items: [
        { q: 'What can you do in Buenos Aires on Christmas?', a: 'The safest options are outdoors: Puerto Madero, the Costanera Sur reserve or a park. Before heading to a museum or any indoor venue, confirm that it opens that day.' },
        { q: 'What is open on New Year’s Day in Buenos Aires?', a: 'It depends on the place and changes every year. Our New Year’s Day page lists only plans that their source confirms for January 1; for anything else, check the official site first.' },
        { q: 'Is Buenos Aires quiet at Christmas?', a: 'Many places close or change hours, so the city is calmer than usual. That makes it a good time to walk the historic center, as long as you confirm what is open.' },
      ],
    },
  ],
};

export default post;
