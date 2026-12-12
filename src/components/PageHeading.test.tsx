// @vitest-environment jsdom
import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

// El <title> del pre-renderizado (meta.ts) manda: el cliente no lo pisa con "h1 · marca" (09/12/2026). Antes pasaba en
// 826 de 954 páginas: Google renderiza JS y veía "Teatro Colón · Che, hagamos" en vez del título pensado para buscar.
const SSR = 'Qué hacer en Navidad 2026 en Buenos Aires: viernes 25 de diciembre';
const H1 = 'Qué hacer en Navidad en Buenos Aires: viernes 25 de diciembre';

/** Arma el HTML pre-renderizado de /agenda/navidad y recién ahí carga el componente (lo lee al cargarse). */
async function cargar(conPrerender = true) {
  vi.resetModules();
  history.replaceState(null, '', '/agenda/navidad');
  document.title = conPrerender ? SSR : 'Che, hagamos · ¿Qué hacemos hoy?';
  document.body.innerHTML = conPrerender ? `<div id="root"><h1 tabindex="-1" data-page-heading="">${H1}</h1></div>` : '<div id="root"></div>';
  const { PageHeading } = await import('./PageHeading');
  document.body.innerHTML = '';
  return PageHeading;
}

describe('título del documento', () => {
  it('la página pre-renderizada conserva su <title>', async () => {
    const PageHeading = await cargar();
    render(<PageHeading title={H1} />);
    expect(document.title).toBe(SSR);
  });

  it('si el h1 cambió desde el build (otro día, un filtro), el título sale del h1', async () => {
    const PageHeading = await cargar();
    render(<PageHeading title="Qué hacer en Navidad en Buenos Aires: 3 planes gratis" />);
    expect(document.title).toBe('Qué hacer en Navidad en Buenos Aires: 3 planes gratis · Che, hagamos');
  });

  it('al ir a otra página el título sale del h1, y al volver es otra vez el del pre-renderizado', async () => {
    const PageHeading = await cargar();
    history.pushState(null, '', '/lugares');
    const { rerender } = render(<PageHeading title="Lugares" />);
    expect(document.title).toBe('Lugares · Che, hagamos');
    history.pushState(null, '', '/agenda/navidad');
    rerender(<PageHeading title={H1} />);
    expect(document.title).toBe(SSR);
  });

  it('sin pre-renderizado (vite dev), el h1 con la marca', async () => {
    const PageHeading = await cargar(false);
    render(<PageHeading title={H1} />);
    expect(document.title).toBe(`${H1} · Che, hagamos`);
  });
});
