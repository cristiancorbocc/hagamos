import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AGENDA_REDIRECCIONES_PATH, AGENDA_TERMINADAS, BLOG_REDIRECCIONES, canonicalRedirect, copiaVisible, eventoTerminado, guiaFusionada, BIO_DE_FIESTAS, LINKS_BIO, linkDeBio, paginaDeFiestas, linkDePost, LUGARES_UNIDOS, lugarUnido, onRequest, UTM_POSTS, type ContextoPages } from '../../functions/_middleware';
import { SITE_URL } from '../config/site';
import { PLACES } from '../places/places';

// Links cortos de las bios (dueño, 09/12/2026: «quedan horribles las utms en el link de las bios»).
describe('links cortos de las bios: 302 a la portada con la UTM de cada red', () => {
  const SITIO = 'https://www.chehagamos.com';
  // Fuera de las fiestas (la bio de fiestas tiene sus propios tests, abajo).
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2027-01-05T15:00:00Z'));
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('cada red tiene su link corto con la UTM que tenía el link largo', () => {
    expect(linkDeBio(`${SITIO}/ig`)).toBe(`${SITIO}/?utm_source=instagram&utm_medium=bio`);
    expect(linkDeBio(`${SITIO}/tt`)).toBe(`${SITIO}/?utm_source=tiktok&utm_medium=bio`);
    expect(linkDeBio(`${SITIO}/yt`)).toBe(`${SITIO}/?utm_source=youtube&utm_medium=canal`);
    expect(linkDeBio(`${SITIO}/fb`)).toBe(`${SITIO}/?utm_source=facebook&utm_medium=pagina`);
    expect(linkDeBio(`${SITIO}/th`)).toBe(`${SITIO}/?utm_source=threads&utm_medium=bio`);
  });

  it('con barra final o en mayúsculas también, y lo que agrega la red a la URL no cambia el destino', () => {
    expect(linkDeBio(`${SITIO}/IG/`)).toBe(`${SITIO}/?utm_source=instagram&utm_medium=bio`);
    expect(linkDeBio(`${SITIO}/ig?utm_source=ig&utm_medium=social&utm_content=link_in_bio&fbclid=abc`)).toBe(`${SITIO}/?utm_source=instagram&utm_medium=bio`);
    // En una vista previa se queda en la vista previa.
    expect(linkDeBio('https://abc123.hagamos.pages.dev/tt')).toBe('https://abc123.hagamos.pages.dev/?utm_source=tiktok&utm_medium=bio');
  });

  it('solo esas rutas: todo lo demás no se toca', () => {
    for (const ruta of ['/', '/igg', '/i', '/ig/x', '/agenda/ig', '/ig.html', '/%69g', '/constructor', '/__proto__', '/toString']) {
      expect(linkDeBio(`${SITIO}${ruta}`), ruta).toBeNull();
    }
  });

  it('sin redirección abierta: todos los destinos son rutas del mismo sitio', () => {
    for (const destino of Object.values(LINKS_BIO)) expect(destino).toMatch(/^\/\?utm_source=[a-z]+&utm_medium=[a-z]+$/);
  });

  it('onRequest: GET y HEAD van con 302 sin caché y sin pasar por el sitio; un POST sigue de largo', async () => {
    let pasadas = 0;
    const contexto = (method: string): ContextoPages => ({
      request: new Request(`${SITIO}/ig`, { method }),
      next: async () => {
        pasadas += 1;
        return new Response('portada', { status: 200 });
      },
    });
    for (const method of ['GET', 'HEAD']) {
      const res = await onRequest(contexto(method));
      expect(res.status, method).toBe(302);
      expect(res.headers.get('Location')).toBe(`${SITIO}/?utm_source=instagram&utm_medium=bio`);
      expect(res.headers.get('Cache-Control')).toBe('no-store');
    }
    expect(pasadas).toBe(0);
    expect((await onRequest(contexto('POST'))).status).toBe(200);
    expect(pasadas).toBe(1);
  });

  it('desde la dirección vieja primero va a la canónica y ahí sigue a la portada', async () => {
    const res = await onRequest({ request: new Request('https://chehagamos.com/ig'), next: async () => new Response('x') });
    expect(res.status).toBe(301);
    expect(res.headers.get('Location')).toBe(`${SITIO}/ig`);
  });
});

