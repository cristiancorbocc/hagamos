import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import type { DatabaseSync } from 'node:sqlite';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { limpiarJpeg } from '../../../infra/pasaporche/jpeg';
import { TOPE_CLAVES, TOPE_CLAVES_MAIL, TOPE_CUENTAS, TOPE_INTENTOS, TOPE_MAILS, TOPE_MAILS_CONEXION, TOPE_MAILS_DIRECCION, TOPE_USUARIO } from '../../../infra/pasaporche/topes';
import * as programa from '../../../infra/pasaporche/worker';
import type { Env } from '../../../infra/pasaporche/worker';
import { FOTO_BYTES, FOTOS_POR_LUGAR, RECUERDO_BYTES, TERMINOS } from './reglasCuenta';

// Servidor del Pasaporche contra una base SQLite real (la misma que usa Cloudflare D1), con Google, el correo y las fotos simulados.
const { DatabaseSync: Sqlite } = createRequire(import.meta.url)('node:sqlite') as { DatabaseSync: typeof DatabaseSync };
const abrir = (nombre: string) => {
  const db = new Sqlite(':memory:');
  const carpeta = `infra/pasaporche/migraciones/${nombre}`;
  for (const f of readdirSync(carpeta).sort()) db.exec(readFileSync(`${carpeta}/${f}`, 'utf8'));
  const prepare = (sql: string) => {
    let v: (string | number | null)[] = [];
    const q = {
      bind: (...x: (string | number | null)[]) => ((v = x), q),
      first: async () => db.prepare(sql).get(...v) ?? null,
      all: async () => ({ results: db.prepare(sql).all(...v) }),
      run: async () => ({ meta: { changes: Number(db.prepare(sql).run(...v).changes) } }),
    };
    return q;
  };
  return { db, prepare };
};

const worker = programa.default;

it('el archivo principal exporta solo el programa: con otra cosa, Cloudflare no arranca', () => {
  expect(Object.keys(programa)).toEqual(['default']);
});

const SITIO = 'https://www.chehagamos.com';
const API = `${SITIO}/api/pasaporche/`;
let cuentas: ReturnType<typeof abrir>;
let palermo: ReturnType<typeof abrir>;
let env: Env;

/** Un navegador: guarda y manda las cookies. */
const persona = () => {
  const cookies = new Map<string, string>();
  const ir = async (ruta: string, datos?: unknown, cabeceras: Record<string, string> = {}) => {
    const r = await worker.fetch(
      new Request(API + ruta, {
        method: datos === undefined ? 'GET' : 'POST',
        headers: {
          Cookie: [...cookies].map(([k, v]) => `${k}=${v}`).join('; '),
          ...(datos === undefined ? {} : { Origin: SITIO, 'Content-Type': 'application/json', 'Content-Length': String(JSON.stringify(datos).length) }),
          ...cabeceras,
        },
        body: datos === undefined ? undefined : datos instanceof Uint8Array ? (datos as BodyInit) : JSON.stringify(datos),
      }),
      env,
    );
    for (const c of r.headers.getSetCookie()) {
      const [par] = c.split(';');
      const i = par!.indexOf('=');
      if (c.includes('Max-Age=0')) cookies.delete(par!.slice(0, i));
      else cookies.set(par!.slice(0, i), par!.slice(i + 1));
    }
    return r;
  };
  return { ir, cookies };
};
type Persona = ReturnType<typeof persona>;

const google = (sub: string, nonce: string, cambios: object = {}) => {
  const datos = { iss: 'https://accounts.google.com', aud: 'cliente', sub, nonce, exp: Date.now() / 1000 + 600, email: 'privado@example.com', ...cambios };
  vi.stubGlobal('fetch', vi.fn(async () => Response.json({ id_token: `x.${Buffer.from(JSON.stringify(datos)).toString('base64url')}.x` })));
};
const conGoogle = async (p: Persona, sub: string, cambios: object = {}) => {
  const ida = new URL((await p.ir('entrar')).headers.get('Location')!);
  google(sub, ida.searchParams.get('nonce')!, cambios);
  return p.ir(`volver?code=abc&state=${ida.searchParams.get('state')}`);
};
const alta = (p: Persona, usuario: string) => p.ir('crear', { usuario, mayor: true, terminos: TERMINOS });
const nueva = async (sub: string, usuario: string) => {
  const p = persona();
  await conGoogle(p, sub);
  expect((await alta(p, usuario)).status).toBe(200);
  return p;
};
const GOMERO = { lat: -34.58775, lng: -58.3913, precision: 10, lugar: 'gomero' };
const todo = () => JSON.stringify([cuentas, palermo].flatMap(({ db }) => db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all().map((t) => db.prepare(`SELECT * FROM ${String(t.name)}`).all())));

