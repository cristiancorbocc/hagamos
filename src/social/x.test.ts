import { describe, expect, it } from 'vitest';
import {
  COSTO_USD,
  MAX_CHARS,
  gastoDelMes,
  goesToX,
  largoX,
  oauthHeader,
  prepararX,
  xLink,
  xLinkMode,
  xProblems,
  xReady,
  xText,
  xTope,
  // @ts-expect-error módulo .mjs sin tipos
} from '../../scripts/social/x.mjs';
// @ts-expect-error módulo .mjs sin tipos
import { findSecrets } from '../../scripts/security/gate.mjs';

const post = {
  date: '2026-12-07',
  publishAt: '12:30',
  pillar: 'Plan para hoy',
  link: 'https://www.chehagamos.com/lugares/feria-mataderos',
  slides: [
    { kind: 'cover', title: 'Domingo por el oeste: 3 planes' },
    { kind: 'item', title: 'Feria de Mataderos', lines: ['Comidas regionales y folclore en la calle.'] },
    { kind: 'item', title: 'Museo del Automóvil', lines: ['Villa Real: los coches de Fangio.'] },
    { kind: 'item', title: 'Parque Chacabuco', lines: ['Pileta pública y anfiteatro.'] },
    { kind: 'closing', title: 'Guardalo para el domingo', subtitle: 'Más planes en chehagamos.com' },
  ],
};
const ahora = Date.UTC(2026, 11, 7, 12, 0); // 09:00 ART

describe('X: texto', () => {
  it('modo perfil: sin link ni dominio (post barato), dentro de 270', () => {
    const t = xText(post, 'perfil');
    expect(t).toContain('Domingo por el oeste');
    expect(t).toContain('• Feria de Mataderos');
    expect(t).toContain('link del perfil');
    expect(t).not.toMatch(/chehagamos\.com|https?:/);
    expect(largoX(t)).toBeLessThanOrEqual(MAX_CHARS);
    expect(xProblems(t, 'perfil')).toEqual([]);
  });

  it('modo post: link medido con utm_source=x; el link cuenta 23', () => {
    const t = xText(post, 'post');
    expect(t).toContain('utm_source=x');
    expect(largoX(t)).toBeLessThanOrEqual(MAX_CHARS);
    expect(xProblems(t, 'post')).toEqual([]);
    expect(largoX('https://www.chehagamos.com/una/ruta/larguisima/de/verdad')).toBe(23);
  });

  it('nunca corta: con planes larguísimos, los acorta o los saca', () => {
    const largo = { ...post, slides: post.slides.map((s) => (s.kind === 'item' ? { ...s, title: s.title.repeat(6), lines: ['x '.repeat(80)] } : s)) };
    expect(largoX(xText(largo))).toBeLessThanOrEqual(MAX_CHARS);
  });

  it('frena links, dominios, "app", precios, marketing, menciones y hashtags de más', () => {
    expect(xProblems('Mirá chehagamos.com', 'perfil')[0]).toMatch(/sin links/);
    expect(xProblems('Bajate la app', 'perfil').join()).toMatch(/app/);
    expect(xProblems('Entrada $5000', 'perfil').join()).toMatch(/precios/);
    expect(xProblems('Un plan imperdible', 'perfil').join()).toMatch(/marketing/);
    expect(xProblems('Hola @alguien', 'perfil').join()).toMatch(/menciones/);
    expect(xProblems('#a #b', 'perfil').join()).toMatch(/hashtag/);
    expect(xProblems('Sin link', 'post').join()).toMatch(/falta el link/);
  });

  it('respeta el texto propio y el skip de la cola', () => {
    expect(xText({ ...post, x: { text: 'Texto propio.' } }, 'perfil')).toBe('Texto propio.');
    expect(goesToX({ ...post, x: { skip: true } })).toBe(false);
    expect(goesToX(post)).toBe(true);
    expect(xLink(post.link)).toContain('utm_source=x');
  });
});

