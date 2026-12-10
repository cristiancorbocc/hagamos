// Links compartidos que traen la elección en la dirección (auditoría PRO-06 y PRO-01, 10/12/2026). El HTML
// pre-armado se hace sin la parte "?…"; al hidratar con el link de verdad tiene que quedar a la vista lo que pide el
// link, sin que React tenga que rehacer la página. Antes, /arma-tu-salida?con=amigos abría con "En pareja" marcado y
// /buscar?q=tango abría vacío: el estado leía la dirección, pero el HTML viejo quedaba en pantalla.
import { act, type ReactNode } from 'react';
import { hydrateRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it } from 'vitest';
import { ALL_MISSIONS } from '../content/catalog';
import { SalidaPage } from '../pages/SalidaPage';
import { SearchPage } from '../pages/SearchPage';
import { RouterProvider } from '../router';
import { AppStateProvider } from '../state/AppState';
import { memoryStore } from './fixtures';

const AHORA = new Date('2026-12-10T15:00:00Z');
let root: Root | null = null;
let container: HTMLElement | null = null;

afterEach(() => {
  act(() => root?.unmount());
  container?.remove();
  root = null;
  container = null;
  window.history.replaceState({}, '', '/');
});

/** Arma el HTML como el pre-render (sin "?…") y lo hidrata con el link completo. Devuelve los errores recuperados. */
async function hidratarCon(ruta: string, link: string, arbol: () => ReactNode): Promise<unknown[]> {
  window.history.replaceState({}, '', ruta);
  const html = renderToString(arbol());
  container = document.createElement('div');
  container.innerHTML = html;
  document.body.appendChild(container);
  window.history.replaceState({}, '', link);
  const errores: unknown[] = [];
  await act(async () => {
    root = hydrateRoot(container as HTMLElement, arbol(), { onRecoverableError: (e) => errores.push(e) });
  });
  return errores;
}

const salida = () => (
  <RouterProvider initialPath="/arma-tu-salida">
    <SalidaPage now={AHORA} />
  </RouterProvider>
);

const buscar = () => (
  <AppStateProvider catalog={[...ALL_MISSIONS]} includesDrafts={false} localStore={memoryStore()} sessionStore={memoryStore()}>
    <RouterProvider initialPath="/buscar">
      <SearchPage />
    </RouterProvider>
  </AppStateProvider>
);

const chip = (nombre: string) =>
  [...(container as HTMLElement).querySelectorAll('button')].find((b) => b.textContent?.trim().replace(/^✓\s*/, '') === nombre);

describe('links con la elección en la dirección', () => {
  it('/arma-tu-salida?con=amigos abre con "Con amigos" marcado y la dirección intacta', async () => {
    const errores = await hidratarCon('/arma-tu-salida', '/arma-tu-salida?con=amigos', salida);
    expect(errores).toEqual([]);
    expect(chip('Con amigos')).toHaveAttribute('aria-pressed', 'true');
    expect(chip('En pareja')).toHaveAttribute('aria-pressed', 'false');
    expect(window.location.search).toBe('?con=amigos');
  });

  it('/arma-tu-salida?con=chicos&cuando=manana respeta los dos', async () => {
    const errores = await hidratarCon('/arma-tu-salida', '/arma-tu-salida?cuando=manana&con=chicos', salida);
    expect(errores).toEqual([]);
    expect(chip('Con chicos')).toHaveAttribute('aria-pressed', 'true');
    expect(chip('Mañana')).toHaveAttribute('aria-pressed', 'true');
    expect(chip('Hoy')).toHaveAttribute('aria-pressed', 'false');
  });

  it('/arma-tu-salida sin "?…" queda igual que el HTML y no escribe la dirección', async () => {
    const errores = await hidratarCon('/arma-tu-salida', '/arma-tu-salida', salida);
    expect(errores).toEqual([]);
    expect(chip('En pareja')).toHaveAttribute('aria-pressed', 'true');
    expect(window.location.search).toBe('');
  });

  it('/buscar?q=tango abre con la búsqueda hecha', async () => {
    const errores = await hidratarCon('/buscar', '/buscar?q=tango', buscar);
    expect(errores).toEqual([]);
    expect((container as HTMLElement).querySelector('input[type="search"]')).toHaveValue('tango');
    expect((container as HTMLElement).textContent).toMatch(/Tango/);
    expect(window.location.search).toBe('?q=tango');
  });
});
