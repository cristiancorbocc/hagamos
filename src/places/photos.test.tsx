// @vitest-environment jsdom
import { existsSync, statSync } from 'node:fs';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PlaceCard } from '../components/PlaceCard';
import { RouterProvider } from '../router';
import { FOTOS_CEDIDAS } from './fotosCedidas';
import { PLACE_PHOTOS } from './photos';
import { PHOTO_CREDITS_ID, PLACES, placePhotoSrc } from './places';

describe('fotos de lugares', () => {
  it('cada lugar con foto tiene su foto liviana y su crédito con licencia libre', () => {
    for (const p of PLACES.filter((x) => x.photo !== false)) {
      const file = `public${placePhotoSrc(p.id)}`;
      expect(existsSync(file), p.id).toBe(true);
      expect(statSync(file).size, p.id).toBeLessThan(100_000);
      // La foto cedida por el lugar lleva su crédito propio en /creditos-fotos (la controla fotosCedidas.test.tsx).
      if (FOTOS_CEDIDAS[p.id]) continue;
      const credit = PLACE_PHOTOS[p.id];
      expect(credit, p.id).toBeDefined();
      expect(credit!.author.trim(), p.id).not.toBe('');
      expect(credit!.license, p.id).toMatch(/^(CC0|CC BY|Public domain)/i);
      expect(credit!.license, p.id).not.toMatch(/NC|ND/);
      expect(credit!.page, p.id).toMatch(/^https:\/\/(commons\.wikimedia\.org|((www|turismo)\.)?buenosaires\.gob\.ar|web\.archive\.org\/web\/\d+\/https?:\/\/(www\.)?turismo\.buenosaires\.gob\.ar|www\.flickr\.com\/photos)\//);
    }
  });

  it('la tarjeta muestra la foto sin frenar la carga y con link al crédito', () => {
    const place = PLACES[0]!;
    const { container } = render(
      <RouterProvider initialPath="/lugares">
        <PlaceCard place={place} />
      </RouterProvider>,
    );
    const img = container.querySelector('img')!;
    expect(img).toHaveAttribute('src', placePhotoSrc(place.id));
    expect(img).toHaveAttribute('loading', 'lazy');
    expect(img).toHaveAttribute('width', '640');
    expect(img).toHaveAttribute('height', '400');
    expect(screen.getByRole('link', { name: /Foto: ver autor y licencia/ })).toHaveAttribute('href', `/creditos-fotos#${PHOTO_CREDITS_ID}`);
  });

  it('una foto de referencia se avisa a la vista y no se hace pasar por el lugar', () => {
    const place = PLACES.find((x) => x.photoIllustrative)!;
    expect(place.photoIllustrative).toBe(true);
    const { container } = render(
      <RouterProvider initialPath="/lugares">
        <PlaceCard place={place} />
      </RouterProvider>,
    );
    expect(screen.getByText('Foto ilustrativa')).toBeInTheDocument();
    expect(container.querySelector('img')).toHaveAttribute('alt', `Foto ilustrativa (no es ${place.name})`);
  });

  it('en una misma lista cada lugar tiene una foto distinta (dueño, 05/12/2026)', () => {
    const porTipo = new Map<string, string[]>();
    for (const p of PLACES.filter((x) => x.photo !== false)) {
      const archivo = PLACE_PHOTOS[p.id]?.file ?? '';
      porTipo.set(p.kind, [...(porTipo.get(p.kind) ?? []), archivo]);
    }
    for (const [tipo, archivos] of porTipo) expect(new Set(archivos).size, tipo).toBe(archivos.length);
  });

  it('los cafés ya no muestran placa: tienen foto real o de referencia', () => {
    const cafes = PLACES.filter((x) => x.kind === 'Bar notable' || x.kind === 'Café de especialidad');
    expect(cafes.length).toBeGreaterThan(20);
    for (const p of cafes) expect(p.photo, p.id).not.toBe(false);
  });
});