// Bio de fiestas (orquestador 19/12/2026): Instagram y TikTok llevan a la página de la fecha, con la misma UTM.
describe('bio de fiestas: Instagram y TikTok a la página de la fecha', () => {
  const SITIO = 'https://www.chehagamos.com';
  // Hora de Buenos Aires = UTC-3.
  const ba = (fechaHora: string): Date => new Date(`${fechaHora}-03:00`);

  it('hasta el 25/12 inclusive va a Navidad, con la UTM de cada red', () => {
    expect(linkDeBio(`${SITIO}/ig`, ba('2026-12-20T10:00:00'))).toBe(`${SITIO}/agenda/navidad?utm_source=instagram&utm_medium=bio`);
    expect(linkDeBio(`${SITIO}/tt`, ba('2026-12-25T23:59:00'))).toBe(`${SITIO}/agenda/navidad?utm_source=tiktok&utm_medium=bio`);
  });

  it('del 26 al 31/12 va al 31, el 1/1 a Año Nuevo y el 2/1 vuelve a la portada', () => {
    expect(linkDeBio(`${SITIO}/ig`, ba('2026-12-26T00:00:00'))).toBe(`${SITIO}/agenda/fin-de-ano?utm_source=instagram&utm_medium=bio`);
    expect(linkDeBio(`${SITIO}/tt`, ba('2026-12-31T21:00:00'))).toBe(`${SITIO}/agenda/fin-de-ano?utm_source=tiktok&utm_medium=bio`);
    expect(linkDeBio(`${SITIO}/ig`, ba('2027-01-01T12:00:00'))).toBe(`${SITIO}/agenda/ano-nuevo?utm_source=instagram&utm_medium=bio`);
    expect(linkDeBio(`${SITIO}/ig`, ba('2027-01-02T00:00:00'))).toBe(`${SITIO}/?utm_source=instagram&utm_medium=bio`);
  });

  it('el día se cuenta en Buenos Aires: las 23:30 del 25/12 son el 26/12 en UTC y siguen siendo Navidad', () => {
    expect(paginaDeFiestas('/ig', new Date('2026-12-26T02:30:00Z'))).toBe('/agenda/navidad');
    expect(paginaDeFiestas('/ig', new Date('2026-12-26T03:00:00Z'))).toBe('/agenda/fin-de-ano');
  });

  it('YouTube, Facebook y Threads siguen a la portada', () => {
    const navidad = ba('2026-12-20T10:00:00');
    expect(linkDeBio(`${SITIO}/yt`, navidad)).toBe(`${SITIO}/?utm_source=youtube&utm_medium=canal`);
    expect(linkDeBio(`${SITIO}/fb`, navidad)).toBe(`${SITIO}/?utm_source=facebook&utm_medium=pagina`);
    expect(linkDeBio(`${SITIO}/th`, navidad)).toBe(`${SITIO}/?utm_source=threads&utm_medium=bio`);
  });

  it('en una vista previa se queda en la vista previa; lo que agrega la red no cambia el destino', () => {
    const navidad = ba('2026-12-20T10:00:00');
    expect(linkDeBio('https://abc123.hagamos.pages.dev/tt', navidad)).toBe('https://abc123.hagamos.pages.dev/agenda/navidad?utm_source=tiktok&utm_medium=bio');
    expect(linkDeBio(`${SITIO}/IG/?fbclid=abc&next=//malo.com`, navidad)).toBe(`${SITIO}/agenda/navidad?utm_source=instagram&utm_medium=bio`);
  });

  it('sin redirección abierta: los destinos de la lista son /agenda/<fecha> y uno raro cae a la portada', () => {
    for (const { ruta } of BIO_DE_FIESTAS) expect(ruta).toMatch(/^\/agenda\/[a-z0-9-]+$/);
    const hoy = ba('2026-12-20T10:00:00');
    for (const ruta of ['//malo.com', 'https://malo.com', '/agenda/../admin', '/agenda/navidad?x=1', '/lugares/x', '/agenda/%2e%2e']) {
      expect(paginaDeFiestas('/ig', hoy, [{ hasta: '2026-12-25', ruta }]), ruta).toBeNull();
    }
    expect(paginaDeFiestas('/ig', new Date('fecha mala'))).toBeNull();
  });
});

