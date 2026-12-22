// @vitest-environment jsdom
import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from '../App';
import { ALL_MISSIONS } from '../content/catalog';
import { matchRoute } from '../router';
import { memoryStore } from '../test/fixtures';
import { BARRIO_INTROS, PLACE_DETAILS } from './details';
import { PLACES } from './places';

const renderAt = (path: string) => {
  window.history.replaceState({}, '', path);
  return render(<App catalog={[...ALL_MISSIONS]} includesDrafts={false} localStore={memoryStore()} sessionStore={memoryStore()} />);
};

describe('páginas de lugar y de barrio', () => {
  it('cada lugar tiene contenido propio, sin horarios ni precios', () => {
    for (const p of PLACES) {
      const d = PLACE_DETAILS[p.id];
      expect(d, p.id).toBeDefined();
      expect(d!.about.split(/\s+/).length, p.id).toBeGreaterThanOrEqual(25);
      expect(d!.tip.length, p.id).toBeGreaterThan(20);
      expect(`${d!.about} ${d!.tip}`, p.id).not.toMatch(/\$\s?\d|\d{1,2}(:\d{2})?\s*(hs|horas)\b|pesos/i);
    }
    for (const b of Object.keys(BARRIO_INTROS)) expect(PLACES.filter((p) => p.barrio === b).length, b).toBeGreaterThanOrEqual(2);
  });

  it('rutas propias', () => {
    expect(matchRoute('/lugares/teatro-colon')).toEqual({ name: 'places', id: 'teatro-colon' });
    expect(matchRoute('/barrios/la-boca')).toEqual({ name: 'places', barrio: 'la-boca' });
  });

  it('un lugar: migas de pan, foto con descripción, consejo, cómo llegar y preguntas', () => {
    renderAt('/lugares/teatro-colon');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Teatro Colón');
    const crumbs = screen.getByRole('navigation', { name: 'Estás en' });
    expect(within(crumbs).getByRole('link', { name: 'Lugares' })).toHaveAttribute('href', '/lugares');
    expect(screen.getByAltText('Teatro Colón, San Nicolás')).toBeInTheDocument();
    expect(screen.getByText(/Consejo:/)).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /Cómo llegar/ })[0]).toHaveAttribute('data-ev', 'directions_click');
    expect(screen.getByText('¿Dónde queda Teatro Colón?')).toBeInTheDocument();
  });

  it('un barrio: introducción, sus lugares y preguntas', () => {
    renderAt('/barrios/la-boca');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Qué hacer en La Boca');
    expect(screen.getByRole('link', { name: 'Caminito' })).toHaveAttribute('href', '/lugares/caminito');
    expect(screen.getByText('¿Qué hacer en La Boca?')).toBeInTheDocument();
  });

  it('lo que no existe es una página no encontrada', () => {
    renderAt('/lugares/no-existe');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/no existe/i);
  });

  it('donde no hay foto propia pide una, y donde la hay no', () => {
    const { unmount } = renderAt('/lugares/el-ferroviario');
    expect(screen.getByRole('link', { name: 'Mandala y sale con tu nombre' })).toHaveAttribute('href', '/fotosbuenosaires');
    unmount();
    const r = renderAt('/lugares/negro-cueva-de-cafe');
    expect(screen.getByRole('link', { name: 'Mandala y sale con tu nombre' })).toBeInTheDocument();
    r.unmount();
    renderAt('/lugares/teatro-colon');
    expect(screen.queryByRole('link', { name: 'Mandala y sale con tu nombre' })).toBeNull();
  });
});
