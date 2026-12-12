// @vitest-environment jsdom
import { existsSync } from 'node:fs';
import { looseAll } from '../test/ld';
import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from '../App';
import { ALL_MISSIONS } from '../content/catalog';
import { BlogRoute } from '../pages/BlogPage';
import { PLACES } from '../places/places';
import { matchRoute } from '../router';
import { llmsTxt, seoPages } from '../seo/meta';
import { ssrComponents } from '../ssrComponents';
import { memoryStore } from '../test/fixtures';
import { POSTS, postPath, postText } from './posts';

// En los tests el blog se renderiza al toque, como en el pre-render.
ssrComponents.Blog = BlogRoute;

const renderAt = (path: string, catalog = ALL_MISSIONS) => {
  window.history.replaceState({}, '', path);
  return render(<App catalog={[...catalog]} includesDrafts={false} localStore={memoryStore()} sessionStore={memoryStore()} />);
};

describe('blog: contenido', () => {
  it('slugs únicos, títulos y descripciones de largo razonable', () => {
    expect(new Set(POSTS.map((p) => p.slug)).size).toBe(POSTS.length);
    for (const p of POSTS) {
      expect(p.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(p.title.length).toBeLessThanOrEqual(80);
      expect(p.description.length).toBeLessThanOrEqual(160);
      expect(p.published).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it('no afirma horarios ni precios y no usa la palabra gratis para algo pago', () => {
    // Precios y horarios solo en guías con fecha de verificación (post.verified), y no más viejos que 60 días.
    for (const p of POSTS.filter((x) => !x.verified)) expect(postText(p), p.slug).not.toMatch(/\$\s?\d|\d{1,2}(:\d{2})?\s*(hs|horas)\b|pesos/i);
  });

  it('cada guía publicada tiene su imagen para compartir (si falta: node scripts/og-posts.mjs)', () => {
    for (const p of POSTS.filter((x) => x.status === 'published'))
      expect(existsSync(`public/og/blog/${p.slug}.jpg`), `${p.slug}: correr node scripts/og-posts.mjs`).toBe(true);
  });

  it('los precios y horarios verificados no están vencidos (más de 60 días: volver a verificar o sacarlos)', () => {
    const limit = new Date(Date.now() - 60 * 86400 * 1000).toISOString().slice(0, 10);
    for (const p of POSTS.filter((x) => x.verified)) {
      expect(p.verified, p.slug).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(p.verified! >= limit, `${p.slug}: verificado el ${p.verified}`).toBe(true);
      // Sin fuentes a la vista no hay dato verificado.
      expect(p.sources?.length ?? 0, `${p.slug}: fuentes`).toBeGreaterThan(0);
      for (const s of p.sources ?? []) expect(s.url, p.slug).toMatch(/^https:\/\//);
    }
  });

  it('cada lugar citado existe y cada lista trae algo con el catálogo real', () => {
    for (const p of POSTS) {
      for (const b of p.blocks) {
        if (b.type === 'places') for (const id of b.ids) expect(PLACES.some((x) => x.id === id)).toBe(true);
      }
    }
    renderAt('/blog/que-hacer-con-chicos-en-buenos-aires');
    // Cuatro listas de planes por edad, el Museo River (de 6 en adelante) y los lugares: ninguna vacía.
    const lists = document.querySelectorAll('.blog-post > .card-list');
    expect(lists.length).toBe(6);
    for (const l of lists) expect(l.children.length).toBeGreaterThan(0);
  });
});

describe('blog: páginas', () => {
  it('rutas propias', () => {
    expect(matchRoute('/blog')).toEqual({ name: 'blog' });
    expect(matchRoute('/blog/que-hacer-gratis-en-buenos-aires')).toEqual({ name: 'blog', slug: 'que-hacer-gratis-en-buenos-aires' });
  });

  it('el índice lista las guías publicadas con link', () => {
    renderAt('/blog');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Blog');
    const first = POSTS.find((p) => p.status === 'published' && (p.lang ?? 'es') === 'es')!;
    expect(screen.getByRole('link', { name: first.title })).toHaveAttribute('href', postPath(first.slug));
  });

  it('un artículo muestra autoría, lugares con “Cómo llegar” y botón a la agenda', () => {
    renderAt('/blog/que-hacer-gratis-en-buenos-aires');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Qué hacer gratis en Buenos Aires');
    // Firma de revisión: ClaudiA (decisión del dueño, 09/12/2026, auditoría GEO-02/CON-06).
    expect(screen.getByText(/Escrita y revisada por ClaudiA \(IA\)/)).toBeInTheDocument();
    const places = screen.getAllByRole('article').filter((a) => a.classList.contains('place-card'));
    expect(places.length).toBeGreaterThan(0);
    for (const card of places) expect(within(card).getByText('Gratis')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ver lo gratis en la agenda' })).toHaveAttribute('href', '/agenda/gratis');
  });

  it('un artículo que no existe es una página no encontrada', () => {
    renderAt('/blog/no-existe');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/no existe/i);
  });

  it('SEO: índice y artículos pre-renderizados con BlogPosting, preguntas y migas; en llms.txt', () => {
    const pages = seoPages([], []);
    const index = pages.find((p) => p.path === '/blog')!;
    expect(looseAll(index.jsonLd)[0]!['@type']).toBe('Blog');
    for (const post of POSTS.filter((p) => p.status === 'published')) {
      const page = pages.find((p) => p.path === postPath(post.slug))!;
      expect(page.file).toBe(`blog/${post.slug}.html`);
      expect(page.type).toBe('article');
      expect(looseAll(page.jsonLd).map((ld) => ld['@type'])).toEqual(['BlogPosting', 'FAQPage', 'BreadcrumbList']);
      expect(page.description.length).toBeLessThanOrEqual(160);
    }
    expect(llmsTxt([])).toContain('/blog/que-hacer-en-buenos-aires-con-lluvia');
  });
});

describe('blog: temas, índice y relacionadas', () => {
  it('cada guía tiene de 1 a 3 temas válidos y cada tema usado tiene su página', async () => {
    const { BLOG_TAGS, tagPath } = await import('./posts');
    for (const p of POSTS) {
      expect(p.tags?.length, p.slug).toBeGreaterThanOrEqual(1);
      expect(p.tags!.length, p.slug).toBeLessThanOrEqual(3);
      for (const t of p.tags!) expect(BLOG_TAGS[t], `${p.slug}: ${t}`).toBeDefined();
    }
    expect(matchRoute(tagPath('gratis'))).toEqual({ name: 'blog', tag: 'gratis' });
  });

  it('el índice filtra por tema con links reales y cuenta las guías', () => {
    renderAt('/blog/tema/gratis');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Guías: gratis');
    const nav = screen.getByRole('navigation', { name: 'Temas del blog' });
    expect(within(nav).getByRole('link', { name: /Gratis/ })).toHaveAttribute('aria-current', 'page');
    const n = POSTS.filter((p) => p.status === 'published' && (p.lang ?? 'es') === 'es' && p.tags?.includes('gratis')).length;
    expect(document.querySelector(".blog .filter-result")).toHaveTextContent(`${n} guías`);
  });

  it('un tema que no existe es una página no encontrada', () => {
    renderAt('/blog/tema/no-existe');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/no existe/i);
  });

  it('una guía muestra sus temas, el índice con saltos que existen y “Seguí leyendo”', () => {
    renderAt('/blog/que-hacer-gratis-en-buenos-aires');
    const toc = screen.getByRole('navigation', { name: 'En esta guía' });
    for (const a of within(toc).getAllByRole('link')) {
      const id = a.getAttribute('href')!.slice(1);
      expect(document.getElementById(id), id).not.toBeNull();
    }
    expect(screen.getByRole('list', { name: 'Temas de esta guía' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Seguí leyendo' })).toBeInTheDocument();
  });
});
