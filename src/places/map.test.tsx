import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { matchRoute, RouterProvider } from '../router';
import { MapPage } from '../pages/MapPage';
import { PLACE_COORDS } from './coords';
import { FULL, frame, toMap } from './mapGeo';
import { PLACES } from './places';

describe('mapa', () => {
  it('cada lugar de la ciudad con coordenadas cae dentro del mapa; las escapadas, afuera', () => {
    for (const p of PLACES) {
      const c = PLACE_COORDS[p.id];
      if (!c) continue;
      const pt = toMap(c[0], c[1]);
      if (p.zone === 'Escapadas' && p.id !== 'tecnopolis') expect(pt, p.id).toBeNull();
      else if (p.zone !== 'Escapadas') expect(pt, p.id).not.toBeNull();
    }
    // Los imperdibles están en el mapa.
    for (const id of ['plaza-de-mayo', 'teatro-colon', 'caminito', 'feria-san-telmo', 'cementerio-recoleta', 'rosedal', 'reserva-costanera-sur']) expect(PLACE_COORDS[id], id).toBeTruthy();
  });

  it('Plaza de Mayo queda al este de Palermo y al norte de La Boca', () => {
    const plaza = toMap(...(PLACE_COORDS['plaza-de-mayo'] as [number, number]))!;
    const rosedal = toMap(...(PLACE_COORDS['rosedal'] as [number, number]))!;
    const caminito = toMap(...(PLACE_COORDS['caminito'] as [number, number]))!;
    expect(plaza.x).toBeGreaterThan(rosedal.x);
    expect(plaza.y).toBeLessThan(caminito.y);
  });

  it('el encuadre de una zona entra en la imagen', () => {
    const b = frame([{ x: 900, y: 600 }, { x: 1000, y: 700 }]);
    expect(b.x).toBeGreaterThanOrEqual(0);
    expect(b.x + b.w).toBeLessThanOrEqual(FULL.w);
    expect(b.y + b.h).toBeLessThanOrEqual(FULL.h);
    expect(frame([])).toEqual(FULL);
  });

  it('se abre en /mapa, filtra por zona y muestra el lugar elegido', () => {
    expect(matchRoute('/mapa')).toEqual({ name: 'map' });
    render(
      <RouterProvider>
        <MapPage now={new Date('2026-12-03T15:00:00Z')} />
      </RouterProvider>,
    );
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Mapa de planes en Buenos Aires');
    fireEvent.click(screen.getByRole('button', { name: 'Sur' }));
    const pin = screen.getByRole('button', { name: 'Caminito' });
    expect(screen.queryByRole('button', { name: 'Rosedal y Bosques de Palermo' })).toBeNull();
    fireEvent.click(pin);
    expect(screen.getByRole('link', { name: /Cómo llegar/ })).toBeInTheDocument();
  });
});
