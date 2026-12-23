// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { matchRoute, RouterProvider } from '../router';
import { AppStateProvider } from '../state/AppState';
import { ALL_MISSIONS as BASE } from '../content/catalog';
import { CASA_MISSIONS } from '../content/catalogCasa';
import { setCatalogExtra } from '../content/catalogExtra';
import { PLACES } from '../places/places';
import { seoPages } from '../seo/meta';
import { EnCasaPage, EquiposPage } from '../pages/ColeccionesPage';
import { PUBLICOS_CASA, gruposEnCasa, ideasEnCasa, publicoCasaFromSlug } from './enCasa';
import { IDEAS_EQUIPOS, OBJETIVOS_ORDEN } from './equipos';

// El sitio suma las ideas de casa en un trozo aparte (catalogExtra.ts); acá se fijan como hace el servidor.
setCatalogExtra(CASA_MISSIONS);
const ALL_MISSIONS = [...BASE, ...CASA_MISSIONS];

describe('planes en casa (07/12/2026)', () => {
  it('solo ideas que se hacen en casa, y cada una en una sola sección', () => {
    const casa = ideasEnCasa(ALL_MISSIONS);
    expect(casa.length).toBeGreaterThanOrEqual(60);
    expect(casa.every((m) => m.setting !== 'out')).toBe(true);
    const grupos = gruposEnCasa(casa);
    const ids = grupos.flatMap((g) => g.ideas.map((m) => m.id));
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.length).toBe(casa.length);
    for (const p of PUBLICOS_CASA) expect(ideasEnCasa(ALL_MISSIONS, p.audience).length, p.slug).toBeGreaterThan(0);
  });

  it('rutas: /ideas/en-casa, una por público y /ideas/equipos', () => {
    expect(matchRoute('/ideas/en-casa')).toEqual({ name: 'coleccion', kind: 'casa' });
    expect(matchRoute('/ideas/en-casa/pareja')).toEqual({ name: 'coleccion', kind: 'casa', slug: 'pareja' });
    expect(matchRoute('/ideas/equipos')).toEqual({ name: 'coleccion', kind: 'equipos' });
    expect(publicoCasaFromSlug('con-chicos')?.audience).toBe('family');
    expect(publicoCasaFromSlug('<script>')).toBeNull();
    const paths = seoPages(ALL_MISSIONS).map((p) => p.path);
    for (const p of ['/ideas/en-casa', '/ideas/en-casa/pareja', '/ideas/en-casa/con-chicos', '/ideas/equipos']) expect(paths).toContain(p);
  });

  it('la página muestra los públicos y las ideas', () => {
    render(
      <AppStateProvider>
        <RouterProvider>
          <EnCasaPage publico={publicoCasaFromSlug('pareja')!} />
        </RouterProvider>
      </AppStateProvider>,
    );
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Planes en casa en pareja');
    expect(screen.getByRole('link', { name: 'En pareja' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getAllByRole('article').length).toBe(ideasEnCasa(ALL_MISSIONS, 'couple').length);
  });
});

describe('ideas para equipos (07/12/2026)', () => {
  it('cada lugar existe en la guía (verificado), sin precios ni la palabra "app", y hay de cada objetivo', () => {
    const ids = new Set(PLACES.map((p) => p.id));
    for (const i of IDEAS_EQUIPOS) {
      for (const l of i.lugares) expect(ids.has(l), `${i.id}: ${l}`).toBe(true);
      const texto = [i.titulo, i.gancho, ...i.pasos].join(' ');
      expect(texto, i.id).not.toMatch(/\$|\bapp\b|pesos|USD/i);
      expect(i.pasos.length).toBeGreaterThanOrEqual(3);
      expect(i.lugares.length > 0 || i.formato === 'oficina' || i.extra, i.id).toBeTruthy();
    }
    for (const o of OBJETIVOS_ORDEN) expect(IDEAS_EQUIPOS.some((i) => i.objetivo === o), o).toBe(true);
    expect(new Set(IDEAS_EQUIPOS.map((i) => i.id)).size).toBe(IDEAS_EQUIPOS.length);
  });

  it('filtro por tamaño del grupo', () => {
    render(
      <RouterProvider>
        <EquiposPage />
      </RouterProvider>,
    );
    expect(screen.getAllByRole('article').length).toBe(IDEAS_EQUIPOS.length);
    fireEvent.click(screen.getByRole('button', { name: 'Más de 30 personas' }));
    expect(screen.getAllByRole('article').length).toBe(IDEAS_EQUIPOS.filter((i) => i.tamanios.includes('grande')).length);
    expect(screen.getByRole('link', { name: 'El Querandí' })).toHaveAttribute('href', '/lugares/el-querandi');
  });
});

describe('subsecciones de Ideas (07/12/2026)', () => {
  it('cada ruta de Ideas sabe en qué pestaña está', async () => {
    const { seccionIdeasDe, IDEAS_SECCIONES } = await import('./secciones');
    expect(seccionIdeasDe('/ideas')?.label).toBe('Todas las ideas');
    // UX-12: Armá tu salida es la puerta única y el test, un atajo suyo.
    expect(IDEAS_SECCIONES[0]?.to).toBe('/arma-tu-salida');
    expect(IDEAS_SECCIONES.some((s) => s.to === '/que-plan-va-con-vos')).toBe(false);
    expect(seccionIdeasDe('/que-plan-va-con-vos')?.label).toBe('Armá tu salida');
    expect(seccionIdeasDe('/ideas/en-casa/pareja')?.label).toBe('Planes caseros');
    expect(seccionIdeasDe('/ideas/equipos')?.label).toBe('Planes empresariales');
    expect(seccionIdeasDe('/familia/bebes')?.label).toBe('Planes familiares');
    expect(seccionIdeasDe('/idea/casa-001')?.label).toBe('Todas las ideas');
    expect(seccionIdeasDe('/agenda')).toBeNull();
    expect(seccionIdeasDe('/ideasx')).toBeNull();
    for (const s of IDEAS_SECCIONES) expect(matchRoute(s.to).name).not.toBe('not-found');
  });

  it('las páginas de Ideas muestran las pestañas con la actual marcada', () => {
    window.history.replaceState({}, '', '/ideas/equipos');
    render(
      <RouterProvider>
        <EquiposPage />
      </RouterProvider>,
    );
    const tabs = screen.getByRole('navigation', { name: 'Secciones de Ideas' });
    expect(within(tabs).getByRole('link', { name: 'Planes empresariales' })).toHaveAttribute('aria-current', 'page');
    expect(within(tabs).getByRole('link', { name: 'Planes caseros' })).not.toHaveAttribute('aria-current');
    window.history.replaceState({}, '', '/');
  });
});
