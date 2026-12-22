import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  DIAS_MISMO_DISENO,
  DIAS_MISMO_LINK,
  ORDEN_DEL_DIA,
  TABLEROS,
  avisoSinClaves,
  clavesFaltantes,
  creditos,
  datosTablero,
  delDia,
  esIngles,
  elegir,
  libre,
  nombreTablero,
  tableroId,
  lineas,
  listas,
  pinBase,
  pinDeEscapada,
  fotosDeGuia,
  pinDeGuia,
  pinDeLista,
  pinDeLugar,
  pinLink,
  pinProblems,
  pinReady,
  pinToken,
  renderPin,
  sinPartir,
  porDia,
  sinEfimero,
  tableroDe,
  temporadasActivas,
  tocaAhora,
  // @ts-expect-error módulo .mjs sin tipos
} from '../../scripts/social/pinterest.mjs';
// @ts-expect-error módulo .mjs sin tipos
import { findSecrets } from '../../scripts/security/gate.mjs';

/* eslint-disable @typescript-eslint/no-explicit-any */
type Pin = Record<string, any>;
const lugar = { id: 'quinquela', name: 'Museo Benito Quinquela Martín', kind: 'Museo', barrio: 'La Boca', description: 'La casa del pintor del puerto. Tiene terraza con esculturas.', free: false, photo: 'https://www.chehagamos.com/lugares/quinquela.webp' };
const cred = { file: 'Q.jpg', author: 'Mauricio V. Genta', license: 'CC BY-SA 3.0' };
const guia = { slug: 'que-hacer-en-recoleta', title: 'Qué hacer en Recoleta: cementerio, museos, feria y cafés', description: 'Guía de Recoleta.', topics: ['Barrio por barrio'], url: 'https://www.chehagamos.com/blog/que-hacer-en-recoleta' };
const conLink = (p: Pin): Pin => ({ ...p, link: pinLink(p.path as string) });
const ART = (d: string, h: string) => Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10), +h.slice(0, 2) + 3, +h.slice(3, 5));
const L = (id: string, kind: string, barrio: string) => ({ ...lugar, id, name: `Lugar ${id}`, kind, barrio, photo: `https://www.chehagamos.com/lugares/${id}.webp` });

