// @vitest-environment jsdom
import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from '../App';
import { ALL_MISSIONS } from '../content/catalog';
import { matchRoute } from '../router';
import { llmsTxt, headTags, seoPages } from '../seo/meta';
import { memoryStore } from '../test/fixtures';
import { EN_PLACES, EN_PLACE_EXTRA, EN_PLACE_IDS, EN_SECTIONS, enPlacePath } from './en';
import { POSTS } from '../blog/posts';
import { PLACES } from './places';

const renderAt = (path: string) => {
  window.history.replaceState({}, '', path);
  return render(<App catalog={[...ALL_MISSIONS]} includesDrafts={false} localStore={memoryStore()} sessionStore={memoryStore()} />);
};

describe('lugares en inglés (/en/places)', () => {
  it('cada ficha en inglés es de un lugar que existe, con texto propio y sin horarios ni precios', () => {
    expect(EN_PLACE_IDS.length).toBeGreaterThanOrEqual(40);
    for (const id of EN_PLACE_IDS) {
      const en = EN_PLACES[id]!;
      expect(PLACES.some((p) => p.id === id), id).toBe(true);
      expect(EN_SECTIONS, id).toContain(en.section);
      expect(en.why.length, id).toBeLessThanOrEqual(170);
      expect(en.about.split(/\s+/).length, id).toBeGreaterThanOrEqual(25);
      expect(`${en.why} ${en.about} ${en.tip}`, id).not.toMatch(/\$\s?\d|\b\d{1,2}(:\d{2})?\s*(am|pm)\b|pesos|\bUSD\b|\bapp\b/i);
    }
  });

  it('las fichas reforzadas (#11) tienen respuesta directa de 40 a 60 palabras, preguntas, fuente con fecha y enlaces internos que existen', () => {
    for (const [id, x] of Object.entries(EN_PLACE_EXTRA)) {
      expect(EN_PLACE_IDS, id).toContain(id);
      const n = x.answer.split(/\s+/).length;
      expect(n, id).toBeGreaterThanOrEqual(40);
      expect(n, id).toBeLessThanOrEqual(60);
      expect(x.faq.length, id).toBeGreaterThanOrEqual(4);
      expect(x.source.url, id).toMatch(/^https:\/\//);
      expect(x.source.checked, id).toMatch(/2026/);
      expect(`${x.answer} ${x.faq.map((f) => f.a).join(' ')}`, id).not.toMatch(/\$\s?\d|\b\d{1,2}(:\d{2})?\s*(am|pm)\b|pesos|\bUSD\b|\bapp\b/i);
      for (const l of x.links) {
        const place = /^\/en\/places\/(.+)$/.exec(l.to)?.[1];
        const guide = /^\/blog\/(.+)$/.exec(l.to)?.[1];
        if (place) expect(EN_PLACE_IDS, l.to).toContain(place);
        else expect(POSTS.some((p) => p.slug === guide && p.lang === 'en' && p.status === 'published'), l.to).toBe(true);
      }
    }
  });

  it('la ficha en inglés del Teatro Colón muestra la respuesta, la FAQ y los enlaces', async () => {
    renderAt('/en/places/teatro-colon');
    expect(await screen.findByText(/^Yes, you can visit|^Yes\. The Teatro Colón sells/)).toBeInTheDocument();
    expect(screen.getByText('Can I visit the Teatro Colón without seeing a show?')).toBeInTheDocument();
    const plan = screen.getByRole('heading', { name: 'Plan around it' }).closest('section')!;
    expect(within(plan).getByRole('link', { name: /Plaza de Mayo/ })).toHaveAttribute('href', '/en/places/plaza-de-mayo');
    expect(within(plan).getByRole('link', { name: /when it rains/ })).toHaveAttribute('href', '/blog/what-to-do-in-buenos-aires-when-it-rains');
  });

  it('rutas', () => {
    expect(matchRoute('/en/places')).toEqual({ name: 'en', list: true });
    expect(matchRoute('/en/places/teatro-colon')).toEqual({ name: 'en', place: 'teatro-colon' });
  });

  it('la lista por secciones y la ficha con consejo, cómo llegar, versión en español y preguntas', () => {
    renderAt('/en/places');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Best places to visit in Buenos Aires');
    expect(screen.getAllByRole('article', { hidden: false }).length).toBeGreaterThan(EN_PLACE_IDS.length);
    document.body.innerHTML = '';
    renderAt('/en/places/guerrin');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Güerrín');
    expect(screen.getByText(/Local tip:/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Directions/ })).toHaveAttribute('target', '_blank');
    expect(screen.getByRole('link', { name: 'Leer en español' })).toHaveAttribute('href', '/lugares/guerrin');
    expect(screen.getByText('What is Güerrín?')).toBeInTheDocument();
    const crumbs = screen.getByRole('navigation', { name: 'You are here' });
    expect(within(crumbs).getByRole('link', { name: 'Places' })).toHaveAttribute('href', '/en/places');
  });

  it('en las páginas en inglés el marco va en inglés y el botón ES lleva a la misma ficha en español', async () => {
    renderAt('/en/places/teatro-colon');
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('Teatro Colón');
    expect(screen.getByRole('link', { name: 'Skip to content' })).toBeInTheDocument();
    const nav = screen.getByRole('navigation', { name: 'Main' });
    expect(within(nav).getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/en');
    expect(screen.getByRole('link', { name: 'ES, ver en español' })).toHaveAttribute('href', '/lugares/teatro-colon');
    document.body.innerHTML = '';
    renderAt('/lugares/teatro-colon');
    // Cabecera: a la guía en inglés; cuerpo de la ficha: a la misma ficha en inglés.
    const links = await screen.findAllByRole('link', { name: /read in english/i });
    expect(links.map((a) => a.getAttribute('href')).sort()).toEqual(['/en', '/en/places/teatro-colon']);
    expect(screen.getByRole('navigation', { name: 'Principal' })).toBeInTheDocument();
  });

  it('SEO: en inglés, con hreflang a la versión en español y al revés, y en llms.txt', () => {
    const pages = seoPages([], [], '2026-12-04');
    const en = pages.find((p) => p.path === enPlacePath('teatro-colon'))!;
    expect(en.lang).toBe('en');
    expect(en.alternates).toEqual({ 'es-AR': '/lugares/teatro-colon', es: '/lugares/teatro-colon', en: '/en/places/teatro-colon', 'x-default': '/en/places/teatro-colon' });
    expect(headTags(en)).toContain('og:locale" content="en_US"');
    expect(headTags(en)).toContain('og:locale:alternate" content="es_AR"');
    expect(headTags(en)).toContain('hreflang="es-AR"');
    const es = pages.find((p) => p.path === '/lugares/teatro-colon')!;
    expect(es.alternates?.en).toBe('/en/places/teatro-colon');
    expect(pages.find((p) => p.path === '/lugares/club-sunderland')!.alternates).toBeUndefined();
    expect(pages.find((p) => p.path === '/en/places')!.lang).toBe('en');
    expect(llmsTxt([], [])).toContain('/en/places');
    // Todo lo que está en inglés va junto en su sección (asistentes que responden en inglés).
    const inEnglish = llmsTxt([], []).split('## In English')[1]!.split('\n## ')[0]!;
    expect(inEnglish).toContain('/en/places');
    expect(inEnglish).toContain('/blog/tango-in-buenos-aires.md');
    expect(inEnglish).not.toContain('/blog/que-hacer-en-san-telmo');
  });
});
