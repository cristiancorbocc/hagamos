// Worker "pasaporche" (dueño, 27 y 28/12/2026): entrada con Google o mail, sellos y fotos, en www.chehagamos.com/api/pasaporche/*.
// Aparte del Worker de formularios y del sitio: si esto falla, la guía sigue andando. Usa las mismas reglas que la página.
// Seguridad (skill appsec-hardening-guardian): la sesión va en una cookie que el código de la página no puede leer; todo
// POST exige venir del propio sitio; la distancia se mide acá y el punto exacto se descarta sin guardarlo ni anotarlo.
import { Buffer } from 'node:buffer';
import { createHmac, randomBytes, randomInt, scrypt, timingSafeEqual } from 'node:crypto';
import { LUGARES } from '../../src/juegos/pasaporche/lugares';
import { ESTADO_VACIO, sellar, ubicar, activosHoy, type Estado } from '../../src/juegos/pasaporche/motor';
import { esAnimal, CLAVE_MAX, CLAVE_MIN, FOTO_BYTES, FOTOS_POR_LUGAR, MAIL, RECUERDO_BYTES, TERMINOS, USUARIO } from '../../src/juegos/pasaporche/reglasCuenta';
import { limpiarJpeg } from './jpeg';
import * as T from './topes';

type Fila = Record<string, string | number | null>;
type Consulta = {
  bind(...v: (string | number | null)[]): Consulta;
  first<T = Fila>(): Promise<T | null>;
  all<T = Fila>(): Promise<{ results: T[] }>;
  run(): Promise<{ meta: { changes: number } }>;
};
type Base = { prepare(sql: string): Consulta };
type Fotos = {
  put(clave: string, cuerpo: Uint8Array, o: { httpMetadata: { contentType: string } }): Promise<unknown>;
  get(clave: string): Promise<{ body: BodyInit } | null>;
  delete(claves: string[]): Promise<unknown>;
  list(o: { prefix: string }): Promise<{ objects: { key: string }[] }>;
};
type Correo = { send(m: { to: string; from: { email: string; name: string }; subject: string; text: string }): Promise<unknown> };
/** FOTOS y CORREO son opcionales: sin ellos, las fotos solo se cuentan y se entra solo con Google (plan gratis). */
export type Env = { CUENTAS: Base; PALERMO: Base; GOOGLE_CLIENT_ID: string; GOOGLE_CLIENT_SECRET: string; FOTOS?: Fotos; CORREO?: Correo };

const SITIO = 'https://www.chehagamos.com';
const RAIZ = '/api/pasaporche/';
const RETORNO = `${SITIO}${RAIZ}volver`;
/** Mientras los términos los revisa la abogada, se vuelve al link de prueba. */
const JUEGO = `${SITIO}/juegos/pasaporche?prueba=1`;

const COOKIE_IDA = '__Host-pasaporche-ida';
const COOKIE_ALTA = '__Host-pasaporche-alta';
const COOKIE_MAIL = '__Host-pasaporche-mail';
const COOKIE_SESION = '__Host-pasaporche';
const MINUTO = 60;
const DIA = 86_400;
const DURA_SESION = 90 * DIA;
const RESERVADOS = /^(admin|administrador|chehagamos|che_?hagamos|pasaporche|soporte|oficial|claudia|albus)/;

const segundos = () => Math.floor(Date.now() / 1000);
/** Día y hora de Buenos Aires (UTC-3 todo el año). */
const enBA = () => new Date(Date.now() - 3 * 3_600_000).toISOString();
const base64url = (b: Uint8Array) => btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const azar = () => base64url(crypto.getRandomValues(new Uint8Array(32)));
const huella = async (s: string) => base64url(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))));

/** Con llave: sin ella, probar todas las conexiones posibles contra la base no dice de quién es cada huella. */
const huellaDeFreno = (env: Env, que: string) => createHmac('sha256', env.GOOGLE_CLIENT_SECRET).update(`freno:${que}`).digest('base64url');
const soltarFreno = (env: Env, que: string) => env.CUENTAS.prepare('DELETE FROM frenos WHERE huella = ?').bind(huellaDeFreno(env, que)).run();

/** De dónde viene el pedido. En IPv6 cada casa tiene millones de direcciones: se cuenta la red (los primeros cuatro grupos). */
function conexion(r: Request): string {
  const ip = r.headers.get('CF-Connecting-IP') ?? '';
  if (!ip.includes(':')) return ip;
  const [antes = '', despues = ''] = ip.split('::');
  const a = antes ? antes.split(':') : [];
  const d = despues ? despues.split(':') : [];
  return [...a, ...Array<string>(ip.includes('::') ? Math.max(0, 8 - a.length - d.length) : 0).fill('0'), ...d].slice(0, 4).join(':');
}

