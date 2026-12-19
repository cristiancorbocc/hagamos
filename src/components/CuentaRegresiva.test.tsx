// @vitest-environment jsdom
import { renderToString } from 'react-dom/server';
import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { RouterProvider } from '../router';
import { CuentaRegresiva } from './CuentaRegresiva';

afterEach(() => vi.useRealTimers());

describe('CuentaRegresiva de la portada', () => {
  it('en el navegador cuenta con la fecha de hoy y lleva a la agenda de esa fecha, con el evento de clic', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-12-11T15:00:00-03:00'));
    render(<RouterProvider initialPath="/"><CuentaRegresiva /></RouterProvider>);
    const a = screen.getByRole('link', { name: /Faltan 13 días para Nochebuena/ });
    expect(a.getAttribute('href')).toBe('/agenda/nochebuena');
    expect(a.getAttribute('data-ev')).toBe('explore');
    expect(a.getAttribute('data-ev-id')).toBe('cuenta-nochebuena');
  });

  it('el mismo día dice "Hoy es"', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-12-25T10:00:00-03:00'));
    render(<RouterProvider initialPath="/"><CuentaRegresiva /></RouterProvider>);
    expect(screen.getByRole('link').textContent).toContain('Hoy es Navidad');
  });

  it('pasado el 1/1 no muestra nada', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2027-01-05T10:00:00-03:00'));
    const { container } = render(<RouterProvider initialPath="/"><CuentaRegresiva /></RouterProvider>);
    expect(container.textContent).toBe('');
  });

  it('el pre-render no dibuja nada (así no choca con el HTML de otro día al hidratar)', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-12-11T15:00:00-03:00'));
    expect(renderToString(<RouterProvider initialPath="/"><CuentaRegresiva /></RouterProvider>)).toBe('');
  });
});
