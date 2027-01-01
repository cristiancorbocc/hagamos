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
export const EN_SECTIONS = ['Sights and walks', 'Parks', 'Museums', 'Theaters', 'Historic cafés', 'Where to eat', 'Bars, jazz and tango', 'Day trips'] as const;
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
  'nueva-pompeya': {
    section: 'Sights and walks',
    why: 'The neighborhood the poet Homero Manzi called the tango barrio, with a neo-Gothic sanctuary and the Alsina Bridge.',
    about:
      'The poet Homero Manzi called Nueva Pompeya a tango barrio, and the City presents it as the most tango-minded in Buenos Aires. Its icon is the neo-Gothic sanctuary of Nuestra Señora de Pompeya, at Esquiú and Sáenz, and another of its symbols is the Alsina Bridge over the Riachuelo.',
    tip: 'Listen to the tango “Sur”, by Homero Manzi, before you go: the neighborhood feels different on foot. The sanctuary can be visited freely during its opening hours.',
  },
  'hipodromo-argentino-de-palermo': {
    section: 'Sights and walks',
    why: 'The historic Palermo racetrack, which turned 150 in 2026, for a classic day of horse racing.',
    about:
      'The Hipódromo Argentino de Palermo turned 150 in 2026. For the anniversary there were open days with live music, activities for children and food stalls during the Gran Premio República Argentina on May 1, with the grandstands full. It is a city classic for watching horse races up close.',
    tip: 'Check the race calendar before you go and wear comfortable clothes for the grandstands; confirm the days and hours at the source.',
  },
  'la-estancia-asador-criollo': {
    section: 'Where to eat',
    why: 'A 1962 criollo grill on Lavalle with lamb and suckling pig turning on the spit; an Iconic Restaurant of the City.',
    about:
      'A criollo grill on Calle Lavalle, steps from the Obelisco, opened in November 1962 by Spanish immigrants. In the window you can see the lamb and the suckling pig turning on the criollo spit and, on the other side, the grill with short ribs, flank steak and offal. The City recognized it as an Iconic Restaurant.',
    tip: 'It is on the pedestrian street Lavalle, a good place for grilled meat before or after a show downtown. Confirm days and hours at the source.',
  },
  'fogon-asado': {
    section: 'Where to eat',
    why: 'A Palermo Soho grill that serves asado as a tasting menu with wine pairing; recommended by the 2026 Michelin Guide.',
    about:
      'A grill in Palermo Soho that turns Argentine asado into a tasting menu, with a sommelier pairing each course. The Michelin Guide included it among the recommended restaurants in its 2026 Buenos Aires edition.',
    tip: 'It is a tasting menu: book ahead and mention any dietary restrictions; confirm days, hours and the current menu at the source before you go.',
  },
  'marco-museo-arte-contemporaneo-la-boca': {
    section: 'Museums',
    why: 'A contemporary art museum in a protected 1913 art nouveau building in La Boca, with about 800 works.',
    about:
      'Founded in 2014 by the Fundación Tres Pinos, MARCO brings together about 800 works of contemporary art in two exhibition rooms of 700 m² in total. The building is a protected 1913 construction in art nouveau style with art deco elements, on Avenida Almirante Brown, in La Boca.',
    tip: 'Combine it with Fundación Proa and the Vuelta de Rocha in the same afternoon. Confirm days and hours at the source.',
  },
  'teatro-colon': {
    section: 'Theaters',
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
  'gran-rex': {
    section: 'Theaters',
    why: 'A 1937 rationalist landmark on Corrientes: the hall for the big musical shows, with more than three thousand seats.',
    about:
      'A classic of Argentine rationalist architecture, designed by Alberto Prebisch, the same architect as the Obelisk. Its large glass facade lets you see the lobby from the sidewalk, and the asymmetrical hall hosts the biggest names in the country and the world.',
    tip: 'Check the official listings before you go: there is almost always a big show. Arrive early to photograph the lit-up facade.',
  },
  'teatro-opera': {
    section: 'Theaters',
    why: 'An art deco hall from 1936 on Corrientes, a listed landmark, with big musicals and concerts in a huge auditorium.',
    about:
      'A Corrientes classic with roots in 1872, when it was the first theater in Buenos Aires lit by gas. The current building dates from 1936, with an art deco facade inspired by the Rex in Paris, and since the late 1990s it has hosted big musicals and concerts.',
    tip: 'Pair it with a pizza on the same block before the show: Corrientes is best explored on foot.',
  },
  'teatro-el-nacional': {
    section: 'Theaters',
    why: 'A Corrientes hall opened in 1906, reopened in 2000 and now one of the most modern in the country.',
    about:
      'Opened by Jerónimo Podestá in 1906, it hosted Gardel and Tita Merello. After a fire in 1982 and almost two decades in ruins, it reopened in 2000 with state-of-the-art technology and is one of the strong halls of the commercial theater circuit.',
    tip: 'A good starting point for an evening on Corrientes: a show, a standing-up slice of pizza and a coffee afterwards.',
  },
  'teatro-astros': {
    section: 'Theaters',
    why: 'A Corrientes hall opened in 1973 that went from revues to rock and now offers theater, music and dance.',
    about:
      'More than fifty years of history on the avenue: it was the revue hall of the Sofovich family, a stage for 1980s rock and, after a full renovation, it now programs theater, music, dance and film.',
    tip: 'Its listings change often: check the official website and choose among plays, music shows or dance.',
  },
  'teatro-lola-membrives': {
    section: 'Theaters',
    why: 'A traditional Corrientes hall opened in 1914, with a Neo-Renaissance facade and a horseshoe-shaped auditorium.',
    about:
      'One of the most emblematic theaters on the avenue, with an Italianate facade, period stained glass and a horseshoe-shaped hall with an illuminated dome. Tita Merello, Libertad Lamarque and Mirtha Legrand have performed on its stage, and today it usually stages comedies and musicals.',
    tip: 'Stop to look at the marble lobby and the chandeliers: it is worth it even if you arrive just before the show.',
  },
  'multiteatro': {
    section: 'Theaters',
    why: 'A four-hall complex on Corrientes in a 1914 building, with several plays running at once.',
    about:
      'A modern complex with four halls in the historic building of the old Teatro Smart, where Gardel and García Lorca shared an evening in 1933. It reopened in 2001 with new technology and usually has several plays on at the same time.',
    tip: 'With four halls, see which plays are on the same day and choose by the genre you want.',
  },
  'teatro-metropolitan': {
    section: 'Theaters',
    why: 'An art deco gem from 1937 on Corrientes, with two halls and a stepped staircase.',
    about:
      'It opened in 1937 as a movie theater and stage on the land freed up when the avenue was widened. It has two halls, a marble-clad lobby and stepped art deco architecture, restored in 2012. It usually programs big, high-impact productions.',
    tip: 'Look at the ceiling and the marble lobby as you walk in: it is one of the prettiest halls on Corrientes for photos.',
  },
  'teatro-apolo': {
    section: 'Theaters',
    why: 'A century-old Corrientes hall, opened in 1892 and saved from demolition by a law that protects theaters.',
    about:
      'It has more than 130 years of history and an anecdote that changed the city: in 1958 it was about to be demolished, and the protest of the theater world ended in the law that protects the halls. Restored in 2008, it keeps its original wooden floor.',
    tip: 'It is one of the oldest halls still in use: take a moment to look at the room and its history before the show.',
  },
  'teatro-broadway': {
    section: 'Theaters',
    why: 'An almost century-old Corrientes hall, opened in 1930 as a movie theater and stage, now home to revues and shows.',
    about:
      'It opened in 1930, designed by the Hungarian architect Jorge Kálnay, and Carlos Gardel performed on its stage in 1931. Its upper floors are now a hotel, and the hall keeps large stained-glass windows and a column-free balcony, an engineering feat of the time.',
    tip: 'Check the official website to see what is on: it usually programs revues and large-format shows.',
  },
  'teatro-presidente-alvear': {
    section: 'Theaters',
    why: 'A public hall on Corrientes, opened in 1942 and reopened in 2023 after a full restoration.',
    about:
      'It belongs to the Complejo Teatral de Buenos Aires and opened in 1942. Tita Merello, Troilo and Goyeneche performed on its stage. It reopened in July 2023 after renovating the facade, dressing rooms and stage machinery, and recovered the spirit of the original hall.',
    tip: 'As part of the official circuit, check the Complejo Teatral de Buenos Aires programming to choose a show.',
  },
  'teatro-astral': {
    section: 'Theaters',
    why: 'A Corrientes icon since 1927, with an art deco facade and a stage that hosted Gardel and Spinetta’s rock.',
    about:
      'One of the architectural jewels of the avenue, founded in 1927 by the Méndez family, with an art deco facade by Alberto Bourdon and an unusual sliding roof. Gardel, Tita Merello and Susana Giménez performed on its stage, and so did 1970s rock.',
    tip: 'Ideal for a full evening out: a show at the Astral and pizza or a coffee around the Obelisk.',
  },
  'teatro-general-san-martin': {
    section: 'Theaters',
    why: 'The big public complex on Corrientes, with three halls and a cinema, a few blocks from the Obelisk.',
    about:
      'One of the most important cultural spaces in the city, opened in 1960. It has three halls (Martín Coronado, Casacuberta and Cunill Cabanellas), an art cinema, a photo gallery and a documentation center for theater and dance. It is part of the Complejo Teatral de Buenos Aires.',
    tip: 'Also look at the Centro Cultural San Martín, which shares the building and has exhibitions and activities.',
  },
  'teatro-politeama': {
    section: 'Theaters',
    why: 'A new hall on Corrientes that returned in 2022 to the site of the historic 1879 Politeama.',
    about:
      'The first Politeama opened in 1879 and was demolished in 1958. More than six decades later, and thanks to Juan José Campanella, the site has a hall again, modern and with cutting-edge technology, staging plays, musicals and concerts.',
    tip: 'It has an entrance on Paraná as well as on Corrientes: check which to use for your show and avoid the lines.',
  },
  'teatro-avenida': {
    section: 'Theaters',
    why: 'A 1908 hall on Avenida de Mayo, a site of cultural interest, now devoted mostly to opera and classical music.',
    about:
      'An icon of Avenida de Mayo, opened in 1908 and the historic home of Spanish zarzuela and flamenco companies. The Casa de Bernarda Alba premiered here in 1945. Its horseshoe-shaped hall improves the acoustics, and since the late 1990s it has focused mainly on opera.',
    tip: 'Combine it with a stroll along Avenida de Mayo: Café Tortoni and Palacio Barolo are on the way.',
  },
  'teatro-maipo': {
    section: 'Theaters',
    why: 'The “cathedral of the revue”: a hall on Esmeralda opened in 1908, with Italian architecture and art deco details.',
    about:
      'One of the most emblematic halls in the city, opened in 1908 as the Scala and renamed Maipo in 1922. It combines Italian-style boxes and stalls with art deco details and keeps an intimate, popular feel. It was fully restored in 1994.',
    tip: 'It sits on Esmeralda, steps from Corrientes: ideal for adding a show to a walk through the center.',
  },
  'teatro-nacional-cervantes': {
    section: 'Theaters',
    why: 'A national theater from 1921 whose facade evokes the University of Alcalá de Henares, a historic monument with guided tours.',
    about:
      'One of the main theaters in the country, opened in 1921 with María Guerrero. Its Plateresque facade evokes the University of Alcalá de Henares and it is a National Historic Monument. Besides performances, it has a museum, an archive, a library and guided tours led by actors.',
    tip: 'If you like history, add the guided tour: it is told by actors who play the Guerrero family.',
  },
  planetario: {
    section: 'Museums',
    why: 'A spaceship-shaped planetarium in Palermo, with dome shows about the sky and the universe.',
    about:
      'The Galileo Galilei Planetarium, in a building shaped like a spaceship, is a Palermo landmark. It has dome shows about the sky and the universe, exhibitions and activities for adults and kids.',
    tip: 'Shows often sell out on weekends: get tickets in advance on the official site.',
  },
  'museo-evita': {
    section: 'Museums',
    why: 'The life of Eva Perón told through dresses, photos and personal objects, in a mansion in Palermo.',
    about:
      'A museum about the life of Eva Duarte de Perón, in an early 20th-century townhouse. It follows her childhood, her acting career and her public years with dresses, documents and personal objects. It is for anyone curious about Argentine history, visitors included.',
    tip: 'Combine it with the Botanical Garden or the Museo de Arte Popular, a few blocks away.',
  },
  'usina-del-arte': {
    section: 'Sights and walks',
    why: 'A former power plant in La Boca turned into a cultural center, with concerts and shows, many of them free.',
    about:
      'A former electric power plant in La Boca turned into a cultural center, with a symphonic concert hall known for its acoustics. It has concerts, exhibitions and activities for kids, often free.',
    tip: 'For free concerts, tickets are usually handed out beforehand: check the schedule and conditions on the official site.',
  },
  'centro-cultural-recoleta': {
    section: 'Sights and walks',
    why: 'Exhibitions, music and workshops in a former convent next to the Recoleta Cemetery.',
    about:
      'A cultural center in a former convent next to the Recoleta Cemetery, with exhibitions, music, workshops and activities for young people. Its patios and terraces are also a good place to take a break.',
    tip: 'Many of its activities are free: check the week’s schedule before you go.',
  },
  'el-viejo-almacen': {
    section: 'Bars, jazz and tango',
    why: 'A historic San Telmo tango house in a building from 1769, with a dinner show.',
    about:
      'One of the most traditional tango houses in San Telmo, at Independencia 303. The building was a general store in 1769 and in 1969 Edmundo Rivero turned it into a temple of tango. The Buenos Aires City tourism site describes it as a dinner show with Argentine and international food and about two hours of performance.',
    tip: 'If you have time, add a walk around San Telmo before the show; confirm times at the source.',
  },
  'coleccion-fortabat': {
    section: 'Museums',
    why: 'Argentine art by big names and rotating shows, in a glass building on the Puerto Madero docks.',
    about:
      'The museum that holds the collection of Amalia Lacroze de Fortabat, with works by major Argentine artists such as Berni or Xul Solar and international pieces, plus temporary shows. The building, on a Puerto Madero dock, has wide, bright galleries.',
    tip: 'On your way out, walk along the docks to the Women’s Bridge, especially at sunset.',
  },
  'museo-moderno': {
    section: 'Museums',
    why: 'Argentine and contemporary art in an old brick factory in San Telmo, with shows that change.',
    about:
      'One of the most important modern and contemporary art museums in the country, in a former industrial building. It has a huge collection and several shows at once, and in 2026 it turned 70. A good pick for an art afternoon in San Telmo.',
    tip: 'Pair it with the MACBA next door and finish in the bars and antique shops of San Telmo.',
  },
  'museo-xul-solar': {
    section: 'Museums',
    why: 'The house of painter Xul Solar, with his paintings, objects and inventions, in a building as unusual as his work.',
    about:
      'The museum is in the house where Xul Solar lived, a painter and friend of Borges, with an interior of levels and staircases made for his work. It shows paintings, objects and inventions. Great for anyone curious about Argentine art.',
    tip: 'Take the guided visit: without it you miss the wordplay and invented languages hidden in each painting.',
  },
  'museo-arte-decorativo': {
    section: 'Museums',
    why: 'A French-style palace on Libertador avenue, with period rooms, silverware, porcelain and original furniture.',
    about:
      'The museum is housed in the Errázuriz Palace, an early 20th-century residence with rooms decorated in different European styles. It shows decorative art, painting and period objects, and adds shows that mix art, design and crafts.',
    tip: 'It is a few blocks from the Museo de Arte Popular José Hernández: you can see both in one afternoon.',
  },
  'museo-historico-nacional': {
    section: 'Museums',
    why: 'Argentine history in objects, paintings and documents, in the old Lezama family mansion.',
    about:
      'The most important history museum in the country, in the former Lezama family mansion. It gathers objects, paintings and documents from colonial times to the 20th century. During school holidays it adds workshops and games for kids.',
    tip: 'Combine it with a walk through Parque Lezama and the blue-domed Russian Orthodox church nearby.',
  },
  'ateneo-grand-splendid': {
    section: 'Sights and walks',
    why: 'A 1919 theater turned bookshop, with boxes, a painted dome and books everywhere. Worth seeing even if you do not buy a thing.',
    about:
      'A former theater and cinema converted into a bookshop that keeps its auditorium, stage curtain, boxes and painted dome. It is often named among the most beautiful bookshops in the world and you can wander through it freely. Since 2026 it also offers a separate tour with a ticket on the third floor.',
    tip: 'Go up to the boxes for the best photo of the hall, then have a coffee in the café on the stage.',
  },
  'museo-casa-gardel': {
    section: 'Museums',
    why: 'The house where Carlos Gardel lived, in the Abasto neighborhood, among fileteado lettering and tango.',
    about:
      'The house where Carlos Gardel lived with his mother, in the Abasto neighborhood, now a museum. It recreates the rooms of the time and tells the singer’s story through Buenos Aires fileteado art and personal objects.',
    tip: 'Afterwards walk down Pasaje Carlos Gardel to the Abasto corner, where his statue stands.',
  },
  'museo-larreta': {
    section: 'Museums',
    why: 'A mansion with Spanish art and a hidden Andalusian garden, in Belgrano.',
    about:
      'The Enrique Larreta Museum of Spanish Art fills a Belgrano mansion with a collection of Spanish art and objects. Its Andalusian garden, with fountains and paths, is one of the quietest corners of the neighborhood.',
    tip: 'Even if museums are not your thing, the garden alone is worth the visit.',
  },
  ecoparque: {
    section: 'Parks',
    why: 'The old Palermo zoo, now a conservation park with walking routes and activities.',
    about:
      'The former Palermo zoo, transformed into a park devoted to conservation and environmental education, with historic buildings, walking routes and activities for kids. It sits right next to the Japanese Garden and the Rosedal.',
    tip: 'Combine it with the Japanese Garden and the Palermo woods; check opening days on the official website.',
  },
  'museo-de-la-inmigracion': {
    section: 'Museums',
    why: 'In the old Immigrants’ Hotel: the story of the millions who arrived by ship, plus contemporary art.',
    about:
      'It works in the building where newly arrived immigrants were housed at the port, and tells what that journey and arrival were like. It shares the space with a contemporary art center of the Universidad Nacional de Tres de Febrero. A good stop for anyone with immigrant grandparents and for curious visitors.',
    tip: 'If you have immigrant ancestors, bring names and dates: the tour helps you understand where they came from and how they arrived.',
  },
  'cementerio-chacarita': {
    section: 'Sights and walks',
    why: 'The city’s largest cemetery, where Carlos Gardel rests: heritage, sculpture and silence.',
    about:
      'The largest cemetery in the city, where Carlos Gardel and other figures of Argentine culture rest. Its galleries, vaults and sculptures make for a quiet walk through the history of Buenos Aires.',
    tip: 'Gardel’s tomb is the most visited; it is customary to leave a lit cigarette in the hand of his statue.',
  },
  'museo-fernandez-blanco': {
    section: 'Museums',
    why: 'Colonial silver and Hispanic American art in the Palacio Noel, a neocolonial mansion with its own garden.',
    about:
      'A city museum devoted to Hispanic American art, with one of the most important collections of colonial silver. It is housed in the Palacio Noel and has a second site, the Casa Fernández Blanco, in Monserrat. It often programs early-music concerts.',
    tip: 'Check the concert schedule: hearing baroque music in these rooms is an experience of its own.',
  },
  'museo-de-la-casa-rosada': {
    section: 'Museums',
    why: 'A museum on the site of the Fort of Buenos Aires: about 200 years of Argentine history and a Siqueiros mural.',
    about:
      'It stands on the site of the 18th-century Fort of Buenos Aires and the Aduana Taylor, and keeps brick walls from an 1855 building. Its rooms trace some 200 years of Argentine history, from the May Revolution of 1810 to the present. An art section shows the mural “Ejercicio Plástico” by David Alfaro Siqueiros.',
    tip: 'It sits right next to Plaza de Mayo, so it combines easily with the Cabildo and the Cathedral. Confirm days and hours at the source.',
  },
  'museo-ciencias-naturales': {
    section: 'Museums',
    why: 'Dinosaurs, minerals and animals: the natural science museum to visit with kids.',
    about:
      'The Bernardino Rivadavia Argentine Museum of Natural Sciences, facing Parque Centenario, has dinosaur skeletons, fossils, minerals and animals from all over the country. It is one of the favorite plans for families with children.',
    tip: 'Ideal with kids: check the official site for which exhibits and rooms are open before you go.',
  },
  'san-antonio-de-areco': {
    section: 'Day trips',
    why: 'The town of gaucho tradition: pulperías, craftsmen’s workshops and a riverside promenade.',
    about:
      'A town in Buenos Aires province with a historic center of quiet streets, old pulperías (country general stores) and artisans’ workshops. It has the Ricardo Güiraldes Museum, a riverside promenade and estancias that offer a country day out. Buses run from Retiro.',
    tip: 'Step into a craftsmen’s workshop in the center and have lunch at a pulpería; then take a shaded siesta by the river.',
  },
  'la-plata': {
    section: 'Day trips',
    why: 'The city of diagonals, with a huge neo-Gothic cathedral and a major natural science museum.',
    about:
      'The capital of Buenos Aires province, about an hour from the city, is a planned city laid out with diagonal avenues. Its neo-Gothic cathedral and the La Plata Museum, with a large natural science collection, are the must-sees.',
    tip: 'The La Plata Museum is a great outing with kids; confirm opening days before you travel.',
  },
  'parque-memoria': {
    section: 'Parks',
    why: 'A riverside memorial to the victims of state terrorism, with sculptures and a monument bearing thousands of names.',
    about:
      'A memorial space on the river in Núñez, dedicated to the victims of state terrorism. It includes a monument with thousands of names, sculptures chosen in an international competition, an information center and the PAyS room (Presentes Ahora y Siempre).',
    tip: 'A place to walk through slowly and in silence; the view over the river adds to the reflection.',
  },
  'feria-plaza-francia': {
    section: 'Sights and walks',
    why: 'One of the city’s oldest craft fairs, under the trees by Plaza Francia in Recoleta.',
    about:
      'One of the oldest craft fairs in the city, started in 1970 in Plaza Intendente Alvear, next to Plaza Francia. Stalls sell leather, wood, silver and textile crafts, with musicians and people relaxing on the grass. It runs mostly on weekends.',
    tip: 'Combine it with the Recoleta Cemetery and the Centro Cultural Recoleta, both right next door.',
  },
  'barrio-chino': {
    section: 'Sights and walks',
    why: 'A few blocks of Asian groceries, restaurants and street food, marked by an entrance arch.',
    about:
      'A few blocks of Belgrano with Asian grocery stores, restaurants and street food, marked by an entrance arch. It is the place to try different flavors and buy ingredients you will not find elsewhere.',
    tip: 'It gets crowded on weekends: for a calmer visit, go on a weekday.',
  },
  'museo-del-mate': {
    section: 'Museums',
    why: 'Over 10,000 mates and the story of yerba mate, in the old Bazar Inglés building next to the Tortoni.',
    about:
      'It occupies the building of the former Bazar Inglés on Avenida de Mayo, next to Café Tortoni. It gathers more than 10,000 mates, from the 18th and 19th centuries to current designs, with yerba containers, kettles and the commercial and cultural history of yerba mate, from Indigenous peoples and the Jesuit-Guaraní missions to today.',
    tip: 'It is next to the Tortoni and a few blocks from Plaza de Mayo, so it makes an easy short outing along Avenida de Mayo. Confirm days and hours at the source.',
  },
  'plaza-san-martin': {
    section: 'Parks',
    why: 'A hillside plaza in Retiro with huge trees and palaces around it: a green pause in the middle of downtown.',
    about:
      'A plaza on a slope in Retiro, with enormous trees and palaces around it, such as the Palacio San Martín. It is a green break in the center and a good starting point for exploring Retiro and Calle Florida.',
    tip: 'From the top of the slope there is a nice view toward the Torre Monumental and the Retiro area.',
  },
  'torre-monumental': {
    section: 'Sights and walks',
    why: 'A 1916 tower in Retiro, a gift from the British community, with a lookout over the station and the port.',
    about:
      'It opened in 1916 on the site of the old Retiro gasworks and was known as the English Tower because it was a gift from the British community for the centenary of the first national government. It reopened in 2001. You can go up to a lookout over Retiro, the train station and the port, and on the 7th floor you can see a clock pendulum more than 4 meters long.',
    tip: 'Some days have free entry, so check the source. Combine it with Plaza San Martín. Confirm days and hours at the source.',
  },
  'biblioteca-nacional': {
    section: 'Sights and walks',
    why: 'The country\'s main library: a brutalist icon by Clorindo Testa, with free guided tours.',
    about:
      'The most important library in the country, in a concrete building raised above a plaza, designed by Clorindo Testa, Francisco Bullrich and Alicia Cazzaniga. It offers free guided tours, exhibitions and cultural activities.',
    tip: 'Take the guided tour, then walk around the plaza that surrounds the building: the view toward Recoleta and the river is one of the best in the area.',
  },
  'parque-centenario': {
    section: 'Parks',
    why: 'A circular park in Caballito with a lake, an amphitheater and weekend book and craft fairs.',
    about:
      'A circular park at the geographic center of the city, in Caballito, with a lake with ducks and a lookout pier, the Eva Perón amphitheater with free shows, weekend fairs and the Natural Science Museum across the street. It is a classic for local families.',
    tip: 'On weekends there is a fair of used books and crafts around the park.',
  },
  'la-catedral-club': {
    section: 'Bars, jazz and tango',
    why: 'A bohemian milonga in an Almagro warehouse, with classes for beginners.',
    about:
      'A milonga (tango dance night) in a warehouse in Almagro, with bohemian decor, artworks on the walls and a relaxed atmosphere. Besides the dancing nights, it offers tango classes for people who are just starting.',
    tip: 'If you have never danced, arrive for the class before the milonga, and confirm the weekly schedule before going.',
  },
  'museo-mundial-del-tango': {
    section: 'Museums',
    why: 'The tango museum of the Academia Nacional del Tango, inside the Carlos Gardel Palace: tango history from around 1850.',
    about:
      'It fills much of the Carlos Gardel Palace and is the seat of the Academia Nacional del Tango. Its rooms follow the story of tango from around 1850 to today, with a record shop and tango objects. It also shows a photo exhibition by Annemarie Heinrich with figures from tango and cinema.',
    tip: 'It is on Rivadavia, near Avenida de Mayo: pair it with Café Tortoni or a milonga. Check days and hours at the official source.',
  },
  'museo-nacional-del-cabildo': {
    section: 'Museums',
    why: 'The Cabildo, on the same spot since 1580; its museum opened in 1939 and shows the Royal Standard and the Treasury Chest.',
    about:
      'The building stands where the colonial administration sat, on the same site since 1580. Its museum opened to the public in 1939 and keeps documents, paintings and objects from the 17th to the 20th century. You can see the Royal Standard, the Treasury Chest and the 1801 Militia Regulations, and two touch screens show Buenos Aires in 1810 and in 2010.',
    tip: 'It faces Plaza de Mayo: combine it with the Casa Rosada and the Cathedral in one walk. Check days and hours at the official source.',
  },
  'madero-tango': {
    section: 'Bars, jazz and tango',
    why: 'A tango and folklore dinner show in Puerto Madero, with several ticket options and an optional tango class.',
    about:
      'A dinner show of tango and folklore in Puerto Madero (Av. Alicia Moreau de Justo 2100). The city’s tourism page lists five ticket types, from stalls to an à-la-carte experience, each with a three-course dinner, and tickets that include a tango class with dancers from the cast.',
    tip: 'Compare the options and buy only through the official channel; check the schedule at the source.',
  },
  'rojo-tango': {
    section: 'Bars, jazz and tango',
    why: 'A tango show in Puerto Madero, with its own dinner offer in the same venue.',
    about:
      'A tango show in Puerto Madero, with its own food offer in the same venue, at Martha Salotti 445. The program changes often: check it on the official site before you go.',
    tip: 'Pair it with a walk along the Puerto Madero docks, which are already in the guide.',
  },
  'gala-tango': {
    section: 'Bars, jazz and tango',
    why: 'A traditional tango show with dinner and tango classes, right in the historic center.',
    about:
      'A traditional tango show with dinner and tango classes, in the heart of downtown Buenos Aires, at 5 de Julio 434 in Monserrat. The program changes often: check it on the official site before you go.',
    tip: 'It is about five blocks from Plaza de Mayo: a good way to end a day walking the historic center with a night of tango.',
  },
  'san-isidro': {
    section: 'Day trips',
    why: 'A neo-Gothic cathedral, cobbled streets and river-view bluffs, a quiet half-day north of the city.',
    about:
      'The historic center of San Isidro, north of the city, has a neo-Gothic cathedral, cobbled streets, old mansions and bluffs with views of the river. It works as a calm trip for half a day or a full one.',
    tip: 'Combine it with the Tren de la Costa or with a walk along the bluffs at sunset.',
  },
  'isla-martin-garcia': {
    section: 'Day trips',
    why: 'An island in the Río de la Plata with a lighthouse, an old quarantine hospital and trails, reached by boat from Tigre.',
    about:
      'A river island reached by boat from the Estación Fluvial in Tigre, about two hours each way. It has a small village, a lighthouse, the former lazaretto and walking trails, and it is visited on a guided tour. A full day of nature and history.',
    tip: 'Book the excursion in advance: the boat leaves early in the morning from Tigre, so take the train with time to spare.',
  },
  'paseo-de-la-historieta': {
    section: 'Sights and walks',
    why: 'Statues of Mafalda and other Argentine comic characters along the streets of the south.',
    about:
      'An open-air route of sculptures of classic Argentine comic characters, spread across San Telmo, Monserrat and Puerto Madero. It starts at the corner of Defensa and Chile, where Mafalda sits on a bench. Free and a good fit with kids.',
    tip: 'The photo with Mafalda has a line on weekends: go early and keep walking to the San Telmo market.',
  },
  'museo-sivori': {
    section: 'Museums',
    why: 'Argentine art inside the Palermo woods, facing the Rosedal bridge, with changing exhibitions.',
    about:
      'The city’s museum of visual arts, devoted to Argentine art, with its own collection and temporary shows. It sits opposite the Rosedal bridge, so it fits easily into a day by the lakes. It has been recognized as an accessible venue.',
    tip: 'Plan it as part of a walk around the Rosedal: go into the museum during the sunniest hours and carry on along the lakes afterwards.',
  },
  'lujan': {
    section: 'Day trips',
    why: 'The country’s best-known neo-Gothic basilica and, across the square, the Cabildo and the Udaondo museums.',
    about:
      'Luján pairs the Basílica de Nuestra Señora de Luján with the Enrique Udaondo museum complex, which gathers the old Cabildo, the Viceroy’s House and transport museums. Everything surrounds the main square, so it is done on foot in a day.',
    tip: 'For a quieter visit, avoid the pilgrimage dates. Kids tend to love the old carriages and cars in the museum.',
  },
  'confiteria-la-ideal': {
    section: 'Historic cafés',
    why: 'A 1912 confitería with a stained-glass dome, restored and reopened in 2022, in the downtown.',
    about:
      'Founded in 1912, Confitería La Ideal (Suipacha 384) closed in 2017 and reopened after a building restoration that ended in November 2022. Its great attraction is the century-old dome of 60 stained-glass panels, with original chandeliers, and its own laundry where what it sells is made. According to the City, in the 1970s its first floor became a milonga hall.',
    tip: 'Check at the source what it offers today (café, milonga, classes): the page does not list current activities.',
  },
  '36-billares': {
    section: 'Historic cafés',
    why: 'A historic bar on Avenida de Mayo with billiard tables, tango and more than a century of history.',
    about:
      'A historic bar on Avenida de Mayo with more than a hundred years of history and a billiards hall in the basement. It keeps the spirit of an old-time porteño café and often has tango shows.',
    tip: 'Add it to a walk along Avenida de Mayo, between Café Tortoni and Palacio Barolo.',
  },
  'temaiken': {
    section: 'Day trips',
    why: 'A bioparque with animals from around the world in natural settings, an hour from the city.',
    about:
      'A bioparque in Escobar dedicated to conservation, with animals from around the world in natural settings, an aquarium and walking routes. It is one of the most popular family outings from Buenos Aires.',
    tip: 'Plan on a full day and arrive early; check the season’s hours on the official site.',
  },
  'pasaje-lanin': {
    section: 'Sights and walks',
    why: 'A whole block with the house fronts covered in colorful mosaics.',
    about:
      'A block in Barracas where the artist Marino Santa María covered the house fronts with colorful mosaics. It is an open-air art gallery, free and always open.',
    tip: 'It is a short stop: add it to a walk through La Boca or San Telmo.',
  },
  'la-casa-de-d10s': {
    section: 'Museums',
    why: 'Maradona’s first own home, steps from the Argentinos Juniors stadium, now a museum with thousands of original objects.',
    about:
      'It is the first home owned by Diego Maradona and his family, given to him by Argentinos Juniors when he turned 18. It is at Lascano 2257, steps from the stadium that now carries his name, and holds more than 3,000 original objects. The Buenos Aires Legislature declared it of Sports, Tourist and Cultural Interest.',
    tip: 'Make an afternoon of La Paternal: the house, the statue of Diego and the Argentinos stadium. Tickets are bought at the door or booked ahead; check the days at the source.',
  },
  'bar-sur': {
    section: 'Bars, jazz and tango',
    why: 'A small San Telmo tango bar open since 1967, with live shows and an optional intro lesson.',
    about:
      'Bar Sur opened in 1967 as a private club for friends and today is a tango house at Estados Unidos 299, in San Telmo. According to the city tourism site it runs three shows a day (except Sundays) with more than ten live artists, and you can choose just the show, dinner and show, show with an intro lesson, or dinner, show and lesson.',
    tip: 'The room is small, so book ahead and check days and times at the source.',
  },
  'bar-britanico': {
    section: 'Historic cafés',
    why: 'A corner café from 1928 facing Parque Lezama, with its original oak paneling.',
    about:
      'A corner café facing Parque Lezama, open since 1928, that keeps its original oak paneling and much of its historic decor. It used to be called La Cosechera and took its current name from the English-speaking clientele of the area.',
    tip: 'A good way to end a walk through Parque Lezama and San Telmo. Check days and hours at the source.',
  },
  'parque-de-la-costa': {
    section: 'Day trips',
    why: 'The best-known amusement park in Greater Buenos Aires, in Tigre, with roller coasters and family rides.',
    about:
      'The best-known amusement park in Greater Buenos Aires, in Tigre. According to its official site it has thrill rides, family rides, children’s rides and shows, and its passes include rain insurance.',
    tip: 'Check on the official site which rides are under maintenance and buy only through the official channel. Combine it with a walk around the Delta.',
  },
  'teatro-ciego': {
    section: 'Theaters',
    why: 'Plays, dinners and experiences in total darkness, enjoyed through hearing, smell and taste.',
    about:
      'A pioneering theater where everything happens in the dark, with a team that includes people with visual disabilities. It offers plays, blind dinners, sensory experiences and shows for kids. A different night out for couples, friends or families.',
    tip: 'Try the blind dinner: guessing what you are eating is part of the fun. Check the current shows on its website, which change often.',
  },
  'museo-del-humor': {
    section: 'Museums',
    why: 'Argentine graphic humor, from Clemente onward, in a historic house in the old town.',
    about:
      'The city museum devoted to graphic humor and comics reopened in 2026 in the Altos de Elorriaga, a historic house in Monserrat. It traces the history of Argentine graphic humor with drawings and themed exhibitions. For all ages.',
    tip: 'Add it to a walk through the historic center: it is close to the Manzana de las Luces and Plaza de Mayo.',
  },
  'museo-fragata-sarmiento': {
    section: 'Museums',
    why: 'An 1897 tall ship that sailed around the world 37 times, now a museum and National Historic Monument.',
    about:
      'The frigate was launched in 1897 and is considered one of the most advanced ships of its time. It made 37 voyages around the world and in 1962 was declared a National Historic Monument and a museum of its journeys and missions. You can see its steel hull sheathed in wood and copper, its three masts and a large figurehead.',
    tip: 'It is moored in a Puerto Madero dock: combine it with the Corbeta Uruguay and a walk along the waterfront. Check days and hours at the source.',
  },
  'museo-corbeta-uruguay': {
    section: 'Museums',
    why: 'The oldest Argentine ship still afloat: built in England in 1874, a museum since 1960.',
    about:
      'Built in England in 1874, it is the oldest Argentine vessel that still floats. It served as a Navy training ship between 1877 and 1880 and became a museum in 1960. Visitors walk through cabins and rooms to see what a sailor’s life at sea was like.',
    tip: 'Pair it with the Fragata Sarmiento and a stroll along the Puerto Madero docks. Check days and hours at the source.',
  },
  'el-beso': {
    section: 'Bars, jazz and tango',
    why: 'A small, traditional tango hall downtown with milongas almost every day and classic codes; best if you already dance.',
    about:
      'One of the city’s most traditional milongas, in a small hall on Calle Riobamba. Different milongas run there depending on the day, with golden-age music. Ideal if you already dance; if you are just starting, look for a milonga with a class first.',
    tip: 'Follow the codes: the cabeceo (a glance and a nod) to ask someone to dance, and slightly dressy clothes. Check which milonga runs that day before you go.',
  },
  'salon-marabu': {
    section: 'Bars, jazz and tango',
    why: 'A historic tango hall in the heart of downtown, on Calle Maipú, that keeps its old-time feel.',
    about:
      'A dance hall with a long tango history, a few blocks from the Obelisco. It hosts different milongas through the week. A place to dance or just watch tango in a room that keeps the air of the old porteño halls.',
    tip: 'Check which milonga is on that day before you go. Combine it with dinner on Calle Corrientes.',
  },
  'macba-museo-arte-contemporaneo': {
    section: 'Museums',
    why: 'A museum founded in 2012 focused on Latin American geometric abstraction and current art.',
    about:
      'Founded on 1 September 2012 to show current artistic expression from Argentina and abroad. Its collection explores new visual languages, especially Latin American geometric abstraction, and aims to create spaces for dialogue about contemporary art.',
    tip: 'It is on Avenida San Juan: combine it with the Museo Moderno and a walk around San Telmo. Check days and hours at the source.',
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