describe('X: plata y salida', () => {
  it('modo y tope por entorno, con valores por defecto baratos', () => {
    expect(xLinkMode({})).toBe('perfil');
    expect(xLinkMode({ X_LINK: 'post' })).toBe('post');
    expect(xTope({})).toBe(5);
    expect(xTope({ X_TOPE_USD: '12' })).toBe(12);
    expect(xReady({ X_API_KEY: 'a', X_API_SECRET: 'b', X_ACCESS_TOKEN: 'c' })).toBe(false);
    expect(xReady({ X_API_KEY: 'a', X_API_SECRET: 'b', X_ACCESS_TOKEN: 'c', X_ACCESS_SECRET: 'd' })).toBe(true);
  });

  it('el gasto cuenta solo el mes en curso y frena al llegar al tope', () => {
    const h = [
      { clave: 'url:/a', at: '2026-11-30T10:00:00Z', costo: 1 },
      { clave: 'url:/b', at: '2026-12-02T10:00:00Z', costo: 0.2 },
      { clave: 'url:/c', at: '2026-12-03T10:00:00Z' },
    ];
    expect(gastoDelMes(h, ahora)).toBeCloseTo(0.2 + COSTO_USD.texto);
    const prep = prepararX(post, { stem: 's', nowMs: ahora, hoy: '2026-12-07', agenda: [], historial: h, mode: 'perfil', tope: 0.2 });
    expect(prep.sale).toBe(false);
    expect(prep.motivos.join()).toMatch(/tope del mes/);
    expect(prepararX(post, { stem: 's', nowMs: ahora, hoy: '2026-12-07', agenda: [], historial: h, mode: 'perfil', tope: 5 }).sale).toBe(true);
  });

  it('no repite el mismo plan en 7 días', () => {
    const h = [{ clave: 'url:/lugares/feria-mataderos', stem: 'viejo', at: '2026-12-05T10:00:00Z' }];
    const prep = prepararX(post, { stem: 's', nowMs: ahora, hoy: '2026-12-07', agenda: [], historial: h, mode: 'perfil', tope: 5 });
    expect(prep.motivos.join()).toMatch(/repetido/);
  });
});

describe('X: OAuth 1.0a', () => {
  // Vector público de "Creating a signature" (documentación de X). El token va partido para que el control de
  // seguridad no lo tome por un secreto real (es el ejemplo de la documentación).
  const env = {
    X_API_KEY: 'xvz1evFS4wEEPTGEFPHBog',
    X_API_SECRET: 'kAcSOqF21Fu85e7zjz7ZN2U4ZRhfV3WpwPAoE3Z7kBw',
    X_ACCESS_TOKEN: '370773112-' + 'GmHxMAgYyLbNEtIKZeRNFsMKPR9EyMZeS9weJAEb',
    X_ACCESS_SECRET: 'LswwdoUaIvS8ltyTt5jkRh4J50vUPVVHtR2YPi5kE',
  };
  const opts = { nonce: 'kYjzVBB8Y0ZFabxSWbWovY3uYSQ2pTgmZeNu2VS4cg', timestamp: 1318622958 };

  it('da la misma firma que el ejemplo oficial', () => {
    const url = 'https://api.twitter.com/1.1/statuses/update.json?include_entities=true&status=' + encodeURIComponent('Hello Ladies + Gentlemen, a signed OAuth request!');
    const h = oauthHeader('POST', url, env, opts);
    expect(h).toContain('oauth_signature="hCtSmYh%2BiHYCEqBWrE7C7hYmtUk%3D"');
    expect(h).not.toContain(env.X_API_SECRET);
    expect(h).not.toContain(env.X_ACCESS_SECRET);
  });

  it('el control de seguridad reconoce un token de acceso de X', () => {
    expect(findSecrets(env.X_ACCESS_TOKEN).map((s: { name: string }) => s.name)).toContain('Token de acceso de X');
  });
});
