// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { FechaCal } from './FechaCal';
import { MiniMapa, mapaZonaHref, recorte } from './MiniMapa';
import { RouterProvider } from '../router';
import { datosLugar } from '../pages/PlaceDetailPages';
import { PLACES } from '../places/places';
import { PLACE_COORDS } from '../places/coords';

describe('diseño de tarjetas y fichas (07/12/2026)', () => {
  it('fecha tipo calendario: HOY o el día de la semana, y el número', () => {
    expect(renderToStaticMarkup(<FechaCal iso="2026-12-12" today="2026-12-07" />)).toContain('<small>SÁB</small><b>12</b>');
    expect(renderToStaticMarkup(<FechaCal iso="2026-12-07" today="2026-12-07" />)).toContain('<small>HOY</small><b>7</b>');
  });

  it('el mini mapa usa solo los mosaicos que se ven y no se dibuja fuera de la Ciudad', () => {
    const [lat, lng] = PLACE_COORDS['caminito']!;
    const r = recorte(lat, lng)!;
    expect(r.tiles.length).toBeGreaterThan(0);
    expect(r.tiles.length).toBeLessThanOrEqual(4);
    for (const t of r.tiles) expect(t.src).toMatch(/^\/mapa\/m\/\d-\d\.webp$/);
    expect(recorte(-34.42, -58.58)).toBeNull(); // Tigre
    expect(mapaZonaHref('Palermo y Chacarita')).toBe('/mapa?zona=palermo');
    expect(mapaZonaHref(null)).toBe('/mapa');
  });

  it('el mini mapa lleva a Cómo llegar y nombra la fuente del mapa; en el HTML no baja mosaicos', () => {
    const [lat, lng] = PLACE_COORDS['caminito']!;
    const html = renderToStaticMarkup(
      <RouterProvider initialPath="/">
        <MiniMapa lat={lat} lng={lng} nombre="Caminito" comoLlegar="https://www.google.com/maps/search/?api=1&query=x" mapaHref="/mapa?zona=sur" evType="place" evId="caminito" />
      </RouterProvider>,
    );
    expect(html).not.toContain('<image');
    render(
      <RouterProvider>
        <MiniMapa lat={lat} lng={lng} nombre="Caminito" comoLlegar="https://www.google.com/maps/search/?api=1&query=x" mapaHref="/mapa?zona=sur" evType="place" evId="caminito" />
      </RouterProvider>,
    );
    expect(screen.getByRole('img', { name: /ubicación de Caminito/ }).closest('a')).toHaveAttribute('rel', 'noopener noreferrer');
    expect(screen.getByText('© colaboradores de OpenStreetMap')).toBeInTheDocument();
  });

  it('datos de un vistazo: solo lo que está en la guía (aire libre solo en parques y paseos)', () => {
    const caminito = PLACES.find((p) => p.id === 'caminito')!;
    const textos = datosLugar(caminito).map((d) => d.texto);
    expect(textos).toContain('Gratis');
    expect(textos).toContain('Al aire libre');
    const colon = PLACES.find((p) => p.id === 'teatro-colon')!;
    expect(datosLugar(colon).map((d) => d.texto)).not.toContain('Al aire libre');
    expect(datosLugar(colon).map((d) => d.texto)).not.toContain('Gratis');
  });
});
