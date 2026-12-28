// Worker "fichas" (dueño, 16/12/2026): recibe el formulario "Mejorar mi ficha" en www.chehagamos.com/api/ficha y
// manda el pedido con las fotos a chehagamos@gmail.com por Email Routing de Cloudflare (gratis). No guarda nada ni
// publica nada: la tarea de las 9:07 valida el mail, pide "Confirmo" y recién ahí publica. Ver README.md.
// Desde el 27/12/2026 recibe el puntaje de una ficha (/api/opinion) y contesta a las IAs en /mcp (solo lectura).
// Desde el 17/12/2026 también recibe "Publicá tu evento gratis" en /api/evento (mismo mail, misma regla: no publica).
import { EmailMessage } from 'cloudflare:email';
import { MAX_FOTOS_EVENTO, MAX_TOTAL_EVENTO_BYTES, armarMimeEvento, validarEvento } from './evento.mjs';
import { MAX_MCP_BYTES, responderMcp } from './mcp.mjs';
import { MAX_OPINION_BYTES, armarMimeOpinion, validarOpinion } from './opinion.mjs';
import { MAX_TOTAL_BYTES, SITIO, armarMime, validarPedido } from './pedido.mjs';

const CAMPOS = ['id', 'nombre', 'apellido', 'email', 'datos', 'autorizo', 'web', 't'];
const CAMPOS_EVENTO = [
  'nombre', 'tipo', 'fecha', 'hora', 'otrasFechas', 'lugar', 'direccion', 'barrio', 'caba', 'convocatoria', 'entrada', 'link',
  'descripcion', 'credito', 'quien', 'rol', 'email', 'autorizo', 'destacar', 'web', 't',
];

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
  const parar = frenar(request, MAX_TOTAL_EVENTO_BYTES);
  if (parar) return parar;
  let form;
  try {
    form = await request.formData();
  } catch {
    return respuesta({ ok: false, error: 'formulario' }, 400);
  }
  const archivos = form.getAll('fotos').filter((f) => typeof f === 'object' && f !== null);
  if (archivos.length > MAX_FOTOS_EVENTO) return respuesta({ ok: false, error: 'fotos' }, 400);
  const r = validarEvento(leer(form, CAMPOS_EVENTO), archivos);
  if (r.robot) return respuesta({ ok: true });
  if (r.error) return respuesta({ ok: false, error: r.error }, 400);

  const fotos = await Promise.all(archivos.map(async (f) => ({ type: f.type, bytes: new Uint8Array(await f.arrayBuffer()) })));
  const raw = armarMimeEvento({ evento: r.evento, fotos, de: env.REMITENTE, para: env.DESTINO, fecha: new Date(), idMensaje: crypto.randomUUID() });
  return enviar(env, raw, 'eventos');
}

async function opinion(request, env) {
  const parar = frenar(request, MAX_OPINION_BYTES);
  if (parar) return parar;
  let form;
  try {
    form = await request.formData();
  } catch {
    return respuesta({ ok: false, error: 'formulario' }, 400);
  }
  const r = validarOpinion(leer(form, ['ruta', 'nota', 'comentario', 'web', 't']));
  if (r.robot) return respuesta({ ok: true });
  if (r.error) return respuesta({ ok: false, error: r.error }, 400);
  const raw = armarMimeOpinion({ opinion: r.opinion, de: env.REMITENTE, para: env.DESTINO, fecha: new Date(), idMensaje: crypto.randomUUID() });
  return enviar(env, raw, 'opiniones');
}

// Datos públicos, sin cookies ni claves: cualquier asistente puede leerlos, también desde un navegador.
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type, Accept, Mcp-Protocol-Version, Mcp-Session-Id' };
let consulta = { hasta: 0, datos: null };
async function traerConsulta() {
  if (consulta.datos && Date.now() < consulta.hasta) return consulta.datos;
  const r = await fetch(`${SITIO}/api/consulta.json`);
  if (!r.ok) throw new Error(String(r.status));
  consulta = { hasta: Date.now() + 10 * 60_000, datos: await r.json() };
  return consulta.datos;
}

async function mcp(request) {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
  if (request.method !== 'POST') return respuesta({ error: 'Servidor MCP de Che, hagamos: solo POST. Más datos en https://www.chehagamos.com/api/index.json' }, 405, { ...CORS, Allow: 'POST, OPTIONS' });
  const texto = Number(request.headers.get('Content-Length') ?? 0) > MAX_MCP_BYTES ? null : await request.text();
  if (texto === null || texto.length > MAX_MCP_BYTES) return respuesta({ jsonrpc: '2.0', id: null, error: { code: -32600, message: 'Request too large' } }, 413, CORS);
  let mensaje;
  try {
    mensaje = JSON.parse(texto);
  } catch {
    return respuesta({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }, 400, CORS);
  }
  const r = await responderMcp(mensaje, traerConsulta);
  return r === null ? new Response(null, { status: 202, headers: CORS }) : respuesta(r, 200, CORS);
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === '/api/ficha') return ficha(request, env);
    if (pathname === '/api/evento') return evento(request, env);
    if (pathname === '/api/opinion') return opinion(request, env);
    if (pathname === '/mcp') return mcp(request);
    return respuesta({ ok: false, error: 'ruta' }, 404);
  },
};
