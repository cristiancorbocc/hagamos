// 15/12/2026: el comercial horizontal no podía salir con el mismo título que un Short ya publicado (publish.mjs lo omite).
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { tituloYoutubeRepetido } from '../../scripts/social/validate.mjs';

const publicados = { '2026-12-14-9': { youtube: { titulo: '¿Qué hacemos hoy en Buenos Aires? Che, hagamos #Shorts' } } };

describe('título de YouTube sin repetir', () => {
  it('frena el mismo título aunque no lleve #Shorts', () => {
    const p = { youtube: { title: '¿Qué hacemos hoy en Buenos Aires? Che, hagamos' } };
    expect(tituloYoutubeRepetido(p, '2026-12-15-9', publicados)[0]).toMatch(/2026-12-14-9/);
  });
  it('deja pasar un título nuevo y no se compara con su propio registro', () => {
    expect(tituloYoutubeRepetido({ youtube: { title: 'Qué hacer en Buenos Aires: planes, mapa y escapadas' } }, '2026-12-15-9', publicados)).toEqual([]);
    expect(tituloYoutubeRepetido({ youtube: { title: '¿Qué hacemos hoy en Buenos Aires? Che, hagamos' } }, '2026-12-14-9', publicados)).toEqual([]);
  });
});
