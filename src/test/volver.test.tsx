// @vitest-environment jsdom
import { act, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BackLink, RouterProvider, takeRestoreY, useRouter } from '../router';

/** Navega desde la lista con filtros a una ficha y muestra el “Volver”. */
function Harness() {
  const { path, navigate } = useRouter();
  return path.startsWith('/agenda/') ? (
    <BackLink fallback="/agenda">← Volver</BackLink>
  ) : (
    <button type="button" onClick={() => navigate('/agenda/obra')}>
      Abrir ficha
    </button>
  );
}

describe('Volver conserva los filtros', () => {
  it('lleva a la lista con su búsqueda (?zona=, ?gratis=) y no a la lista limpia', () => {
    window.history.replaceState(null, '', '/agenda?zona=centro&gratis=1');
    render(
      <RouterProvider>
        <Harness />
      </RouterProvider>,
    );
    act(() => screen.getByRole('button', { name: 'Abrir ficha' }).click());
    expect(screen.getByRole('link', { name: '← Volver' })).toHaveAttribute('href', '/agenda?zona=centro&gratis=1');
  });

  it('entrando directo, vuelve al destino por defecto', () => {
    window.history.replaceState(null, '', '/agenda/obra');
    render(
      <RouterProvider>
        <BackLink fallback="/agenda">← Volver</BackLink>
      </RouterProvider>,
    );
    expect(screen.getByRole('link', { name: '← Volver' })).toHaveAttribute('href', '/agenda');
  });

  it('al volver atrás recupera el lugar de la lista una sola vez', () => {
    render(
      <RouterProvider>
        <span />
      </RouterProvider>,
    );
    act(() => {
      window.dispatchEvent(new PopStateEvent('popstate', { state: { y: 640 } }));
    });
    expect(takeRestoreY()).toBe(640);
    expect(takeRestoreY()).toBeNull();
  });
});
