// Lo que la persona lee de cada lugar y su ficha en la guía. Los datos salen de src/places (con fuente); acá, en una línea.
export type Ficha = { /** id de /lugares/<id> */ guia: string; donde: string; pista: string };

export const FICHAS: Record<string, Ficha> = {
  rosedal: { guia: 'rosedal', donde: 'Bosques de Palermo', pista: 'Miles de rosas al lado del lago.' },
  planetario: { guia: 'planetario', donde: 'Bosques de Palermo', pista: 'El edificio que parece una nave espacial.' },
  'jardin-japones': { guia: 'jardin-japones', donde: 'Bosques de Palermo', pista: 'Estanques con carpas y puentes.' },
  malba: { guia: 'malba', donde: 'Av. Figueroa Alcorta', pista: 'Arte latinoamericano, y cine propio.' },
  'museo-evita': { guia: 'museo-evita', donde: 'Lafinur 2988', pista: 'La vida de Eva Perón, en una casona.' },
  botanico: { guia: 'jardin-botanico', donde: 'Av. Santa Fe', pista: 'Senderos a la sombra e invernaderos de hierro y vidrio.' },
  ecoparque: { guia: 'ecoparque', donde: 'Frente a Plaza Italia', pista: 'El viejo zoológico, hoy un parque de conservación.' },
  'arte-decorativo': { guia: 'museo-arte-decorativo', donde: 'Av. del Libertador 1902', pista: 'Un palacio de estilo francés.' },
  'plaza-serrano': { guia: 'palermo-soho', donde: 'Palermo Soho', pista: 'Calles empedradas, bares y murales alrededor.' },
  'plaza-armenia': { guia: 'plaza-armenia', donde: 'Armenia y Costa Rica', pista: 'Una fuente, adoquines y sombra en pleno Soho.' },
  'museo-sivori': { guia: 'museo-sivori', donde: 'Av. Infanta Isabel 555', pista: 'Arte argentino frente al puente del Rosedal.' },
  hipodromo: { guia: 'hipodromo-argentino-de-palermo', donde: 'Av. del Libertador 4101', pista: 'Cumplió 150 años en 2026.' },
  'plaza-italia': { guia: 'feria-plaza-italia-libros', donde: 'Av. Santa Fe, entre Uriarte y Thames', pista: 'Con feria de libros desde 1978.' },
  'pasaje-santa-rosa': { guia: 'pasajes-santa-rosa-rusell-soria', donde: 'Cerca de Plaza Serrano', pista: 'Un pasaje angosto, lleno de murales.' },
  c3: { guia: 'centro-cultural-de-la-ciencia-c3', donde: 'Godoy Cruz 2270', pista: 'Ciencia para tocar y jugar.' },
};
