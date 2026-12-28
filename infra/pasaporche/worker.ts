// Worker "pasaporche" (dueño, 27/12/2026): entrada con Google y sellos guardados, en www.chehagamos.com/api/pasaporche/*.
// Aparte del Worker de formularios y del sitio: si esto falla, la guía sigue andando. Usa las mismas reglas que la página.
// Seguridad (skill appsec-hardening-guardian): la sesión va en una cookie que el código de la página no puede leer; todo
// POST exige venir del propio sitio; la distancia se mide acá y el punto exacto se descarta sin guardarlo ni anotarlo.
import { LUGARES } from '../../src/juegos/pasaporche/lugares';
import { ESTADO_VACIO, sellar, ubicar, vista, type Estado } from '../../src/juegos/pasaporche/motor';
import { USUARIO, TERMINOS } from '../../src/juegos/pasaporche/reglasCuenta';

type Fila = Record<string, string | number | null>;
type Consulta = {
  bind(...v: (string | number)[]): Consulta;
  first<T = Fila>(): Promise<T | null>;
  all<T = Fila>(): Promise<{ results: T[] }>;
  run(): Promise<{ meta: { changes: number } }>;
};
type Base = { prepare(sql: string): Consulta };
export type Env = { CUENTAS: Base; PALERMO: Base; GOOGLE_CLIENT_ID: string; GOOGLE_CLIENT_SECRET: string };

const SITIO = 'https://www.chehagamos.com';
const RAIZ = '/api/pasaporche/';
const RETORNO = `${SITIO}${RAIZ}volver`;
/** Mientras los términos los revisa la abogada, se vuelve al link de prueba. */
const JUEGO = `${SITIO}/juegos/pasaporche?prueba=1`;

const COOKIE_IDA = '__Host-pasaporche-ida';
const COOKIE_ALTA = '__Host-pasaporche-alta';
const COOKIE_SESION = '__Host-pasaporche';
const MINUTO = 60;
const DIA = 86_400;
const DURA_SESION = 90 * DIA;
/** Prueba cerrada: pocas cuentas hasta que la abogada apruebe los términos (Google no limita quién entra). Después, 500. */
export const TOPE_CUENTAS = 10;
export const TOPE_INTENTOS = 60;
const RESERVADOS = /^(admin|administrador|chehagamos|che_?hagamos|pasaporche|soporte|oficial|claudia|albus)/;

const segundos = () => Math.floor(Date.now() / 1000);
/** Día y hora de Buenos Aires (UTC-3 todo el año). */
const enBA = () => new Date(Date.now() - 3 * 3_600_000).toISOString();
const base64url = (b: Uint8Array) => btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const azar = () => base64url(crypto.getRandomValues(new Uint8Array(32)));
const huella = async (s: string) => base64url(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))));

const galleta = (nombre: string, valor: string, dura: number) => `${nombre}=${valor}; Path=/; Max-Age=${dura}; HttpOnly; Secure; SameSite=Lax`;
function leerGalleta(r: Request, nombre: string): string {
  for (const par of (r.headers.get('Cookie') ?? '').split(';')) {
    const i = par.indexOf('=');
    if (par.slice(0, i).trim() === nombre) return par.slice(i + 1).trim();
  }
  return '';
}

