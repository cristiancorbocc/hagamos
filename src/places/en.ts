// Fichas en inglés para visitantes (/en/places/:id), traducidas de las fichas en español (details.ts), que son las
// verificadas: no agregan datos (salvo EN_PLACE_EXTRA, #11: solo lo leído hoy en el sitio oficial, con fecha). Solo los lugares que más busca quien visita Buenos Aires (dueño, 04/12/2026).
// Si cambia la ficha en español, se actualiza esta. Sin horarios ni precios, como en el resto del sitio.
import type { PlaceKind } from './places';

export interface EnPlace {
  /** One line: what it is and why it’s worth it. */
  why: string;
  about: string;
  tip: string;
}

/** Extra for the pages that answer a search directly (roadmap #11): answer of 40-60 words, FAQ, internal links, source and check date. */
export interface EnPlaceExtra {
  answer: string;
  faq: Array<{ q: string; a: string }>;
  links: Array<{ to: string; label: string }>;
  source: { name: string; url: string; checked: string };
}

export const EN_PLACES_PATH = '/en/places';
export const enPlacePath = (id: string) => `${EN_PLACES_PATH}/${id}`;

/** Sections of /en/places, in order. */
export const EN_SECTIONS = ['Sights and walks', 'Parks', 'Museums', 'Historic cafés', 'Where to eat', 'Bars, jazz and tango', 'Day trips'] as const;
export type EnSection = (typeof EN_SECTIONS)[number];

export const EN_KIND: Record<PlaceKind, string> = {
  Museo: 'Museum',
  Parque: 'Park',
  Paseo: 'Walk',
  'Feria y mercado': 'Market',
  Cultura: 'Culture',
  'Café y bar': 'Café',
  Mirador: 'Viewpoint',
  'Bar notable': 'Historic café',
  Coctelería: 'Cocktail bar',
  Restaurante: 'Restaurant',
  Milonga: 'Tango',
  'Música en vivo': 'Live music',
  Experiencia: 'Experience',
  'Parque temático': 'Theme park',
  Parrilla: 'Steakhouse',
  Bodegón: 'Bodegón',
  Pizzería: 'Pizzeria',
  Heladería: 'Ice cream',
  'Café de especialidad': 'Specialty coffee',
  Terraza: 'Rooftop',
  Cervecería: 'Craft beer',
  'Stand-up': 'Stand-up comedy',
  Teatro: 'Theater',
  Peña: 'Folk music',
  Boliche: 'Nightclub',
  Juegos: 'Games',
  'Deporte y aventura': 'Sport and adventure',
  Clases: 'Classes',
};

