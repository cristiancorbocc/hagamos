import { existsSync, statSync } from 'node:fs';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PlaceCard } from '../components/PlaceCard';
import { RouterProvider } from '../router';
import { PLACE_PHOTOS } from './photos';
import { PHOTO_CREDITS_ID, PLACES, placePhotoSrc } from './places';

describe('fotos de lugares', () => {
  it('cada lugar con foto tiene su foto liviana y su crédito con licencia libre', () => {
    for (const p of PLACES.filter((x) => x.photo !== false)) {
      const file = `public${placePhotoSrc(p.id)}`;
      expect(existsSync(file), p.id).toBe(true);
      expect(statSync(file).size, p.id).toBeLessThan(100_000);
      const credit = PLACE_PHOTOS[p.id];
      expect(credit, p.id).toBeDefined();
      expect(credit!.author.trim(), p.id).not.toBe('');
      expect(credit!.license, p.id).toMatch(/^(CC0|CC BY|Public domain)/i);
      expect(credit!.license, p.id).not.toMatch(/NC|ND/);
      expect(credit!.page, p.id).toMatch(/^https:\/\/commons\.wikimedia\.org\//);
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
    expect(screen.getByRole('link', { name: /Foto: Wikimedia Commons/ })).toHaveAttribute('href', `/lugares#${PHOTO_CREDITS_ID}`);
  });
});