/** Cuenta un uso y dice si todavía está permitido. Se guarda la huella de lo que se cuenta, nunca el mail ni la conexión. */
async function permitir(env: Env, que: string, tope: number, dura: number): Promise<boolean> {
  const t = segundos();
  const r = await env.CUENTAS.prepare(
    `INSERT INTO frenos (huella, cantidad, vence) VALUES (?, 1, ?) ON CONFLICT (huella) DO UPDATE SET
      cantidad = CASE WHEN vence <= ? THEN 1 ELSE cantidad + 1 END, vence = CASE WHEN vence <= ? THEN excluded.vence ELSE vence END RETURNING cantidad`,
  )
    .bind(huellaDeFreno(env, que), t + dura, t, t)
    .first<{ cantidad: number }>();
  return !!r && r.cantidad <= tope;
}

// Contraseñas: scrypt con sal propia (16 MB por cálculo, parámetros que recomienda OWASP). No se pueden leer ni con la base en la mano.
const cifrar = (clave: string, sal: Buffer) =>
  new Promise<Buffer>((ok, mal) => scrypt(clave.normalize('NFKC'), sal, 32, { N: 16384, r: 8, p: 5 }, (e, k) => (e ? mal(e) : ok(k))));
async function claveNueva(clave: string): Promise<string> {
  const sal = randomBytes(16);
  return `s1.${sal.toString('base64url')}.${(await cifrar(clave, sal)).toString('base64url')}`;
}
/** Sin cuenta también hace la cuenta entera: lo que tarda no delata qué mails están registrados. */
async function claveVale(clave: string, guardada: string | null | undefined): Promise<boolean> {
  const [, sal, esperado] = (guardada ?? '').split('.');
  const k = await cifrar(clave, Buffer.from(sal || 'AAAAAAAAAAAAAAAAAAAAAA', 'base64url'));
  const e = Buffer.from(esperado ?? '', 'base64url');
  return e.length === k.length && timingSafeEqual(e, k);
}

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

type Quien = { id: string; usuario: string; animal: string; creada: string };
async function cuentaDe(r: Request, env: Env): Promise<Quien | null> {
  const codigo = leerGalleta(r, COOKIE_SESION);
  if (!codigo) return null;
  return env.CUENTAS.prepare('SELECT c.id, c.usuario, c.animal, c.creada FROM sesiones s JOIN cuentas c ON c.id = s.cuenta WHERE s.huella = ? AND s.vence > ?')
    .bind(await huella(codigo), segundos())
    .first<Quien>();
}

type Alta = { huella: string; google: string | null; mail: string | null; clave: string | null };
async function altaDe(r: Request, env: Env): Promise<Alta | null> {
  const codigo = leerGalleta(r, COOKIE_ALTA);
  if (!codigo) return null;
  return env.CUENTAS.prepare('SELECT huella, google, mail, clave FROM altas WHERE huella = ? AND vence > ?').bind(await huella(codigo), segundos()).first<Alta>();
}

/** Ya probó quién es: falta elegir usuario y aceptar los términos. Devuelve la cookie que lo recuerda 30 minutos. */
async function abrirAlta(env: Env, google: string | null, mail: string | null, clave: string | null): Promise<string> {
  const codigo = azar();
  await env.CUENTAS.prepare('INSERT INTO altas (huella, google, mail, clave, vence) VALUES (?, ?, ?, ?, ?)').bind(await huella(codigo), google, mail, clave, segundos() + 30 * MINUTO).run();
  return galleta(COOKIE_ALTA, codigo, 30 * MINUTO);
}

