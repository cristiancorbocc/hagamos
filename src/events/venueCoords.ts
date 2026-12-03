// Generado por scripts/venues-coords.mjs (OpenStreetMap / Nominatim, © colaboradores de OpenStreetMap, ODbL).
// [latitud, longitud] de cada sala de la agenda sin coordenadas propias. Clave: nombre hasta el primer " · ", " / " o ",".
// Corregidas a mano el 03/12/2026 (Nominatim las ubicó mal o no las encontró): Teatro Colón, Timbre 4, Plaza de las
// Naciones Unidas, River, salas del Teatro San Martín, Teatro de la Ribera, Parque Centenario, Basílica del Pilar, La
// Redonda de Belgrano, Corrientes, Parque Norte y Parque Olímpico. Sin ubicar a propósito: BA Ferial.
export const VENUE_COORDS: Readonly<Record<string, readonly [number, number]>> = {
  "Anfiteatro del Parque Centenario": [-34.6066, -58.4357],
  "Avenida Corrientes entre Callao y Cerrito": [-34.6038, -58.387],
  "Basílica Nuestra Señora del Pilar": [-34.5872, -58.3926],
  "Bebop Club": [-34.58701, -58.43157],
  "Café Vinilo": [-34.61965, -58.40066],
  "Campo Argentino de Polo": [-34.56178, -58.44324],
  "Centro Cultural de la Cooperación": [-34.60373, -58.3887],
  "Centro Cultural Recoleta": [-34.5863, -58.39251],
  "Cine del Centro Cultural Recoleta": [-34.5863, -58.39251],
  "Ciudad Cultural Konex": [-34.60605, -58.41027],
  "Club Atlético Fernández Fierro (CAFF)": [-34.60162, -58.41419],
  "Deseo Club": [-34.59157, -58.47582],
  "Estadio Obras Sanitarias": [-34.54475, -58.45927],
  "Estadio River Plate": [-34.5453, -58.4498],
  "Estadio Tomás Adolfo Ducó (Club Atlético Huracán)": [-34.64311, -58.39721],
  "FotoGalería Sara Facio": [-34.604, -58.3886],
  "Hipódromo de Palermo": [-34.5664, -58.42573],
  "MALBA": [-34.57688, -58.40339],
  "Movistar Arena": [-34.59426, -58.44814],
  "Museo Sívori": [-34.56892, -58.41811],
  "Palacio Libertad": [-34.60356, -58.36948],
  "Parque Norte": [-34.5432, -58.4387],
  "Parque Olímpico de la Ciudad": [-34.6797, -58.4525],
  "Parroquia Inmaculada Concepción": [-34.5617, -58.4566],
  "Plaza de las Naciones Unidas": [-34.58169, -58.394],
  "Primer Piso Hall Alfredo Alcón": [-34.604, -58.3886],
  "Sala Leopoldo Lugones": [-34.604, -58.3886],
  "Sala Martín Coronado": [-34.604, -58.3886],
  "Teatro Coliseo": [-34.59674, -58.38328],
  "Teatro Colón": [-34.60109, -58.38319],
  "Teatro de la Ribera": [-34.6385, -58.3622],
  "Teatro Gran Rex": [-34.60337, -58.37877],
  "Teatro Nacional Cervantes": [-34.59885, -58.38398],
  "Teatro Presidente Alvear": [-34.6039, -58.39016],
  "Teatro Regio": [-34.58426, -58.44566],
  "Timbre 4": [-34.6172, -58.4165],
};

export const venueKey = (v: string) => v.split(/ · | \/ |, /)[0]!.trim();
