// @vitest-environment jsdom
// Links de las guías en inglés (auditoría PRO-04, 10/12/2026): cada link del cuerpo lleva a la página en inglés si existe
// (la ficha /en/places, el recorrido /en/walks…); si no, a la de castellano, avisado antes del clic y con hrefLang="es".
// Se resuelve en un solo lugar (BlogPage + enLink) para todas las guías en inglés, no artículo por artículo.
import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { App } from '../App';
import { POSTS, postLang, postPath, type Post } from '../blog/posts';
import { ALL_MISSIONS } from '../content/catalog';
import { BlogRoute } from '../pages/BlogPage';
import { EN_KIND } from '../places/en';
import { EN_PLACE_SLUGS } from '../places/enIds';
import { PLACES } from '../places/places';
import { ssrComponents } from '../ssrComponents';
import { memoryStore } from '../test/fixtures';
import { enLink } from './enLinks';
import { EN_GUIDE_SLUGS, isEnglishPath } from './langSwitch';

// En los tests el blog se renderiza al toque, como en el pre-render.
ssrComponents.Blog = BlogRoute;

const renderGuide = async (slug: string) => {
  const path = postPath(slug);
  window.history.replaceState({}, '', path);
  const view = render(<App catalog={[...ALL_MISSIONS]} includesDrafts={false} localStore={memoryStore()} sessionStore={memoryStore()} />);
  await screen.findByRole('heading', { level: 1 });
  return view.container.querySelector<HTMLElement>('article.blog-post')!;
};

/** Ids de los lugares que la guía muestra en tarjetas (bloques `places`). */
const placeIds = (p: Post) => p.blocks.flatMap((b) => (b.type === 'places' ? b.ids : []));

const EN_GUIDES = POSTS.filter((p) => p.status === 'published' && postLang(p) === 'en');

afterEach(() => {
  document.body.innerHTML = '';
});

describe('enLink: el par en inglés de un link', () => {
  it('va a la página en inglés cuando existe', () => {
    expect(enLink('/lugares/teatro-colon')).toEqual({ to: '/en/places/teatro-colon', spanish: false });
    expect(enLink('/recorridos/river-plate-y-nunez')).toEqual({ to: '/en/walks/river-plate-and-nunez', spanish: false });
    expect(enLink('/lugares')).toEqual({ to: '/en/places', spanish: false });
    expect(enLink('/recorridos')).toEqual({ to: '/en/walks', spanish: false });
    expect(enLink('/agenda')).toEqual({ to: '/en/whats-on', spanish: false });
    expect(enLink('/blog')).toEqual({ to: '/en/guides', spanish: false });
    expect(enLink('/escapadas')).toEqual({ to: '/en/day-trips', spanish: false });
    // Una guía en castellano con su versión en inglés publicada.
    expect(enLink('/blog/que-hacer-en-palermo')).toEqual({ to: '/blog/things-to-do-in-palermo', spanish: false });
    // El ancla de la página en castellano no pasa: en inglés los ids son otros.
    expect(enLink('/lugares/teatro-colon#como-llegar')).toEqual({ to: '/en/places/teatro-colon', spanish: false });
  });

  it('lo que ya está en inglés y los links de afuera quedan como están', () => {
    expect(enLink('/en/whats-on')).toEqual({ to: '/en/whats-on', spanish: false });
    expect(enLink('/blog/tango-in-buenos-aires')).toEqual({ to: '/blog/tango-in-buenos-aires', spanish: false });
    expect(enLink('https://www.teatrocolon.org.ar/')).toEqual({ to: 'https://www.teatrocolon.org.ar/', spanish: false });
  });

  it('si no hay página en inglés, sigue a la de castellano y la marca', () => {
    const sinFicha = PLACES.find((p) => !EN_PLACE_SLUGS.includes(p.id))!;
    expect(enLink(`/lugares/${sinFicha.id}`)).toEqual({ to: `/lugares/${sinFicha.id}`, spanish: true });
    expect(enLink('/agenda/hoy')).toEqual({ to: '/agenda/hoy', spanish: true });
    expect(enLink('/escapadas/tigre')).toEqual({ to: '/escapadas/tigre', spanish: true });
    expect(enLink('/mapa')).toEqual({ to: '/mapa', spanish: true });
    // Guía en castellano sin versión en inglés.
    expect(enLink('/blog/que-hacer-con-chicos-en-buenos-aires')).toEqual({ to: '/blog/que-hacer-con-chicos-en-buenos-aires', spanish: true });
  });
});

