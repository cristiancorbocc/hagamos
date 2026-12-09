import { beforeEach, describe, expect, it } from 'vitest';
import { preloadRoute } from './preloadRoute';
import { ssrComponents } from './ssrComponents';
import { DesafioPage } from './pages/DesafioPage';
import { FamosoPorBarrioPage } from './pages/FamosoPorBarrioPage';

// Al entrar directo a un juego se baja el trozo de ESE juego antes de montar: si no, el primer render muestra
// "Cargando…" un instante (o baja una página que no se usa).
describe('preloadRoute en Juegos', () => {
  beforeEach(() => {
    delete ssrComponents.Desafio;
    delete ssrComponents.FamosoPorBarrio;
    delete ssrComponents.Juegos;
  });

  it('/juegos/desafio precarga el Desafío del día y nada más', async () => {
    await preloadRoute('/juegos/desafio');
    expect(ssrComponents.Desafio).toBe(DesafioPage);
    expect(ssrComponents.FamosoPorBarrio).toBeUndefined();
    expect(ssrComponents.Juegos).toBeUndefined();
  });

  it('/juegos/famoso-por-barrio sigue precargando su juego', async () => {
    await preloadRoute('/juegos/famoso-por-barrio');
    expect(ssrComponents.FamosoPorBarrio).toBe(FamosoPorBarrioPage);
    expect(ssrComponents.Desafio).toBeUndefined();
  });
});
