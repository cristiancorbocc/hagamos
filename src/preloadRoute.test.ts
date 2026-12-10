import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { preloadRoute } from './preloadRoute';
import { ssrComponents } from './ssrComponents';
import { DesafioPage } from './pages/DesafioPage';
import { FamosoPorBarrioPage } from './pages/FamosoPorBarrioPage';
import { IdeasPage } from './pages/IdeasPage';
import { IdeaDetailPage } from './pages/IdeaDetailPage';

// Ideas y su detalle viajan aparte desde el 10/12/2026 (auditoría ING-05): liberaron 4,5 kB de los 150 de la primera
// visita. Si App las vuelve a importar de entrada, el lugar se pierde sin que nadie lo note hasta el próximo tope.
describe('preloadRoute en Ideas', () => {
  beforeEach(() => {
    delete ssrComponents.Ideas;
    delete ssrComponents.Idea;
  });
  afterEach(() => {
    ssrComponents.Ideas = IdeasPage;
    ssrComponents.Idea = IdeaDetailPage;
  });

  it('/ideas y /idea/<id> bajan su página antes de montar', async () => {
    await preloadRoute('/ideas');
    expect(ssrComponents.Ideas).toBe(IdeasPage);
    expect(ssrComponents.Idea).toBeUndefined();
    await preloadRoute('/idea/cualquiera');
    expect(ssrComponents.Idea).toBe(IdeaDetailPage);
  });

  it('App no las importa de entrada: van con import() aparte', () => {
    const app = readFileSync('src/App.tsx', 'utf8');
    expect(app).not.toMatch(/^import .* from '\.\/pages\/(IdeasPage|IdeaDetailPage)';$/m);
    expect(app).toContain("import('./pages/IdeasPage')");
    expect(app).toContain("import('./pages/IdeaDetailPage')");
  });
});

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