describe('guías en inglés: ningún link cae en castellano sin aviso', () => {
  it('se controlan todas las guías en inglés', () => {
    expect(EN_GUIDES.map((p) => p.slug).sort()).toEqual([...EN_GUIDE_SLUGS].sort());
  });

  it.each(EN_GUIDES.map((p) => [p.slug, p] as const))('%s', async (slug, post) => {
    const article = await renderGuide(slug);
    // 1. Cada link interno: a una página en inglés, o a una en castellano que lo dice y lleva hrefLang="es".
    for (const a of article.querySelectorAll<HTMLAnchorElement>('a[href^="/"]')) {
      const href = a.getAttribute('href')!;
      if (isEnglishPath(href.split(/[?#]/)[0]!)) continue;
      expect(a.getAttribute('hreflang'), `${slug}: ${href} sin hrefLang`).toMatch(/^es/);
      const describedBy = a.getAttribute('aria-describedby');
      const says = `${a.textContent} ${describedBy ? (document.getElementById(describedBy)?.textContent ?? '') : ''}`;
      expect(says, `${slug}: ${href} no avisa que está en castellano`).toMatch(/Spanish|español/i);
    }
    // 2. Las tarjetas de lugares: la ficha en inglés si existe; si no, la de castellano, avisada. Tipo en inglés.
    const cards = [...article.querySelectorAll<HTMLElement>('.place-card')];
    expect(cards.map((c) => c.getAttribute('aria-labelledby')!.replace(/^pl-/, ''))).toEqual(placeIds(post));
    for (const card of cards) {
      const id = card.getAttribute('aria-labelledby')!.replace(/^pl-/, '');
      const link = card.querySelector('a.card-link')!;
      if (EN_PLACE_SLUGS.includes(id)) {
        expect(link, id).toHaveAttribute('href', `/en/places/${id}`);
        expect(link, id).not.toHaveAttribute('hrefLang');
        expect(card.querySelector('.event-where'), id).not.toHaveTextContent('page in Spanish');
      } else {
        expect(link, id).toHaveAttribute('href', `/lugares/${id}`);
        expect(link, id).toHaveAttribute('hrefLang', 'es');
        expect(card.querySelector('.event-where'), id).toHaveTextContent(/· page in Spanish$/);
      }
      expect(Object.values(EN_KIND), id).toContain(card.querySelector('.badge--category')!.textContent);
    }
    // 3. Sin los temas del blog en castellano (cada uno abre una lista de guías en castellano).
    expect(article.querySelector('a[href^="/blog/tema/"]')).toBeNull();
  });

  it('las 131 tarjetas de hoy: las que tienen ficha en inglés van ahí y las demás quedan avisadas', () => {
    const ids = EN_GUIDES.flatMap(placeIds);
    const toEnglish = ids.filter((id) => EN_PLACE_SLUGS.includes(id)).length;
    // Si cambian las guías o las fichas en inglés, cambian los números; lo que no cambia es que se repartan así.
    expect(ids.length).toBeGreaterThanOrEqual(131);
    expect(toEnglish).toBeGreaterThanOrEqual(86);
    for (const id of ids) expect(enLink(`/lugares/${id}`).spanish, id).toBe(!EN_PLACE_SLUGS.includes(id));
  });

  it('el llamado a la ruta de River ya va al recorrido en inglés', async () => {
    const article = await renderGuide('river-plate-stadium-tour-and-museum');
    expect(article.querySelector('a[href="/recorridos/river-plate-y-nunez"]')).toBeNull();
    expect(screen.getByRole('link', { name: /^See the River Plate day route in Núñez/ })).toHaveAttribute('href', '/en/walks/river-plate-and-nunez');
  });
});

describe('las guías en castellano siguen igual', () => {
  it('sus tarjetas van a la ficha en castellano, sin aviso ni hrefLang, con el tipo en castellano y sus temas', async () => {
    const guide = POSTS.find((p) => p.status === 'published' && postLang(p) === 'es' && placeIds(p).length > 0)!;
    const article = await renderGuide(guide.slug);
    const card = article.querySelector<HTMLElement>('.place-card')!;
    const id = card.getAttribute('aria-labelledby')!.replace(/^pl-/, '');
    expect(card.querySelector('a.card-link')).toHaveAttribute('href', `/lugares/${id}`);
    expect(card.querySelector('a.card-link')).not.toHaveAttribute('hrefLang');
    expect(card).not.toHaveTextContent(/Spanish/);
    expect(card.querySelector('.badge--category')).toHaveTextContent(PLACES.find((p) => p.id === id)!.kind);
    if ((guide.tags ?? []).length > 0) expect(screen.getByRole('list', { name: 'Temas de esta guía' })).toBeInTheDocument();
  });
});