export const EN_PLACES: Record<string, EnPlace & { section: EnSection }> = {
  'plaza-de-mayo': {
    section: 'Sights and walks',
    why: 'The historic heart of the country: the Cabildo, the Cathedral and the Casa Rosada around one square.',
    about:
      'The founding square of Buenos Aires and the stage of its political history. Around it stand the Casa Rosada, the Cabildo, the Metropolitan Cathedral and the start of Avenida de Mayo, so a single walk covers four centuries.',
    tip: 'Walk on along Avenida de Mayo to the Congress: Café Tortoni and Palacio Barolo are on the way.',
  },
  'teatro-colon': {
    section: 'Sights and walks',
    why: 'One of the world’s great opera houses. Besides the performances, it offers guided tours.',
    about:
      'One of the most important opera houses in the world, famous for its acoustics and its horseshoe-shaped hall. Besides opera, ballet and concerts, it runs guided tours of the hall, the salons and the history of the building.',
    tip: 'If you can’t get tickets for a show, the guided tour is the best way to see it inside; book ahead on the official website.',
  },
  'palacio-barolo': {
    section: 'Sights and walks',
    why: 'A building inspired by Dante’s Divine Comedy, with guided tours and a view over Avenida de Mayo from the top.',
    about:
      'An early 20th-century building inspired by the Divine Comedy, with a lighthouse in its dome. Guided tours climb to the top, where you can see Avenida de Mayo, the Congress and much of the city.',
    tip: 'Sunset and night tours are the most beautiful for the view; check days and tour types on the official website.',
  },
  'manzana-de-las-luces': {
    section: 'Sights and walks',
    why: 'A block of colonial buildings with historic tunnels and guided tours.',
    about:
      'A group of colonial buildings in Monserrat that includes the Church of San Ignacio, the oldest in the city, and the Colegio Nacional de Buenos Aires. Guided tours include historic tunnels that run under the neighborhood.',
    tip: 'It pairs well with Plaza de Mayo and with San Telmo, which starts a few blocks away.',
  },
  'puerto-madero': {
    section: 'Sights and walks',
    why: 'A waterfront walk among restored brick docks, best at sunset.',
    about:
      'The old port, with its docks and restored brick warehouses, is now a pedestrian promenade by the water. The Puente de la Mujer, by Santiago Calatrava, is the classic photo, and the area connects on foot with the Ecological Reserve.',
    tip: 'Go at sunset: the sun sets over the docks, and then you can carry on to the Costanera Sur.',
  },
  'cementerio-recoleta': {
    section: 'Sights and walks',
    why: 'A city of mausoleums and sculptures, where Eva Perón is buried.',
    about:
      'One of the most famous cemeteries in the world: a city of mausoleums, sculptures and 19th and 20th-century architecture. Eva Perón, presidents and historic figures of the country rest here.',
    tip: 'Ask for or download a map at the entrance: without one, the best-known tombs are hard to find.',
  },
  floralis: {
    section: 'Sights and walks',
    why: 'The giant metal flower in Plaza de las Naciones Unidas, with a park around it.',
    about:
      'A giant steel flower designed by Eduardo Catalano in Plaza de las Naciones Unidas, in Recoleta. It was designed to open by day and close at night, and it is one of the city’s most recognizable images.',
    tip: 'The light is best for photos at sunset; there is park around it to sit down.',
  },
  'palermo-soho': {
    section: 'Sights and walks',
    why: 'Cobbled streets with design shops, bars and murals to wander around.',
    about:
      'The area around Plaza Serrano, in Palermo, is the center of design, bars and nightlife in Buenos Aires. Cobbled streets, low houses, murals and independent design shops are best explored on foot, without a plan.',
    tip: 'By day it’s for walking and window shopping; at night, for going out. On weekends there are design fairs in the square.',
  },
  caminito: {
    section: 'Sights and walks',
    why: 'The lane of colorful tin houses with tango in the street: the La Boca classic.',
    about:
      'The lane of painted tin houses in La Boca is one of the postcards of Buenos Aires. There is street tango, artists, fileteado (the city’s traditional sign painting) and the memory of the port and of the painter Benito Quinquela Martín, who pushed for its creation.',
    tip: 'Visit during the day and stay within the Caminito, Vuelta de Rocha and Fundación Proa circuit.',
  },
  'feria-san-telmo': {
    section: 'Sights and walks',
    why: 'On Sundays: antiques, crafts and music all along Defensa street.',
    about:
      'On Sundays, Defensa street and Plaza Dorrego fill up with antique and craft stalls, musicians and tango dancers. It is the classic Sunday outing in the oldest part of the city.',
    tip: 'Arrive early: by mid-afternoon it gets crowded. Finish at Parque Lezama or the San Telmo Market.',
  },
  'mercado-san-telmo': {
    section: 'Sights and walks',
    why: 'A late 19th-century iron market with food stalls and antiques.',
    about:
      'A market with a late 19th-century iron structure, where old-time greengrocers and antique dealers share the space with places to eat and drink. It is a key stop on any walk around San Telmo.',
    tip: 'It’s ideal for lunch in the middle of a San Telmo walk, especially on a Sunday fair day.',
  },
  'mercado-de-pulgas': {
    section: 'Sights and walks',
    why: 'A huge shed full of antique furniture, odd objects and things to rummage through.',
    about:
      'A large shed in Colegiales full of antique furniture, lamps, odd objects and vintage decor. It’s the place to rummage slowly and find something you won’t see anywhere else.',
    tip: 'Take your time and ask: many stalls keep more things in storage than they show.',
  },
  'feria-mataderos': {
    section: 'Sights and walks',
    why: 'A gaucho fair with regional food, crafts and folk music in the street. It only runs on some days: check first.',
    about:
      'A traditional fair in Mataderos with crafts, regional food, folk music and, sometimes, gaucho horse-riding skills. It shows the most traditional side of the city without leaving it.',
    tip: 'It depends on the season and the day: check before you go. Go hungry for empanadas and locro (a hearty stew).',
  },
  'reserva-costanera-sur': {
    section: 'Parks',
    why: 'Trails among lagoons and grassland by the river, a few blocks from the skyscrapers. Free.',
    about:
      'A nature reserve by the Río de la Plata, a few blocks from the Puerto Madero skyscrapers. It has trails among lagoons and grassland, hundreds of bird species, and it is one of the best places in the city to walk or cycle.',
    tip: 'Bring water, a hat and sunscreen: there is little shade. Birds are easier to see early in the day.',
  },
  rosedal: {
    section: 'Parks',
    why: 'Lakes, boats, thousands of roses and the city’s biggest park for an afternoon outdoors.',
    about:
      'The Rosedal gathers thousands of rose bushes by the lake of the Bosques de Palermo, the city’s largest green space. Around it there are lakes, bridges, the Poets’ Garden and plenty of room to walk, run or have a picnic.',
    tip: 'Roses are at their best in spring (October and November); weekends get crowded, so go early.',
  },
  'jardin-japones': {
    section: 'Parks',
    why: 'Koi ponds, bridges and a calm walk in the middle of Palermo’s parks.',
    about:
      'One of the largest Japanese gardens outside Japan, in the middle of the Bosques de Palermo. It has a koi pond, bridges, waterfalls and oriental plants, and it often hosts cultural activities.',
    tip: 'It’s a quiet plan that works very well with small children and as a break between the Rosedal and MALBA.',
  },
  'jardin-botanico': {
    section: 'Parks',
    why: 'Thousands of plant species, greenhouses and shady paths.',
    about:
      'The Carlos Thays Botanical Garden gathers thousands of plant species from around the world, sculptures and historic greenhouses in the middle of Palermo. It is a cool, quiet place to walk in the shade.',
    tip: 'A good stop on a hot day; the iron and glass greenhouses are among the most photogenic spots.',
  },
  'parque-lezama': {
    section: 'Parks',
    why: 'A historic park on a hillside, next to the National History Museum.',
    about:
      'A historic park on a slope at the edge of San Telmo and La Boca, with huge trees, sculptures and the National History Museum. According to tradition, the city was first founded in this area.',
    tip: 'It’s the perfect end to a Sunday at the San Telmo fair.',
  },
  'bellas-artes': {
    section: 'Museums',
    why: 'The country’s great art collection, from European masters to Argentine art.',
    about:
      'The National Museum of Fine Arts holds the most important art collection in the country, from European masters such as Goya, Rembrandt, Monet and Van Gogh to the great Argentine artists. It is in Recoleta, across from Plaza Francia.',
    tip: 'The permanent collection is huge: pick two or three rooms before you go in so you don’t get tired.',
  },
  malba: {
    section: 'Museums',
    why: 'Modern and contemporary Latin American art, with its own cinema.',
    about:
      'The Museum of Latin American Art of Buenos Aires holds one of the most important collections of modern and contemporary art in the region, with works by Frida Kahlo, Diego Rivera, Xul Solar and Antonio Berni. It has temporary exhibitions and its own cinema.',
    tip: 'Combine it with the Bosques de Palermo and the Japanese Garden, a few blocks away.',
  },
  proa: {
    section: 'Museums',
    why: 'Contemporary art across from Vuelta de Rocha, with a terrace overlooking the Riachuelo.',
    about:
      'Fundación Proa is a contemporary art center across from Vuelta de Rocha, in La Boca, with international exhibitions and a specialized bookshop. Its terrace overlooks the Riachuelo river.',
    tip: 'Combine it with Caminito: they are a few meters apart, and it balances the touristy part with first-class art.',
  },
  quinquela: {
    section: 'Museums',
    why: 'The home of the painter of La Boca’s port, with terraces full of sculptures.',
    about:
      'The museum is in the house and studio of the painter Benito Quinquela Martín, who portrayed the port of La Boca. Besides his work, it has terraces with sculptures and a unique view of the neighborhood.',
    tip: 'Go up to the terraces: the view of the port explains Quinquela’s painting better than any sign.',
  },
  'museo-pasion-boquense': {
    section: 'Museums',
    why: 'The Boca Juniors stadium and the club museum, for football fans.',
    about:
      'La Bombonera is the stadium of Boca Juniors, one of the most famous in the world for its shape and its atmosphere. The club museum tells its story and usually includes stadium tours.',
    tip: 'On match days the area changes completely: for the visit, pick a day without football and check the official website.',
  },
  'estadio-monumental-river': {
    section: 'Museums',
    why: 'River Plate’s stadium, the largest in South America, with the club museum and a tour that ends on the pitch.',
    about:
      'El Monumental has been River Plate’s home since 1938 and, after its latest renovation, is the largest stadium in South America; the 1978 World Cup final was played here. The River Museum covers about 3,500 square meters of club history, trophies, historic shirts and an immersive cinema, and the guided stadium tour ends with a walk onto the pitch through the tunnel.',
    tip: 'Pick a day without a match or concert, when the stadium tour can change.',
  },
  'cafe-tortoni': {
    section: 'Historic cafés',
    why: 'The city’s most famous historic café, on Avenida de Mayo.',
    about:
      'The most famous historic café in Buenos Aires, open since the 19th century on Avenida de Mayo. Its rooms with stained glass and wood paneling were a meeting place for writers and artists, and it still has tango shows.',
    tip: 'There is often a line at the door; mid-morning or mid-afternoon on a weekday you wait less.',
  },
  'la-biela': {
    section: 'Historic cafés',
    why: 'Recoleta’s classic café, across from the Pilar church, a favorite of Borges and Bioy Casares.',
    about:
      'The most traditional café in Recoleta, across from the Basílica del Pilar and steps from the Cemetery. It was a meeting place for writers such as Borges and Bioy Casares and for racing drivers, and its walls keep photos of that history.',
    tip: 'In good weather, the sidewalk tables under the huge rubber tree are the best seat after visiting the cemetery.',
  },
  'las-violetas': {
    section: 'Historic cafés',
    why: 'A century-old tea house in Almagro, famous for its afternoon tea, stained glass and grand hall.',
    about:
      'An early 20th-century confitería (café and pastry shop) on the corner of Rivadavia and Medrano, declared a Bar Notable by the city. Its stained glass, chandeliers and huge hall make it the classic place for a porteño afternoon tea with medialunas and pastries.',
    tip: 'Afternoon tea is the best time; on weekend afternoons there may be a wait.',
  },
  'cafe-de-los-angelitos': {
    section: 'Historic cafés',
    why: 'A historic café linked to Carlos Gardel, with tango shows.',
    about:
      'A historic café on the corner of Rivadavia and Rincón, born in the late 19th century and associated with Carlos Gardel, who had his own table. Today it combines the classic café with tango shows in a restored hall.',
    tip: 'If you want to see the tango show, book ahead on the official website; for a coffee, just drop in.',
  },
  'bar-el-federal': {
    section: 'Historic cafés',
    why: 'A historic San Telmo bar in a 19th-century building, with a carved wooden counter and hearty food.',
    about:
      'A Bar Notable in San Telmo, in a 19th-century corner building with a carved wooden counter and the feel of an old general store. It serves classic bodegón food and is a perfect stop in the middle of a walk around the neighborhood.',
    tip: 'Combine it with the Sunday fair on Defensa street or with the San Telmo Market.',
  },
  'don-julio': {
    section: 'Where to eat',
    why: 'The most acclaimed steakhouse in Buenos Aires, with a Michelin star and a place on the World’s 50 Best list.',
    about:
      'The most acclaimed parrilla in Buenos Aires, on a Palermo corner, with a Michelin star and a place on the World’s 50 Best Restaurants list. It works with breed beef aged in house and has a very wide cellar of Argentine wines.',
    tip: 'Book well in advance on the official website; if you can’t get a table, El Preferido de Palermo belongs to the same owners.',
  },
  'la-cabrera': {
    section: 'Where to eat',
    why: 'The Palermo steakhouse loved by celebrities and visitors: generous cuts and a table full of side dishes.',
    about:
      'It opened in 2002 on the corner of Cabrera and Thames, led by chef Gastón Riveira, and became one of the best-known steakhouses in Buenos Aires. It’s a treat-yourself plan, with large cuts to share.',
    tip: 'Book, because it is usually full. Start with provoleta (grilled cheese), chorizo and morcilla (blood sausage), then pick a large cut for two.',
  },
  'la-brigada': {
    section: 'Where to eat',
    why: 'The classic San Telmo steakhouse where waiters cut the meat with a spoon, with one of the city’s largest wine cellars.',
    about:
      'It opened in 1992 on Estados Unidos street and became a reference of the porteño parrilla, with a dining room full of football memorabilia. It’s for a long meal: classic cuts, offal and good wine.',
    tip: 'Book, because it is usually full. Order a cut to share and let them cut it at the table with a spoon: it’s part of the show.',
  },
  guerrin: {
    section: 'Where to eat',
    why: 'The most famous pizzeria on Avenida Corrientes, open since 1932: a slice of deep-pan mozzarella pizza eaten standing up.',
    about:
      'A temple of Buenos Aires pizza with a single location, across from the theaters of Corrientes. You eat standing at the counter or sitting in the dining room, and it’s a must before or after a show.',
    tip: 'Order a slice of muzzarella or fugazzeta with cheese (an onion and cheese pizza) and eat it standing up, as tradition says. The line moves fast.',
  },
  'el-cuartito': {
    section: 'Where to eat',
    why: 'A classic pizzeria since 1934, with walls covered in football and boxing posters and a famous fugazzeta.',
    about:
      'A Buenos Aires classic still in the same place on Talcahuano street, with shared tables and a counter to eat standing up. Ideal for a quick, tasty meal downtown.',
    tip: 'Order fugazzeta or napolitana and add a slice of fainá (chickpea flatbread) on top. If there’s a line, the counter is the fast lane.',
  },
  cadore: {
    section: 'Where to eat',
    why: 'An artisan ice cream shop from 1957 on Corrientes, famous for its dulce de leche.',
    about:
      'It was founded by Silvestre Olivotti, from a family that had made artisan ice cream in northern Italy since 1881. It has more than 40 flavors and is a classic way to end a theater night on Corrientes.',
    tip: 'Order dulce de leche, the house specialty. Combine it with pizza on Corrientes and a theater show.',
  },
  'floreria-atlantico': {
    section: 'Bars, jazz and tango',
    why: 'A cocktail bar hidden under a flower shop, among the best bars in Latin America.',
    about:
      'A cocktail bar hidden under a flower shop in Retiro: you walk in through the florist and go down to a bar themed on the port and immigration. It appears among the best bars in Latin America and the world on The World’s 50 Best Bars list.',
    tip: 'It’s very popular: go early or book, and check opening days on the official website.',
  },
  'tres-monos': {
    section: 'Bars, jazz and tango',
    why: 'A Palermo corner bar ranked among the world’s best, with cocktails made from Argentine spirits and ingredients.',
    about:
      'A small, lively bar, the kind where the bartender chats with you and the music is loud. It ranked 21st on The World’s 50 Best Bars 2026 and focuses on local spirits and flavors. Ideal for first-class Buenos Aires cocktails without the fuss.',
    tip: 'Arrive early or go on a weekday: it fills up fast. Ask the bartender for something with Argentine spirits and combine it with a round of Palermo Soho bars.',
  },
  thelonious: {
    section: 'Bars, jazz and tango',
    why: 'A Palermo jazz club with shows almost every night and great acoustics.',
    about:
      'A jazz club in Palermo with the feel of an elegant old bar, known for its acoustics and for having shows almost every night. It’s the place to hear jazz up close, with the table a few meters from the musicians.',
    tip: 'Check the week’s program and book a table: weekend shows fill up.',
  },
  'bebop-club': {
    section: 'Bars, jazz and tango',
    why: 'A basement jazz club in Palermo with shows every day, a grand piano and a wine list worthy of the music.',
    about:
      'Run by sommelier Aldo Graziani, it is one of the most active jazz clubs in the city, with shows every night. Besides jazz there are big bands, soul, blues and tributes. For a night of good music and good wine, as a couple or with friends.',
    tip: 'Check the program and buy tickets ahead: several shows sell out. Big band nights are a great first visit.',
  },
  'la-viruta': {
    section: 'Bars, jazz and tango',
    why: 'A Palermo milonga with beginner classes before the dancing, until late at night.',
    about:
      'A tango club in Palermo with beginner classes before each milonga (tango dance night) and dancing until late. It mixes locals and visitors and adds nights of other rhythms, such as salsa and rock and roll.',
    tip: 'The beginner class is the best way in if you want to try dancing tango for the first time.',
  },
  'salon-canning': {
    section: 'Bars, jazz and tango',
    why: 'One of the city’s most famous milongas, where locals and visitors dance.',
    about:
      'One of the most famous milongas in Buenos Aires, in Palermo, with a large dance floor and dancers of every level. It’s a good place to see real tango danced socially, not just as a show.',
    tip: 'Nights change depending on the organizer: check the week’s program before you go.',
  },
  'pulperia-argentina': {
    section: 'Bars, jazz and tango',
    why: 'A colonial house in San Telmo turned into a pulpería, with folk music nights and traditional Argentine food.',
    about:
      'It is housed in a colonial home with an original wall from 1714 on Defensa street. It serves traditional criollo food, offers guided tours of the patios and the old well, and has folk music nights and live music on weekends.',
    tip: 'Go on Friday or Saturday night for the peña (folk music night) and, if you can, take the house tour first.',
  },
  tigre: {
    section: 'Day trips',
    why: 'Rivers and islands an hour by train from Retiro: boats, the Puerto de Frutos market and riverside clubs.',
    about:
      'The Paraná Delta, in Tigre, is a maze of islands and channels less than an hour from the city. You explore it on the river buses or on boat tours, and on the shore there are the Puerto de Frutos market and museums.',
    tip: 'For a first trip, the river bus (lancha colectiva) shows how people live on the islands; check times and departures on site.',
  },
  colonia: {
    section: 'Day trips',
    why: 'A colonial old town across the river, a ferry ride away. Bring your passport.',
    about:
      'Colonia del Sacramento, in Uruguay, is a day trip from Buenos Aires across the Río de la Plata by ferry. Its historic quarter, a UNESCO World Heritage Site, has cobbled streets, a lighthouse and colonial houses.',
    tip: 'Bring your passport or ID: it’s an international trip. Check the entry requirements before you travel.',
  },
};