describe('una sola dirección para el sitio', () => {
  it('la dirección vieja y la sin www redirigen a www.chehagamos.com conservando ruta y filtros', () => {
    expect(canonicalRedirect('https://hagamos.pages.dev/agenda/hoy?gratis=1')).toBe('https://www.chehagamos.com/agenda/hoy?gratis=1');
    expect(canonicalRedirect('https://chehagamos.com/blog/que-hacer-en-san-telmo')).toBe('https://www.chehagamos.com/blog/que-hacer-en-san-telmo');
    expect(canonicalRedirect('http://chehagamos.com/')).toBe('https://www.chehagamos.com/');
  });

  it('la dirección buena y las vistas previas no se tocan', () => {
    expect(canonicalRedirect('https://www.chehagamos.com/lugares')).toBeNull();
    expect(canonicalRedirect('https://abc123.hagamos.pages.dev/')).toBeNull();
  });

  it('coincide con la URL canónica del sitio', () => {
    expect(SITE_URL).toBe('https://www.chehagamos.com');
  });
});

// Planes repetidos (dueño, 09/12/2026): la copia oculta no tiene ficha; su link va con 301 a la copia que se ve.
describe('copia oculta de un plan repetido: 301 a la que se ve', () => {
  const mapa = { 'tba-frida': 'cur-viva-frida' };
  const SITIO = 'https://www.chehagamos.com';

  it('va a la copia que se ve con los mismos parámetros (UTM), con o sin barra final', () => {
    expect(copiaVisible(`${SITIO}/agenda/tba-frida?utm_source=instagram&utm_medium=social`, mapa)).toBe(`${SITIO}/agenda/cur-viva-frida?utm_source=instagram&utm_medium=social`);
    expect(copiaVisible(`${SITIO}/agenda/tba-frida/`, mapa)).toBe(`${SITIO}/agenda/cur-viva-frida`);
    // En una vista previa se queda en la vista previa.
    expect(copiaVisible('https://abc123.hagamos.pages.dev/agenda/tba-frida', mapa)).toBe('https://abc123.hagamos.pages.dev/agenda/cur-viva-frida');
  });

  it('solo fichas de la lista: todo lo demás no se toca', () => {
    for (const ruta of ['/agenda/cur-otra', '/agenda', '/agenda/zona/tba-frida', '/lugares/tba-frida', '/agenda/TBA-FRIDA', '/agenda/tba%2Dfrida', '/agenda/constructor', '/agenda/__proto__', '/agenda/tba-frida.html']) {
      expect(copiaVisible(`${SITIO}${ruta}`, mapa), ruta).toBeNull();
    }
    for (const lista of [null, undefined, 'tba-frida', ['cur-viva-frida'], 42]) expect(copiaVisible(`${SITIO}/agenda/tba-frida`, lista)).toBeNull();
  });

  it('sin redirección abierta: un destino que no es un id de ficha nunca se usa, y nunca a sí misma', () => {
    for (const malo of ['//evil.example', 'https://evil.example/x', '/agenda/x', '../../etc', 'cur-x/../y', 'cur x', 'Cur-X', '', '-x', 'x'.repeat(161), 42, null, { id: 'x' }, 'tba-frida']) {
      expect(copiaVisible(`${SITIO}/agenda/tba-frida`, { 'tba-frida': malo }), String(malo)).toBeNull();
    }
  });

  describe('onRequest', () => {
    const contexto = (url: string, { status = 404, method = 'GET', edad = '', lista = mapa as unknown, sinLista = false, roto = false, assets = true, falla = false } = {}) => {
      const leidas: string[] = [];
      const context: ContextoPages = {
        request: new Request(url, { method }),
        next: async () => new Response(status === 404 ? 'No encontrada' : status === 304 ? null : 'ficha', { status, headers: edad ? { Age: edad } : {} }),
        env: assets
          ? {
              ASSETS: {
                fetch: async (u: string) => {
                  leidas.push(u);
                  if (falla) throw new Error('sin red');
                  if (sinLista) return new Response('No encontrada', { status: 404 });
                  if (roto) return new Response('{roto', { headers: { 'Content-Type': 'application/json' } });
                  return new Response(JSON.stringify(lista), { headers: { 'Content-Type': 'application/json' } });
                },
              },
            }
          : {},
      };
      return { context, leidas };
    };

    it('ficha que no existe y es copia oculta → 301 a la que se ve, con caché de una hora', async () => {
      const { context, leidas } = contexto(`${SITIO}/agenda/tba-frida?utm_source=threads`);
      const res = await onRequest(context);
      expect(res.status).toBe(301);
      expect(res.headers.get('Location')).toBe(`${SITIO}/agenda/cur-viva-frida?utm_source=threads`);
      expect(res.headers.get('Cache-Control')).toBe('public, max-age=3600');
      expect(leidas).toEqual([`${SITIO}${AGENDA_REDIRECCIONES_PATH}`]);
      // HEAD también (lo usan los buscadores y los chequeos de links).
      expect((await onRequest(contexto(`${SITIO}/agenda/tba-frida`, { method: 'HEAD' }).context)).status).toBe(301);
    });

    it('una ficha que existe, un 404 que no es ficha o un POST pasan tal cual y no leen la lista', async () => {
      for (const [url, opciones] of [
        [`${SITIO}/agenda/tba-frida`, { status: 200 }],
        [`${SITIO}/lugares/no-existe`, {}],
        [`${SITIO}/agenda/tba-frida`, { method: 'POST' }],
      ] as const) {
        const { context, leidas } = contexto(url, opciones);
        const res = await onRequest(context);
        expect(res.status, url).toBe('status' in opciones ? opciones.status : 404);
        expect(leidas, url).toEqual([]);
      }
    });

    it('copia vieja de Cloudflare (200 o 304 con Age) de una ficha quitada → 301, igual que un 404 (28/12/2026)', async () => {
      for (const status of [200, 304]) {
        const res = await onRequest(contexto(`${SITIO}/agenda/tba-frida`, { status, edad: '27520' }).context);
        expect(res.status).toBe(301);
        expect(res.headers.get('Location')).toBe(`${SITIO}/agenda/cur-viva-frida`);
      }
      // Lo que tiene destino propio lo conserva.
      const id = Object.keys(AGENDA_TERMINADAS)[0]!;
      const propio = await onRequest(contexto(`${SITIO}/agenda/${id}`, { status: 200, edad: '5', lista: { [id]: 'este-finde' } }).context);
      expect(propio.headers.get('Location')).toBe(`${SITIO}${AGENDA_TERMINADAS[id]}`);
    });

    it('con Age pero fuera de la lista (sigue publicada), con destino malo, sin lista o fuera de /agenda, se muestra tal cual', async () => {
      const id = Object.keys(AGENDA_TERMINADAS)[0]!;
      for (const [ruta, opciones] of [
        ['/agenda/cur-otra', {}],
        [`/agenda/${id}`, {}],
        ['/agenda/tba-frida', { sinLista: true }],
        ['/agenda/tba-frida', { falla: true }],
        ['/agenda/tba-frida', { lista: { 'tba-frida': '//evil.example' } }],
        ['/agenda/tba-frida', { method: 'POST' }],
        ['/lugares/tba-frida', {}],
      ] as const) {
        const res = await onRequest(contexto(`${SITIO}${ruta}`, { status: 200, edad: '27520', ...opciones }).context);
        expect(res.status, ruta).toBe(200);
        expect(await res.text()).toBe('ficha');
      }
    });

    it('si la lista falta, está rota o no se puede leer, queda el 404 de siempre', async () => {
      for (const opciones of [{ sinLista: true }, { lista: 'no es una lista' }, { roto: true }, { falla: true }, { assets: false }, { lista: { 'tba-frida': '//evil.example' } }]) {
        const res = await onRequest(contexto(`${SITIO}/agenda/tba-frida`, opciones).context);
        expect(res.status, JSON.stringify(opciones)).toBe(404);
        expect(await res.text()).toBe('No encontrada');
      }
    });

    it('la dirección vieja primero va a la canónica, sin tocar la agenda', async () => {
      const { context, leidas } = contexto('https://chehagamos.com/agenda/tba-frida');
      const res = await onRequest(context);
      expect(res.status).toBe(301);
      expect(res.headers.get('Location')).toBe(`${SITIO}/agenda/tba-frida`);
      expect(leidas).toEqual([]);
    });
  });
});

