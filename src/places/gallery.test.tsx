// @vitest-environment jsdom
import { existsSync, statSync } from 'node:fs';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from '../App';
import { ALL_MISSIONS } from '../content/catalog';
import { memoryStore } from '../test/fixtures';
import { PLACE_GALLERY } from './gallery';
import { PLACE_PHOTOS } from './photos';
import { PLACES } from './places';

const renderAt = (path: string) => {
  window.history.replaceState({}, '', path);
  return render(<App catalog={[...ALL_MISSIONS]} includesDrafts={false} localStore={memoryStore()} sessionStore={memoryStore()} />);
};

const galeria = () => screen.getByRole('heading', { name: /^Más fotos/ }).closest('section')!;

describe('galería de la ficha de un lugar (dueño, 07/12/2026)', () => {
  it('las fotos exactas extra son livianas, libres, del lugar y no repiten ninguna otra foto de lugar', () => {
    const usadas = new Set(Object.values(PLACE_PHOTOS).map((p) => p.file));
    for (const [id, fotos] of Object.entries(PLACE_GALLERY)) {
      const place = PLACES.find((p) => p.id === id);
      expect(place, id).toBeDefined();
      // Solo lugares con foto propia: una galería "exacta" nunca acompaña a una principal ilustrativa.
      expect(place!.photo, id).not.toBe(false);
      expect(place!.photoIllustrative, id).toBeUndefined();
      expect(fotos.length, id).toBeLessThanOrEqual(2);
      for (const f of fotos) {
        const file = `public${f.src}`;
        expect(existsSync(file), file).toBe(true);
        expect(statSync(file).size, file).toBeLessThan(100_000);
        expect(f.license, file).toMatch(/^(CC0|CC BY|Public domain)/i);
        expect(f.license, file).not.toMatch(/NC|ND/);
        expect(f.author.trim(), file).not.toBe('');
        expect(f.page, file).toMatch(/^https:\/\/(commons\.wikimedia\.org|((www|turismo)\.)?buenosaires\.gob\.ar|web\.archive\.org\/web\/\d+\/https?:\/\/(www\.)?turismo\.buenosaires\.gob\.ar|www\.flickr\.com\/photos)\//);
        expect(usadas.has(f.file), f.file).toBe(false);
        usadas.add(f.file);
      }
    }
  });

  it('con fotos exactas: primero las del lugar y el resto de referencia, avisadas y sin repetir en la pantalla', () => {
    const { container } = renderAt('/lugares/plaza-de-mayo');
    const imgs = within(galeria()).getAllByRole('img');
    expect(imgs).toHaveLength(3);
    for (const img of imgs) {
      expect(img).toHaveAttribute('width', '640');
      expect(img).toHaveAttribute('height', '400');
      expect(img).toHaveAttribute('loading', 'lazy');
      expect(img.getAttribute('alt')).not.toBe('');
    }
    expect(imgs[0]).toHaveAttribute('src', '/lugares/galeria/plaza-de-mayo-1.webp');
    expect(imgs[1]).toHaveAttribute('src', '/lugares/galeria/plaza-de-mayo-2.webp');
    expect(imgs[2]!.getAttribute('src')).toMatch(/^\/fotos\/pool\//);
    expect(imgs[2]!.getAttribute('alt')).toMatch(/^Foto ilustrativa .*\(no es Plaza de Mayo y Casa Rosada\)$/);
    expect(within(galeria()).getAllByText('Foto ilustrativa')).toHaveLength(1);
    const srcs = [...container.querySelectorAll('img')].map((i) => i.getAttribute('src'));
    expect(new Set(srcs).size).toBe(srcs.length);
  });

  it('sin fotos exactas extra: tres de referencia, todas avisadas, ninguna igual a la principal ni a las de "Cerca"', () => {
    for (const id of ['negro-cueva-de-cafe', 'el-ferroviario', 'cafe-margot', 'floralis']) {
      const { container, unmount } = renderAt(`/lugares/${id}`);
      const imgs = within(galeria()).getAllByRole('img');
      expect(imgs, id).toHaveLength(3);
      expect(within(galeria()).getAllByText('Foto ilustrativa'), id).toHaveLength(3);
      for (const img of imgs) expect(img.getAttribute('alt'), id).toMatch(/\(no es /);
      const srcs = [...container.querySelectorAll('img')].map((i) => i.getAttribute('src'));
      expect(new Set(srcs).size, id).toBe(srcs.length);
      unmount();
    }
  });
});

describe('galería a pantalla completa (07/12/2026)', () => {
  it('tocar una foto abre las fotos en grande y "Cerrar" las cierra', () => {
    renderAt('/lugares/plaza-de-mayo');
    const dialog = document.querySelector('dialog.gallery-full') as HTMLDialogElement;
    expect(dialog.open).toBe(false);
    fireEvent.click(within(galeria()).getByRole('button', { name: 'Ver la foto 2 en grande' }));
    expect(dialog.hasAttribute('open')).toBe(true);
    expect(within(dialog).getByText(/2 de 3/)).toBeInTheDocument();
    expect(within(dialog).getByRole('button', { name: 'Cerrar las fotos' })).toBeInTheDocument();
  });
});
