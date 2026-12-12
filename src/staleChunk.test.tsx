// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ErrorBoundary } from './components/ErrorBoundary';
import { isStaleChunkError, reloadOnce } from './staleChunk';

afterEach(() => sessionStorage.clear());

describe('trozos de JS de una versión anterior', () => {
  it('reconoce los mensajes de Chrome, Safari y Firefox, y no otros errores', () => {
    expect(isStaleChunkError(new TypeError('Failed to fetch dynamically imported module: https://x/assets/a.js'))).toBe(true);
    expect(isStaleChunkError(new TypeError('Importing a module script failed.'))).toBe(true);
    expect(isStaleChunkError(new TypeError('error loading dynamically imported module'))).toBe(true);
    expect(isStaleChunkError(new Error('Cannot read properties of undefined'))).toBe(false);
  });

  it('recarga una sola vez cada 30 segundos', () => {
    const reload = vi.fn();
    expect(reloadOnce(reload, 100_000)).toBe(true);
    expect(reloadOnce(reload, 110_000)).toBe(false);
    expect(reloadOnce(reload, 140_000)).toBe(true);
    expect(reload).toHaveBeenCalledTimes(2);
  });

  it('un error común sigue mostrando el mensaje para la persona', () => {
    const Boom = () => {
      throw new Error('otra cosa');
    };
    vi.spyOn(console, 'error').mockImplementation(() => {});
    render(
      <ErrorBoundary>
        <Boom />
      </ErrorBoundary>,
    );
    expect(screen.getByRole('heading', { name: /algo se rompió/i })).toBeTruthy();
  });
});
