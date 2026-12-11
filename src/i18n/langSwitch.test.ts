import { describe, expect, it } from 'vitest';
import { POSTS, postLang } from '../blog/posts';
import { EN_PLACE_IDS } from '../places/en';
import { EN_PLACE_SLUGS } from '../places/enIds';
import { EN_GUIDE_SLUGS, isEnglishPath, otherLanguagePath } from './langSwitch';

describe('idioma de cada página y su equivalente', () => {
  it('la lista liviana de guías en inglés coincide con src/blog/articulos', () => {
    const real = POSTS.filter((p) => p.status === 'published' && postLang(p) === 'en').map((p) => p.slug);
    // Si falla: se publicó (o se sacó) una guía en inglés. Sumala a EN_GUIDE_SLUGS en src/i18n/langSwitch.ts.
    expect([...EN_GUIDE_SLUGS].sort()).toEqual(real.sort());
  });

  it('la lista liviana de fichas en inglés coincide con src/places/en.ts', () => {
    // Si falla: sumá o sacá el id en EN_PLACE_SLUGS (src/places/enIds.ts).
    expect([...EN_PLACE_SLUGS].sort()).toEqual([...EN_PLACE_IDS].sort());
  });

  it('reconoce las páginas en inglés', () => {
    expect(isEnglishPath('/en')).toBe(true);
    expect(isEnglishPath('/en/places/teatro-colon')).toBe(true);
    expect(isEnglishPath('/blog/tango-in-buenos-aires')).toBe(true);
    expect(isEnglishPath('/blog/que-hacer-en-san-telmo')).toBe(false);
    expect(isEnglishPath('/lugares/teatro-colon')).toBe(false);
    expect(isEnglishPath('/')).toBe(false);
  });

  it('el botón de idioma lleva a la misma página en el otro idioma cuando la conoce', () => {
    expect(otherLanguagePath('/en/places/teatro-colon')).toBe('/lugares/teatro-colon');
    expect(otherLanguagePath('/de-visita')).toBe('/en');
    expect(otherLanguagePath('/en')).toBe('/de-visita');
    expect(otherLanguagePath('/lugares')).toBe('/en/places');
    expect(otherLanguagePath('/en/places')).toBe('/lugares');
    expect(otherLanguagePath('/blog/tango-in-buenos-aires')).toBe('/de-visita');
    // La agenda y lo que cuelga de ella tienen su par en inglés: la semana (PRO-04, 10/12/2026).
    expect(otherLanguagePath('/agenda')).toBe('/en/whats-on');
    expect(otherLanguagePath('/agenda/hoy')).toBe('/en/whats-on');
    expect(otherLanguagePath('/en/whats-on')).toBe('/agenda');
    // Escapadas y cada escapada: su par en inglés es /en/day-trips (PRO-04, 10/12/2026).
    expect(otherLanguagePath('/escapadas')).toBe('/en/day-trips');
    expect(otherLanguagePath('/escapadas/tigre')).toBe('/en/day-trips');
    expect(otherLanguagePath('/en/day-trips')).toBe('/escapadas');
    expect(otherLanguagePath('/juegos')).toBe('/en');
  });
});