beforeEach(() => {
  cuentas = abrir('cuentas');
  palermo = abrir('palermo');
  env = { CUENTAS: cuentas, PALERMO: palermo, GOOGLE_CLIENT_ID: 'cliente', GOOGLE_CLIENT_SECRET: 'secreto' } as unknown as Env;
  vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('entrada con Google', () => {
  it('va a Google con protección completa y la cookie no se puede leer desde la página', async () => {
    const r = await persona().ir('entrar');
    const u = new URL(r.headers.get('Location')!);
    expect(u.origin).toBe('https://accounts.google.com');
    expect(u.searchParams.get('redirect_uri')).toBe(`${API}volver`);
    expect(u.searchParams.get('code_challenge_method')).toBe('S256');
    expect(r.headers.getSetCookie()[0]).toMatch(/^__Host-.*; Path=\/; Max-Age=600; HttpOnly; Secure; SameSite=Lax$/);
    expect(r.headers.get('Cache-Control')).toBe('no-store');
  });
  it('la primera vez pide usuario; la segunda entra directo a la misma cuenta', async () => {
    const p = persona();
    expect((await conGoogle(p, '111')).headers.get('Location')).toBe(`${SITIO}/juegos/pasaporche?prueba=1`);
    expect(await (await p.ir('yo')).json()).toEqual({ cuenta: null, alta: true, hay: { correo: false, fotos: false } });
    await alta(p, 'Cris_1');
    const otroCelular = persona();
    await conGoogle(otroCelular, '111');
    expect(await (await otroCelular.ir('yo')).json()).toMatchObject({ cuenta: { usuario: 'cris_1', sellos: {} }, alta: false });
  });
  it('rechaza un pedido que no salió de este navegador y una identidad que no es para nosotros', async () => {
    const p = persona();
    await p.ir('entrar');
    expect((await p.ir('volver?code=abc&state=otro')).headers.get('Location')).toContain('entrada=no');
    for (const mal of [{ aud: 'otro' }, { iss: 'https://malo.com' }, { nonce: 'viejo' }, { exp: 1 }, { sub: 5 }]) {
      const q = persona();
      expect((await conGoogle(q, '1', mal)).headers.get('Location')).toContain('entrada=no');
      expect(await (await q.ir('yo')).json()).toMatchObject({ cuenta: null, alta: false });
    }
  });
  it('un mail que Google no garantiza no se guarda; los códigos de sesión tampoco', async () => {
    const p = await nueva('111', 'cris');
    expect(todo()).not.toContain('privado@example.com');
    expect(todo()).not.toContain(p.cookies.get('__Host-pasaporche')!);
  });
  it('usuario válido y único, mayor de edad, texto vigente y tope de cuentas', async () => {
    await nueva('111', 'cris');
    const p = persona();
    await conGoogle(p, '222');
    const codigo = async (d: object) => (await p.ir('crear', { usuario: 'ana', mayor: true, terminos: TERMINOS, ...d })).status;
    for (const usuario of ['ab', '1ana', 'ana<b>', 'chehagamos', 'a'.repeat(21), 5]) expect(await codigo({ usuario })).toBe(400);
    expect(await codigo({ mayor: false })).toBe(400);
    expect(await codigo({ terminos: 'viejo' })).toBe(400);
    expect(await codigo({ usuario: 'CRIS' })).toBe(409);
    const meter = cuentas.db.prepare("INSERT INTO cuentas (id, google, usuario, terminos, creada) VALUES (?, ?, ?, '', '')");
    for (let i = 0; i < TOPE_CUENTAS - 1; i++) meter.run(`i${i}`, `g${i}`, `u${i}`);
    expect(await (await alta(p, 'ana')).json()).toEqual({ error: 'completo' });
  });
});

describe('sellos', () => {
  it('sella a menos de 50 metros, una sola vez, y no guarda el punto exacto', async () => {
    const p = await nueva('111', 'cris');
    const r = (await (await p.ir('sello', GOMERO)).json()) as { sellos: Record<string, { fotos: number }> };
    expect(r.sellos['gomero']).toMatchObject({ fotos: 0 });
    await p.ir('sello', GOMERO);
    expect(palermo.db.prepare('SELECT * FROM sellos').all()).toHaveLength(1);
    expect(todo()).not.toMatch(/34\.58|58\.41/);
  });
  it('sella también en Recoleta y San Telmo', async () => {
    const p = await nueva('111', 'cris');
    const r = (await (await p.ir('sello', { lugar: 'mafalda', lat: -34.61596, lng: -58.37169, precision: 8 })).json()) as { sellos: object };
    expect(Object.keys(r.sellos)).toEqual(['mafalda']);
    expect((await p.ir('sello', { lugar: 'floralis', lat: -34.5817, lng: -58.394, precision: 8 })).status).toBe(200);
  });
  it('no sella de lejos, con mala señal, otro lugar, uno de los 5 cerrados ni con datos rotos', async () => {
    const p = await nueva('111', 'cris');
    const codigo = async (d: object) => (await p.ir('sello', { ...GOMERO, ...d })).status;
    expect(await codigo({ lat: -34.57 })).toBe(409);
    expect(await codigo({ precision: 200 })).toBe(409);
    expect(await codigo({ lugar: 'malba' })).toBe(409);
    expect(await codigo({ lat: -34.58075, lng: -58.41474, lugar: 'museo-evita' })).toBe(409);
    for (const d of [{ lat: '1' }, { lat: null }, { precision: -1 }, { lugar: 3 }, { lng: 500 }]) expect(await codigo(d)).toBe(400);
    expect(palermo.db.prepare('SELECT * FROM sellos').all()).toHaveLength(0);
  });
  it('frena el exceso de intentos en el día', async () => {
    const p = await nueva('111', 'cris');
    for (let i = 0; i < TOPE_INTENTOS; i++) await p.ir('sello', { ...GOMERO, lat: -34.5 });
    expect((await p.ir('sello', GOMERO)).status).toBe(429);
  });
  it('el animal de la foto: se elige al crear, se cambia después y nada fuera de la lista entra', async () => {
    const p = persona();
    await conGoogle(p, 'g-animal');
    expect(await (await p.ir('crear', { usuario: 'ana', animal: 'cotorra', mayor: true, terminos: TERMINOS })).json()).toMatchObject({ cuenta: { animal: 'cotorra', desde: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/) } });
    expect((await p.ir('animal', { animal: '<b>' })).status).toBe(400);
    expect((await p.ir('animal', { animal: 'tortuga' })).status).toBe(200);
    expect(await (await p.ir('yo')).json()).toMatchObject({ cuenta: { animal: 'tortuga' } });
    const q = await nueva('g-otra', 'beto');
    expect(await (await q.ir('yo')).json()).toMatchObject({ cuenta: { animal: 'carpincho' } });
    expect((await persona().ir('animal', { animal: 'perro' })).status).toBe(401);
  });
  it('el usuario se cambia: ni tomado, ni reservado, ni inválido; con tope por día y sin tocar a los demás', async () => {
    const p = await nueva('g-uno', 'ana');
    const q = await nueva('g-dos', 'beto');
    const cambiar = async (usuario: unknown) => (await p.ir('usuario', { usuario })).status;
    expect(await cambiar('BETO')).toBe(409);
    for (const x of ['admin', '<b>', 'x', 7]) expect(await cambiar(x)).toBe(400);
    expect(await cambiar(' Anita ')).toBe(200);
    expect(await (await p.ir('yo')).json()).toMatchObject({ cuenta: { usuario: 'anita' } });
    expect(await (await q.ir('yo')).json()).toMatchObject({ cuenta: { usuario: 'beto' } });
    for (let i = 2; i < TOPE_USUARIO; i++) expect(await cambiar(`ana_${i}`)).toBe(200);
    expect(await cambiar('otra_mas')).toBe(429);
    expect((await persona().ir('usuario', { usuario: 'nadie' })).status).toBe(401);
  });
  it('cada persona ve y cambia solo lo suyo', async () => {
    const a = await nueva('111', 'cris');
    const b = await nueva('222', 'ana');
    await a.ir('sello', GOMERO);
    await b.ir('foto', { lugar: 'gomero' });
    await a.ir('foto', { lugar: 'gomero' });
    expect(await (await b.ir('yo')).json()).toMatchObject({ cuenta: { usuario: 'ana', sellos: {} } });
    expect(await (await a.ir('yo')).json()).toMatchObject({ cuenta: { sellos: { 'gomero': { fotos: 1 } } } });
  });
});

describe('puerta', () => {
  it('sin cuenta no se escribe y solo se acepta lo que viene del sitio', async () => {
    const x = persona();
    for (const ruta of ['sello', 'foto', 'borrar', 'crear']) expect((await x.ir(ruta, GOMERO)).status).toBe(401);
    const p = await nueva('111', 'cris');
    expect((await p.ir('borrar', {}, { Origin: 'https://malo.com' })).status).toBe(403);
    expect((await p.ir('borrar', {}, { 'Content-Type': 'text/plain' })).status).toBe(415);
    expect((await p.ir('foto', { lugar: 'x'.repeat(3000) })).status).toBe(400);
    expect((await p.ir('borrar')).status).toBe(404);
    expect((await p.ir('borrar', {}, { 'Content-Length': '' })).status).toBe(411);
  });
  it('salir y vencer la sesión cierran la entrada', async () => {
    const p = await nueva('111', 'cris');
    const vieja = p.cookies.get('__Host-pasaporche')!;
    await p.ir('salir', {});
    p.cookies.set('__Host-pasaporche', vieja);
    expect(await (await p.ir('yo')).json()).toMatchObject({ cuenta: null, alta: false });
    await conGoogle(p, '111');
    vi.useFakeTimers({ now: Date.now() + 91 * 86_400_000 });
    expect(await (await p.ir('yo')).json()).toMatchObject({ cuenta: null, alta: false });
  });
  it('borrar la cuenta elimina todo lo de esa persona y nada de otra', async () => {
    const a = await nueva('111', 'cris');
    const b = await nueva('222', 'ana');
    await a.ir('sello', GOMERO);
    await b.ir('sello', GOMERO);
    await a.ir('borrar', {});
    expect(todo()).not.toMatch(/cris|"111"/);
    expect(palermo.db.prepare('SELECT * FROM sellos').all()).toHaveLength(1);
  });
  it('si la base falla, responde un error sin detalles', async () => {
    env.CUENTAS = { prepare: () => { throw new Error('detalle interno'); } } as never;
    const p = persona();
    p.cookies.set('__Host-pasaporche', 'x');
    const r = await p.ir('yo');
    expect(r.status).toBe(500);
    expect(await r.text()).toBe('{"error":"servidor"}');
  });
});

const MAIL = 'ana.perez@example.com';
const CLAVE = 'mate amargo 7';
describe('entrada con mail y contraseña', () => {
  let enviados: { to: string; text: string }[];
  const codigo = () => /es ([0-9]{6})/.exec(enviados.at(-1)!.text)![1]!;
  const otro = (c: string) => String((Number(c) + 1) % 1_000_000).padStart(6, '0');
  beforeEach(() => {
    enviados = [];
    env.CORREO = { send: async (m) => void enviados.push(m) };
  });
  const conMail = async (usuario = 'ana', mail = MAIL) => {
    const p = persona();
    expect((await p.ir('mail', { mail })).status).toBe(200);
    expect((await p.ir('codigo', { codigo: codigo(), clave: CLAVE })).status).toBe(200);
    expect(await (await p.ir('yo')).json()).toMatchObject({ cuenta: null, alta: true });
    expect((await alta(p, usuario)).status).toBe(200);
    return p;
  };
  it('sin el servicio de mails, esas puertas no existen', async () => {
    env.CORREO = undefined;
    for (const r of ['mail', 'codigo', 'clave']) expect((await persona().ir(r, { mail: MAIL, clave: CLAVE })).status).toBe(401);
  });
  it('crea la cuenta con el código y después entra desde otro celular; la contraseña y el código no quedan guardados', async () => {
    const p = persona();
    await p.ir('mail', { mail: ' Ana.Perez@Example.com ' });
    expect(enviados[0]!.to).toBe(MAIL);
    const c = codigo();
    expect(todo()).not.toContain(c);
    await p.ir('codigo', { codigo: c, clave: CLAVE });
    await alta(p, 'ana');
    expect(todo()).not.toContain(CLAVE);
    const q = persona();
    expect((await q.ir('clave', { mail: MAIL, clave: 'otra cosa 99' })).status).toBe(401);
    expect((await q.ir('clave', { mail: MAIL, clave: CLAVE })).status).toBe(200);
    expect(await (await q.ir('yo')).json()).toMatchObject({ cuenta: { usuario: 'ana' } });
  });
  it('responde igual si el mail tiene cuenta o no', async () => {
    await conMail();
    const r = async (ruta: string, d: object) => {
      const x = await persona().ir(ruta, d);
      return [x.status, await x.text()];
    };
    expect(await r('mail', { mail: MAIL })).toEqual(await r('mail', { mail: 'nadie@example.com' }));
    expect(await r('clave', { mail: MAIL, clave: 'mal mal mal 1' })).toEqual(await r('clave', { mail: 'nadie@example.com', clave: 'mal mal mal 1' }));
  });
  it('el código: 5 intentos, 15 minutos, una sola vez y solo en el navegador que lo pidió', async () => {
    const p = persona();
    await p.ir('mail', { mail: MAIL });
    const c = codigo();
    expect((await persona().ir('codigo', { codigo: c, clave: CLAVE })).status).toBe(400);
    for (let i = 0; i < 5; i++) expect(await (await p.ir('codigo', { codigo: otro(c), clave: CLAVE })).json()).toEqual({ error: 'codigo' });
    expect(await (await p.ir('codigo', { codigo: c, clave: CLAVE })).json()).toEqual({ error: 'vencido' });
    await p.ir('mail', { mail: MAIL });
    const pase = p.cookies.get('__Host-pasaporche-mail')!;
    expect((await p.ir('codigo', { codigo: codigo(), clave: CLAVE })).status).toBe(200);
    p.cookies.set('__Host-pasaporche-mail', pase);
    expect((await p.ir('codigo', { codigo: codigo(), clave: CLAVE })).status).toBe(400);
    await p.ir('mail', { mail: MAIL });
    vi.useFakeTimers({ now: Date.now() + 16 * 60_000, toFake: ['Date'] });
    expect(await (await p.ir('codigo', { codigo: codigo(), clave: CLAVE })).json()).toEqual({ error: 'vencido' });
  });
  it('cambiar la contraseña cierra las otras sesiones y conserva la cuenta', async () => {
    const vieja = await conMail();
    const p = persona();
    await p.ir('mail', { mail: MAIL });
    await p.ir('codigo', { codigo: codigo(), clave: 'nueva frase 88' });
    expect(await (await p.ir('yo')).json()).toMatchObject({ cuenta: { usuario: 'ana' } });
    expect(await (await vieja.ir('yo')).json()).toMatchObject({ cuenta: null });
    expect((await persona().ir('clave', { mail: MAIL, clave: CLAVE })).status).toBe(401);
  });
  it('rechaza mails y contraseñas flojas, y frena los abusos', async () => {
    const p = persona();
    for (const mail of ['ana', 'a@b', 'a b@example.com', 'ana@example.com\nBcc: x@y.com', 5]) expect((await p.ir('mail', { mail })).status).toBe(400);
    expect(enviados).toHaveLength(0);
    for (let i = 0; i < TOPE_MAILS; i++) await p.ir('mail', { mail: MAIL });
    for (const clave of ['corta', 'aaaaaaaaaaaa', MAIL]) expect(await (await p.ir('codigo', { codigo: codigo(), clave })).json()).toEqual({ error: 'clave-corta' });
    expect((await p.ir('mail', { mail: MAIL })).status).toBe(429);
    for (let i = 0; i < TOPE_CLAVES; i++) expect((await persona().ir('clave', { mail: MAIL, clave: 'mal mal mal 1' })).status).toBe(401);
    expect((await persona().ir('clave', { mail: MAIL, clave: CLAVE })).status).toBe(429);
    vi.useFakeTimers({ now: Date.now() + 16 * 60_000, toFake: ['Date'] });
    expect((await persona().ir('clave', { mail: MAIL, clave: CLAVE })).status).toBe(401);
  });
  it('probar claves ajenas no deja afuera a la persona, y hay un máximo entre todas las conexiones', async () => {
    await conMail();
    const desde = (ip: string, clave: string) => persona().ir('clave', { mail: MAIL, clave }, { 'CF-Connecting-IP': ip }).then((r) => r.status);
    for (let i = 0; i < TOPE_CLAVES; i++) await desde('1.1.1.1', 'mal mal mal 1');
    expect(await desde('1.1.1.1', CLAVE)).toBe(429);
    expect(await desde('2.2.2.2', CLAVE)).toBe(200);
    cuentas.db.prepare('UPDATE frenos SET cantidad = ?').run(TOPE_CLAVES_MAIL); // como si hubieran probado tantas veces desde muchas conexiones
    expect(await desde('4.4.4.4', CLAVE)).toBe(429);
  });
  it('por día: pocos códigos a un mismo mail, y una conexión no deja sin códigos a las demás', async () => {
    const pedir = (mail: string, ip: string) => persona().ir('mail', { mail }, { 'CF-Connecting-IP': ip }).then((r) => r.status);
    const inicio = Date.now();
    for (let i = 0; i < TOPE_MAILS_DIRECCION; i++) {
      vi.useFakeTimers({ now: inicio + i * 61 * 60_000, toFake: ['Date'] });
      expect(await pedir(MAIL, `1.1.1.${i}`)).toBe(200);
    }
    vi.useFakeTimers({ now: inicio + 10 * 3_600_000, toFake: ['Date'] });
    expect(await pedir(MAIL, '9.9.9.9')).toBe(429);
    // Misma red IPv6, direcciones distintas: cuenta como una sola conexión.
    for (let i = 0; i < TOPE_MAILS_CONEXION; i++) expect(await pedir(`a${i}@example.com`, i % 2 ? `2800:810::${i + 1}` : `2800:810:0:0:5:6:7:${i}`)).toBe(200);
    expect(await pedir('b@example.com', '2800:810::99')).toBe(429);
    expect(await pedir('b@example.com', '2800:811::99')).toBe(200);
  });
  it('una consulta sin cuenta (la del robot guardián) borra lo vencido', async () => {
    const p = persona();
    await p.ir('mail', { mail: MAIL });
    await p.ir('codigo', { codigo: codigo(), clave: CLAVE });
    await p.ir('mail', { mail: MAIL });
    expect(todo()).toContain(MAIL);
    vi.useFakeTimers({ now: Date.now() + 25 * 3_600_000, toFake: ['Date'] });
    await persona().ir('yo');
    expect(JSON.parse(todo()).flat()).toEqual([]);
  });
  it('mismo mail con Google garantizado: un solo pasaporte; sin garantía, no se une', async () => {
    const mail = 'ana.perez@gmail.com';
    await conMail('ana', mail);
    const p = persona();
    await conGoogle(p, '777', { email: mail, email_verified: true });
    expect(await (await p.ir('yo')).json()).toMatchObject({ cuenta: { usuario: 'ana' } });
    await conMail('beto', 'beto@example.com');
    const q = persona();
    await conGoogle(q, '888', { email: 'beto@example.com', email_verified: true });
    expect(await (await q.ir('yo')).json()).toMatchObject({ cuenta: null, alta: true });
    const x = persona();
    await conGoogle(x, '999', { email: mail, email_verified: false });
    expect(await (await x.ir('yo')).json()).toMatchObject({ cuenta: null, alta: true });
  });
  it('quien entró con Google puede sumar una contraseña con el mismo mail', async () => {
    const mail = 'cris@gmail.com';
    const g = persona();
    await conGoogle(g, '111', { email: mail, email_verified: true });
    await alta(g, 'cris');
    const p = persona();
    await p.ir('mail', { mail });
    await p.ir('codigo', { codigo: codigo(), clave: CLAVE });
    expect(await (await p.ir('yo')).json()).toMatchObject({ cuenta: { usuario: 'cris' } });
  });
  it('si el mail no sale, lo dice; y borrar la cuenta borra el mail', async () => {
    const p = await conMail();
    await p.ir('borrar', {});
    expect(todo()).not.toContain(MAIL);
    env.CORREO = { send: async () => Promise.reject(Object.assign(new Error('x'), { code: 'E_DAILY_LIMIT_EXCEEDED' })) };
    expect((await persona().ir('mail', { mail: 'otra@example.com' })).status).toBe(503);
  });
});

/** Un JPEG mínimo con un dato escondido (como el punto del GPS) y algo pegado al final. */
const parte = (marca: number, texto: string) => [0xff, marca, 0, texto.length + 2, ...Buffer.from(texto)];
const jpeg = (relleno = 200) =>
  Uint8Array.from([0xff, 0xd8, ...parte(0xe0, 'JFIF'), ...parte(0xe1, 'Exif GPS-34.58'), ...parte(0xfe, 'comentario'), ...parte(0xdb, 'tabla'), ...parte(0xda, 'x'), ...Array<number>(relleno).fill(7), 0xff, 0xd9, ...Buffer.from('pegado')]);

describe('fotos', () => {
  let guardadas: Map<string, Uint8Array>;
  beforeEach(() => {
    guardadas = new Map();
    env.FOTOS = {
      put: async (k, v) => void guardadas.set(k, v),
      get: async (k) => (guardadas.has(k) ? { body: guardadas.get(k) as BodyInit } : null),
      delete: async (ks) => ks.forEach((k) => guardadas.delete(k)),
      list: async ({ prefix }) => ({ objects: [...guardadas.keys()].filter((k) => k.startsWith(prefix)).map((key) => ({ key })) }),
    };
  });
  const CHICA = jpeg(50);
  const subir = (p: Persona, foto = jpeg(), cab: Record<string, string> = {}, lugar = 'gomero', corte = CHICA.length) => {
    const todo = Buffer.concat([CHICA, foto]);
    return p.ir(`foto?lugar=${lugar}&recuerdo=${corte}`, todo, { 'Content-Type': 'image/jpeg', 'Content-Length': String(todo.length), ...cab });
  };
  it('le saca los datos escondidos a la foto y rechaza lo que no es un JPEG', () => {
    const limpia = Buffer.from(limpiarJpeg(jpeg())!).toString('latin1');
    expect(limpia).not.toMatch(/Exif|GPS|comentario|pegado/);
    expect(limpia).toMatch(/JFIF.*tabla/s);
    expect(limpiarJpeg(new Uint8Array(500))).toBeNull();
    expect(limpiarJpeg(jpeg().subarray(0, 150))).toBeNull();
    expect(limpiarJpeg(Uint8Array.from([0xff, 0xd8, 0xff, 0xe1, 0xff, 0xff, ...Array<number>(200).fill(0)]))).toBeNull();
  });
  it('guarda la foto aparte y en la base solo la ficha; con 2 queda dorado', async () => {
    const p = await nueva('111', 'cris');
    expect((await subir(p)).status).toBe(409);
    expect(guardadas.size).toBe(0);
    await p.ir('sello', GOMERO);
    await subir(p);
    expect(await (await subir(p)).json()).toMatchObject({ sellos: { 'gomero': { fotos: 2 } } });
    expect([...guardadas.keys()][0]).toMatch(/^palermo\/[0-9a-f-]{36}\/[0-9a-f-]{36}-recuerdo[.]jpg$/);
    expect([...guardadas.keys()][1]).toMatch(/^palermo\/[0-9a-f-]{36}\/[0-9a-f-]{36}[.]jpg$/);
    await subir(p);
    expect((await subir(p)).status).toBe(409);
    expect(guardadas.size).toBe(FOTOS_POR_LUGAR * 2);
  });
  it('cada persona ve y borra solo sus fotos', async () => {
    const a = await nueva('111', 'cris');
    const b = await nueva('222', 'ana');
    await a.ir('sello', GOMERO);
    await subir(a);
    const { fotos } = (await (await a.ir('fotos')).json()) as { fotos: { id: string }[] };
    const id = fotos[0]!.id;
    const vista = await a.ir(`foto/${id}`);
    expect(vista.headers.get('Content-Type')).toBe('image/jpeg');
    expect((await b.ir(`foto/${id}`)).status).toBe(404);
    expect((await persona().ir(`foto/${id}`)).status).toBe(401);
    expect((await a.ir('foto/../x')).status).toBe(404);
    expect((await b.ir('quitar-foto', { id })).status).toBe(404);
    expect(guardadas.size).toBe(2);
    const pesa = async (ruta: string) => (await (await a.ir(ruta)).arrayBuffer()).byteLength;
    const [grande, chica] = [await pesa(`foto/${id}`), await pesa(`foto/${id}/recuerdo`)];
    expect(chica).toBeLessThan(grande);
    expect((await b.ir(`foto/${id}/recuerdo`)).status).toBe(404);
    // Sin el original (se borra después de la revisión), el recuerdo sigue estando.
    guardadas.delete([...guardadas.keys()].find((k) => !k.includes('recuerdo'))!);
    expect(await pesa(`foto/${id}`)).toBe(chica);
    expect(await (await a.ir('quitar-foto', { id })).json()).toMatchObject({ sellos: { 'gomero': { fotos: 0 } } });
    expect(guardadas.size).toBe(0);
  });
  it('la primera foto es el recuerdo; se cambia eligiendo otra o subiendo una nueva', async () => {
    const [a, b] = [await nueva('111', 'cris'), await nueva('222', 'ana')];
    for (const p of [a, b]) await p.ir('sello', GOMERO);
    const ids = async () => ((await (await a.ir('fotos')).json()) as { fotos: { id: string }[] }).fotos.map((f) => f.id);
    await subir(a);
    const [primera] = await ids();
    await subir(a);
    expect((await ids())[0]).toBe(primera);
    const segunda = (await ids())[1]!;
    expect((await b.ir('recuerdo', { id: segunda })).status).toBe(404);
    expect((await a.ir('recuerdo', { id: 'x' })).status).toBe(400);
    expect((await a.ir('recuerdo', { id: segunda })).status).toBe(200);
    expect((await ids())[0]).toBe(segunda);
    await subir(a);
    const tercera = (await ids())[0]!;
    expect([primera, segunda]).not.toContain(tercera);
    // Si borra el recuerdo, pasa a ser la primera que quedó.
    await a.ir('quitar-foto', { id: tercera });
    expect((await ids())[0]).not.toBe(tercera);
  });
  it('rechaza fotos pesadas, de otro tipo, de otro sitio o sin cuenta', async () => {
    const p = await nueva('111', 'cris');
    await p.ir('sello', GOMERO);
    expect((await subir(p, jpeg(), { 'Content-Length': String(FOTO_BYTES + CHICA.length + 1) })).status).toBe(413);
    expect((await subir(p, jpeg(FOTO_BYTES))).status).toBe(413);
    expect((await subir(p, jpeg(FOTO_BYTES), { 'Content-Length': '10' })).status).toBe(400);
    expect((await subir(p, jpeg(), { 'Content-Type': 'image/svg+xml' })).status).toBe(415);
    expect((await subir(p, jpeg(), { Origin: 'https://malo.com' })).status).toBe(403);
    expect((await subir(p, jpeg(), {}, 'otro')).status).toBe(400);
    for (const corte of [0, -1, 1.5, 9, RECUERDO_BYTES + 1, Number.NaN]) expect((await subir(p, jpeg(), {}, 'gomero', corte)).status).toBe(400);
    expect((await subir(persona())).status).toBe(401);
    expect(guardadas.size).toBe(0);
  });
  it('si el archivo no se guarda, la ficha tampoco queda; borrar la cuenta borra sus fotos y no las de otra', async () => {
    const [a, b] = [await nueva('111', 'cris'), await nueva('222', 'ana')];
    for (const p of [a, b]) {
      await p.ir('sello', GOMERO);
      await subir(p);
    }
    const { put } = env.FOTOS!;
    env.FOTOS!.put = async () => Promise.reject(new Error('caído'));
    expect((await subir(a)).status).toBe(500);
    expect(palermo.db.prepare('SELECT * FROM fotos').all()).toHaveLength(2);
    env.FOTOS!.put = put;
    expect(guardadas.size).toBe(4);
    await a.ir('borrar', {});
    expect(guardadas.size).toBe(2);
    expect(palermo.db.prepare('SELECT * FROM fotos').all()).toHaveLength(1);
  });
  it('si se borra la cuenta mientras sube una foto o entra un sello, no queda nada suelto', async () => {
    const p = await nueva('111', 'cris');
    await p.ir('sello', GOMERO);
    const { put } = env.FOTOS!;
    env.FOTOS!.put = async (k, v, o) => {
      await p.ir('borrar', {});
      return put(k, v, o);
    };
    expect((await subir(p)).status).toBe(401);
    expect(guardadas.size).toBe(0);
    env.FOTOS!.put = put;
    const q = await nueva('222', 'ana');
    const preparar = palermo.prepare;
    palermo.prepare = (sql) => {
      if (sql.startsWith('INSERT OR IGNORE INTO sellos')) cuentas.db.exec('DELETE FROM cuentas');
      return preparar(sql);
    };
    expect((await q.ir('sello', GOMERO)).status).toBe(401);
    palermo.prepare = preparar;
    expect(palermo.db.prepare('SELECT * FROM sellos').all()).toHaveLength(0);
  });
});
