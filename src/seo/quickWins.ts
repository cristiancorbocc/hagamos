// Quick wins de Search Console (datos del 05/11 al 03/12/2026, content/analytics/latest.json): páginas con
// impresiones en posiciones 6 a 70 a las que el título por defecto no les responde la búsqueda exacta. Cada título
// usa solo datos de la ficha (src/places/details.ts); nada de horarios ni precios. Revisar con datos nuevos.

/** Título para buscadores por lugar (id → títulos, del más completo al más corto). */
export const PLACE_SEO_TITLES: Readonly<Record<string, readonly string[]>> = {
  // "rosedal de palermo" (pos. 7), "el rosedal" (32), "el rosedal buenos aires" (60)
  rosedal: ['El Rosedal de Palermo: qué ver, lagos y cómo llegar', 'El Rosedal de Palermo: cómo llegar'],
  // "mercado de san telmo" (16,3), "mercado san telmo" (26)
  'mercado-san-telmo': ['Mercado de San Telmo: qué comer, qué ver y cómo llegar', 'Mercado de San Telmo: cómo llegar'],
  // "feria san telmo" (20), "feria san telmo horario" (61), "feira de san telmo" (20)
  'feria-san-telmo': ['Feria de San Telmo: los domingos en Defensa, qué ver y cómo llegar', 'Feria de San Telmo: domingos en Defensa'],
  // "club del escape palermo" (11), "escape room palermo" (33)
  'club-del-escape': ['Club del Escape: escape rooms en Palermo y Colegiales', 'Club del Escape en Palermo'],
  // "plaza serrano palermo como llegar" (37), "palermo que hacer" (38)
  'palermo-soho': ['Plaza Serrano y Palermo Soho: qué hacer y cómo llegar', 'Plaza Serrano: cómo llegar'],
  // "che catedral" (11)
  'la-catedral-club': ['La Catedral Club: milonga y clases de tango en Almagro', 'La Catedral Club, milonga en Almagro'],
  // "centro cultural recoleta buenos aires" (52), "centro recoleta" (41,5)
  'centro-cultural-recoleta': ['Centro Cultural Recoleta: muestras, agenda y cómo llegar', 'Centro Cultural Recoleta'],
  // "bocanada san telmo" (8), "bocanada bar san telmo" (10) — 07/12/2026
  bocanada: ['Bocanada San Telmo: bar con terraza, cócteles y cómo llegar', 'Bocanada: bar con terraza en San Telmo'],
  // "hormiga negra almagro" (11,3), "peñon del aguila puerto madero" (7,8) — 08/12/2026
  'hormiga-negra-almagro': ['Hormiga Negra Almagro: cervecería propia en Lavalle, qué pedir y cómo llegar', 'Hormiga Negra en Almagro: cervecería'],
  'penon-del-aguila-puerto-madero': ['Peñón del Águila, Puerto Madero: cervecería sobre el agua y cómo llegar', 'Peñón del Águila en Puerto Madero'],
  // "café plaza caballito" (6), "cafe plaza parque rivadavia" (8), "confiteria plaza caballito" (10) — 09/12/2026
  'cafe-plaza-caballito': ['Café Plaza Caballito: bar notable sobre Rivadavia y cómo llegar', 'Café Plaza, bar notable en Caballito'],
  // "acuario bar fotos" (7), "bar acuario" (13) — 09/12/2026
  'acuario-bar': ['Acuario Bar Retiro: coctelería en el Edificio Bonet y cómo llegar', 'Acuario Bar, coctelería en Retiro'],
  // "la biela buenos aires" (59)
  'la-biela': ['La Biela, el café de Recoleta: historia y cómo llegar', 'La Biela, café de Recoleta'],
};
