// @vitest-environment jsdom
import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { VolverArriba } from './VolverArriba';

/** Baja la página más de tres pantallas, como quien recorre una lista larga. */
async function bajar() {
  Object.defineProperty(window, 'scrollY', { value: window.innerHeight * 4, configurable: true });
  await act(async () => {
    window.dispatchEvent(new Event('scroll'));
    await new Promise((r) => setTimeout(r, 50));
  });
}

afterEach(() => {
  Object.defineProperty(window, 'scrollY', { value: 0, configurable: true });
});

describe('Volver arriba', () => {
  it('no aparece arriba de todo', () => {
    render(<VolverArriba />);
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('en castellano dice "Volver arriba"', async () => {
    render(<VolverArriba />);
    await bajar();
    expect(screen.getByRole('button', { name: 'Volver arriba' })).toBeInTheDocument();
  });

  it('en las páginas en inglés dice "Back to top" (PRO-04)', async () => {
    render(<VolverArriba en />);
    await bajar();
    expect(screen.getByRole('button', { name: 'Back to top' })).toBeInTheDocument();
    expect(screen.queryByText('Volver arriba')).toBeNull();
  });
});
