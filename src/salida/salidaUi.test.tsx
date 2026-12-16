// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RouterProvider, matchRoute } from '../router';
import { SumarASalida } from '../components/SumarASalida';
import { MiSalidaAcceso } from '../components/MiSalidaAcceso';
import { MiSalidaPanel } from '../components/MiSalidaPanel';
import { VotarPage } from '../pages/VotarPage';
import { PLACES } from '../places/places';
import { PLACE_COORDS } from '../places/coords';
import { writeSalida } from './miSalida';

const [a, b] = PLACES.filter((p) => p.zone !== 'Escapadas' && PLACE_COORDS[p.id]);

describe('Mi salida en pantalla', () => {
  beforeEach(() => window.localStorage.clear());

  it('"+ Mi lista" muestra el acceso flotante con la cuenta y la primera vez explica cómo funciona', async () => {
    const user = userEvent.setup();
    render(
      <RouterProvider>
        <SumarASalida kind="lugar" id={a!.id} title={a!.name} />
        <MiSalidaAcceso />
      </RouterProvider>,
    );
    expect(screen.queryByRole('button', { name: /^Mi lista\s*\d/ })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^Agregar a mi lista/ }));
    expect(screen.getByRole('button', { name: /^Está en tu lista/ })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: /^Mi lista\s*\d/ })).toHaveTextContent('1');
    expect(window.localStorage.getItem('hagamos:lista-explicada')).toBe('1');
  });

  it('en /guardadas no flota el acceso (la página ya es esa lista)', () => {
    writeSalida([{ k: 'lugar', id: a!.id }]);
    render(
      <RouterProvider initialPath="/guardadas">
        <MiSalidaAcceso />
      </RouterProvider>,
    );
    expect(screen.queryByRole('button', { name: /^Mi lista\s*\d/ })).not.toBeInTheDocument();
  });

  it('el panel muestra la lista, la caminata y el botón de WhatsApp (sin votar, dueño 16/12)', () => {
    writeSalida([
      { k: 'lugar', id: a!.id },
      { k: 'lugar', id: b!.id },
    ]);
    render(
      <RouterProvider>
        <MiSalidaPanel onClose={() => undefined} />
      </RouterProvider>,
    );
    expect(screen.getByRole('list', { name: 'Cómo funciona Mi lista' })).toBeInTheDocument();
    const lista = document.querySelector('ol.salida-lista') as HTMLElement;
    expect(within(lista).getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByText(/min a pie|bondi/)).toBeInTheDocument();
    const mandar = screen.getByRole('link', { name: /Mandar mi lista por WhatsApp/ });
    expect(decodeURIComponent(mandar.getAttribute('href')!)).toContain(`https://www.chehagamos.com/lugares/${a!.id}`);
    expect(screen.queryByRole('link', { name: /votar/i })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: `Subir “${a!.name}”` })).toBeDisabled();
  });

});

describe('/votar', () => {
  it('ruta propia; muestra los planes del link, sin votar', () => {
    expect(matchRoute('/votar')).toEqual({ name: 'votar' });
    window.history.replaceState({}, '', `/votar?p=l-${a!.id},l-${b!.id},l-no-existe`);
    render(
      <RouterProvider>
        <VotarPage />
      </RouterProvider>,
    );
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Te pasaron estos planes');
    expect(screen.queryByRole('link', { name: /Voto por esta/ })).not.toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /^Agregar a mi lista/ })).toHaveLength(2);
    expect(screen.getByRole('heading', { level: 2, name: a!.name })).toBeInTheDocument();
  });

  it('un link vacío o roto no rompe: ofrece armar la propia', () => {
    window.history.replaceState({}, '', '/votar?p=<script>');
    render(
      <RouterProvider>
        <VotarPage />
      </RouterProvider>,
    );
    expect(screen.getByText(/no trae planes/)).toBeInTheDocument();
  });
});
