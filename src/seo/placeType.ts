// Tipo de schema.org de cada lugar (SA-07, 22/12/2026): antes todos se declaraban TouristAttraction, también los bares
// y restaurantes. Solo lo que el tipo de lugar de la guía afirma sin dudas; lo que mezcla cosas distintas (Cultura,
// Paseo, Feria, Mirador, Experiencia) sigue como TouristAttraction.
import type { PlaceKind } from '../places/places';

const TIPO: Record<PlaceKind, string | string[]> = {
  Museo: 'Museum',
  Parque: 'Park',
  Paseo: 'TouristAttraction',
  'Feria y mercado': 'TouristAttraction',
  Cultura: 'TouristAttraction',
  Mirador: 'TouristAttraction',
  Experiencia: 'TouristAttraction',
  'Café y bar': 'CafeOrCoffeeShop',
  'Café de especialidad': 'CafeOrCoffeeShop',
  // Los notables son café y bar a la vez.
  'Bar notable': ['CafeOrCoffeeShop', 'BarOrPub'],
  Coctelería: 'BarOrPub',
  Cervecería: 'BarOrPub',
  Terraza: 'BarOrPub',
  Restaurante: 'Restaurant',
  Parrilla: 'Restaurant',
  Bodegón: 'Restaurant',
  Pizzería: 'Restaurant',
  Heladería: 'IceCreamShop',
  Teatro: 'PerformingArtsTheater',
  'Música en vivo': 'MusicVenue',
  'Stand-up': 'ComedyClub',
  Boliche: 'NightClub',
  Milonga: 'EntertainmentBusiness',
  Peña: 'EntertainmentBusiness',
  Juegos: 'EntertainmentBusiness',
  'Parque temático': 'AmusementPark',
  'Deporte y aventura': 'SportsActivityLocation',
  Clases: 'LocalBusiness',
};

/** Con el tipo de TouristAttraction para TypeScript: usamos solo propiedades de Place, que valen en todos los de la tabla. */
export const placeType = (kind: PlaceKind) => TIPO[kind] as 'TouristAttraction';
/** `touristType` solo existe en TouristAttraction. */
export const esAtraccion = (kind: PlaceKind) => TIPO[kind] === 'TouristAttraction';