// Un lugar con dos fichas (El Gato Negro y Don Victoriano, 29/12/2026): queda una y la dirección vieja va a la que queda.
describe('lugares unidos: la ficha vieja va con 301 a la que queda', () => {
  const SITIO = 'https://www.chehagamos.com';

  it('conserva los parámetros, con o sin barra final, y en una vista previa se queda ahí', () => {
    expect(lugarUnido(`${SITIO}/lugares/don-victoriano`)).toBe(`${SITIO}/lugares/el-gato-negro`);
    expect(lugarUnido(`${SITIO}/lugares/don-victoriano/?utm_source=whatsapp`)).toBe(`${SITIO}/lugares/el-gato-negro?utm_source=whatsapp`);
    expect(lugarUnido('https://abc123.hagamos.pages.dev/lugares/don-victoriano')).toBe('https://abc123.hagamos.pages.dev/lugares/el-gato-negro');
  });

  it('cada id viejo ya no está en la guía y el nuevo sí', () => {
    const ids = new Set(PLACES.map((p) => p.id));
    for (const [viejo, nuevo] of Object.entries(LUGARES_UNIDOS)) {
      expect(ids.has(viejo), viejo).toBe(false);
      expect(ids.has(nuevo), nuevo).toBe(true);
    }
  });

  it('solo fichas de la lista, y sin redirección abierta', () => {
    for (const ruta of ['/lugares', '/lugares/el-gato-negro', '/lugares/tipo/don-victoriano', '/agenda/don-victoriano', '/lugares/Don-Victoriano', '/lugares/don%2Dvictoriano', '/lugares/don-victoriano.webp', '/lugares/__proto__', '/lugares/constructor']) {
      expect(lugarUnido(`${SITIO}${ruta}`), ruta).toBeNull();
    }
    for (const malo of ['//evil.example', 'https://evil.example/x', '../x', 'a/b', 'Mal', '', 42, null, 'viejo']) expect(lugarUnido(`${SITIO}/lugares/viejo`, { viejo: malo }), String(malo)).toBeNull();
  });

  it('onRequest: GET y HEAD van con 301 aunque Cloudflare guarde una copia vieja; un POST sigue de largo', async () => {
    const contexto = (method: string): ContextoPages => ({
      request: new Request(`${SITIO}/lugares/don-victoriano`, { method }),
      next: async () => new Response('ficha vieja', { status: 200, headers: { Age: '27520' } }),
    });
    for (const method of ['GET', 'HEAD']) {
      const res = await onRequest(contexto(method));
      expect(res.status, method).toBe(301);
      expect(res.headers.get('Location')).toBe(`${SITIO}/lugares/el-gato-negro`);
      expect(res.headers.get('Cache-Control')).toBe('public, max-age=3600');
    }
    expect((await onRequest(contexto('POST'))).status).toBe(200);
  });
});

