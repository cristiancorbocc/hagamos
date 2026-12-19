// Auditoría RED-25 (16/12/2026): el 12/12 a las 22:00 la historia de Instagram falló por un error pasajero de la API
// ("Object with ID … does not exist") y, como quedó anotada con error, ninguna corrida la volvió a intentar.
// Ahora se reintenta: hasta 3 intentos y dentro de las 3 h del último error.
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { historiaPendiente } from '../../scripts/social/publish.mjs';

const AHORA = new Date('2026-12-13T01:30:00Z');

describe('historiaPendiente (RED-25)', () => {
  it('sin historia, falta subirla', () => {
    expect(historiaPendiente(undefined, AHORA)).toBe(true);
  });

  it('con la historia subida, no se repite', () => {
    expect(historiaPendiente({ ids: ['1'], at: '2026-12-13T01:00:00Z' }, AHORA)).toBe(false);
  });

  it('un error pasajero se reintenta en la corrida siguiente (registro viejo sin contador = 1 intento)', () => {
    expect(historiaPendiente({ error: 'Unsupported post request', at: '2026-12-13T00:59:27Z' }, AHORA)).toBe(true);
    expect(historiaPendiente({ error: 'x', at: '2026-12-13T00:59:27Z', intentos: 2 }, AHORA)).toBe(true);
  });

  it('a los 3 intentos o pasadas 3 h del error, se deja', () => {
    expect(historiaPendiente({ error: 'x', at: '2026-12-13T00:59:27Z', intentos: 3 }, AHORA)).toBe(false);
    expect(historiaPendiente({ error: 'x', at: '2026-12-12T21:00:00Z' }, AHORA)).toBe(false);
    expect(historiaPendiente({ error: 'x', at: 'fecha rota' }, AHORA)).toBe(false);
  });
});
