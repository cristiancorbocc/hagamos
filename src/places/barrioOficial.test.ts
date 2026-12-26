import { describe, expect, it } from 'vitest';
// @ts-expect-error: módulo .mjs sin tipos
import { barrioDe, normal } from '../../remotion/moldes/herramientas/barrio-de.mjs';
import { PLACE_COORDS } from './coords';
import { PLACES } from './places';

// Lugares que no coinciden con el mapa oficial y están revisados (22/12/2026, DECISIONS.md): caen sobre una avenida
// límite, o Turismo de la Ciudad o el propio lugar nombran el barrio de la ficha.
const REVISADOS = new Set([
  'estadio-monumental-river', 'bodegon-1901', 'reserva-ciudad-universitaria-costanera-norte', 'museo-ciencias-naturales',
  'josephinas-cafe', 'presidente-bar', 'a-racing-palermo', 'paseo-de-la-historieta', 'teatro-nacional-cervantes',
  'la-ventana', 'la-casa-de-d10s', 'barrio-coreano',
  're-saltar', // Av. Independencia 4141 (USIG, 24/12/2026): cae en la avenida límite; la ficha y los medios dicen Boedo
  'skatepark-villa-devoto', // Beiró y San Nicolás (26/12/2026): esquina límite; la Ciudad la da en Villa Devoto
  'angelin', 'uga-coffee-house', 'museo-jacobo-urso-san-lorenzo', // la dirección es del barrio de la ficha; el punto cae en la calle límite
]);
const corto = (s: string) => normal(s).replace('villageneralmitre', 'villagralmitre').replace(/^lapaternal$/, 'paternal');

describe('Barrio de cada lugar', () => {
  it('coincide con el mapa oficial de barrios o está revisado', () => {
    const mal = PLACES.flatMap((p) => {
      const punto = PLACE_COORDS[p.id];
      const oficial = punto ? barrioDe(punto) : null;
      return oficial && corto(oficial) !== corto(p.barrio) && !REVISADOS.has(p.id) ? [`${p.id}: la ficha dice ${p.barrio} y el mapa ${oficial}`] : [];
    });
    expect(mal).toEqual([]);
  });
});
