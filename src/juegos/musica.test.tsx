// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { MUSICA_KEY, PISTAS, siguientePista, useMusica, usarFabrica, type Reproductor } from './musica';

class Falso implements Reproductor {
  src = '';
  preload = '';
  sonando = false;
  fin: (() => void) | null = null;
  play() {
    this.sonando = true;
    return Promise.resolve();
  }
  pause() {
    this.sonando = false;
  }
  addEventListener(_t: 'ended', fn: () => void) {
    this.fin = fn;
  }
}

describe('música de los juegos (dueño 08/12/2026: lo-fi y funk, "rotarlas 1 y 1")', () => {
  let a: Falso;
  beforeEach(() => {
    window.localStorage.clear();
    a = new Falso();
    usarFabrica(() => a);
  });
  afterEach(() => usarFabrica(() => null));

  it('alterna las dos pistas una y una', () => {
    expect(PISTAS).toHaveLength(2);
    expect(siguientePista(0)).toBe(1);
    expect(siguientePista(1)).toBe(0);
  });

  it('suena al empezar, al terminar una pista sigue la otra y para en la pausa', () => {
    const { result, rerender } = renderHook(({ sonar }) => useMusica(sonar), { initialProps: { sonar: true } });
    act(() => result.current.arrancar());
    expect(a.sonando).toBe(true);
    const primera = a.src;
    act(() => a.fin!());
    expect(a.src).not.toBe(primera);
    act(() => a.fin!());
    expect(a.src).toBe(primera);
    rerender({ sonar: false });
    expect(a.sonando).toBe(false);
    rerender({ sonar: true });
    expect(a.sonando).toBe(true);
  });

  it('el botón la apaga y la elección queda en el navegador', () => {
    const { result } = renderHook(() => useMusica(true));
    act(() => result.current.arrancar());
    act(() => result.current.alternar());
    expect(result.current.encendida).toBe(false);
    expect(a.sonando).toBe(false);
    expect(window.localStorage.getItem(MUSICA_KEY)).toBe('no');
    // Apagada, empezar otra partida no la prende.
    const b = renderHook(() => useMusica(true));
    a.sonando = false;
    act(() => b.result.current.arrancar());
    expect(a.sonando).toBe(false);
  });
});