// Links de los posts de Facebook, Threads y YouTube (dueño, 09/12/2026: «quedan horribles las utms»): el post muestra
// www.chehagamos.com/fb/<ruta>, /th/<ruta> o /yt/<ruta> y el sitio la lleva con 302 a la ruta con la UTM de la red.
describe('links de los posts: /fb/<ruta>, /th/<ruta> y /yt/<ruta> van con 302 a la ruta con la UTM de la red', () => {
  const SITIO = 'https://www.chehagamos.com';
  const FB = 'utm_source=facebook&utm_medium=social&utm_campaign=pagina';
  const TH = 'utm_source=threads&utm_medium=social&utm_campaign=perfil';
  const YT = 'utm_source=youtube&utm_medium=social&utm_campaign=shorts';

  it('cada red lleva a la misma ruta con las UTM de siempre (las de los links largos), con o sin barra final', () => {
    expect(linkDePost(`${SITIO}/fb/agenda/cur-tango-gala-tango`)).toBe(`${SITIO}/agenda/cur-tango-gala-tango?${FB}`);
    expect(linkDePost(`${SITIO}/th/lugares/el-globo`)).toBe(`${SITIO}/lugares/el-globo?${TH}`);
    expect(linkDePost(`${SITIO}/yt/lugares/tipo/bares-notables`)).toBe(`${SITIO}/lugares/tipo/bares-notables?${YT}`);
    expect(linkDePost(`${SITIO}/fb/lugares/tipo/museos/`)).toBe(`${SITIO}/lugares/tipo/museos?${FB}`);
    expect(linkDePost(`${SITIO}/th/en/places`)).toBe(`${SITIO}/en/places?${TH}`);
    expect(linkDePost(`${SITIO}/yt/lugares/`)).toBe(`${SITIO}/lugares?${YT}`);
  });

  it('conserva los filtros y el fbclid, y la UTM de la red reemplaza a cualquier otra', () => {
    expect(linkDePost(`${SITIO}/fb/arma-tu-salida?cuando=finde&con=amigos`)).toBe(`${SITIO}/arma-tu-salida?cuando=finde&con=amigos&${FB}`);
    expect(linkDePost(`${SITIO}/fb/agenda/hoy?utm_source=otro&utm_content=x&fbclid=abc`)).toBe(`${SITIO}/agenda/hoy?fbclid=abc&${FB}`);
    // En una vista previa se queda en la vista previa.
    expect(linkDePost('https://abc123.hagamos.pages.dev/th/blog/que-hacer-en-san-telmo')).toBe(`https://abc123.hagamos.pages.dev/blog/que-hacer-en-san-telmo?${TH}`);
  });

  it('solo /fb/, /th/ y /yt/ seguidos de una ruta interna bien formada; todo lo demás no se toca', () => {
    for (const ruta of [
      '/',
      '/fb',
      '/fb/',
      '/th',
      '/yt',
      '/yt/',
      '/fbx/agenda',
      '/f/agenda/hoy',
      '/ig/agenda/hoy',
      '/tt/agenda/hoy',
      '/FB/agenda/hoy',
      '/YT/agenda/hoy',
      '/yt/agenda.html',
      '/fb/Agenda/hoy',
      '/fb/-agenda',
      '/fb/agenda.html',
      '/fb/agenda/cur%2Dx',
      '/fb/a/b/c/d/e/f/g',
      `/fb/${'x'.repeat(121)}`,
      '/agenda/fb/hoy',
      '/__proto__/agenda',
      '/constructor/agenda',
    ]) {
      expect(linkDePost(`${SITIO}${ruta}`), ruta).toBeNull();
    }
  });

  it('sin redirección abierta: nunca a otro sitio, aunque la URL lo intente', () => {
    for (const ruta of ['/fb//evil.example', '/fb/%2F%2Fevil.example', '/fb/\\evil.example', '/th/%5Cevil.example', '/fb/%2e%2e/%2e%2e/evil.example', '/fb/@evil.example', '/fb/evil.example:443/x', '/yt//evil.example', '/yt/%2F%2Fevil.example', '/yt/..%2F..%2Fevil.example']) {
      const destino = linkDePost(`${SITIO}${ruta}`);
      if (destino !== null) expect(new URL(destino).origin, ruta).toBe(SITIO);
      expect(destino === null || /^https:\/\/www\.chehagamos\.com\/[a-z0-9]/.test(destino), ruta).toBe(true);
    }
    expect(linkDePost(`${SITIO}/fb/agenda/hoy?next=//evil.example`)).toBe(`${SITIO}/agenda/hoy?next=%2F%2Fevil.example&${FB}`);
    // Las UTM salen de la lista cerrada (minúsculas), nunca de la URL.
    for (const utm of Object.values(UTM_POSTS)) for (const valor of Object.values(utm)) expect(valor).toMatch(/^[a-z]+$/);
  });

  it('onRequest: GET y HEAD van con 302 sin caché y sin pasar por el sitio; un POST sigue de largo', async () => {
    let pasadas = 0;
    const contexto = (method: string): ContextoPages => ({
      request: new Request(`${SITIO}/fb/lugares/el-globo`, { method }),
      next: async () => {
        pasadas += 1;
        return new Response('sitio', { status: 404 });
      },
    });
    for (const method of ['GET', 'HEAD']) {
      const res = await onRequest(contexto(method));
      expect(res.status, method).toBe(302);
      expect(res.headers.get('Location')).toBe(`${SITIO}/lugares/el-globo?${FB}`);
      expect(res.headers.get('Cache-Control')).toBe('no-store');
    }
    expect(pasadas).toBe(0);
    expect((await onRequest(contexto('POST'))).status).toBe(404);
    expect(pasadas).toBe(1);
  });

  it('desde la dirección vieja primero va a la canónica y ahí sigue a la ruta', async () => {
    const res = await onRequest({ request: new Request('https://chehagamos.com/th/lugares/el-globo'), next: async () => new Response('x') });
    expect(res.status).toBe(301);
    expect(res.headers.get('Location')).toBe(`${SITIO}/th/lugares/el-globo`);
  });

  it('conviven con los links de las bios: /fb solo es la bio (portada) y /fb/<ruta> es un post', async () => {
    const ir = async (ruta: string) => (await onRequest({ request: new Request(`${SITIO}${ruta}`), next: async () => new Response('x') })).headers.get('Location');
    expect(await ir('/fb')).toBe(`${SITIO}/?utm_source=facebook&utm_medium=pagina`);
    expect(await ir('/fb/')).toBe(`${SITIO}/?utm_source=facebook&utm_medium=pagina`);
    expect(await ir('/th')).toBe(`${SITIO}/?utm_source=threads&utm_medium=bio`);
    expect(await ir('/yt')).toBe(`${SITIO}/?utm_source=youtube&utm_medium=canal`);
    expect(await ir('/fb/lugares/el-globo')).toBe(`${SITIO}/lugares/el-globo?${FB}`);
    expect(await ir('/th/lugares/el-globo')).toBe(`${SITIO}/lugares/el-globo?${TH}`);
    expect(await ir('/yt/lugares/el-globo')).toBe(`${SITIO}/lugares/el-globo?${YT}`);
    expect(linkDeBio(`${SITIO}/fb/lugares/el-globo`)).toBeNull();
    expect(linkDeBio(`${SITIO}/yt/lugares/el-globo`)).toBeNull();
  });
});

