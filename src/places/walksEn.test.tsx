// @vitest-environment jsdom
import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from '../App';
import { ALL_MISSIONS } from '../content/catalog';
import { WALK_SLUGS, otherLanguagePath } from '../i18n/langSwitch';
import { matchRoute } from '../router';
import { headTags, llmsTxt, seoPages } from '../seo/meta';
import { memoryStore } from '../test/fixtures';
import { RECORRIDOS } from './recorridos';
import { WALKS, walkPath } from './walksEn';

const renderAt = (path: string) => {
  window.history.replaceState({}, '', path);
  return render(<App catalog={[...ALL_MISSIONS]} includesDrafts={false} localStore={memoryStore()} sessionStore={memoryStore()} />);
};

describe('recorridos en inglés (/en/walks)', () => {
  it('cada recorrido tiene su versión en inglés, con las mismas paradas en el mismo orden', () => {
    expect(WALKS.map((w) => w.es).sort()).toEqual(RECORRIDOS.map((r) => r.slug).sort());
    for (const w of WALKS) {
      const r = RECORRIDOS.find((x) => x.slug === w.es)!;
      expect(w.stops.map((s) => s.place), w.slug).toEqual(r.stops.map((s) => s.place));
      expect(w.tips.length, w.slug).toBe(r.tips.length);
      const text = [w.title, w.lead, w.length, w.bestDay, ...w.stops.flatMap((s) => [s.when, s.tip]), ...w.tips].join(' ');
      // Sin precios ni horas, y sin restos en español.
      expect(text, w.slug).not.toMatch(/\$\s?\d|\b\d{1,2}(:\d{2})?\s*(am|pm|h)\b|pesos|\bUSD\b|\bapp\b|\b(Mañana|Tarde|Mediodía|Atardecer|caminá|seguí)\b/i);
    }
  });

  it('la tabla liviana del botón de idioma coincide con los recorridos en inglés', () => {
    expect(WALK_SLUGS).toEqual(Object.fromEntries(WALKS.map((w) => [w.es, w.slug])));
    expect(otherLanguagePath('/recorridos/palermo-verde')).toBe('/en/walks/palermo-parks');
    expect(otherLanguagePath('/en/walks/palermo-parks')).toBe('/recorridos/palermo-verde');
    expect(otherLanguagePath('/en/walks')).toBe('/recorridos');
    expect(otherLanguagePath('/recorridos')).toBe('/en/walks');
  });

  it('rutas', () => {
    expect(matchRoute('/en/walks')).toEqual({ name: 'en', walks: true });
    expect(matchRoute('/en/walks/historic-center')).toEqual({ name: 'en', walk: 'historic-center' });
  });

  it('la lista y el detalle en inglés, con paradas, mapa y versión en español', async () => {
    renderAt('/en/walks');
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('Walking routes in Buenos Aires');
    document.body.innerHTML = '';
    renderAt('/en/walks/san-telmo-and-la-boca');
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('A day in San Telmo and La Boca');
    expect(screen.getByRole('heading', { name: 'Step by step' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /^Walking route map/ })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Leer en español' })).toHaveAttribute('href', '/recorridos/san-telmo-y-la-boca');
    // Parada con ficha en inglés → a la ficha en inglés.
    expect(within(document.body).getAllByRole('link', { name: 'Caminito' }).some((a) => a.getAttribute('href') === '/en/places/caminito')).toBe(true);
    expect(screen.getByRole('link', { name: 'ES, ver en español' })).toHaveAttribute('href', '/recorridos/san-telmo-y-la-boca');
  });

  it('SEO: en inglés, con hreflang de ida y vuelta, en el sitemap y en llms.txt', () => {
    const pages = seoPages([], [], '2026-12-08');
    const en = pages.find((p) => p.path === walkPath('historic-center'))!;
    expect(en.lang).toBe('en');
    expect(en.listed).toBe(true);
    expect(en.alternates).toEqual({ 'es-AR': '/recorridos/centro-historico', es: '/recorridos/centro-historico', en: '/en/walks/historic-center', 'x-default': '/en/walks/historic-center' });
    expect(headTags(en)).toContain('og:locale" content="en_US"');
    expect(pages.find((p) => p.path === '/recorridos/centro-historico')!.alternates?.en).toBe('/en/walks/historic-center');
    expect(pages.find((p) => p.path === '/en/walks')!.alternates?.es).toBe('/recorridos');
    const inEnglish = llmsTxt([], []).split('## In English')[1]!.split('\n## ')[0]!;
    expect(inEnglish).toContain('/en/walks/historic-center');
  });
});