async function limpiarVencidos(env: Env): Promise<void> {
  for (const tabla of ['altas', 'sesiones', 'codigos', 'frenos']) await env.CUENTAS.prepare(`DELETE FROM ${tabla} WHERE vence <= ?`).bind(segundos()).run();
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

/** Cambia el código por la identidad, hablando directo con Google, y devuelve el código de la cuenta y su mail. */
async function identidad(env: Env, codigo: string, unaVez: string, prueba: string): Promise<{ google: string; mail: string | null } | null> {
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
  if (!vale || typeof d.sub !== 'string' || !/^[\x21-\x7e]{1,255}$/.test(d.sub)) return null;
  // Google solo responde por el dueño del mail si es de Gmail o de una empresa que usa Google ("hd"): con otros, no se une nada.
  const mail = typeof d.email === 'string' ? d.email.trim().toLowerCase() : '';
  const seguro = d.email_verified === true && MAIL.test(mail) && (mail.endsWith('@gmail.com') || typeof d.hd === 'string');
  return { google: d.sub, mail: seguro ? mail : null };
}

async function volver(r: Request, env: Env): Promise<Response> {
  const q = new URL(r.url).searchParams;
  const [estado, unaVez, prueba] = leerGalleta(r, COOKIE_IDA).split('.');
  const limpiar = galleta(COOKIE_IDA, '', 0);
  const codigo = q.get('code');
  if (!codigo || !estado || !unaVez || !prueba || q.get('state') !== estado) return llevar(`${JUEGO}&entrada=no`, [limpiar]);
  const quien = await identidad(env, codigo, unaVez, prueba);
  if (!quien) return llevar(`${JUEGO}&entrada=no`, [limpiar]);
  await limpiarVencidos(env);
  const buscar = () => env.CUENTAS.prepare('SELECT id FROM cuentas WHERE google = ?').bind(quien.google).first<{ id: string }>();
  let cuenta = await buscar();
  if (!cuenta && quien.mail) {
    // Mismo mail que una cuenta hecha con contraseña: es la misma persona y sigue con un solo pasaporte.
    await env.CUENTAS.prepare('UPDATE cuentas SET google = ? WHERE mail = ? AND google IS NULL').bind(quien.google, quien.mail).run();
    cuenta = await buscar();
  }
  if (cuenta) return llevar(JUEGO, [limpiar, await abrirSesion(env, cuenta.id)]);
  return llevar(JUEGO, [limpiar, await abrirAlta(env, quien.google, quien.mail, null)]);
}

const mailDe = (d: Record<string, unknown>) => (typeof d.mail === 'string' && d.mail.length <= 200 ? d.mail.trim().toLowerCase() : '');
const claveDe = (d: Record<string, unknown>) => (typeof d.clave === 'string' && d.clave.length <= CLAVE_MAX ? d.clave : '');

/** Manda un código de 6 números. Sirve para crear la cuenta y para cambiar la contraseña, y responde igual exista o no la cuenta. */
async function pedirCodigo(env: Env, correo: Correo, desde: string, d: Record<string, unknown>): Promise<Response> {
  const mail = mailDe(d);
  if (!MAIL.test(mail)) return error('mail', 400);
  // Primero lo que gasta cada conexión: una sola no puede dejar sin códigos a los demás. El tope diario por mail hace inviable adivinar.
  if (!(await permitir(env, `mails-de:${desde}`, T.TOPE_MAILS_CONEXION, DIA))) return error('espera', 429);
  if (!(await permitir(env, `mail:${mail}`, T.TOPE_MAILS, 3600))) return error('espera', 429);
  if (!(await permitir(env, `mail-dia:${mail}`, T.TOPE_MAILS_DIRECCION, DIA))) return error('espera', 429);
  if (!(await permitir(env, 'mails', T.TOPE_MAILS_DIA, DIA))) return error('espera', 429);
  await limpiarVencidos(env);
  const [pase, codigo] = [azar(), String(randomInt(1_000_000)).padStart(6, '0')];
  await env.CUENTAS.prepare('INSERT INTO codigos (huella, mail, codigo, vence) VALUES (?, ?, ?, ?)').bind(await huella(pase), mail, await huella(`${pase}.${codigo}`), segundos() + 15 * MINUTO).run();
  try {
    await correo.send({
      to: mail,
      from: { email: 'pasaporche@chehagamos.com', name: 'Pasaporche' },
      subject: `${codigo} es tu código de Pasaporche`,
      text: `Tu código es ${codigo}.\n\nEscribilo en la página de Pasaporche. Vale 15 minutos.\n\nNo se lo pases a nadie. Si no lo pediste, ignorá este mail: no cambia nada.\n\nPasaporche, un juego de Che, hagamos\nhttps://www.chehagamos.com/juegos/pasaporche\n`,
    });
  } catch (e) {
    console.error('No salió el mail:', (e as { code?: string }).code ?? 'sin código');
    return error('correo', 503);
  }
  return json({ ok: true }, 200, [galleta(COOKIE_MAIL, pase, 15 * MINUTO)]);
}

/** Con el código del mail se pone la contraseña: si la cuenta existe, la cambia y cierra las otras sesiones; si no, sigue el alta. */
async function usarCodigo(r: Request, env: Env, d: Record<string, unknown>): Promise<Response> {
  const clave = claveDe(d);
  const pase = leerGalleta(r, COOKIE_MAIL);
  if (typeof d.codigo !== 'string' || !/^[0-9]{6}$/.test(d.codigo) || !pase) return error('codigo', 400);
  const id = await huella(pase);
  // El intento se descuenta antes de comparar: muchos pedidos a la vez no suman intentos.
  const { meta } = await env.CUENTAS.prepare('UPDATE codigos SET intentos = intentos + 1 WHERE huella = ? AND vence > ? AND intentos < ?').bind(id, segundos(), T.TOPE_CODIGOS).run();
  if (!meta.changes) return error('vencido', 400);
  const fila = await env.CUENTAS.prepare('SELECT mail FROM codigos WHERE huella = ? AND codigo = ?').bind(id, await huella(`${pase}.${d.codigo}`)).first<{ mail: string }>();
  if (!fila) return error('codigo', 400);
  if (clave.length < CLAVE_MIN || clave.toLowerCase() === fila.mail || new Set(clave).size < 5) return error('clave-corta', 400);
  const guardada = await claveNueva(clave);
  // Un código sirve una sola vez, también si llegan dos pedidos juntos.
  const usado = await env.CUENTAS.prepare('DELETE FROM codigos WHERE huella = ?').bind(id).run();
  if (!usado.meta.changes) return error('vencido', 400);
  const limpiar = galleta(COOKIE_MAIL, '', 0);
  const cuenta = await env.CUENTAS.prepare('SELECT id FROM cuentas WHERE mail = ?').bind(fila.mail).first<{ id: string }>();
  if (!cuenta) return json({ ok: true }, 200, [limpiar, await abrirAlta(env, null, fila.mail, guardada)]);
  await env.CUENTAS.prepare('UPDATE cuentas SET clave = ? WHERE id = ?').bind(guardada, cuenta.id).run();
  await env.CUENTAS.prepare('DELETE FROM sesiones WHERE cuenta = ?').bind(cuenta.id).run();
  await soltarFreno(env, `clave:${fila.mail}`);
  return json({ ok: true }, 200, [limpiar, await abrirSesion(env, cuenta.id)]);
}

async function entrarConClave(env: Env, desde: string, d: Record<string, unknown>): Promise<Response> {
  const [mail, clave] = [mailDe(d), claveDe(d)];
  if (!MAIL.test(mail) || !clave) return error('clave', 401);
  // Por mail y conexión: quien prueba claves ajenas se frena a sí mismo, no al dueño de la cuenta. Y un máximo por mail entre todas.
  if (!(await permitir(env, `clave:${mail}:${desde}`, T.TOPE_CLAVES, 15 * MINUTO))) return error('espera', 429);
  if (!(await permitir(env, `clave:${mail}`, T.TOPE_CLAVES_MAIL, 15 * MINUTO))) return error('espera', 429);
  const cuenta = await env.CUENTAS.prepare('SELECT id, clave FROM cuentas WHERE mail = ?').bind(mail).first<{ id: string; clave: string | null }>();
  if (!(await claveVale(clave, cuenta?.clave)) || !cuenta) return error('clave', 401);
  const sesion = await abrirSesion(env, cuenta.id);
  // Si justo cambiaron la contraseña, la vieja ya no abre nada.
  const sigue = await env.CUENTAS.prepare('SELECT 1 AS si FROM cuentas WHERE id = ? AND clave = ?').bind(cuenta.id, cuenta.clave).first();
  if (!sigue) {
    await env.CUENTAS.prepare('DELETE FROM sesiones WHERE huella = ?').bind(await huella(sesion.slice(COOKIE_SESION.length + 1, sesion.indexOf(';')))).run();
    return error('clave', 401);
  }
  await soltarFreno(env, `clave:${mail}:${desde}`);
  return json({ ok: true }, 200, [sesion]);
}

let ultimaLimpieza = 0;

async function yo(r: Request, env: Env): Promise<Response> {
  // Borra lo vencido, como mucho una vez por hora: el plan gratis no deja otro reloj (wrangler.toml).
  if (Math.abs(segundos() - ultimaLimpieza) >= 3600) {
    ultimaLimpieza = segundos();
    await limpiarVencidos(env);
  }
  const c = await cuentaDe(r, env);
  const hay = { correo: !!env.CORREO, fotos: !!env.FOTOS };
  if (c) return json({ cuenta: { usuario: c.usuario, animal: c.animal, desde: c.creada.slice(0, 10), sellos: await sellosDe(env, c.id) }, alta: false, hay });
  return json({ cuenta: null, alta: !!(await altaDe(r, env)), hay });
}

async function crear(r: Request, env: Env, d: Record<string, unknown>): Promise<Response> {
  const alta = await altaDe(r, env);
  if (!alta) return error('entrada', 401);
  const usuario = typeof d.usuario === 'string' ? d.usuario.trim().toLowerCase() : '';
  if (!USUARIO.test(usuario) || RESERVADOS.test(usuario)) return error('usuario', 400);
  if (d.mayor !== true || d.terminos !== TERMINOS) return error('acepto', 400);
  const animal = esAnimal(d.animal) ? d.animal : 'carpincho';
  const creada = enBA().slice(0, 19);
  const id = crypto.randomUUID();
  // El tope y los repetidos se resuelven dentro de la misma orden: dos altas a la vez no se pisan.
  const { meta } = await env.CUENTAS.prepare(
    'INSERT OR IGNORE INTO cuentas (id, google, mail, clave, usuario, terminos, creada, animal) SELECT ?, ?, ?, ?, ?, ?, ?, ? WHERE (SELECT COUNT(*) FROM cuentas) < ?',
  )
    .bind(id, alta.google, alta.mail, alta.clave, usuario, TERMINOS, creada, animal, T.TOPE_CUENTAS)
    .run();
  if (!meta.changes) {
    const otro = await env.CUENTAS.prepare('SELECT 1 AS si FROM cuentas WHERE usuario = ?').bind(usuario).first();
    if (otro) return error('ocupado', 409);
    const repetida = await env.CUENTAS.prepare('SELECT 1 AS si FROM cuentas WHERE google = ? OR mail = ?').bind(alta.google, alta.mail).first();
    return repetida ? error('entrada', 401) : error('completo', 409);
  }
  await env.CUENTAS.prepare('DELETE FROM altas WHERE huella = ?').bind(alta.huella).run();
  return json({ cuenta: { usuario, animal, desde: creada.slice(0, 10), sellos: {} } }, 200, [await abrirSesion(env, id), galleta(COOKIE_ALTA, '', 0)]);
}

const numero = (x: unknown, min: number, max: number): x is number => typeof x === 'number' && Number.isFinite(x) && x >= min && x <= max;

/** Si la persona borró la cuenta mientras se guardaba algo suyo, eso también se borra. */
const sigueLaCuenta = (env: Env, cuenta: string) => env.CUENTAS.prepare('SELECT 1 AS si FROM cuentas WHERE id = ?').bind(cuenta).first();

/** El avatar del pasaporte se cambia cuando la persona quiera (dueño, 27/12/2026). */
async function cambiarAnimal(env: Env, cuenta: string, d: Record<string, unknown>): Promise<Response> {
  if (!esAnimal(d.animal)) return error('datos', 400);
  await env.CUENTAS.prepare('UPDATE cuentas SET animal = ? WHERE id = ?').bind(d.animal, cuenta).run();
  return json({ animal: d.animal });
}
/** El usuario también se cambia desde «Editar mi pasaporte» (dueño, 29/12/2026). Con freno: si no, serviría para averiguar cuáles existen. */
async function cambiarUsuario(env: Env, cuenta: string, d: Record<string, unknown>): Promise<Response> {
  const usuario = typeof d.usuario === 'string' ? d.usuario.trim().toLowerCase() : '';
  if (!USUARIO.test(usuario) || RESERVADOS.test(usuario)) return error('usuario', 400);
  if (!(await permitir(env, `usuario:${cuenta}`, T.TOPE_USUARIO, 24 * 60 * MINUTO))) return error('espera', 429);
  const { meta } = await env.CUENTAS.prepare('UPDATE OR IGNORE cuentas SET usuario = ? WHERE id = ?').bind(usuario, cuenta).run();
  return meta.changes ? json({ usuario }) : error('ocupado', 409);
}

async function ponerSello(env: Env, cuenta: string, d: Record<string, unknown>): Promise<Response> {
  if (!numero(d.lat, -90, 90) || !numero(d.lng, -180, 180) || !numero(d.precision, 0, 1e7) || typeof d.lugar !== 'string') return error('datos', 400);
  const ahora = enBA();
  const hoy = ahora.slice(0, 10);
  const { meta } = await env.CUENTAS.prepare(
    'UPDATE cuentas SET intentos = CASE WHEN dia_intentos = ? THEN intentos + 1 ELSE 1 END, dia_intentos = ? WHERE id = ? AND (dia_intentos <> ? OR intentos < ?)',
  )
    .bind(hoy, hoy, cuenta, hoy, T.TOPE_INTENTOS)
    .run();
  if (!meta.changes) return error('tope', 429);
  const estado: Estado = { ...ESTADO_VACIO, sellos: await sellosDe(env, cuenta) };
  const r = ubicar({ lat: d.lat, lng: d.lng, precision: d.precision }, activosHoy(estado, hoy));
  const aca = r.tipo === 'aca' ? r.opciones.find((o) => o.lugar.id === d.lugar) : undefined;
  if (!aca) return error('lejos', 409);
  await env.PALERMO.prepare('INSERT OR IGNORE INTO sellos (cuenta, lugar, fecha, hora, metros) VALUES (?, ?, ?, ?, ?)')
    .bind(cuenta, aca.lugar.id, hoy, ahora.slice(11, 16), aca.metros)
    .run();
  if (!(await sigueLaCuenta(env, cuenta))) {
    await env.PALERMO.prepare('DELETE FROM sellos WHERE cuenta = ?').bind(cuenta).run();
    return error('entrada', 401);
  }
  return json({ sellos: sellar(estado, aca.lugar.id, hoy).sellos });
}

// La carpeta y la base dicen «palermo» porque fue el primer barrio: ahí van los sellos de todos (ver README).
const archivo = (cuenta: string, id: string) => `palermo/${cuenta}/${id}.jpg`;
const recuerdo = (cuenta: string, id: string) => `palermo/${cuenta}/${id}-recuerdo.jpg`;
const ID_FOTO = /^[0-9a-f-]{36}$/;

/** Sin lugar donde guardar fotos (plan gratis sin R2), solo se cuentan. */
async function contarFoto(env: Env, cuenta: string, lugar: string): Promise<Response> {
  await env.PALERMO.prepare('UPDATE sellos SET fotos = MIN(9, fotos + 1) WHERE cuenta = ? AND lugar = ?').bind(cuenta, lugar).run();
  return json({ sellos: await sellosDe(env, cuenta) });
}

/** Llegan pegadas la copia chica de recuerdo y la foto, en binario y ya achicadas. Se les sacan los datos
 *  escondidos y se guardan aparte; en la base queda solo la ficha. */
async function subirFoto(r: Request, env: Env, fotos: Fotos, cuenta: string): Promise<Response> {
  const { searchParams } = new URL(r.url);
  const lugar = searchParams.get('lugar') ?? '';
  const corte = Number(searchParams.get('recuerdo') ?? 0);
  const peso = Number(r.headers.get('Content-Length') ?? 0);
  if (!LUGARES.some((l) => l.id === lugar)) return error('datos', 400);
  if (!(peso > 0)) return error('datos', 411);
  if (!Number.isInteger(corte) || corte < 1 || corte > RECUERDO_BYTES) return error('datos', 400);
  if (peso > FOTO_BYTES + corte) return error('foto-grande', 413);
  if (!(await permitir(env, `foto:${cuenta}`, T.TOPE_FOTOS_DIA, DIA))) return error('tope-fotos', 429);
  const todo = new Uint8Array(await r.arrayBuffer());
  const chica = limpiarJpeg(todo.subarray(0, corte));
  const limpia = limpiarJpeg(todo.subarray(corte));
  if (!chica || !limpia || limpia.length > FOTO_BYTES) return error('foto', 400);
  const id = crypto.randomUUID();
  const ahora = enBA();
  // Primero la ficha, con el sello y el máximo por lugar controlados en la misma orden; si el archivo no se guarda, se deshace.
  const { meta } = await env.PALERMO.prepare(
    `INSERT INTO fotos (id, cuenta, lugar, fecha, hora, bytes) SELECT ?, ?, ?, ?, ?, ?
      WHERE EXISTS (SELECT 1 FROM sellos WHERE cuenta = ? AND lugar = ?) AND (SELECT COUNT(*) FROM fotos WHERE cuenta = ? AND lugar = ?) < ?`,
  )
    .bind(id, cuenta, lugar, ahora.slice(0, 10), ahora.slice(11, 16), limpia.length + chica.length, cuenta, lugar, cuenta, lugar, FOTOS_POR_LUGAR)
    .run();
  if (!meta.changes) return error('fotos-llenas', 409);
  try {
    const tipo = { httpMetadata: { contentType: 'image/jpeg' } };
    await fotos.put(recuerdo(cuenta, id), chica, tipo);
    await fotos.put(archivo(cuenta, id), limpia, tipo);
  } catch (e) {
    await env.PALERMO.prepare('DELETE FROM fotos WHERE id = ?').bind(id).run();
    await fotos.delete([recuerdo(cuenta, id)]);
    throw e;
  }
  // Si en el medio se borró la foto o la cuenta, la ficha ya no está: el archivo tampoco queda.
  if (!(await env.PALERMO.prepare('SELECT 1 AS si FROM fotos WHERE id = ?').bind(id).first())) {
    await fotos.delete([archivo(cuenta, id), recuerdo(cuenta, id)]);
    return error('entrada', 401);
  }
  const respuesta = await contarFoto(env, cuenta, lugar);
  // La primera queda de recuerdo. Si el sello ya era dorado, la foto nueva es para cambiarlo.
  await env.PALERMO.prepare('UPDATE sellos SET recuerdo = ? WHERE cuenta = ? AND lugar = ? AND (recuerdo IS NULL OR fotos > 2)').bind(id, cuenta, lugar).run();
  return respuesta;
}

/** La persona elige cuál de sus fotos queda de recuerdo en ese lugar. */
async function elegirRecuerdo(env: Env, cuenta: string, d: Record<string, unknown>): Promise<Response> {
  if (typeof d.id !== 'string' || !ID_FOTO.test(d.id)) return error('datos', 400);
  const { meta } = await env.PALERMO.prepare('UPDATE sellos SET recuerdo = ? WHERE cuenta = ? AND lugar = (SELECT lugar FROM fotos WHERE id = ? AND cuenta = ?)').bind(d.id, cuenta, d.id, cuenta).run();
  return meta.changes ? json({ sellos: await sellosDe(env, cuenta) }) : error('ruta', 404);
}

/** De cada lugar, primero la de recuerdo. */
async function misFotos(env: Env, cuenta: string): Promise<Response> {
  const { results } = await env.PALERMO.prepare(`SELECT f.id, f.lugar FROM fotos f JOIN sellos s ON s.cuenta = f.cuenta AND s.lugar = f.lugar
      WHERE f.cuenta = ? ORDER BY f.lugar, f.id IS s.recuerdo DESC, f.fecha, f.hora, f.id`,
  ).bind(cuenta).all<{ id: string; lugar: string }>();
  return json({ fotos: results });
}

/** Cada persona ve solo sus fotos: la ruta del archivo se arma con su cuenta, no con lo que pide. Si falta el original (o la copia chica), va la otra. */
async function verFoto(fotos: Fotos, cuenta: string, pedido: string): Promise<Response> {
  const id = pedido.replace(/[/]recuerdo$/, '');
  const claves = [archivo(cuenta, id), recuerdo(cuenta, id)];
  if (id !== pedido) claves.reverse();
  const f = ID_FOTO.test(id) ? ((await fotos.get(claves[0]!)) ?? (await fotos.get(claves[1]!))) : null;
  return f ? responder(f.body, 200, [], { 'Content-Type': 'image/jpeg', 'Content-Security-Policy': "default-src 'none'" }) : error('ruta', 404);
}

async function quitarFoto(env: Env, fotos: Fotos, cuenta: string, d: Record<string, unknown>): Promise<Response> {
  if (typeof d.id !== 'string' || !ID_FOTO.test(d.id)) return error('datos', 400);
  const f = await env.PALERMO.prepare('SELECT lugar FROM fotos WHERE id = ? AND cuenta = ?').bind(d.id, cuenta).first<{ lugar: string }>();
  if (!f) return error('ruta', 404);
  await fotos.delete([archivo(cuenta, d.id), recuerdo(cuenta, d.id)]);
  const { meta } = await env.PALERMO.prepare('DELETE FROM fotos WHERE id = ? AND cuenta = ?').bind(d.id, cuenta).run();
  if (meta.changes) await env.PALERMO.prepare('UPDATE sellos SET fotos = MAX(0, fotos - 1) WHERE cuenta = ? AND lugar = ?').bind(cuenta, f.lugar).run();
  return json({ sellos: await sellosDe(env, cuenta) });
}

async function salir(r: Request, env: Env): Promise<Response> {
  await env.CUENTAS.prepare('DELETE FROM sesiones WHERE huella = ?').bind(await huella(leerGalleta(r, COOKIE_SESION))).run();
  await env.CUENTAS.prepare('DELETE FROM altas WHERE huella = ?').bind(await huella(leerGalleta(r, COOKIE_ALTA))).run();
  return json({ ok: true }, 200, [galleta(COOKIE_SESION, '', 0), galleta(COOKIE_ALTA, '', 0)]);
}

/** Sellos, fichas y archivos. Los archivos se buscan por la carpeta de la persona, no por las fichas: así no queda ninguno suelto. */
async function vaciar(env: Env, cuenta: string): Promise<void> {
  if (!env.FOTOS && (await env.PALERMO.prepare('SELECT 1 AS si FROM fotos WHERE cuenta = ?').bind(cuenta).first())) throw new Error('hay fotos y falta FOTOS');
  await env.PALERMO.prepare('DELETE FROM sellos WHERE cuenta = ?').bind(cuenta).run();
  await env.PALERMO.prepare('DELETE FROM fotos WHERE cuenta = ?').bind(cuenta).run();
  // Son como mucho 210 (35 lugares por 3, con su copia chica): entran en una sola lista.
  const claves = (await env.FOTOS?.list({ prefix: archivo(cuenta, '').replace('.jpg', '') }))?.objects.map((o) => o.key) ?? [];
  if (claves.length) await env.FOTOS!.delete(claves);
}

/** Borra todo lo de la persona. La cuenta va después: si algo falla antes, puede volver a pedirlo. */
async function borrar(env: Env, cuenta: string): Promise<Response> {
  await vaciar(env, cuenta);
  // Un alta abierta con el mismo mail también es de esta persona.
  await env.CUENTAS.prepare('DELETE FROM altas WHERE mail = (SELECT mail FROM cuentas WHERE id = ?)').bind(cuenta).run();
  await env.CUENTAS.prepare('DELETE FROM codigos WHERE mail = (SELECT mail FROM cuentas WHERE id = ?)').bind(cuenta).run();
  await env.CUENTAS.prepare('DELETE FROM sesiones WHERE cuenta = ?').bind(cuenta).run();
  await env.CUENTAS.prepare('DELETE FROM cuentas WHERE id = ?').bind(cuenta).run();
  // Otra pasada, por si algo se estaba guardando justo en ese momento.
  await vaciar(env, cuenta);
  return json({ ok: true }, 200, [galleta(COOKIE_SESION, '', 0)]);
}

async function atender(r: Request, env: Env): Promise<Response> {
  const ruta = new URL(r.url).pathname.slice(RAIZ.length);
  if (r.method === 'GET') {
    if (ruta === 'entrar') return entrar(env);
    if (ruta === 'volver') return volver(r, env);
    if (ruta === 'yo') return yo(r, env);
    if (env.FOTOS && (ruta === 'fotos' || ruta.startsWith('foto/'))) {
      const c = await cuentaDe(r, env);
      if (!c) return error('entrada', 401);
      return ruta === 'fotos' ? misFotos(env, c.id) : verFoto(env.FOTOS, c.id, ruta.slice(5));
    }
    return error('ruta', 404);
  }
  if (r.method !== 'POST') return error('metodo', 405);
  if (r.headers.get('Origin') !== SITIO) return error('origen', 403);
  if (ruta === 'foto' && env.FOTOS) {
    if (r.headers.get('Content-Type') !== 'image/jpeg') return error('foto', 415);
    const c = await cuentaDe(r, env);
    return c ? subirFoto(r, env, env.FOTOS, c.id) : error('entrada', 401);
  }
  if (!(r.headers.get('Content-Type') ?? '').startsWith('application/json')) return error('datos', 415);
  const largo = Number(r.headers.get('Content-Length') ?? 0);
  if (!(largo > 0)) return error('datos', 411);
  const texto = largo > 2000 ? '' : await r.text();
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
  if (env.CORREO && (ruta === 'mail' || ruta === 'codigo' || ruta === 'clave')) {
    if (!(await permitir(env, `conexion:${conexion(r)}`, T.TOPE_CONEXION, 15 * MINUTO))) return error('espera', 429);
    if (ruta === 'mail') return pedirCodigo(env, env.CORREO, conexion(r), datos);
    return ruta === 'codigo' ? usarCodigo(r, env, datos) : entrarConClave(env, conexion(r), datos);
  }
  const c = await cuentaDe(r, env);
  if (!c) return error('entrada', 401);
  if (ruta === 'sello') return ponerSello(env, c.id, datos);
  if (ruta === 'foto') return LUGARES.some((l) => l.id === datos.lugar) ? contarFoto(env, c.id, String(datos.lugar)) : error('datos', 400);
  if (ruta === 'quitar-foto' && env.FOTOS) return quitarFoto(env, env.FOTOS, c.id, datos);
  if (ruta === 'recuerdo' && env.FOTOS) return elegirRecuerdo(env, c.id, datos);
  if (ruta === 'animal') return cambiarAnimal(env, c.id, datos);
  if (ruta === 'usuario') return cambiarUsuario(env, c.id, datos);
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
