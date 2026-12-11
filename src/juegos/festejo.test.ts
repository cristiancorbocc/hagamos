import { describe, expect, it } from 'vitest';
import { rachas } from './festejo';

const j = (equipo: number, puntos: number, tipo: 'juego' | 'falta' | 'ajuste' = 'juego', anulada?: boolean) => ({ equipo, puntos, tipo, anulada });

describe('rachas', () => {
  it('cuenta aciertos seguidos de cada equipo', () => {
    expect(rachas([j(0, 10), j(1, 10), j(0, 5), j(0, 10)], 2)).toEqual([3, 1]);
  });
  it('una jugada sin puntos o una falta corta la racha', () => {
    expect(rachas([j(0, 10), j(0, 10), j(0, 0), j(1, 10), j(1, 10), j(1, 0, 'falta')], 2)).toEqual([0, 0]);
  });
  it('ignora lo anulado y los ajustes; una partida vacía no tiene rachas', () => {
    expect(rachas([j(0, 10), j(0, 10, 'juego', true), j(0, -3, 'ajuste')], 2)).toEqual([1, 0]);
    expect(rachas([], 3)).toEqual([0, 0, 0]);
  });
});