describe('Pinterest: pines propios (no copia de las otras redes)', () => {
  it('lugar: link a su ficha medido, palabras de búsqueda, crédito y dos diseños', () => {
    const p = conLink(pinDeLugar(lugar, cred));
    expect(p.link).toBe('https://www.chehagamos.com/lugares/quinquela?utm_source=pinterest&utm_medium=social&utm_campaign=pines');
    expect(p.title).toBe('Museo Benito Quinquela Martín: museo en La Boca, Buenos Aires');
    expect(p.description).toMatch(/La Boca, Buenos Aires/);
    expect(p.credito).toBe('© Mauricio V. Genta · CC BY-SA 3.0');
    expect(pinProblems(p)).toEqual([]);
    expect(tableroDe(p)).toBe('museos');
    const b = conLink(pinDeLugar(lugar, cred, 'b'));
    expect(b.variante).toBe('b');
  });

  it('sin crédito o sin foto exacta del lugar, no hay pin', () => {
    expect(pinDeLugar(lugar, undefined)).toBeNull();
    expect(pinDeLugar({ ...lugar, photo: 'https://www.chehagamos.com/fotos/pool/ref-museo-1.webp' }, cred)).toBeNull();
  });

  it('guía con foto: usa la de un lugar que la guía enlaza y lo dice en el texto alternativo (dueño, 22/12/2026)', () => {
    const c = { file: 'x.jpg', author: 'Ana', license: 'CC BY 4.0' };
    const lugares = new Map([['moderno', { id: 'moderno', name: 'Museo Moderno', photo: 'https://www.chehagamos.com/lugares/moderno.webp' }]]);
    const fotos = fotosDeGuia('ver /lugares/moderno, /lugares/sin-foto y /escapadas/punta-indio; de nuevo /lugares/moderno', lugares, { moderno: c }, { 'punta-indio': c });
    expect(fotos.map((x: { foto: string }) => x.foto)).toEqual(['/lugares/moderno.webp', '/escapadas/punta-indio.webp']);
    const p = conLink(pinDeGuia(guia, 'a', null, fotos[0]));
    expect(p.alt).toContain('Foto de Museo Moderno');
    expect(pinProblems(p)).toEqual([]);
  });

  it('«Buenos Aires» no se parte en dos renglones', () => {
    expect(sinPartir('Parrillas en Buenos Aires')).toBe('Parrillas en Buenos\u00a0Aires');
  });

  it('guía: pin tipográfico; en inglés va al tablero para turistas; de temporada, a su tablero', () => {
    const p = conLink(pinDeGuia(guia));
    expect(p.titulo).toBe('Qué hacer en Recoleta');
    expect(p.bajada).toBe('cementerio, museos, feria y cafés');
    expect(tableroDe(p)).toBe('guias');
    expect(pinProblems(p)).toEqual([]);
    const en = pinDeGuia({ ...guia, slug: 'tango-in-buenos-aires', title: 'Tango in Buenos Aires: where to dance and listen', url: 'https://www.chehagamos.com/blog/tango-in-buenos-aires' });
    expect(tableroDe(en)).toBe('travel');
    expect(en.boton).toBe('Read the guide');
    const t = { id: 'verano', tablero: { name: 'Verano en Buenos Aires', description: 'x' } };
    const v = pinDeGuia(guia, 'a', t);
    expect(v.temporada).toBe('verano');
    expect(datosTablero(v).name).toBe('Verano en Buenos Aires');
  });

  it('escapada: foto real, distancia y link a su ficha', () => {
    const p = conLink(pinDeEscapada({ id: 'baradero', title: 'Escapada a Baradero: qué hacer a 1 h 40 min de Buenos Aires', description: 'Baradero queda a una hora y cuarenta. Tiene río.' }, cred));
    expect(p.titulo).toBe('Baradero');
    expect(p.title).toBe('Baradero: escapada cerca de Buenos Aires (a 1 h 40 min)');
    expect(p.path).toBe('/escapadas/baradero');
    expect(tableroDe(p)).toBe('escapadas');
    expect(pinProblems(p)).toEqual([]);
  });

  it('lista: tres fotos reales, cuántos hay y link a la página de tipo o de barrio', () => {
    const ls = ['a', 'b', 'c', 'd', 'e'].map((id) => L(id, 'Bodegón', 'Boedo'));
    const cr = Object.fromEntries(ls.map((l) => [l.id, cred]));
    const p = conLink(pinDeLista({ clase: 'tipo', slug: 'bodegones', label: 'Bodegones', lugares: ls, total: 5 }, cr));
    expect(p.title).toBe('Bodegones en Buenos Aires: 5 para conocer');
    expect(p.path).toBe('/lugares/tipo/bodegones');
    expect(p.fotos).toHaveLength(3);
    expect(tableroDe(p)).toBe('comer');
    expect(pinProblems(p)).toEqual([]);
    const todas = listas(ls, cr, new Set(['boedo']));
    expect(todas.map((x: Pin) => x.path)).toEqual(['/lugares/tipo/bodegones', '/barrios/boedo']);
    expect(pinDeLista({ clase: 'tipo', slug: 'x', label: 'X', lugares: ls.slice(0, 2), total: 2 }, cr)).toBeNull();
  });

  it('"del día": el tema de la cola pasa a Pinterest como lista que perdura o como lugar, sin "hoy"', () => {
    const ls = ['a', 'b', 'c', 'd'].map((id) => L(id, 'Museo', 'Recoleta'));
    const cr = Object.fromEntries(ls.map((l) => [l.id, cred]));
    const porId = new Map(ls.map((l) => [l.id, l]));
    const lsts = listas(ls, cr, new Set(['recoleta']));
    const post = { slides: [{ kind: 'cover', title: 'Hoy: museos en Recoleta' }, { kind: 'item', lugar: 'a' }, { kind: 'item', lugar: 'b' }] };
    const [p] = delDia([post], porId, lsts, cr);
    expect(p.origen).toBe('dia');
    expect(p.tipo).toBe('lista');
    expect(p.tema).toBe('museos en Recoleta');
    const solo = delDia([{ slides: [{ kind: 'item', lugar: 'a' }] }], porId, [], cr);
    expect(solo[0].tipo).toBe('lugar');
    expect(delDia([{ slides: [{ kind: 'item', lugar: 'no-existe' }] }], porId, lsts, cr)).toEqual([]);
  });

  it('nada que caduque: Pinterest es para planificar', () => {
    expect(sinEfimero('Este finde: 5 planes gratis')).toBe('5 planes gratis');
    expect(sinEfimero('Qué hacer hoy en Palermo')).toBe('Qué hacer en Palermo');
    const p = conLink(pinDeLugar(lugar, cred));
    expect(pinProblems({ ...p, title: 'Qué hacer hoy en La Boca' }).join()).toMatch(/caduque/);
    expect(pinProblems({ ...p, title: 'Fin de semana largo del 8 de diciembre' }).join()).toMatch(/caduque/);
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
  });

  it('lee los créditos del archivo de fotos del sitio', () => {
    const src = `export const PLACE_PHOTOS = {\n  "quinquela": {"file":"Q.jpg","author":"A","license":"CC0","licenseUrl":"","page":"p"},\n};`;
    expect(creditos(src).quinquela.author).toBe('A');
  });
});

