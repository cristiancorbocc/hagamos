import { describe, expect, it } from 'vitest';
import { AGENDA_REDIRECCIONES_PATH, canonicalRedirect, copiaVisible, onRequest, type ContextoPages } from '../../functions/_middleware';
import { SITE_URL } from '../config/site';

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
    const contexto = (url: string, { status = 404, method = 'GET', lista = mapa as unknown, sinLista = false, roto = false, assets = true, falla = false } = {}) => {
      const leidas: string[] = [];
      const context: ContextoPages = {
        request: new Request(url, { method }),
        next: async () => new Response(status === 404 ? 'No encontrada' : 'ficha', { status }),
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