function responder(cuerpo: BodyInit | null, estado: number, galletas: string[], extra: Record<string, string>): Response {
  const h = new Headers({ 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', ...extra });
  for (const g of galletas) h.append('Set-Cookie', g);
  return new Response(cuerpo, { status: estado, headers: h });
}
const json = (cuerpo: unknown, estado = 200, galletas: string[] = []) => responder(JSON.stringify(cuerpo), estado, galletas, { 'Content-Type': 'application/json; charset=utf-8' });
const error = (codigo: string, estado: number) => json({ error: codigo }, estado);
const llevar = (a: string, galletas: string[] = []) => responder(null, 302, galletas, { Location: a });

async function cuentaDe(r: Request, env: Env): Promise<{ id: string; usuario: string } | null> {
  const codigo = leerGalleta(r, COOKIE_SESION);
  if (!codigo) return null;
  return env.CUENTAS.prepare('SELECT c.id, c.usuario FROM sesiones s JOIN cuentas c ON c.id = s.cuenta WHERE s.huella = ? AND s.vence > ?')
    .bind(await huella(codigo), segundos())
    .first<{ id: string; usuario: string }>();
}

async function altaDe(r: Request, env: Env): Promise<{ huella: string; google: string } | null> {
  const codigo = leerGalleta(r, COOKIE_ALTA);
  if (!codigo) return null;
  return env.CUENTAS.prepare('SELECT huella, google FROM altas WHERE huella = ? AND vence > ?').bind(await huella(codigo), segundos()).first<{ huella: string; google: string }>();
}

async function abrirSesion(env: Env, cuenta: string): Promise<string> {
  const codigo = azar();
  await env.CUENTAS.prepare('INSERT INTO sesiones (huella, cuenta, vence) VALUES (?, ?, ?)').bind(await huella(codigo), cuenta, segundos() + DURA_SESION).run();
  return galleta(COOKIE_SESION, codigo, DURA_SESION);
}

async function sellosDe(env: Env, cuenta: string): Promise<Estado['sellos']> {
  const { results } = await env.PALERMO.prepare('SELECT lugar, fecha, fotos FROM sellos WHERE cuenta = ?').bind(cuenta).all<{ lugar: string; fecha: string; fotos: number }>();
  return Object.fromEntries(results.map((s) => [s.lugar, { fecha: s.fecha, fotos: s.fotos }]));
}

/** Sale hacia Google. Lo que hay que comprobar a la vuelta viaja en una cookie de 10 minutos. */
async function entrar(env: Env): Promise<Response> {
  const [estado, unaVez, prueba] = [azar(), azar(), azar()];
  const u = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  u.search = new URLSearchParams({
    client_id: env.GOOGLE_CLIENT_ID,
    redirect_uri: RETORNO,
    response_type: 'code',
    scope: 'openid email',
    state: estado,
    nonce: unaVez,
    code_challenge: await huella(prueba),
    code_challenge_method: 'S256',
    prompt: 'select_account',
  }).toString();
  return llevar(u.toString(), [galleta(COOKIE_IDA, `${estado}.${unaVez}.${prueba}`, 10 * MINUTO)]);
}

/** Cambia el código por la identidad, hablando directo con Google, y devuelve solo el código de la cuenta. */
async function identidad(env: Env, codigo: string, unaVez: string, prueba: string): Promise<string | null> {
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    body: new URLSearchParams({
      code: codigo,
      client_id: env.GOOGLE_CLIENT_ID,
      client_secret: env.GOOGLE_CLIENT_SECRET,
      redirect_uri: RETORNO,
      grant_type: 'authorization_code',
      code_verifier: prueba,
    }),
  });
  if (!r.ok) {
    console.error('Google no aceptó el código:', r.status);
    return null;
  }
  const { id_token: token } = (await r.json()) as { id_token?: string };
  const medio = token?.split('.')[1];
  if (!medio) return null;
  const d = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(medio.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)))) as Record<string, unknown>;
  const deGoogle = d.iss === 'https://accounts.google.com' || d.iss === 'accounts.google.com';
  const vale = deGoogle && d.aud === env.GOOGLE_CLIENT_ID && d.nonce === unaVez && typeof d.exp === 'number' && d.exp > segundos();
  return vale && typeof d.sub === 'string' && /^[\x21-\x7e]{1,255}$/.test(d.sub) ? d.sub : null;
}