describe('Pinterest: tableros', () => {
  it('todos los nombres tienen menos de 50 caracteres (si no, POST /boards da 400 y no sale ningún pin)', () => {
    for (const t of Object.values(TABLEROS) as Array<{ name: string }>) expect(t.name.length, t.name).toBeLessThan(50);
  });
  // 18/12/2026: «Verano en Buenos Aires: piletas, aire libre y noches» (52) frenó Pinterest 63 h; el test solo medía los fijos.
  it('los tableros de temporada también tienen menos de 50 caracteres', () => {
    const conf = JSON.parse(readFileSync('content/social/pinterest-temporadas.json', 'utf8')) as { temporadas: Array<{ id: string; tablero?: { name: string } }> };
    expect(conf.temporadas.length).toBeGreaterThan(0);
    for (const t of conf.temporadas) if (t.tablero) expect(t.tablero.name.length, `${t.id}: ${t.tablero.name}`).toBeLessThan(50);
  });
});

describe('Pinterest: nombre de tablero recortado', () => {
  afterEach(() => vi.unstubAllGlobals());
  it('recorta a menos de 50 en palabra entera, sin «…» ni conectores colgados', () => {
    const r = nombreTablero('Verano en Buenos Aires: piletas, aire libre y noches');
    expect(r).toBe('Verano en Buenos Aires: piletas, aire libre');
    expect(r.length).toBeLessThan(50);
    expect(r).not.toMatch(/…/);
    expect(nombreTablero('Qué hacer en Buenos Aires con chicos en las vacaciones de invierno')).toBe('Qué hacer en Buenos Aires con chicos');
    expect(nombreTablero('Escapadas cerca de Buenos Aires')).toBe('Escapadas cerca de Buenos Aires');
  });
  it('POST /boards va con el nombre recortado, y si ya existe recortado lo reusa', async () => {
    const llamadas: Array<{ body?: any }> = [];
    let existentes: Array<{ id: string; name: string }> = [];
    vi.stubGlobal('fetch', vi.fn(async (_url: string, init: any) => {
      llamadas.push({ body: init?.body ? JSON.parse(init.body) : undefined });
      return { ok: true, json: async () => (init?.method === 'POST' ? { id: 'nuevo' } : { items: existentes }) };
    }));
    const t = { name: 'Verano en Buenos Aires: piletas, aire libre y noches', description: 'x' };
    expect(await tableroId(t, 'tok', {})).toBe('nuevo');
    expect(llamadas.find((l) => l.body)?.body.name).toBe('Verano en Buenos Aires: piletas, aire libre');
    llamadas.length = 0;
    existentes = [{ id: 'ya', name: 'Verano en Buenos Aires: piletas, aire libre' }];
    expect(await tableroId(t, 'tok', {})).toBe('ya');
    expect(llamadas.some((l) => l.body)).toBe(false);
  });
});

describe('Pinterest: look de la marca', () => {
  it('la guía sale como placa de marca 2:3 (1000×1500) en los tres estilos', async () => {
    const sharp = (await import('sharp')).default;
    for (const p of [pinDeGuia(guia), pinDeGuia(guia, 'b'), pinDeGuia({ ...guia, title: 'Things to do in Recoleta: the cemetery and cafés' })]) {
      const jpg = await renderPin(p);
      const m = await sharp(jpg).metadata();
      expect([m.width, m.height]).toEqual([1000, 1500]);
    }
  }, 60000);

  it('detecta las guías en inglés aunque tengan una tilde', () => {
    expect(esIngles('Things to do in Recoleta: the cemetery, museums, fair and cafés')).toBe(true);
    expect(esIngles('Qué hacer en Recoleta: cementerio, museos, feria y cafés')).toBe(false);
    expect(esIngles('Piletas en Buenos Aires para pasar el día')).toBe(false);
  });
});

