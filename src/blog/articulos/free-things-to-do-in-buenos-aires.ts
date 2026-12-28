import type { Post } from '../posts';

// Versión en inglés (no traducción literal) de que-hacer-gratis-en-buenos-aires, pensada para quien visita la ciudad.
// Lugares de src/places/places.ts. Días y horarios solo los verificados el 2/12/2026 en las guías en español
// (Planetario, tranvía histórico, Milonga de campeones), con sus fuentes.
const post: Post = {
  slug: 'free-things-to-do-in-buenos-aires',
  title: 'Free things to do in Buenos Aires: a local’s list',
  description:
    'The best free things to do in Buenos Aires: parks, historic squares, street fairs, riverside walks, free telescope nights and tango, picked by neighborhood.',
  published: '2026-12-02',
  updated: '2026-12-27',
  verified: '2026-12-02',
  lang: 'en',
  alternate: 'que-hacer-gratis-en-buenos-aires',
  sources: [
    { name: 'Planetario Galileo Galilei: telescope nights', url: 'https://planetario.buenosaires.gob.ar/telescopios' },
    { name: 'Turismo BA: historic tramway', url: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/tranvia-historico-de-caballito' },
    { name: 'Casa de la Cultura: Milonga de campeones', url: 'https://casadelaculturaba.org/actividad/milonga-de-campeones/' },
  ],
  status: 'published',
  query: 'free things to do in buenos aires',
  cover: 'rosedal',
  tags: ['gratis', 'visita'],
  blocks: [
    {
      type: 'p',
      text: 'Many of the best things to do in Buenos Aires are free: the Palermo parks and rose garden, Plaza de Mayo, Caminito in La Boca, the San Telmo Sunday fair, the riverside nature reserve and Puerto Madero at sunset. Add free telescope nights, a historic tram and free tango, and you can fill several days without paying a single entry.',
    },
    { type: 'h2', text: 'What is free to do in the historic center?' },
    {
      type: 'p',
      text: 'Start where the country started. Plaza de Mayo gathers the Casa Rosada, the Cabildo and the Metropolitan Cathedral around one square, and from there Avenida de Mayo runs west with its Belle Époque facades and old cafés. You can walk it end to end in half an hour and see the city’s political history on the way.',
    },
    {
      type: 'p',
      text: 'A few blocks north, Plaza San Martín in Retiro is a shady hill of giant trees surrounded by palaces, a good stop to rest. On the other side of the center, the brick docks of Puerto Madero have been turned into a waterfront promenade: cross the Puente de la Mujer, Santiago Calatrava’s white footbridge, and keep walking toward the river.',
    },
    {
      type: 'places',
      ids: ['plaza-de-mayo', 'plaza-san-martin', 'puerto-madero', 'reserva-costanera-sur'],
      notes: {
        'plaza-de-mayo': 'The historic heart of Argentina: Casa Rosada, Cabildo and Cathedral around one square. Free.',
        'plaza-san-martin': 'Huge old trees and palaces on a hill in Retiro, a quiet break in the middle of downtown. Free.',
        'puerto-madero': 'Old docks turned into a promenade; walk it at sunset and cross the Puente de la Mujer. Free.',
        'reserva-costanera-sur': 'Trails between lagoons and grassland by the river, a few blocks from the skyscrapers. Free.',
      },
    },
    { type: 'h2', text: 'What is free in Palermo, Recoleta and the parks?' },
    {
      type: 'p',
      text: 'The Bosques de Palermo are the city’s big green lung: lakes, the Rosedal with thousands of roses, and enough lawn for a long picnic. Next door, the Carlos Thays Botanical Garden has shaded paths and greenhouses, also free. In the evening, Plaza Serrano and the streets of Palermo Soho fill with people and murals.',
    },
    {
      type: 'p',
      text: 'The design shops there can be browsed without buying anything.',
    },
    {
      type: 'p',
      text: 'In Recoleta, the Floralis Genérica, a giant steel flower, stands in the Plaza de las Naciones Unidas, with a park around it. Further north, the Barrancas de Belgrano are a sloped park with a bandstand, a few steps from Chinatown, and the Parque de la Memoria by the river is a moving memorial to the victims of state terrorism, open to everyone.',
    },
    {
      type: 'places',
      ids: ['rosedal', 'jardin-botanico', 'palermo-soho', 'floralis', 'barrancas-belgrano', 'parque-memoria'],
      notes: {
        rosedal: 'Lakes, a rose garden and the biggest park in the city: the classic free afternoon. Free.',
        'jardin-botanico': 'Thousands of plant species, greenhouses and shaded paths in the middle of Palermo. Free.',
        'palermo-soho': 'Cobbled streets with murals, design shops and bars around Plaza Serrano. Free to walk.',
        floralis: 'The giant metal flower of Recoleta, with a park around it. A favorite photo stop. Free.',
        'barrancas-belgrano': 'A sloped park with a bandstand and old trees, next to Chinatown. Free.',
        'parque-memoria': 'A memorial park by the river, dedicated to the victims of state terrorism. Free.',
      },
    },
    { type: 'h2', text: 'What is free in San Telmo, La Boca and the south?' },
    {
      type: 'p',
      text: 'On Sundays, the San Telmo fair stretches along Defensa street with antiques, crafts and street musicians; arrive before noon, because it fills up by mid-afternoon. Walk south to Parque Lezama, a historic park on a slope, and then on to La Boca, where Caminito’s colorful tin houses and street tango are free to see.',
    },
    {
      type: 'p',
      text: 'Stay around Caminito and the Vuelta de Rocha, and go during the day.',
    },
    {
      type: 'p',
      text: 'Less known and very photogenic, Pasaje Lanín in Barracas is a whole block whose facades are covered in colorful mosaics by a local artist. It is a quiet residential street: walk it, take your photos and keep your voice down.',
    },
    {
      type: 'places',
      ids: ['feria-san-telmo', 'parque-lezama', 'caminito', 'pasaje-lanin'],
      notes: {
        'feria-san-telmo': 'Antiques, crafts and street music along Defensa street, every Sunday. Free to browse.',
        'parque-lezama': 'A historic park on a slope at the south end of San Telmo. Free.',
        caminito: 'The colorful tin houses of La Boca, with tango on the street. Go during the day. Free.',
        'pasaje-lanin': 'A residential block covered in colorful mosaics in Barracas. Free; be respectful of neighbors.',
      },
    },
    { type: 'h2', text: 'Free activities with a schedule' },
    {
      type: 'list',
      items: [
        'Telescope nights at the Planetarium: on Saturdays and Sundays at dusk, if the sky is clear (check the Planetarium site for the exact time), you can look through telescopes for free in front of the building.',
        'Historic tramway in Caballito: free rides on old wooden trams on Saturdays and holidays, from 16 to 19 h (confirm holiday hours with the tramway association).',
        'Milonga de campeones at the Casa de la Cultura: free tango on Mondays from 18 to 21 h, in the old La Prensa building on Avenida de Mayo.',
      ],
    },
    {
      type: 'p',
      text: 'Our agenda lists the city’s events from official sources, updated every day, and marks as free only what the source says is free. It is in Spanish, but the “Gratis” filter, dates and venues are easy to follow.',
    },
    { type: 'cta', to: '/en/whats-on', label: 'What’s on this week, free events marked' },
    { type: 'cta', to: '/en', label: 'More of Buenos Aires in English' },
    {
      type: 'faq',
      items: [
        {
          q: 'What can I do for free in Buenos Aires?',
          a: 'Walk Plaza de Mayo and Avenida de Mayo, the Palermo parks and Rosedal, the Costanera Sur nature reserve, Puerto Madero at sunset and Caminito in La Boca, and visit the San Telmo fair on Sunday. Telescope nights at the Planetarium and the historic tramway in Caballito are also free.',
        },
        {
          q: 'Are museums free in Buenos Aires?',
          a: 'It depends on each museum and the day. We don’t list prices because they change often, so check the museum’s official website before you go.',
        },
        {
          q: 'Where can I see tango for free in Buenos Aires?',
          a: 'On the street in Caminito and at the San Telmo fair on Sundays, and at the Milonga de campeones at the Casa de la Cultura, free on Mondays from 18 to 21 h.',
        },
        {
          q: 'What is the best free plan for a Sunday?',
          a: 'The San Telmo fair in the morning, a walk south through Parque Lezama to Caminito in La Boca, and the Costanera Sur nature reserve or Puerto Madero at sunset.',
        },
      ],
    },
  ],
};

export default post;
