// @vitest-environment jsdom
import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from '../App';
import { ALL_MISSIONS } from '../content/catalog';
import { matchRoute } from '../router';
import { llmsTxt, seoPages } from '../seo/meta';
import { memoryStore } from '../test/fixtures';
import { PLACES } from './places';
import { TYPE_PAGES, placesOfType, typeFaq, typePath } from './typePages';

const renderAt = (path: string) => {
  window.history.replaceState({}, '', path);
  return render(<App catalog={[...ALL_MISSIONS]} includesDrafts={false} localStore={memoryStore()} sessionStore={memoryStore()} />);
};

describe('páginas por tipo de plan', () => {
  it('ninguna es flaca: 5 lugares o más, intro de verdad, sin horarios ni precios y sin decir app', () => {
    const slugs = new Set<string>();
    for (const t of TYPE_PAGES) {
      expect(slugs.has(t.slug), t.slug).toBe(false);
      slugs.add(t.slug);
      expect(placesOfType(t).length, t.slug).toBeGreaterThanOrEqual(5);
      expect(t.intro.split(/\s+/).length, t.slug).toBeGreaterThanOrEqual(35);
      expect(`${t.title} ${t.intro} ${t.question}`, t.slug).not.toMatch(/\$\s?\d|\d{1,2}(:\d{2})?\s*(hs|horas)\b|pesos|\bapp\b/i);
      for (const id of t.ids ?? []) expect(PLACES.some((p) => p.id === id), id).toBe(true);
    }
  });

  it('ruta propia que no choca con la de un lugar', () => {
    expect(matchRoute('/lugares/tipo/pizzerias')).toEqual({ name: 'places', tipo: 'pizzerias' });
    expect(matchRoute('/lugares/guerrin')).toEqual({ name: 'places', id: 'guerrin' });
  });

  it('la página: migas, intro, mapa filtrado, la lista, preguntas y las otras listas', () => {
    renderAt('/lugares/tipo/pizzerias');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Pizzerías clásicas de Buenos Aires');
    const crumbs = screen.getByRole('navigation', { name: 'Estás en' });
    expect(within(crumbs).getByRole('link', { name: 'Lugares' })).toHaveAttribute('href', '/lugares');
    expect(screen.getByRole('link', { name: 'Ver en el mapa' })).toHaveAttribute('href', '/mapa?tipo=comer');
    expect(screen.getByRole('article', { name: 'Güerrín' })).toBeInTheDocument();
    expect(screen.getByText('¿Dónde comer pizza en Buenos Aires?')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Bodegones' })).toHaveAttribute('href', '/lugares/tipo/bodegones');
  });

  it('un tipo que no existe da 404', () => {
    renderAt('/lugares/tipo/no-existe');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/no (existe|encontramos)/i);
  });

  it('la ficha de un lugar enlaza a la lista de su tipo', () => {
    renderAt('/lugares/guerrin');
    expect(screen.getByRole('link', { name: 'Pizzerías clásicas de Buenos Aires' })).toHaveAttribute('href', '/lugares/tipo/pizzerias');
  });

  it('SEO y GEO: página prerenderizada con lista, preguntas y migas, y en llms.txt', () => {
    const pages = seoPages([], [], '2026-12-04');
    for (const t of TYPE_PAGES) {
      const page = pages.find((p) => p.path === typePath(t.slug));
      expect(page, t.slug).toBeDefined();
      expect(page!.file).toBe(`lugares/tipo/${t.slug}.html`);
      expect(page!.listed).toBe(true);
      const types = page!.jsonLd.map((j) => (j as { '@type': string })['@type']);
      expect(types).toEqual(['CollectionPage', 'FAQPage', 'BreadcrumbList', 'CollectionPage']);
      expect(typeFaq(t)[0]!.a).toContain(placesOfType(t)[0]!.name);
    }
    expect(llmsTxt([], [])).toContain('/lugares/tipo/pizzerias');
  });
});
