// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cargarEstilosFichas } from './estilosFichas';
import { conTransicion } from './router';

afterEach(() => {
  document.head.innerHTML = '';
  vi.useRealTimers();
  Reflect.deleteProperty(document, 'startViewTransition');
});

describe('estilos de fichas', () => {
  it('si falla la descarga, no rompe y vuelve a pedir el archivo una vez', async () => {
    vi.useFakeTimers();
    document.head.innerHTML = '<link rel="stylesheet" href="/assets/fichas-abc.css">';
    const viejo = document.querySelector('link');
    await cargarEstilosFichas(() => Promise.reject(new Error('Unable to preload CSS')), 10);
    expect(document.querySelector('link')).toBe(viejo);
    vi.advanceTimersByTime(10);
    const links = document.querySelectorAll('link');
    expect(links).toHaveLength(1);
    expect(links[0]).not.toBe(viejo);
    expect(links[0]?.getAttribute('href')).toContain('/assets/fichas-abc.css');
  });

  it('si carga bien, no toca nada', async () => {
    vi.useFakeTimers();
    document.head.innerHTML = '<link rel="stylesheet" href="/assets/fichas-abc.css">';
    const viejo = document.querySelector('link');
    await cargarEstilosFichas(() => Promise.resolve(), 10);
    vi.advanceTimersByTime(10);
    expect(document.querySelector('link')).toBe(viejo);
  });
});

describe('transición entre páginas', () => {
  it('si el navegador cancela la animación, la página cambia igual y el rechazo queda atendido', () => {
    const ready = Promise.reject(new DOMException('Viewport size changed', 'InvalidStateError'));
    const atender = vi.spyOn(ready, 'catch');
    Object.assign(document, {
      startViewTransition: (cb: () => void) => {
        cb();
        return { ready };
      },
    });
    const cambio = vi.fn();
    conTransicion(cambio);
    expect(cambio).toHaveBeenCalledOnce();
    expect(atender).toHaveBeenCalledOnce();
  });
});