// Eventos terminados que Google seguía mostrando (propuesta del 11/12/2026).
describe('evento terminado de la lista: 301 a la ficha del lugar o a la agenda', () => {
  const SITIO = 'https://www.chehagamos.com';

  it('cada evento de la lista va a su destino, con los mismos parámetros y en la misma vista previa', () => {
    expect(eventoTerminado(`${SITIO}/agenda/cur-cine-bajo-las-estrellas-parque-memoria-2026`)).toBe(`${SITIO}/lugares/parque-memoria`);
    expect(eventoTerminado(`${SITIO}/agenda/cur-don-olimpio-parque-centenario/?utm_source=google`)).toBe(`${SITIO}/lugares/parque-centenario?utm_source=google`);
    expect(eventoTerminado(`${SITIO}/agenda/tba-xwtlhs`)).toBe(`${SITIO}/agenda/zona/centro`);
    expect(eventoTerminado('https://abc123.hagamos.pages.dev/agenda/cur-corrientes-24hs-diciembre-2026')).toBe('https://abc123.hagamos.pages.dev/agenda/zona/centro');
  });

  it('todos los destinos de la lista son rutas internas válidas', () => {
    for (const id of Object.keys(AGENDA_TERMINADAS)) expect(eventoTerminado(`${SITIO}/agenda/${id}`), id).not.toBeNull();
  });

  it('solo fichas de la lista: todo lo demás no se toca', () => {
    for (const ruta of ['/agenda/cur-otra', '/agenda', '/lugares/tba-xwtlhs', '/agenda/zona/tba-xwtlhs', '/agenda/TBA-XWTLHS', '/agenda/constructor', '/agenda/__proto__', '/agenda/tba-xwtlhs.html']) {
      expect(eventoTerminado(`${SITIO}${ruta}`), ruta).toBeNull();
    }
  });

  it('sin redirección abierta: un destino que no es una ruta interna de /lugares o /agenda nunca se usa', () => {
    for (const malo of ['//evil.example', 'https://evil.example/x', '/\\evil.example', '/lugares/../../x', '/lugares/x/', '/blog/x', '/lugares', 'lugares/x', '/lugares/X', '/lugares/x%2F', '', 42, null, { ruta: '/lugares/x' }]) {
      expect(eventoTerminado(`${SITIO}/agenda/tba-x`, { 'tba-x': malo }), String(malo)).toBeNull();
    }
  });

  it('onRequest: solo cuando la ficha da 404, con 301', async () => {
    const pedir = (status: number) =>
      onRequest({ request: new Request(`${SITIO}/agenda/cur-cine-bajo-las-estrellas-parque-memoria-2026`), next: async () => new Response('x', { status }) });
    const res = await pedir(404);
    expect(res.status).toBe(301);
    expect(res.headers.get('Location')).toBe(`${SITIO}/lugares/parque-memoria`);
    expect((await pedir(200)).status).toBe(200);
  });
});

describe('guías del blog fusionadas (SEO, 11/12/2026)', () => {
  it('la guía vieja del 8 de diciembre va con 301 a la página de la fecha, y el destino es siempre del mismo sitio', () => {
    for (const [vieja, nueva] of Object.entries(BLOG_REDIRECCIONES)) {
      expect(guiaFusionada(`${SITE_URL}${vieja}`)).toBe(`${SITE_URL}${nueva}`);
      expect(guiaFusionada(`${SITE_URL}${vieja}/`)).toBe(`${SITE_URL}${nueva}`);
      expect(nueva.startsWith('/') && !nueva.startsWith('//')).toBe(true);
    }
    expect(guiaFusionada(`${SITE_URL}/blog/que-hacer-gratis-en-buenos-aires`)).toBeNull();
    expect(guiaFusionada(`${SITE_URL}/blog`)).toBeNull();
  });
});
