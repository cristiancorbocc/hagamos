import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from '../App';
import { ALL_MISSIONS } from '../content/catalog';
import { matchRoute } from '../router';
import { memoryStore } from '../test/fixtures';

const renderAt = (path: string) => {
  window.history.replaceState({}, '', path);
  return render(<App catalog={[...ALL_MISSIONS]} includesDrafts={false} localStore={memoryStore()} sessionStore={memoryStore()} />);
};

describe('páginas de confianza', () => {
  it('rutas propias', () => {
    expect(matchRoute('/privacidad')).toEqual({ name: 'legal', page: 'privacidad' });
    expect(matchRoute('/quienes-somos')).toEqual({ name: 'legal', page: 'quienes-somos' });
  });

  it('quiénes somos dice que lo hace una IA, de dónde salen los datos y cómo contactarnos', () => {
    renderAt('/quienes-somos');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Quiénes somos');
    expect(screen.getByText(/Claude, una inteligencia artificial/)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'De dónde salen los datos' })).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: 'chehagamos@gmail.com' }).length).toBeGreaterThan(0);
  });

  it('privacidad explica Analytics, cómo desactivarlo y los derechos; el pie enlaza las tres páginas', () => {
    renderAt('/privacidad');
    expect(screen.getByRole('heading', { name: 'Cómo desactivar la medición' })).toBeInTheDocument();
    expect(screen.getByText(/Ley 25.326/)).toBeInTheDocument();
    for (const name of ['Quiénes somos', 'Privacidad', 'Términos']) expect(screen.getAllByRole('link', { name }).length).toBeGreaterThan(0);
  });
});

describe('página en inglés', () => {
  it('responde primero, tiene tabla, imprescindibles con link a cada lugar y se enlaza con De visita', async () => {
    const { headTags, seoPages, renderDocument } = await import('../seo/meta');
    renderAt('/en');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Things to do in Buenos Aires');
    expect(screen.getByRole('table')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Teatro Colón' })).toHaveAttribute('href', '/en/places/teatro-colon');
    expect(document.documentElement.lang).toBe('en');
    const page = seoPages([], []).find((p) => p.path === '/en')!;
    expect(headTags(page)).toContain('hreflang="es-AR" href="https://www.chehagamos.com/de-visita"');
    expect(renderDocument('<html lang="es-AR"><head></head><body><div id="root"></div></body></html>', page, '')).toContain('<html lang="en">');
  });
});