describe('Pinterest: temporadas', () => {
  const conf = {
    temporadas: [
      { id: 'navidad', desde: '10-15', hasta: '12-31', guias: [] },
      { id: 'verano', desde: '11-01', hasta: '03-10', guias: [] },
      { id: 'invierno', desde: '05-20', hasta: '07-31', guias: [] },
    ],
  };
  it('arranca ~60 días antes del pico y cruza el año', () => {
    expect(temporadasActivas(ART('2026-12-09', '12:00'), conf).map((t: Pin) => t.id)).toEqual(['navidad', 'verano']);
    expect(temporadasActivas(ART('2027-02-01', '12:00'), conf).map((t: Pin) => t.id)).toEqual(['verano']);
    expect(temporadasActivas(ART('2027-06-01', '12:00'), conf).map((t: Pin) => t.id)).toEqual(['invierno']);
  });
});

describe('Pinterest: ritmo y repetidos', () => {
  const ls = ['a', 'b', 'c', 'd', 'e'].map((id, i) => L(id, ['Museo', 'Parque', 'Bodegón', 'Coctelería', 'Museo'][i] as string, 'Boedo'));
  const cr = Object.fromEntries(ls.map((l) => [l.id, cred]));
  const candidatos = [
    ...ls.map((l) => conLink({ ...pinDeLugar(l, cred), tablero: undefined })),
    conLink(pinDeGuia(guia)),
    conLink(pinDeEscapada({ id: 'baradero', title: 'Escapada a Baradero: qué hacer a 1 h 40 min de Buenos Aires', description: 'Río.' }, cred)),
    conLink(pinDeLista({ clase: 'barrio', slug: 'boedo', label: 'Boedo', lugares: ls, total: 5 }, cr)),
    { ...conLink(pinDeLugar(ls[1], cred, 'b')), origen: 'dia' },
  ];

  it('sigue el orden del día: del día, lista, lugar, guía, escapada', () => {
    const now = ART('2026-12-09', '10:30');
    const out = elegir(candidatos, [], now, 5);
    expect(out.map((p: Pin) => (p.origen ? 'dia' : p.tipo))).toEqual(ORDEN_DEL_DIA);
    expect(new Set(out.map((p: Pin) => p.path)).size).toBe(5);
  });

  it('mismo link: no antes de 21 días; mismo diseño del mismo link: no antes de 60', () => {
    const now = ART('2026-12-09', '10:30');
    const p = candidatos[0];
    const hace = (d: number) => new Date(now - d * 864e5).toISOString();
    expect(libre(p, [{ clave: '/lugares/a#b', path: '/lugares/a', at: hace(10) }], now)).toBe(false);
    expect(libre(p, [{ clave: '/lugares/a#b', path: '/lugares/a', at: hace(DIAS_MISMO_LINK + 1) }], now)).toBe(true);
    expect(libre(p, [{ clave: '/lugares/a#a', path: '/lugares/a', at: hace(DIAS_MISMO_LINK + 1) }], now)).toBe(false);
    expect(libre(p, [{ clave: '/lugares/a#a', path: '/lugares/a', at: hace(DIAS_MISMO_DISENO + 1) }], now)).toBe(true);
    // Historial viejo (clave = link sin diseño) también cuenta.
    expect(libre(p, [{ clave: '/lugares/a', at: hace(30) }], now)).toBe(false);
  });

  it('publica dentro de la ventana, con cupo y separado del anterior', () => {
    expect(tocaAhora([], ART('2026-12-08', '07:00'), 5).ok).toBe(false);
    expect(tocaAhora([], ART('2026-12-08', '10:30'), 5).ok).toBe(true);
    const hace1h = [{ clave: 'x', at: new Date(ART('2026-12-08', '09:30')).toISOString() }];
    expect(tocaAhora(hace1h, ART('2026-12-08', '10:30'), 5).motivo).toMatch(/hace poco/);
    const cinco = ['10:27', '12:27', '15:27', '17:27', '20:27'].map((h) => ({ clave: h, at: new Date(ART('2026-12-08', h)).toISOString() }));
    expect(tocaAhora(cinco.slice(0, 4), ART('2026-12-08', '20:27'), 5).ok).toBe(true);
    expect(tocaAhora(cinco, ART('2026-12-08', '22:30'), 5).motivo).toMatch(/ya salieron/);
  });

  it('credenciales, modo de prueba y cupo por entorno', () => {
    expect(pinReady({ PINTEREST_APP_ID: '1', PINTEREST_APP_SECRET: '2' })).toBe(false);
    expect(pinReady({ PINTEREST_APP_ID: '1', PINTEREST_APP_SECRET: '2', PINTEREST_REFRESH_TOKEN: '3' })).toBe(true);
    expect(pinBase({ PINTEREST_SANDBOX: 'true' })).toContain('api-sandbox');
    expect(pinBase({})).toBe('https://api.pinterest.com/v5');
    expect(porDia({})).toBe(5);
    expect(porDia({ PINTEREST_POR_DIA: '6' })).toBe(6);
  });

  it('sin alguna clave, el paso dice cuál falta (solo el nombre, nunca un valor) con un aviso en el resumen', () => {
    expect(clavesFaltantes({})).toEqual(['PINTEREST_APP_ID', 'PINTEREST_APP_SECRET', 'PINTEREST_REFRESH_TOKEN']);
    // En GitHub Actions un secreto que no existe llega vacío: cuenta como faltante.
    const env = { PINTEREST_APP_ID: 'valor-id-1234', PINTEREST_APP_SECRET: '', PINTEREST_REFRESH_TOKEN: 'valor-token-5678' };
    expect(clavesFaltantes(env)).toEqual(['PINTEREST_APP_SECRET']);
    expect(pinReady(env)).toBe(false);
    const aviso: string = avisoSinClaves(env);
    expect(aviso.startsWith('::warning::')).toBe(true);
    expect(aviso).toContain('PINTEREST_APP_SECRET');
    expect(aviso).not.toContain('PINTEREST_APP_ID');
    expect(aviso).not.toMatch(/valor-id-1234|valor-token-5678/);
    expect(clavesFaltantes({ PINTEREST_APP_ID: '1', PINTEREST_APP_SECRET: '2', PINTEREST_REFRESH_TOKEN: '3' })).toEqual([]);
  });

  it('el control de seguridad reconoce un token de Pinterest', () => {
    expect(findSecrets('pina_' + 'A'.repeat(40)).map((s: { name: string }) => s.name)).toContain('Token de Pinterest');
  });
});

