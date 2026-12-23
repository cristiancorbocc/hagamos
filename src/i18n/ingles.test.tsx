// @vitest-environment jsdom
// El inglés no es una isla (auditoría PRO-04, 10/12/2026): en las páginas en inglés, el marco (menú, logo, migas y 404)
// lleva solo a páginas en inglés, y lo que existe solo en castellano lo dice antes del clic.
import { render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { App } from '../App';
import { EN_GUIDES_PATH, visiblePosts } from '../blog/posts';
import { ALL_MISSIONS } from '../content/catalog';
import { matchRoute } from '../router';
import { headTags, llmsTxt, seoPages, sitemapXml } from '../seo/meta';
import { memoryStore } from '../test/fixtures';
import { isEnglishPath, otherLanguagePath } from './langSwitch';

const renderAt = (path: string) => {
  window.history.replaceState({}, '', path);
  return render(<App catalog={[...ALL_MISSIONS]} includesDrafts={false} localStore={memoryStore()} sessionStore={memoryStore()} />);
};
const hrefs = (links: HTMLElement[]) => links.map((a) => a.getAttribute('href'));

afterEach(() => {
  document.body.innerHTML = '';
});

describe('menú en inglés', () => {
  it('solo lleva a lo que existe en inglés: Home, What’s on, Places, Walks, Day trips y Guides', async () => {
    renderAt('/en/places/teatro-colon');
    await screen.findByRole('heading', { level: 1 });
    const nav = screen.getByRole('navigation', { name: 'Main' });
    const links = within(nav).getAllByRole('link');
    expect(links.map((a) => a.textContent)).toEqual(['Home', 'What’s on', 'Places', 'Walks', 'Day trips', 'Guides']);
    expect(hrefs(links)).toEqual(['/en', '/en/whats-on', '/en/places', '/en/walks', '/en/day-trips', EN_GUIDES_PATH]);
    for (const href of hrefs(links)) expect(isEnglishPath(href!), href!).toBe(true);
    // Nada del menú en castellano (agenda, Juegos, mapa, Ideas) ni la lupa y Guardadas.
    expect(within(nav).queryByRole('link', { name: /Games|Map|Ideas|Agenda|Escapadas/ })).toBeNull();
    expect(screen.queryByRole('link', { name: /Search|Buscar/ })).toBeNull();
    expect(screen.queryByRole('link', { name: /^(Saved|Guardadas)/ })).toBeNull();
    expect(within(nav).getByRole('link', { name: 'Places' })).toHaveAttribute('aria-current', 'page');
  });

  it('el logo y la miga “Home” van a la portada en inglés', async () => {
    renderAt('/en/walks');
    await screen.findByRole('heading', { level: 1 });
    expect(screen.getByRole('link', { name: 'Che, hagamos: home' })).toHaveAttribute('href', '/en');
    const crumbs = screen.getByRole('navigation', { name: 'You are here' });
    expect(hrefs(within(crumbs).getAllByRole('link'))).toEqual(['/en']);
  });

  it('el pie separa lo que está en inglés de lo que solo existe en castellano', async () => {
    renderAt('/en');
    await screen.findByRole('heading', { level: 1 });
    const inEnglish = await screen.findByRole('navigation', { name: 'In English' });
    for (const href of hrefs(within(inEnglish).getAllByRole('link'))) expect(isEnglishPath(href!), href!).toBe(true);
    const inSpanish = screen.getByRole('navigation', { name: 'In Spanish' });
    for (const a of within(inSpanish).getAllByRole('link')) expect(a, a.textContent!).toHaveAttribute('hrefLang', 'es');
  });

  it('en castellano el menú sigue igual: seis pestañas', async () => {
    renderAt('/lugares');
    const nav = await screen.findByRole('navigation', { name: 'Principal' });
    expect(within(nav).getAllByRole('link', { name: /^(Inicio|Ideas|Agenda|Lugares|Escapadas|Juegos)$/ })).toHaveLength(6);
    expect(screen.getByRole('link', { name: 'Che, hagamos: ir al inicio' })).toHaveAttribute('href', '/');
  });
});

describe('/en/guides: las guías en inglés', () => {
  it('ruta, idioma y página equivalente en castellano', () => {
    expect(matchRoute('/en/guides')).toEqual({ name: 'blog', en: true });
    expect(isEnglishPath(EN_GUIDES_PATH)).toBe(true);
    expect(otherLanguagePath(EN_GUIDES_PATH)).toBe('/blog');
    expect(otherLanguagePath('/blog')).toBe(EN_GUIDES_PATH);
  });

  it('lista todas las guías en inglés y “Guides” queda marcado, también dentro de una guía', async () => {
    renderAt(EN_GUIDES_PATH);
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('Buenos Aires travel guides in English');
    const en = visiblePosts(false, 'en');
    expect(en.length).toBeGreaterThanOrEqual(10);
    for (const p of en) expect(screen.getByRole('link', { name: p.title })).toHaveAttribute('href', `/blog/${p.slug}`);
    const nav = screen.getByRole('navigation', { name: 'Main' });
    expect(within(nav).getByRole('link', { name: 'Guides' })).toHaveAttribute('aria-current', 'page');
    document.body.innerHTML = '';
    renderAt('/blog/tango-in-buenos-aires');
    await screen.findByRole('heading', { level: 1 });
    expect(within(screen.getByRole('navigation', { name: 'Main' })).getByRole('link', { name: 'Guides' })).toHaveAttribute('aria-current', 'page');
    const crumbs = screen.getByRole('navigation', { name: 'You are here' });
    expect(hrefs(within(crumbs).getAllByRole('link'))).toEqual(['/en', EN_GUIDES_PATH]);
  });

  it('SEO: en el sitemap y en llms.txt, con hreflang recíproco con /blog', () => {
    const pages = seoPages([], [], '2026-12-10');
    const guides = pages.find((p) => p.path === EN_GUIDES_PATH)!;
    expect(guides.file).toBe('en/guides.html');
    expect(guides.lang).toBe('en');
    expect(guides.alternates).toEqual({ 'es-AR': '/blog', es: '/blog', en: EN_GUIDES_PATH, 'x-default': EN_GUIDES_PATH });
    expect(pages.find((p) => p.path === '/blog')!.alternates?.en).toBe(EN_GUIDES_PATH);
    expect(sitemapXml(pages, '2026-12-10')).toContain('/en/guides</loc>');
    const inEnglish = llmsTxt([], []).split('## In English')[1]!.split('\n## ')[0]!;
    expect(inEnglish).toContain('/en/guides');
  });
});

describe('404 en inglés', () => {
  it('/en/<lo que no existe> dice que no existe en inglés, con el marco en inglés', async () => {
    renderAt('/en/agenda');
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('This page doesn’t exist');
    expect(screen.queryByText('Esta página no existe')).toBeNull();
    const main = screen.getByRole('main');
    expect(within(main).getByRole('link', { name: 'Visitor’s guide' })).toHaveAttribute('href', '/en');
    expect(within(main).getByRole('link', { name: 'Places in English' })).toHaveAttribute('href', '/en/places');
    expect(within(main).getByRole('link', { name: 'What’s on this week' })).toHaveAttribute('href', '/en/whats-on');
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument();
  });

  it('el build genera en/404.html: Cloudflare lo sirve para todo /en/* que no existe', () => {
    const p = seoPages([], [], '2026-12-10').find((x) => x.path === '/en/404')!;
    expect(p.file).toBe('en/404.html');
    expect(p.lang).toBe('en');
    expect(p.listed).toBe(false);
    const head = headTags(p, true);
    expect(head).toContain('content="noindex, nofollow"');
    expect(head).toContain('This page doesn’t exist');
  });

  it('fuera de /en, el 404 sigue en castellano', () => {
    renderAt('/cualquier-cosa');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Esta página no existe');
  });
});

describe('/de-visita lleva a la guía en inglés', () => {
  it('ya no dice que el sitio está solo en español', async () => {
    renderAt('/de-visita');
    await screen.findByRole('heading', { level: 1, name: 'De visita en Buenos Aires' });
    expect(screen.queryByText(/solo en español/)).toBeNull();
    expect(screen.getByRole('link', { name: 'guía en inglés' })).toHaveAttribute('href', '/en');
  });
});
