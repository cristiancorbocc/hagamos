// Ejecuta public/sw.js real con caché y red simuladas: instalación, uso sin conexión, assets y limpieza.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import manifest from '../../public/manifest.webmanifest?raw';

type Handler = (event: { request?: Request; respondWith?: (r: Promise<Response>) => void; waitUntil: (p: Promise<unknown>) => void }) => void;

const ORIGIN = 'https://www.chehagamos.com';

function harness(online: { value: boolean }) {
  const store = new Map<string, Map<string, Response>>();
  const handlers: Record<string, Handler> = {};
  const fetched: string[] = [];
  const keyOf = (r: Request | string) => {
    const u = new URL(typeof r === 'string' ? r : r.url, ORIGIN);
    return u.origin + u.pathname;
  };
  const cacheApi = (name: string) => {
    if (!store.has(name)) store.set(name, new Map());
    const m = store.get(name)!;
    return {
      put: async (r: Request | string, res: Response) => void m.set(keyOf(r), res),
      match: async (r: Request | string) => m.get(keyOf(r))?.clone(),
      addAll: async (urls: string[]) => {
        for (const u of urls) m.set(keyOf(u), await fakeFetch(new Request(new URL(u, ORIGIN))));
      },
      keys: async () => [...m.keys()].map((k) => new Request(k)),
    };
  };
  const caches = {
    open: async (name: string) => cacheApi(name),
    keys: async () => [...store.keys()],
    delete: async (name: string) => store.delete(name),
  };
  async function fakeFetch(req: Request): Promise<Response> {
    fetched.push(new URL(req.url).pathname);
    if (!online.value) throw new TypeError('sin red');
    return new Response(`contenido de ${new URL(req.url).pathname}`, { status: 200 });
  }
  const self = {
    location: { origin: ORIGIN },
    addEventListener: (type: string, h: Handler) => void (handlers[type] = h),
    skipWaiting: async () => undefined,
    clients: { claim: async () => undefined },
  };
  const code = readFileSync('public/sw.js', 'utf8');
  new Function('self', 'caches', 'fetch', 'Response', code)(self, caches, fakeFetch, Response);

  const run = async (type: string) => {
    let p: Promise<unknown> = Promise.resolve();
    handlers[type]!({ waitUntil: (x) => (p = x) });
    await p;
  };
  const request = async (path: string, mode: RequestMode = 'cors', origin = ORIGIN) => {
    let out: Promise<Response> | undefined;
    const req = { url: new URL(path, origin).href, method: 'GET', mode } as unknown as Request;
    handlers.fetch!({ request: req, respondWith: (r) => (out = r), waitUntil: () => undefined });
    return out ? (await out).text() : 'NO INTERCEPTADO';
  };
  return { store, run, request, fetched };
}

describe('service worker (public/sw.js)', () => {
  it('al instalar guarda las pantallas principales', async () => {
    const h = harness({ value: true });
    await h.run('install');
    expect([...h.store.get('pages-v2')!.keys()].map((k) => new URL(k).pathname).sort()).toEqual(['/', '/agenda', '/guardadas', '/ideas']);
  });

  it('con red, las páginas se piden a la red (nunca una versión vieja)', async () => {
    const online = { value: true };
    const h = harness(online);
    await h.run('install');
    h.fetched.length = 0;
    expect(await h.request('/agenda', 'navigate')).toBe('contenido de /agenda');
    expect(h.fetched).toEqual(['/agenda']);
  });

  it('sin conexión: abre la página guardada o, si no está, la portada', async () => {
    const online = { value: true };
    const h = harness(online);
    await h.run('install');
    await h.request('/idea/carta-002', 'navigate'); // visitada con red → queda guardada
    online.value = false;
    expect(await h.request('/idea/carta-002', 'navigate')).toBe('contenido de /idea/carta-002');
    expect(await h.request('/como-funciona', 'navigate')).toBe('contenido de /');
  });

  it('los assets con hash salen de la caché después de la primera vez', async () => {
    const online = { value: true };
    const h = harness(online);
    await h.request('/assets/index-abc.js');
    online.value = false;
    expect(await h.request('/assets/index-abc.js')).toBe('contenido de /assets/index-abc.js');
  });

  it('no intercepta pedidos a otros sitios (WhatsApp, entradas, mapas)', async () => {
    const h = harness({ value: true });
    expect(await h.request('/x', 'cors', 'https://wa.me')).toBe('NO INTERCEPTADO');
  });

  it('las cuentas del Pasaporche van siempre directo al servidor y nunca quedan en el celular', async () => {
    const h = harness({ value: true });
    expect(await h.request('/api/pasaporche/yo')).toBe('NO INTERCEPTADO');
    expect(await h.request('/api/pasaporche/entrar', 'navigate')).toBe('NO INTERCEPTADO');
  });

  it('al activar una versión nueva borra las cachés viejas', async () => {
    const h = harness({ value: true });
    h.store.set('pages-v0', new Map());
    await h.run('install');
    await h.run('activate');
    expect([...h.store.keys()]).toEqual(['pages-v2']);
  });
});

describe('manifiesto de la app', () => {
  const m = JSON.parse(manifest) as Record<string, unknown> & { icons: Array<{ src: string; sizes: string; purpose: string }> };

  it('tiene lo necesario para instalarse', () => {
    expect(m.name).toBe('Che, hagamos');
    expect(m.display).toBe('standalone');
    expect(m.start_url).toMatch(/^\//);
    expect(m.theme_color).toBe('#FF4A1C');
    expect(m.icons.some((i) => i.sizes === '192x192')).toBe(true);
    expect(m.icons.some((i) => i.sizes === '512x512' && i.purpose === 'maskable')).toBe(true);
  });

  it('los íconos existen', () => {
    for (const icon of m.icons) expect(() => readFileSync(`public${icon.src}`)).not.toThrow();
    expect(() => readFileSync('public/icons/apple-touch-icon.png')).not.toThrow();
  });
});
