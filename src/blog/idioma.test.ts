import { describe, expect, it } from 'vitest';
// @ts-expect-error script .mjs sin tipos
import { looksEnglish, visibleLines } from '../../scripts/check-idioma.mjs';
import { POSTS, postLang, postsWithTag, relatedPosts, visiblePosts, BLOG_TAG_IDS } from './posts';
import { poolLabel } from '../pages/PlacesPage';

// Dueño, 03/12/2026: "parte del sitio en español tiene contenido en inglés. No nos puede pasar eso."
describe('idioma: el sitio en español no muestra inglés', () => {
  it('las listas de guías en español no traen guías en inglés', () => {
    expect(visiblePosts(false).every((p) => postLang(p) === 'es')).toBe(true);
    expect(visiblePosts(true).every((p) => postLang(p) === 'es')).toBe(true);
    for (const t of BLOG_TAG_IDS) expect(postsWithTag(t).every((p) => postLang(p) === 'es'), t).toBe(true);
  });

  it('las guías en inglés existen y se listan aparte (/en)', () => {
    const en = visiblePosts(false, 'en');
    expect(en.length).toBeGreaterThan(0);
    expect(en.every((p) => p.lang === 'en')).toBe(true);
  });

  it('"seguir leyendo" recomienda guías del mismo idioma', () => {
    for (const p of POSTS.filter((x) => x.status === 'published'))
      expect(relatedPosts(p).every((r) => postLang(r) === postLang(p)), p.slug).toBe(true);
  });

  it('los créditos de fotos se nombran en español', () => {
    expect(poolLabel('sala-teatro-colon-2')).toBe('Teatro Colón, foto 2');
    expect(poolLabel('musica-1')).toBe('Agenda: música, foto 1');
    expect(poolLabel('home-familia-03')).toBe('Inicio, foto 3');
    expect(poolLabel('hero-colon-01')).toBe('Inicio, foto 1');
    const en = POSTS.find((p) => p.lang === 'en')!;
    expect(poolLabel(`blog-${en.slug}-1`)).toBe('Guía para visitantes (en inglés), foto 1');
  });

  it('el control de build detecta inglés y deja pasar el español', () => {
    expect(looksEnglish('Free things to do in Buenos Aires: a local’s list')).toBe(true);
    expect(looksEnglish('Read this guide in English and plan your trip')).toBe(true);
    expect(looksEnglish('Qué hacer gratis en Buenos Aires este fin de semana')).toBe(false);
    expect(looksEnglish('Esta guía también está en inglés')).toBe(false);
    expect(looksEnglish('Movistar Arena')).toBe(false);
    expect(visibleLines('<head><title>x</title></head><body><p>Hola</p><script>var a</script></body>')).toEqual(['Hola']);
  });
});
