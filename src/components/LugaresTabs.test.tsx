// @vitest-environment jsdom
// Lugares en el menú con el Mapa como segunda vista (UX-13, 23/12/2026).
import { render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { RouterProvider } from '../router';
import { AppStateProvider } from '../state/AppState';
import { Layout } from './Layout';
import { LugaresTabs } from './LugaresTabs';

const abrir = (path: string, actual: 'lista' | 'mapa', mapa?: string) => {
  window.history.replaceState({}, '', path);
  render(
    <RouterProvider>
      <AppStateProvider>
        <Layout>
          <LugaresTabs actual={actual} {...(mapa ? { mapa } : {})} />
        </Layout>
      </AppStateProvider>
    </RouterProvider>,
  );
  const menu = screen.getByRole('navigation', { name: 'Principal' });
  const vistas = screen.getByRole('navigation', { name: 'Cómo ver los lugares' });
  return {
    enMenu: within(menu).getAllByRole('link').filter((a) => a.classList.contains('nav-link') && a.getAttribute('aria-current') === 'page').map((a) => a.textContent),
    vistas: within(vistas).getAllByRole('link'),
  };
};

afterEach(() => {
  document.body.innerHTML = '';
});

describe('Lugares: lista y mapa', () => {
  it('en la lista, el menú marca Lugares y el Mapa queda a un toque, con el tipo elegido', () => {
    const { enMenu, vistas } = abrir('/lugares', 'lista', '/mapa?tipo=comer');
    expect(enMenu).toEqual(['Lugares']);
    expect(vistas.map((a) => [a.textContent, a.getAttribute('href'), a.getAttribute('aria-current')])).toEqual([
      ['Lista', '/lugares', 'page'],
      ['Mapa', '/mapa?tipo=comer', null],
    ]);
  });

  it('en el mapa, el menú también marca Lugares y se vuelve a la lista', () => {
    const { enMenu, vistas } = abrir('/mapa', 'mapa');
    expect(enMenu).toEqual(['Lugares']);
    expect(vistas[0]).toHaveAttribute('href', '/lugares');
    expect(vistas[1]).toHaveAttribute('aria-current', 'page');
  });
});