async function volver(r: Request, env: Env): Promise<Response> {
  const q = new URL(r.url).searchParams;
  const [estado, unaVez, prueba] = leerGalleta(r, COOKIE_IDA).split('.');
  const limpiar = galleta(COOKIE_IDA, '', 0);
  const codigo = q.get('code');
  if (!codigo || !estado || !unaVez || !prueba || q.get('state') !== estado) return llevar(`${JUEGO}&entrada=no`, [limpiar]);
  const google = await identidad(env, codigo, unaVez, prueba);
  if (!google) return llevar(`${JUEGO}&entrada=no`, [limpiar]);
  await env.CUENTAS.prepare('DELETE FROM altas WHERE vence <= ?').bind(segundos()).run();
  await env.CUENTAS.prepare('DELETE FROM sesiones WHERE vence <= ?').bind(segundos()).run();
  const cuenta = await env.CUENTAS.prepare('SELECT id FROM cuentas WHERE google = ?').bind(google).first<{ id: string }>();
  if (cuenta) return llevar(JUEGO, [limpiar, await abrirSesion(env, cuenta.id)]);
  const alta = azar();
  await env.CUENTAS.prepare('INSERT INTO altas (huella, google, vence) VALUES (?, ?, ?)').bind(await huella(alta), google, segundos() + 30 * MINUTO).run();
  return llevar(JUEGO, [limpiar, galleta(COOKIE_ALTA, alta, 30 * MINUTO)]);
}

async function yo(r: Request, env: Env): Promise<Response> {
  const c = await cuentaDe(r, env);
  if (c) return json({ cuenta: { usuario: c.usuario, sellos: await sellosDe(env, c.id) }, alta: false });
  return json({ cuenta: null, alta: !!(await altaDe(r, env)) });
}

async function crear(r: Request, env: Env, d: Record<string, unknown>): Promise<Response> {
  const alta = await altaDe(r, env);
  if (!alta) return error('entrada', 401);
  const usuario = typeof d.usuario === 'string' ? d.usuario.trim().toLowerCase() : '';
  if (!USUARIO.test(usuario) || RESERVADOS.test(usuario)) return error('usuario', 400);
  if (d.mayor !== true || d.terminos !== TERMINOS) return error('acepto', 400);
  const id = crypto.randomUUID();
  // El tope y los repetidos se resuelven dentro de la misma orden: dos altas a la vez no se pisan.
  const { meta } = await env.CUENTAS.prepare(
    'INSERT OR IGNORE INTO cuentas (id, google, usuario, terminos, creada) SELECT ?, ?, ?, ?, ? WHERE (SELECT COUNT(*) FROM cuentas) < ?',
  )
    .bind(id, alta.google, usuario, TERMINOS, enBA().slice(0, 19), TOPE_CUENTAS)
    .run();
  if (!meta.changes) {
    const otro = await env.CUENTAS.prepare('SELECT 1 AS si FROM cuentas WHERE usuario = ?').bind(usuario).first();
    return otro ? error('ocupado', 409) : error('completo', 409);
  }
  await env.CUENTAS.prepare('DELETE FROM altas WHERE huella = ?').bind(alta.huella).run();
  return json({ cuenta: { usuario, sellos: {} } }, 200, [await abrirSesion(env, id), galleta(COOKIE_ALTA, '', 0)]);
}

const numero = (x: unknown, min: number, max: number): x is number => typeof x === 'number' && Number.isFinite(x) && x >= min && x <= max;

async function ponerSello(env: Env, cuenta: string, d: Record<string, unknown>): Promise<Response> {
  if (!numero(d.lat, -90, 90) || !numero(d.lng, -180, 180) || !numero(d.precision, 0, 1e7) || typeof d.lugar !== 'string') return error('datos', 400);
  const ahora = enBA();
  const hoy = ahora.slice(0, 10);
  const { meta } = await env.CUENTAS.prepare(
    'UPDATE cuentas SET intentos = CASE WHEN dia_intentos = ? THEN intentos + 1 ELSE 1 END, dia_intentos = ? WHERE id = ? AND (dia_intentos <> ? OR intentos < ?)',
  )
    .bind(hoy, hoy, cuenta, hoy, TOPE_INTENTOS)
    .run();
  if (!meta.changes) return error('tope', 429);
  const estado: Estado = { ...ESTADO_VACIO, sellos: await sellosDe(env, cuenta) };
  const r = ubicar({ lat: d.lat, lng: d.lng, precision: d.precision }, vista(estado, hoy).activos);
  const aca = r.tipo === 'aca' ? r.opciones.find((o) => o.lugar.id === d.lugar) : undefined;
  if (!aca) return error('lejos', 409);
  await env.PALERMO.prepare('INSERT OR IGNORE INTO sellos (cuenta, lugar, fecha, hora, metros) VALUES (?, ?, ?, ?, ?)')
    .bind(cuenta, aca.lugar.id, hoy, ahora.slice(11, 16), aca.metros)
    .run();
  return json({ sellos: sellar(estado, aca.lugar.id, hoy).sellos });
}

