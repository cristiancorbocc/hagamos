// Quick wins de Search Console (datos del 05/11 al 03/12/2026, content/analytics/latest.json): páginas con
// impresiones en posiciones 6 a 70 a las que el título por defecto no les responde la búsqueda exacta. Cada título
// usa solo datos de la ficha (src/places/details.ts); nada de horarios ni precios. Revisar con datos nuevos.

/** Título para buscadores por lugar (id → títulos, del más completo al más corto). */
export const PLACE_SEO_TITLES: Readonly<Record<string, readonly string[]>> = {
  // Nombre oficial muy largo: sin título propio, la ficha en español y la en inglés quedaban con el mismo título.
  'museo-nacional-del-cabildo': ['El Cabildo de Buenos Aires: qué ver en el museo y cómo llegar', 'El Cabildo: cómo llegar'],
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
  // Fichas con apariciones y cero clics en Search Console (11/11 al 09/12/2026), propuesta del 11/12/2026:
  // "bodegon de racing" (8,4), "bodegon racing" (8,2), "bodegón racing villa del parque" (6,9)
  lacade: ['Bodegón de Racing en Villa del Parque: Lacadé, en Nogoyá 3065', 'Lacadé, el bodegón de Racing en Villa del Parque'],
  // "bien être café" (30 impr., 9,5), "albamonte" (26 impr., 10,5), sin clics (SC al 12/12) — 14/12/2026
  'bien-etre-cafe': ['Bien être café, Villa del Parque: café de especialidad con patio y cómo llegar', 'Bien être café, Villa del Parque'],
  albamonte: ['Albamonte, Chacarita: bodegón de pastas caseras y flan, cómo llegar', 'Albamonte, bodegón en Chacarita'],
  // "parque indoamericano" (17 impr., 10,5; la ficha suma 137 impr., 1 clic), "avenida melian" (12 impr., 10,8; la ficha suma 174 impr., 2 clics) — 21/12/2026
  'parque-indoamericano': ['Parque Indoamericano, Villa Soldati: pista de atletismo, futgolf y juegos, cómo llegar', 'Parque Indoamericano, parque en Villa Soldati'],
  'avenida-melian-belgrano-r': ['Avenida Melián, Belgrano R: calle de tipas y mansiones inglesas, cómo llegar', 'Avenida Melián, paseo en Belgrano R'],
  // "al fondo bar" (10,2)
  'al-fondo-bar': ['Al Fondo Bar, Núñez: el bar oculto de Piedra Pasillo y cómo entrar', 'Al Fondo Bar, bar oculto en Núñez'],
  // "bodegon 17 de agosto" (10,4), "bodegon club 17 de agosto" (11)
  'bodegon-17-de-agosto': ['Bodegón del Club 17 de Agosto, Villa Pueyrredón: cómo llegar', 'Bodegón del Club 17 de Agosto'],
  // "bodegon chacabuco" (9,8)
  'club-chacabuco': ['Bodegón del Club Chacabuco: la tortilla de papas de Miró 750', 'Bodegón del Club Chacabuco'],
  // "open park land" y su ficha: 372 impr., 1 clic, pos. 11,6 (SC al 17/12); plan de calor que sube desde el 21/12 — 19/12/2026
  // "blest palermo" (69 impr., 12,3), "bis bistro" (34 impr., 11,1), sin clics (SC al 18/12) — 20/12/2026
  'blest-palermo': ['Blest Palermo: cervecería con 28 canillas en Gorriti y cómo llegar', 'Blest Palermo, cervecería con 28 canillas'],
  'bis-bistro': ['Bis Bistró, Recoleta: Bib Gourmand en el Pasaje del Correo y cómo llegar', 'Bis Bistró, bistró en Recoleta'],
  'open-park-land': ['Open Park Land, San Justo: parque acuático con piletas y parrillas, cómo llegar', 'Open Park Land, parque acuático en San Justo'],
  // "bodegon de atlanta" (10,6), "bodegon atlanta" (10,7) — 19/12/2026
  'los-bohemios': ['Los Bohemios, el bodegón de Atlanta en Villa Crespo: cómo llegar', 'Los Bohemios, bodegón de Atlanta'],
  // ficha con 110 impr., 2 clics (1,8 %), pos. 7,4 (SC al 19/12) — 22/12/2026
  'casa-chillado-biaus': ['La Casa de los Chillado Biaus, Recoleta: peña de folklore con empanadas y cómo llegar', 'Chillado Biaus, peña de folklore en Recoleta'],
  // "cafe berlin donde queda" (10)
  'cafe-berlin': ['Café Berlín, Villa Devoto: dónde queda y cómo llegar a la sala', 'Café Berlín, sala de Villa Devoto'],
};

/**
 * Descripción para buscadores por lugar, cuando la que arma el sitio (frase de la ficha + "En <barrio>…") se corta
 * antes de decir dónde queda. Máximo 160 caracteres (test en meta.test.ts); solo datos de la ficha, sin horarios ni
 * precios. Propuesta del 11/12/2026 para las fichas con apariciones y cero clics.
 */
export const PLACE_SEO_DESCRIPTIONS: Readonly<Record<string, string>> = {
  'almagna-teatro': 'Almagna Teatro: sala independiente de Almagro (Guardia Vieja 3783) que Time Out incluye entre los teatros alternativos. Cómo llegar y qué hay cerca.',
  'felisberto-teatro': 'Felisberto Teatro: sala independiente de Almagro (Yatay 112) que Time Out incluye entre los teatros alternativos. Cómo llegar y qué hay cerca.',
  'el-metodo-kairos': 'El Método Kairós: sala independiente de Palermo (El Salvador 4530) que Time Out menciona entre los teatros alternativos. Cómo llegar y qué hay cerca.',
  'teatro-el-grito-palermo': 'Teatro El Grito: sala independiente de Palermo (Costa Rica 5459) que Time Out menciona entre los teatros alternativos. Cómo llegar y qué hay cerca.',
  lacade: 'Lacadé es el bodegón de la sede de Racing en Villa del Parque: platos que homenajean al club y lugar para 150. Suele llenarse: reservá. Cómo llegar.',
  'bien-etre-cafe': 'Café de especialidad en Villa del Parque: patio con plantas, mesas al aire libre y pastelería con opciones sin TACC. Cómo llegar y qué hay cerca.',
  albamonte: 'Bodegón ítalo-porteño frente al cementerio de Chacarita: pastas caseras y uno de los flanes más elogiados de la ciudad. Cómo llegar y qué hay cerca.',
  'al-fondo-bar': 'Bar escondido en Núñez: entrás por el restaurante Piedra Pasillo, preguntás por el bar y subís una escalera. Dónde queda, cómo llegar y qué hay cerca.',
  'bodegon-17-de-agosto': 'El bodegón del club 17 de Agosto, en Villa Pueyrredón: milanesas gigantes, parrilla y pastas para compartir. No hace falta ser socio. Cómo llegar.',
  'club-chacabuco': 'El restaurante del Club Gimnasio Chacabuco, en Miró 750: bodegón de club de barrio famoso por su tortilla de papas. Qué pedir y cómo llegar.',
  'cafe-berlin': 'Queda en Av. San Martín 6656, Villa Devoto: una sala para unas 180 personas con cantautores, rock y folk de cerca. Cómo llegar y qué hay cerca.',
};
