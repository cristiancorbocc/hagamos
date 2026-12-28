import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import type { DatabaseSync } from 'node:sqlite';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import worker, { TOPE_CUENTAS, TOPE_INTENTOS, type Env } from '../../../infra/pasaporche/worker';
import { TERMINOS } from './reglasCuenta';

// Servidor del Pasaporche contra una base SQLite real (la misma que usa Cloudflare D1), con Google simulado.
const { DatabaseSync: Sqlite } = createRequire(import.meta.url)('node:sqlite') as { DatabaseSync: typeof DatabaseSync };
const abrir = (nombre: string) => {
  const db = new Sqlite(':memory:');
  db.exec(readFileSync(`infra/pasaporche/migraciones/${nombre}/0001_inicio.sql`, 'utf8'));
  const prepare = (sql: string) => {
    let v: (string | number)[] = [];
    const q = {
      bind: (...x: (string | number)[]) => ((v = x), q),
      first: async () => db.prepare(sql).get(...v) ?? null,
      all: async () => ({ results: db.prepare(sql).all(...v) }),
      run: async () => ({ meta: { changes: Number(db.prepare(sql).run(...v).changes) } }),
    };
    return q;
  };
  return { db, prepare };
};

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
          ...(datos === undefined ? {} : { Origin: SITIO, 'Content-Type': 'application/json' }),
          ...cabeceras,
        },
        body: datos === undefined ? undefined : JSON.stringify(datos),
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
const EVITA = { lat: -34.58075, lng: -58.41474, precision: 10, lugar: 'museo-evita' };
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
    expect(await (await p.ir('yo')).json()).toEqual({ cuenta: null, alta: true });
    await alta(p, 'Cris_1');
    const otroCelular = persona();
    await conGoogle(otroCelular, '111');
    expect(await (await otroCelular.ir('yo')).json()).toEqual({ cuenta: { usuario: 'cris_1', sellos: {} }, alta: false });
  });
  it('rechaza un pedido que no salió de este navegador y una identidad que no es para nosotros', async () => {
    const p = persona();
    await p.ir('entrar');
    expect((await p.ir('volver?code=abc&state=otro')).headers.get('Location')).toContain('entrada=no');
    for (const mal of [{ aud: 'otro' }, { iss: 'https://malo.com' }, { nonce: 'viejo' }, { exp: 1 }, { sub: 5 }]) {
      const q = persona();
      expect((await conGoogle(q, '1', mal)).headers.get('Location')).toContain('entrada=no');
      expect(await (await q.ir('yo')).json()).toEqual({ cuenta: null, alta: false });
    }
  });
  it('no guarda el mail ni los códigos de sesión', async () => {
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
    const r = (await (await p.ir('sello', EVITA)).json()) as { sellos: Record<string, { fotos: number }> };
    expect(r.sellos['museo-evita']).toMatchObject({ fotos: 0 });
    await p.ir('sello', EVITA);
    expect(palermo.db.prepare('SELECT * FROM sellos').all()).toHaveLength(1);
    expect(todo()).not.toMatch(/34\.58|58\.41/);
  });
  it('no sella de lejos, con mala señal, otro lugar, uno de los 5 cerrados ni con datos rotos', async () => {
    const p = await nueva('111', 'cris');
    const codigo = async (d: object) => (await p.ir('sello', { ...EVITA, ...d })).status;
    expect(await codigo({ lat: -34.57 })).toBe(409);
    expect(await codigo({ precision: 200 })).toBe(409);
    expect(await codigo({ lugar: 'malba' })).toBe(409);
    expect(await codigo({ lat: -34.58733, lng: -58.430975, lugar: 'pasaje-santa-rosa' })).toBe(409);
    for (const d of [{ lat: '1' }, { lat: null }, { precision: -1 }, { lugar: 3 }, { lng: 500 }]) expect(await codigo(d)).toBe(400);
    expect(palermo.db.prepare('SELECT * FROM sellos').all()).toHaveLength(0);
  });
  it('frena el exceso de intentos en el día', async () => {
    const p = await nueva('111', 'cris');
    for (let i = 0; i < TOPE_INTENTOS; i++) await p.ir('sello', { ...EVITA, lat: -34.5 });
    expect((await p.ir('sello', EVITA)).status).toBe(429);
  });
  it('cada persona ve y cambia solo lo suyo', async () => {
    const a = await nueva('111', 'cris');
    const b = await nueva('222', 'ana');
    await a.ir('sello', EVITA);
    await b.ir('foto', { lugar: 'museo-evita' });
    await a.ir('foto', { lugar: 'museo-evita' });
    expect(await (await b.ir('yo')).json()).toMatchObject({ cuenta: { usuario: 'ana', sellos: {} } });
    expect(await (await a.ir('yo')).json()).toMatchObject({ cuenta: { sellos: { 'museo-evita': { fotos: 1 } } } });
  });
});

describe('puerta', () => {
  it('sin cuenta no se escribe y solo se acepta lo que viene del sitio', async () => {
    const x = persona();
    for (const ruta of ['sello', 'foto', 'borrar', 'crear']) expect((await x.ir(ruta, EVITA)).status).toBe(401);
    const p = await nueva('111', 'cris');
    expect((await p.ir('borrar', {}, { Origin: 'https://malo.com' })).status).toBe(403);
    expect((await p.ir('borrar', {}, { 'Content-Type': 'text/plain' })).status).toBe(415);
    expect((await p.ir('foto', { lugar: 'x'.repeat(3000) })).status).toBe(400);
    expect((await p.ir('borrar')).status).toBe(404);
  });
  it('salir y vencer la sesión cierran la entrada', async () => {
    const p = await nueva('111', 'cris');
    const vieja = p.cookies.get('__Host-pasaporche')!;
    await p.ir('salir', {});
    p.cookies.set('__Host-pasaporche', vieja);
    expect(await (await p.ir('yo')).json()).toEqual({ cuenta: null, alta: false });
    await conGoogle(p, '111');
    vi.useFakeTimers({ now: Date.now() + 91 * 86_400_000 });
    expect(await (await p.ir('yo')).json()).toEqual({ cuenta: null, alta: false });
  });
  it('borrar la cuenta elimina todo lo de esa persona y nada de otra', async () => {
    const a = await nueva('111', 'cris');
    const b = await nueva('222', 'ana');
    await a.ir('sello', EVITA);
    await b.ir('sello', EVITA);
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