describe('Pinterest: renovar el acceso en el entorno de la llave', () => {
  afterEach(() => vi.unstubAllGlobals());
  // Responde con token solo en el entorno `anda` (null: en ninguno), como Pinterest con una llave de otro entorno.
  const pinterestFalso = (anda: 'prueba' | 'produccion' | null) =>
    vi.fn(async (url: string) => {
      const prueba = url.startsWith('https://api-sandbox.pinterest.com/');
      const ok = anda === (prueba ? 'prueba' : 'produccion');
      return { ok, status: ok ? 200 : 400, json: async () => (ok ? { access_token: 'acceso' } : { message: 'The authorization grant is invalid' }) };
    });
  const claves = { PINTEREST_APP_ID: 'valor-id-1234', PINTEREST_APP_SECRET: 'valor-secreto-1234', PINTEREST_REFRESH_TOKEN: 'valor-llave-5678' };

  it('si la variable apunta a producción y la llave es de prueba, renueva en prueba, sigue ahí y lo avisa', async () => {
    const fetch = pinterestFalso('prueba');
    vi.stubGlobal('fetch', fetch);
    const env: Record<string, string> = { ...claves };
    const avisos: string[] = [];
    expect(await pinToken(env, { avisar: (m: string) => avisos.push(m) })).toBe('acceso');
    expect(fetch.mock.calls.map((c) => String(c[0]))).toEqual(['https://api.pinterest.com/v5/oauth/token', 'https://api-sandbox.pinterest.com/v5/oauth/token']);
    expect(env.PINTEREST_SANDBOX).toBe('true');
    expect(pinBase(env)).toBe('https://api-sandbox.pinterest.com/v5');
    expect(avisos).toEqual(['::notice::Pinterest: la llave es del entorno de prueba y PINTEREST_SANDBOX apunta a producción: se usó el entorno de prueba.']);
  });

  it('con la variable bien, una sola llamada y sin avisos', async () => {
    const fetch = pinterestFalso('prueba');
    vi.stubGlobal('fetch', fetch);
    const avisos: string[] = [];
    expect(await pinToken({ ...claves, PINTEREST_SANDBOX: 'true' }, { avisar: (m: string) => avisos.push(m) })).toBe('acceso');
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(avisos).toEqual([]);
  });

  it('si no anda en ningún entorno, pide reconectar y no muestra la llave', async () => {
    vi.stubGlobal('fetch', pinterestFalso(null));
    const error = await pinToken({ ...claves, PINTEREST_SANDBOX: 'true' }, { avisar: () => {} }).catch((e: Error) => e.message);
    expect(error).toBe('Pinterest no renovó el acceso (The authorization grant is invalid; tampoco en producción): hay que reconectar con pinterest-auth.mjs');
    expect(error).not.toMatch(/valor-/);
  });
});
