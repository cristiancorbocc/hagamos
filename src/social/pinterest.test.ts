import { describe, expect, it } from 'vitest';
import {
  DIAS_SIN_REPETIR,
  creditos,
  elegir,
  lineas,
  pinBase,
  pinDeGuia,
  pinDeLugar,
  pinLink,
  pinProblems,
  pinReady,
  porDia,
  svgGuia,
  svgLugar,
  tableroDe,
  tocaAhora,
  // @ts-expect-error módulo .mjs sin tipos
} from '../../scripts/social/pinterest.mjs';
// @ts-expect-error módulo .mjs sin tipos
import { findSecrets } from '../../scripts/security/gate.mjs';

const lugar = { id: 'quinquela', name: 'Museo Benito Quinquela Martín', kind: 'Museo', barrio: 'La Boca', description: 'La casa del pintor del puerto.', free: false, photo: 'https://www.chehagamos.com/lugares/quinquela.webp' };
const cred = { author: 'Mauricio V. Genta', license: 'CC BY-SA 3.0' };
const guia = { slug: 'que-hacer-en-recoleta', title: 'Qué hacer en Recoleta: cementerio, museos, feria y cafés', description: 'Guía de Recoleta.', topics: ['Barrio por barrio'], url: 'https://www.chehagamos.com/blog/que-hacer-en-recoleta' };
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const conLink = (p: Record<string, any>): Record<string, any> => ({ ...p, link: pinLink(p.path as string) });
const ART = (d: string, h: string) => Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10), +h.slice(0, 2) + 3, +h.slice(3, 5));

describe('Pinterest: pines', () => {
  it('lugar: link a su ficha medido, palabras de búsqueda y crédito de la foto', () => {
    const p = conLink(pinDeLugar(lugar, cred));
    expect(p.link).toBe('https://www.chehagamos.com/lugares/quinquela?utm_source=pinterest&utm_medium=social&utm_campaign=pines');
    expect(p.title).toBe('Museo Benito Quinquela Martín: museo en La Boca, Buenos Aires');
    expect(p.description).toContain('Qué hacer en La Boca');
    expect(p.credito).toBe('© Mauricio V. Genta · CC BY-SA 3.0');
    expect(pinProblems(p)).toEqual([]);
    expect(tableroDe(p)).toBe('museos');
  });

  it('sin crédito o sin foto exacta del lugar, no hay pin', () => {
    expect(pinDeLugar(lugar, undefined)).toBeNull();
    expect(pinDeLugar({ ...lugar, photo: 'https://www.chehagamos.com/fotos/pool/ref-museo-1.webp' }, cred)).toBeNull();
  });

  it('guía: pin tipográfico al artículo, en el tablero de guías', () => {
    const p = conLink(pinDeGuia(guia));
    expect(p.titulo).toBe('Qué hacer en Recoleta');
    expect(p.bajada).toBe('cementerio, museos, feria y cafés');
    expect(tableroDe(p)).toBe('guias');
    expect(pinProblems(p)).toEqual([]);
    expect(svgGuia(p)).toContain('<svg');
  });

  it('frena "app", precios y links fuera del sitio', () => {
    const p = conLink(pinDeLugar(lugar, cred));
    expect(pinProblems({ ...p, description: 'Bajate la app' }).join()).toMatch(/app/);
    expect(pinProblems({ ...p, description: 'Entrada $3000' }).join()).toMatch(/precios/);
    expect(pinProblems({ ...p, link: 'https://otro.com' }).join()).toMatch(/chehagamos/);
  });

  it('el texto se corta en líneas sin partir palabras, con … si no entra', () => {
    const ls = lineas('Una frase bastante larga para ver cómo se corta en varias líneas del pin', 70, 400, 2);
    expect(ls).toHaveLength(2);
    expect(ls[1].endsWith('…')).toBe(true);
    expect(svgLugar(conLink(pinDeLugar(lugar, cred)))).toContain('<path');
  });

  it('lee los créditos del archivo de fotos del sitio', () => {
    const src = `export const PLACE_PHOTOS = {\n  "quinquela": {"file":"Q.jpg","author":"A","license":"CC0","licenseUrl":"","page":"p"},\n};`;
    expect(creditos(src).quinquela.author).toBe('A');
  });
});

describe('Pinterest: ritmo y repetidos', () => {
  const candidatos = [
    ...['a', 'b', 'c', 'd', 'e'].map((id, i) => conLink({ ...pinDeLugar({ ...lugar, id, kind: ['Museo', 'Parque', 'Bodegón', 'Coctelería', 'Museo'][i] }, cred) })),
    conLink(pinDeGuia(guia)),
  ];

  it('no repite un link en 60 días, una guía cada 4 pines y varía tableros', () => {
    const now = ART('2026-12-08', '10:00');
    const hist = [{ clave: '/lugares/a', at: new Date(now - 10 * 864e5).toISOString() }];
    const out = elegir(candidatos, hist, now, 4);
    expect(out.map((p: { path: string }) => p.path)).not.toContain('/lugares/a');
    expect(out[3].tipo).toBe('guia');
    expect(new Set(out.slice(0, 3).map(tableroDe)).size).toBe(3);
    const viejo = [{ clave: '/lugares/a', at: new Date(now - (DIAS_SIN_REPETIR + 1) * 864e5).toISOString() }];
    expect(elegir(candidatos, viejo, now, 6).map((p: { path: string }) => p.path)).toContain('/lugares/a');
  });

  it('publica dentro de la ventana, con cupo y separado del anterior', () => {
    expect(tocaAhora([], ART('2026-12-08', '07:00'), 4).ok).toBe(false);
    expect(tocaAhora([], ART('2026-12-08', '10:00'), 4).ok).toBe(true);
    const hace1h = [{ clave: 'x', at: new Date(ART('2026-12-08', '09:00')).toISOString() }];
    expect(tocaAhora(hace1h, ART('2026-12-08', '10:00'), 4).motivo).toMatch(/hace poco/);
    const cuatro = ['09:00', '11:40', '14:20', '17:00'].map((h) => ({ clave: h, at: new Date(ART('2026-12-08', h)).toISOString() }));
    expect(tocaAhora(cuatro, ART('2026-12-08', '21:00'), 4).motivo).toMatch(/ya salieron/);
  });

  it('credenciales, modo de prueba y cupo por entorno', () => {
    expect(pinReady({ PINTEREST_APP_ID: '1', PINTEREST_APP_SECRET: '2' })).toBe(false);
    expect(pinReady({ PINTEREST_APP_ID: '1', PINTEREST_APP_SECRET: '2', PINTEREST_REFRESH_TOKEN: '3' })).toBe(true);
    expect(pinBase({ PINTEREST_SANDBOX: 'true' })).toContain('api-sandbox');
    expect(pinBase({})).toBe('https://api.pinterest.com/v5');
    expect(porDia({})).toBe(4);
    expect(porDia({ PINTEREST_POR_DIA: '6' })).toBe(6);
  });

  it('el control de seguridad reconoce un token de Pinterest', () => {
    expect(findSecrets('pina_' + 'A'.repeat(40)).map((s: { name: string }) => s.name)).toContain('Token de Pinterest');
  });
});
