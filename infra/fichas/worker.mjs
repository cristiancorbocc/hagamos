// Worker "fichas" (dueño, 16/12/2026): recibe el formulario "Mejorar mi ficha" en www.chehagamos.com/api/ficha y
// manda el pedido con las fotos a chehagamos@gmail.com por Email Routing de Cloudflare (gratis). No guarda nada ni
// publica nada: la tarea de las 9:07 valida el mail, pide "Confirmo" y recién ahí publica. Ver README.md.
// Desde el 17/12/2026 también recibe "Publicá tu evento gratis" en /api/evento (mismo mail, misma regla: no publica).
import { EmailMessage } from 'cloudflare:email';
import { MAX_FOTO_EVENTO_BYTES, armarMimeEvento, validarEvento } from './evento.mjs';
import { MAX_TOTAL_BYTES, SITIO, armarMime, validarPedido } from './pedido.mjs';

const CAMPOS = ['id', 'nombre', 'apellido', 'email', 'datos', 'autorizo', 'web', 't'];
const CAMPOS_EVENTO = ['nombre', 'cuando', 'lugar', 'direccion', 'barrio', 'caba', 'link', 'quien', 'email', 'comentario', 'autorizo', 'web', 't'];

function respuesta(cuerpo, estado = 200, extra = {}) {
  return new Response(JSON.stringify(cuerpo), {
    status: estado,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...extra },
  });
}

/** Chequeos comunes: método, origen propio y tamaño del pedido. Devuelve una Response si hay que frenar. */
function frenar(request, maximo) {
  if (request.method !== 'POST') return respuesta({ ok: false, error: 'metodo' }, 405, { Allow: 'POST' });
  // Solo desde el propio sitio (el navegador manda Origin en todo POST).
  if (request.headers.get('Origin') !== SITIO) return respuesta({ ok: false, error: 'origen' }, 403);
  const largo = Number(request.headers.get('Content-Length') ?? 0);
  if (!(largo > 0) || largo > maximo + 256 * 1024) return respuesta({ ok: false, error: 'foto' }, 413);
  return null;
}

const leer = (form, lista) => Object.fromEntries(lista.map((c) => [c, typeof form.get(c) === 'string' ? form.get(c) : '']));

async function enviar(env, raw, etiqueta) {
  try {
    await env.MAIL.send(new EmailMessage(env.REMITENTE, env.DESTINO, raw));
  } catch (e) {
    console.error(`${etiqueta}: no salió el mail`, e instanceof Error ? e.message : String(e));
    return respuesta({ ok: false, error: 'envio' }, 502);
  }
  return respuesta({ ok: true });
}

async function ficha(request, env) {
  const parar = frenar(request, MAX_TOTAL_BYTES);
  if (parar) return parar;
  let form;
  try {
    form = await request.formData();
  } catch {
    return respuesta({ ok: false, error: 'formulario' }, 400);
  }
  const archivos = form.getAll('fotos').filter((f) => typeof f === 'object' && f !== null);
  const r = validarPedido(leer(form, CAMPOS), archivos);
  if (r.robot) return respuesta({ ok: true });
  if (r.error) return respuesta({ ok: false, error: r.error }, 400);

  // La ficha tiene que existir en el sitio.
  const existe = await fetch(`${SITIO}/lugares/${r.pedido.id}`, { method: 'HEAD', redirect: 'manual' });
  if (existe.status !== 200) return respuesta({ ok: false, error: 'ficha' }, 400);

  const fotos = await Promise.all(archivos.map(async (f) => ({ type: f.type, bytes: new Uint8Array(await f.arrayBuffer()) })));
  const raw = armarMime({ pedido: r.pedido, fotos, de: env.REMITENTE, para: env.DESTINO, fecha: new Date(), idMensaje: crypto.randomUUID() });
  return enviar(env, raw, 'fichas');
}

async function evento(request, env) {
  const parar = frenar(request, MAX_FOTO_EVENTO_BYTES);
  if (parar) return parar;
  let form;
  try {
    form = await request.formData();
  } catch {
    return respuesta({ ok: false, error: 'formulario' }, 400);
  }
  const archivos = form.getAll('imagen').filter((f) => typeof f === 'object' && f !== null);
  if (archivos.length > 1) return respuesta({ ok: false, error: 'foto' }, 400);
  const r = validarEvento(leer(form, CAMPOS_EVENTO), archivos[0] ?? null);
  if (r.robot) return respuesta({ ok: true });
  if (r.error) return respuesta({ ok: false, error: r.error }, 400);

  const foto = archivos[0] ? { type: archivos[0].type, bytes: new Uint8Array(await archivos[0].arrayBuffer()) } : null;
  const raw = armarMimeEvento({ evento: r.evento, foto, de: env.REMITENTE, para: env.DESTINO, fecha: new Date(), idMensaje: crypto.randomUUID() });
  return enviar(env, raw, 'eventos');
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === '/api/ficha') return ficha(request, env);
    if (pathname === '/api/evento') return evento(request, env);
    return respuesta({ ok: false, error: 'ruta' }, 404);
  },
};
