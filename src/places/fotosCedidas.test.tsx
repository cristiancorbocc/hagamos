// @vitest-environment jsdom
import { existsSync, statSync } from 'node:fs';
import { render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

// Un lugar con foto ilustrativa, con foto cedida por el propio lugar (4 fotos: principal y 3 extra).
vi.resetModules();
const FAKE = { 'las-violetas': { fecha: '2026-12-15', fotos: 4 } } as const;
vi.doMock('./fotosCedidas', () => ({
  FOTOS_CEDIDAS: FAKE,
  galeriaCedida: (id: string) => Array.from({ length: (FAKE as Record<string, { fotos: number }>)[id]?.fotos ? 3 : 0 }, (_, i) => `/lugares/galeria/${id}-${i + 1}.webp`),
}));

const { App } = await import('../App');
const { ALL_MISSIONS } = await import('../content/catalog');
const { memoryStore } = await import('../test/fixtures');
const { PLACES } = await import('./places');

const renderAt = (path: string) => {
  window.history.replaceState({}, '', path);
  return render(<App catalog={[...ALL_MISSIONS]} includesDrafts={false} localStore={memoryStore()} sessionStore={memoryStore()} />);
};

describe('fotos cedidas por el lugar', () => {
  it('cuentan como exactas: sin "ilustrativa", sin pedido de foto y con su galería', async () => {
    const p = PLACES.find((x) => x.id === 'las-violetas')!;
    expect(p.photoIllustrative).toBeUndefined();
    expect(p.photo).not.toBe(false);
    renderAt('/lugares/las-violetas');
        expect(screen.queryByText(/Foto ilustrativa/)).toBeNull();
    expect(screen.queryByText(/Mandala y sale con tu nombre/)).toBeNull();
    // La ficha y su galería se cargan aparte (lazy): con toda la suite corriendo, 1 s no alcanza (igual que app.test.tsx).
    const galeria = (await screen.findByRole('heading', { name: /^Más fotos de / }, { timeout: 5000 })).closest('section')!;
    const srcs = within(galeria).getAllByRole('img').map((i) => i.getAttribute('src'));
    expect(srcs).toEqual(expect.arrayContaining(['/lugares/galeria/las-violetas-1.webp', '/lugares/galeria/las-violetas-2.webp', '/lugares/galeria/las-violetas-3.webp']));
  });

  it('el crédito dice "Foto cedida por" el lugar', async () => {
    renderAt('/creditos-fotos');
    expect(await screen.findByText('Confitería Las Violetas: Foto cedida por Confitería Las Violetas.', {}, { timeout: 5000 })).toBeTruthy();
  });
});

describe('registro real de fotos cedidas', () => {
  it('cada lugar existe, tiene 3 a 5 fotos y sus archivos están', async () => {
    const real = await vi.importActual<typeof import('./fotosCedidas')>('./fotosCedidas');
    for (const [id, c] of Object.entries(real.FOTOS_CEDIDAS)) {
      expect(PLACES.some((p) => p.id === id), id).toBe(true);
      // A Café Berlín y Thelonious se les pidió una sola foto (dueño, 23/12/2026).
      expect(c.fotos, id).toBeGreaterThanOrEqual(['cafe-berlin', 'thelonious'].includes(id) ? 1 : 3);
      expect(c.fotos, id).toBeLessThanOrEqual(5);
      expect(c.fecha, id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      for (const f of [`/lugares/${id}.webp`, ...real.galeriaCedida(id)]) {
        expect(existsSync(`public${f}`), f).toBe(true);
        expect(statSync(`public${f}`).size, f).toBeLessThan(100_000);
      }
    }
  });
});
