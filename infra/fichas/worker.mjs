// Worker "fichas" (dueño, 16/12/2026): recibe el formulario "Mejorar mi ficha" en www.chehagamos.com/api/ficha y
// manda el pedido con las fotos a chehagamos@gmail.com por Email Routing de Cloudflare (gratis). No guarda nada ni
// publica nada: la tarea de las 9:07 valida el mail, pide "Confirmo" y recién ahí publica. Ver README.md.
import { EmailMessage } from 'cloudflare:email';
import { MAX_TOTAL_BYTES, SITIO, armarMime, validarPedido } from './pedido.mjs';

const CAMPOS = ['id', 'nombre', 'apellido', 'email', 'datos', 'autorizo', 'web', 't'];

function respuesta(cuerpo, estado = 200, extra = {}) {
  return new Response(JSON.stringify(cuerpo), {
    status: estado,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...extra },
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== '/api/ficha') return respuesta({ ok: false, error: 'ruta' }, 404);
    if (request.method !== 'POST') return respuesta({ ok: false, error: 'metodo' }, 405, { Allow: 'POST' });
    // Solo desde el propio sitio (el navegador manda Origin en todo POST).
    if (request.headers.get('Origin') !== SITIO) return respuesta({ ok: false, error: 'origen' }, 403);
    const largo = Number(request.headers.get('Content-Length') ?? 0);
    if (!(largo > 0) || largo > MAX_TOTAL_BYTES + 256 * 1024) return respuesta({ ok: false, error: 'foto' }, 413);

    let form;
    try {
      form = await request.formData();
    } catch {
      return respuesta({ ok: false, error: 'formulario' }, 400);
    }
    const campos = Object.fromEntries(CAMPOS.map((c) => [c, typeof form.get(c) === 'string' ? form.get(c) : '']));
    const archivos = form.getAll('fotos').filter((f) => typeof f === 'object' && f !== null);
    const r = validarPedido(campos, archivos);
    if (r.robot) return respuesta({ ok: true });
    if (r.error) return respuesta({ ok: false, error: r.error }, 400);

    // La ficha tiene que existir en el sitio.
    const ficha = await fetch(`${SITIO}/lugares/${r.pedido.id}`, { method: 'HEAD', redirect: 'manual' });
    if (ficha.status !== 200) return respuesta({ ok: false, error: 'ficha' }, 400);

    const fotos = await Promise.all(archivos.map(async (f) => ({ type: f.type, bytes: new Uint8Array(await f.arrayBuffer()) })));
    const raw = armarMime({ pedido: r.pedido, fotos, de: env.REMITENTE, para: env.DESTINO, fecha: new Date(), idMensaje: crypto.randomUUID() });
    try {
      await env.MAIL.send(new EmailMessage(env.REMITENTE, env.DESTINO, raw));
    } catch (e) {
      console.error('fichas: no salió el mail', e instanceof Error ? e.message : String(e));
      return respuesta({ ok: false, error: 'envio' }, 502);
    }
    return respuesta({ ok: true });
  },
};