async function sumarFoto(env: Env, cuenta: string, d: Record<string, unknown>): Promise<Response> {
  if (!LUGARES.some((l) => l.id === d.lugar)) return error('datos', 400);
  await env.PALERMO.prepare('UPDATE sellos SET fotos = MIN(9, fotos + 1) WHERE cuenta = ? AND lugar = ?').bind(cuenta, String(d.lugar)).run();
  return json({ sellos: await sellosDe(env, cuenta) });
}

async function salir(r: Request, env: Env): Promise<Response> {
  await env.CUENTAS.prepare('DELETE FROM sesiones WHERE huella = ?').bind(await huella(leerGalleta(r, COOKIE_SESION))).run();
  await env.CUENTAS.prepare('DELETE FROM altas WHERE huella = ?').bind(await huella(leerGalleta(r, COOKIE_ALTA))).run();
  return json({ ok: true }, 200, [galleta(COOKIE_SESION, '', 0), galleta(COOKIE_ALTA, '', 0)]);
}

/** Borra todo lo de la persona. La cuenta va al final: si algo falla antes, puede volver a pedirlo. */
async function borrar(env: Env, cuenta: string): Promise<Response> {
  await env.PALERMO.prepare('DELETE FROM sellos WHERE cuenta = ?').bind(cuenta).run();
  await env.CUENTAS.prepare('DELETE FROM sesiones WHERE cuenta = ?').bind(cuenta).run();
  await env.CUENTAS.prepare('DELETE FROM cuentas WHERE id = ?').bind(cuenta).run();
  return json({ ok: true }, 200, [galleta(COOKIE_SESION, '', 0)]);
}

async function atender(r: Request, env: Env): Promise<Response> {
  const ruta = new URL(r.url).pathname.slice(RAIZ.length);
  if (r.method === 'GET') {
    if (ruta === 'entrar') return entrar(env);
    if (ruta === 'volver') return volver(r, env);
    if (ruta === 'yo') return yo(r, env);
    return error('ruta', 404);
  }
  if (r.method !== 'POST') return error('metodo', 405);
  if (r.headers.get('Origin') !== SITIO) return error('origen', 403);
  if (!(r.headers.get('Content-Type') ?? '').startsWith('application/json')) return error('datos', 415);
  const texto = Number(r.headers.get('Content-Length') ?? 0) > 2000 ? '' : await r.text();
  let d: unknown = null;
  try {
    if (texto.length <= 2000) d = JSON.parse(texto);
  } catch {
    /* queda null */
  }
  if (typeof d !== 'object' || d === null || Array.isArray(d)) return error('datos', 400);
  const datos = d as Record<string, unknown>;
  if (ruta === 'crear') return crear(r, env, datos);
  if (ruta === 'salir') return salir(r, env);
  const c = await cuentaDe(r, env);
  if (!c) return error('entrada', 401);
  if (ruta === 'sello') return ponerSello(env, c.id, datos);
  if (ruta === 'foto') return sumarFoto(env, c.id, datos);
  if (ruta === 'borrar') return borrar(env, c.id);
  return error('ruta', 404);
}

export default {
  async fetch(r: Request, env: Env): Promise<Response> {
    try {
      return await atender(r, env);
    } catch (e) {
      console.error('Pasaporche:', e instanceof Error ? e.message : 'error');
      return error('servidor', 500);
    }
  },
};
