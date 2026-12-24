// Cuántos lugares hay en src/places/places.ts, para el contador de la portada sin cargar la lista entera en la primera
// visita. places.test.ts falla si no coincide: al sumar o sacar lugares, actualizar este número.
export const PLACES_COUNT = 850;

// Escapadas en auto (src/escapadas/escapadas.ts) más las de avión (avion.ts), para el mismo contador "en la guía"
// (dueño, 14/12/2026: piso de 1000 planes). places.test.tsx falla si no coincide.
export const ESCAPADAS_COUNT = 71;