/** Only facts read on the official site on the check date; no prices or hours (they change). */
export const EN_PLACE_EXTRA: Record<string, EnPlaceExtra> = {
  'teatro-colon': {
    answer:
      'Yes. The Teatro Colón sells guided tours as their own ticket, so you do not need a show ticket. The official site describes a 50-minute route through the main hall, the foyer, the Bust Gallery and the Golden Hall, in Spanish, English or Portuguese. Buy at the box office (Tucumán 1171) or on the website.',
    faq: [
      {
        q: 'Can I visit the Teatro Colón without seeing a show?',
        a: 'Yes. The theater offers guided tours as their own ticket, so you do not need a performance ticket. Buy the tour at the box office (Tucumán 1171) or on the official website.',
      },
      {
        q: 'What does the guided tour include, and how long does it take?',
        a: 'The official site describes a tour of about 50 minutes through the main hall, the foyer, the Bust Gallery and the Golden Hall, with details on the architecture, stairways, sculptures and stained glass. It says the route may change because of events, performances or rehearsals, and that the route is suitable for people with reduced mobility.',
      },
      {
        q: 'Are there guided tours in English?',
        a: 'Yes. The official site lists tours in Spanish, English and Portuguese, with a different set of departure times for each language. Check the current times on the official guided tours page before you go.',
      },
      {
        q: 'How do I get tickets for the Teatro Colón?',
        a: 'For a guided tour, buy at the theater’s box office (Tucumán 1171) or on the official website. For an opera, ballet or concert, see the programming on the official site, which links to each performance. We do not list prices or hours here: they change, so check the official site.',
      },
      {
        q: 'Is the Teatro Colón open on holidays?',
        a: 'The official guided tours and ticket office pages say they do not operate on May 1, December 24, 25 and 31, and January 1. Confirm on the official site before planning a visit around any holiday.',
      },
    ],
    links: [
      { to: '/en/places/plaza-de-mayo', label: 'Plaza de Mayo, the historic square of the country' },
      { to: '/en/places/palacio-barolo', label: 'Palacio Barolo, with guided tours and a view from the top' },
      { to: '/en/places/cafe-tortoni', label: 'Café Tortoni, the classic historic café' },
      { to: '/blog/what-to-do-in-buenos-aires-when-it-rains', label: 'Guide: what to do in Buenos Aires when it rains' },
      { to: '/blog/tango-in-buenos-aires', label: 'Guide: tango in Buenos Aires' },
      { to: '/blog/3-days-in-buenos-aires', label: 'Guide: 3 days in Buenos Aires' },
    ],
    source: { name: 'Teatro Colón: guided tours (official site)', url: 'https://teatrocolon.org.ar/guided-tours/', checked: 'December 11, 2026' },
  },
};

export const EN_PLACE_IDS = Object.keys(EN_PLACES);
