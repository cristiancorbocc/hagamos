// Recorridos a pie en inglés (/en/walks), traducidos de src/places/recorridos.ts (check de turismo, 08/12/2026).
// No agregan datos: si cambia un recorrido en español, se actualiza acá (un test controla que las paradas coincidan).
// Sin horarios ni precios, como en el resto del sitio. Los slugs en inglés están en src/i18n/langSwitch.ts (WALK_SLUGS).

export interface WalkEn {
  /** Slug del recorrido en español (src/places/recorridos.ts). */
  es: string;
  slug: string;
  title: string;
  /** Answer first: who it is for and what it includes. */
  lead: string;
  length: string;
  bestDay: string;
  /** Same stops and order as the Spanish route. */
  stops: Array<{ place: string; when: string; tip: string }>;
  tips: string[];
}

export const WALKS_PATH = '/en/walks';
export const walkPath = (slug: string) => `${WALKS_PATH}/${slug}`;

export const WALKS: readonly WalkEn[] = [
  {
    es: 'san-telmo-y-la-boca',
    slug: 'san-telmo-and-la-boca',
    title: 'A day in San Telmo and La Boca',
    lead: 'The south of Buenos Aires in a day on foot: the San Telmo fair and market, Parque Lezama and Caminito, ending with a show at Fundación Proa. It is the classic Buenos Aires walk, and Sunday is the day to do it.',
    length: 'A full day, about 4 km on foot',
    bestDay: 'Sunday, for the street fair on Defensa street',
    stops: [
      { place: 'feria-san-telmo', when: 'Morning', tip: 'Start at Plaza Dorrego and walk down Defensa street among antique stalls, musicians and tango dancers.' },
      { place: 'mercado-san-telmo', when: 'Midday', tip: 'A 19th-century iron structure with antique dealers, neighborhood produce stalls and places to eat.' },
      { place: 'parque-lezama', when: 'Early afternoon', tip: 'Walk down Defensa to the park on the slope: shade, benches and the view of the National History Museum.' },
      { place: 'caminito', when: 'Afternoon', tip: 'Continue to La Boca: the lane of colorful tin houses and the old port on the Riachuelo. Around here, stick to the busy streets.' },
      { place: 'proa', when: 'Sunset', tip: 'End with an exhibition at Fundación Proa; its terrace looks over the Vuelta de Rocha.' },
    ],
    tips: ['Comfortable shoes: San Telmo is all cobblestones.', 'To get back from La Boca, take a bus or a taxi from the Caminito area.', 'Check the fair days and the current exhibition on their official websites.'],
  },
  {
    es: 'recoleta',
    slug: 'recoleta',
    title: 'A day in Recoleta',
    lead: 'Recoleta on foot: the Cemetery, the Basílica del Pilar and the Cultural Center, the National Museum of Fine Arts and the Floralis Genérica, with a coffee at La Biela. It takes half a day and adds the Plaza Francia fair on weekends.',
    length: 'Half a day, about 2 km on foot',
    bestDay: 'Saturday or Sunday, for the Plaza Francia fair',
    stops: [
      { place: 'cementerio-recoleta', when: 'Morning', tip: 'Go in early, with fewer people and less sun. The Duarte family vault, where Eva Perón rests, is the most visited.' },
      { place: 'centro-cultural-recoleta', when: 'Mid-morning', tip: 'Next to the cemetery: a former convent with exhibitions, patios and terraces. On weekends the craft fair is right in front.' },
      { place: 'bellas-artes', when: 'Midday', tip: 'Cross the avenue to the museum with the most important art collection in the country. Good for the hottest hours.' },
      { place: 'floralis', when: 'Afternoon', tip: 'Walk along Avenida del Libertador to the giant metal flower in Plaza de las Naciones Unidas.' },
    ],
    tips: ['Head back toward the square for a coffee: La Biela is across from the cemetery.', 'If you still have energy, keep walking through the parks to Palermo.'],
  },
  {
    es: 'palermo-verde',
    slug: 'palermo-parks',
    title: 'A day in the parks of Palermo',
    lead: 'Green Palermo end to end: the Botanical Garden, the Japanese Garden, MALBA, the Planetarium and the Rosedal. The perfect plan for a nice day, on foot or by bike, as good for couples as for families with kids.',
    length: 'A full day, about 5 km on foot',
    bestDay: 'Any nice day; weekends are livelier around the lakes',
    stops: [
      { place: 'jardin-botanico', when: 'Morning', tip: 'Shady paths, greenhouses and thousands of plant species. The coolest spot in the area.' },
      { place: 'jardin-japones', when: 'Mid-morning', tip: 'Ponds with koi, red bridges and a quiet walk.' },
      { place: 'malba', when: 'Midday', tip: 'Modern and contemporary Latin American art; the museum café is a good break.' },
      { place: 'planetario', when: 'Afternoon', tip: 'The spaceship-shaped building. With kids, check its website for a dome show.' },
      { place: 'rosedal', when: 'Sunset', tip: 'End among roses and lakes: sunset in the Bosques de Palermo is one of the best in the city.' },
    ],
    tips: ['Bring water and sunscreen: some stretches between parks are in full sun.', 'For the long stretch, the city’s public bikes have stations in the area.'],
  },
  {
    es: 'centro-historico',
    slug: 'historic-center',
    title: 'A day in the historic center',
    lead: 'The center where the city was born: Plaza de Mayo, the Manzana de las Luces, Café Tortoni, Palacio Barolo and the Teatro Colón. A walk through history and architecture along Avenida de Mayo, ideal for a first visit to Buenos Aires.',
    length: 'A day, about 3 km on foot',
    bestDay: 'Monday to Saturday, when downtown is alive',
    stops: [
      { place: 'plaza-de-mayo', when: 'Morning', tip: 'The Casa Rosada, the Cabildo and the Cathedral, around the founding square.' },
      { place: 'manzana-de-las-luces', when: 'Mid-morning', tip: 'Two blocks away: Jesuit tunnels and colonial buildings, with guided tours.' },
      { place: 'cafe-tortoni', when: 'Midday', tip: 'The most famous historic café, on Avenida de Mayo. If there is a line, it moves fast.' },
      { place: 'palacio-barolo', when: 'Afternoon', tip: 'Walk along the avenue to the building inspired by Dante’s Divine Comedy; tours go up to the lighthouse.' },
      { place: 'teatro-colon', when: 'Sunset', tip: 'End at the Colón: the guided tour shows the hall, and if there is a performance, even better.' },
    ],
    tips: ['Book the Barolo and Colón guided tours ahead on their official websites.', 'Line A of the Subte (the metro) runs under Avenida de Mayo.'],
  },
  {
    es: 'puerto-madero-y-costanera-sur',
    slug: 'puerto-madero-and-costanera-sur',
    title: 'An afternoon in Puerto Madero and Costanera Sur',
    lead: 'The city by the river: the Puerto Madero docks, the Puente de la Mujer and the Costanera Sur Ecological Reserve, with its lagoons and grassland. A free, open-air plan for an afternoon, for couples, friends or families with kids.',
    length: 'An afternoon, about 5 km on foot',
    bestDay: 'A sunny afternoon; sunset over the docks is the best moment',
    stops: [
      { place: 'puerto-madero', when: 'Afternoon', tip: 'Walk the docks among the old brick warehouses and cross the Puente de la Mujer.' },
      { place: 'reserva-costanera-sur', when: 'Sunset', tip: 'Enter the Reserve from the Costanera: trails between lagoons, birds and the view of the river.' },
    ],
    tips: ['The Reserve has stretches without shade: bring a cap and water.', 'Check the Reserve’s opening days and hours on its official website before you go.'],
  },
  {
    es: 'belgrano',
    slug: 'belgrano',
    title: 'An afternoon in Belgrano',
    lead: 'Belgrano in an afternoon: the Barrancas with their bandstand, Chinatown with its grocery stores and the Museo Larreta, a mansion with an Andalusian garden. A quiet neighborhood walk, away from the busiest tourist spots.',
    length: 'An afternoon, about 2 km on foot',
    bestDay: 'A weekend, when Chinatown is livelier',
    stops: [
      { place: 'barrancas-belgrano', when: 'Afternoon', tip: 'Start at the Barrancas, with huge trees and the bandstand where people sometimes dance tango.' },
      { place: 'barrio-chino', when: 'Mid-afternoon', tip: 'Cross the train tracks to Arribeños street: grocery stores, stalls and Asian food.' },
      { place: 'museo-larreta', when: 'Sunset', tip: 'Head back toward Juramento for the museum and its garden, one of the loveliest in the city.' },
    ],
    tips: ['The Mitre train line and Line D of the Subte reach the area.', 'Check the museum’s hours on its official website.'],
  },
  {
    es: 'river-plate-y-nunez',
    slug: 'river-plate-and-nunez',
    title: 'A River Plate day in Núñez',
    lead: 'The plan for football fans and the curious: the River Museum and the guided tour of the Monumental, the biggest stadium in South America, lunch at the club’s bodegón overlooking the pitch, an afternoon by the river and a historic neighborhood bar to end the day.',
    length: 'A full day, with time for the museum and the tour',
    bestDay: 'A day with no match or concert at the stadium',
    stops: [
      { place: 'estadio-monumental-river', when: 'Morning', tip: 'Enter from Avenida Figueroa Alcorta: first the museum, with the trophies and historic shirts, then the guided tour that ends on the pitch.' },
      { place: 'bodegon-1901', when: 'Midday', tip: 'Without leaving the stadium, have lunch at River’s bodegón, under the Belgrano stand. Booking is a good idea.' },
      { place: 'parque-de-los-ninos', when: 'Afternoon', tip: 'Head toward the river: a large park with a riverside walk and a bike path.' },
      { place: 'la-escuela-nunez', when: 'Night', tip: 'End at La Escuela, a historic Núñez bar where the neighbors go.' },
    ],
    tips: ['On match or concert days the area fills up and the stadium tour changes: pick another day.', 'Check the museum and tour hours on River’s official website before you go.'],
  },
];

export const walkBySlug = (slug: string) => WALKS.find((w) => w.slug === slug) ?? null;
export const walkOfRecorrido = (esSlug: string) => WALKS.find((w) => w.es === esSlug) ?? null;
