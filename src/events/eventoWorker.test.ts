import { describe, expect, it, vi } from 'vitest';
// @ts-expect-error módulo .mjs sin tipos
import { armarMimeEvento, linkPublico, textoEvento, validarEvento } from '../../infra/fichas/evento.mjs';

// Worker "Publicá tu evento gratis" (infra/fichas, dueño 17/12/2026): validación, mail y rutas.
const base = {
  nombre: 'Ciclo de jazz',
  cuando: 'Sábado 20/12, 21 h',
  lugar: 'Café Vinilo',
  direccion: 'Gorriti 3780',
  barrio: 'Palermo',
  caba: 'si',
  link: 'https://www.cafevinilo.com.ar/jazz',
  quien: 'Ana Pérez',
  email: 'hola@cafevinilo.com.ar',
  comentario: 'Entrada con consumición',
  autorizo: 'si',
  web: '',
  t: '9000',
};

describe('validarEvento', () => {
  it('acepta una propuesta completa, con o sin imagen', () => {
    const r = validarEvento(base, null);
    expect(r.evento).toMatchObject({ nombre: 'Ciclo de jazz', barrio: 'Palermo', email: 'hola@cafevinilo.com.ar' });
    expect(validarEvento(base, { type: 'image/jpeg', size: 300_000 }).evento).toBeTruthy();
  });

  it('a los robots (trampa completa o formulario en menos de 3 s) les dice que sí sin mandar nada', () => {
    expect(validarEvento({ ...base, web: 'spam.com' }, null)).toEqual({ robot: true });
    expect(validarEvento({ ...base, t: '500' }, null)).toEqual({ robot: true });
    expect(validarEvento({ ...base, t: undefined }, null)).toEqual({ robot: true });
  });

  it('frena cada campo faltante o inválido con su código', () => {
    const err = (c: object, foto = null) => validarEvento({ ...base, ...c }, foto).error;
    expect(err({ nombre: ' ' })).toBe('nombre');
    expect(err({ cuando: '' })).toBe('cuando');
    expect(err({ lugar: '' })).toBe('lugar');
    expect(err({ direccion: 'x' })).toBe('direccion');
    expect(err({ barrio: '' })).toBe('barrio');
    expect(err({ caba: '' })).toBe('caba');
    expect(err({ link: '' })).toBe('link');
    expect(err({ quien: '' })).toBe('quien');
    expect(err({ email: 'hola@' })).toBe('email');
    expect(err({ email: 'a@b.com\r\nBcc: x@y.com' })).toBe('email');
    expect(err({ autorizo: '' })).toBe('permiso');
  });

  it('la imagen: solo JPEG, PNG o WebP y hasta 4 MB', () => {
    expect(validarEvento(base, { type: 'image/svg+xml', size: 10 }).error).toBe('foto');
    expect(validarEvento(base, { type: 'application/pdf', size: 10 }).error).toBe('foto');
    expect(validarEvento(base, { type: 'image/png', size: 0 }).error).toBe('foto');
    expect(validarEvento(base, { type: 'image/png', size: 5 * 1024 * 1024 }).error).toBe('foto');
  });

  it('recorta los textos largos y saca los caracteres de control', () => {
    const r = validarEvento({ ...base, nombre: `Ciclo\r\nBcc: x@y.com${'a'.repeat(300)}`, comentario: 'z'.repeat(5000) }, null);
    expect(r.evento.nombre).not.toMatch(/[\r\n]/);
    expect(r.evento.nombre.length).toBeLessThanOrEqual(120);
    expect(r.evento.comentario.length).toBe(800);
  });
});

describe('linkPublico', () => {
  it('acepta http(s) con dominio y completa el https', () => {
    expect(linkPublico('https://www.sala.com.ar/evento')).toBe('https://www.sala.com.ar/evento');
    expect(linkPublico('instagram.com/sala')).toBe('https://instagram.com/sala');
  });
  it('rechaza otros esquemas, usuario, espacios y dominios sin punto', () => {
    for (const malo of ['javascript:alert(1)', 'data:text/html,hola', 'ftp://sala.com', 'https://user:pass@sala.com', 'https://sala', 'https://sala.com/a b', '', '   ']) {
      expect(linkPublico(malo), malo).toBe('');
    }
  });
});

describe('armarMimeEvento', () => {
  const evento = { ...base, nombre: 'Ciclo\r\nBcc: malo@x.com', comentario: '' };
  const validado = validarEvento(evento, null).evento;
  const args = { evento: validado, de: 'fichas@chehagamos.com', para: 'chehagamos@gmail.com', fecha: new Date('2026-12-17T12:00:00Z'), idMensaje: 'abc-123' };

  it('texto del mail: todos los datos, sin publicar todavía', () => {
    const t = textoEvento(validado, false);
    expect(t).toContain('Link público: https://www.cafevinilo.com.ar/jazz');
    expect(t).toContain('Dirección: Gorriti 3780');
    expect(t).toContain('Imagen: no mandó');
    expect(t).toContain('NO PUBLICAR TODAVÍA');
  });

  it('las cabeceras no se pueden romper con datos del visitante y sin imagen no hay adjunto', () => {
    const raw = armarMimeEvento({ ...args, foto: null }) as string;
    const cabeceras = raw.split('\r\n\r\n')[0] ?? '';
    expect(cabeceras.split('\r\n').filter((l) => l.startsWith('Bcc:'))).toHaveLength(0);
    expect(cabeceras).toContain('Reply-To: <hola@cafevinilo.com.ar>');
    expect(cabeceras).toContain('To: <chehagamos@gmail.com>');
    expect(raw).not.toContain('Content-Disposition: attachment');
  });

  it('con imagen la adjunta', () => {
    const raw = armarMimeEvento({ ...args, foto: { type: 'image/png', bytes: new Uint8Array([1, 2, 3]) } }) as string;
    expect(raw).toContain('filename="evento.png"');
    expect(raw).toContain('Content-Type: image/png');
  });
});

describe('Worker: rutas /api/ficha y /api/evento', () => {
  const SITIO = 'https://www.chehagamos.com';
  async function cargar() {
    vi.resetModules();
    vi.doMock('cloudflare:email', () => ({ EmailMessage: class { constructor(public de: string, public para: string, public raw: string) {} } }));
    // @ts-expect-error módulo .mjs sin tipos
    return (await import('../../infra/fichas/worker.mjs')).default as { fetch: (r: Request, env: unknown) => Promise<Response> };
  }
  const envio = vi.fn(async () => undefined);
  const env = { MAIL: { send: envio }, REMITENTE: 'fichas@chehagamos.com', DESTINO: 'chehagamos@gmail.com' };
  function pedido(campos: Record<string, string>, { origen = SITIO, imagen }: { origen?: string | null; imagen?: File } = {}) {
    const form = new FormData();
    for (const [k, v] of Object.entries(campos)) form.set(k, v);
    if (imagen) form.append('imagen', imagen);
    const headers: Record<string, string> = { 'Content-Length': '2000' };
    if (origen) headers.Origin = origen;
    return new Request(`${SITIO}/api/evento`, { method: 'POST', body: form, headers });
  }

  it('manda el mail con una propuesta válida', async () => {
    envio.mockClear();
    const w = await cargar();
    const r = await w.fetch(pedido(base), env);
    expect(r.status).toBe(200);
    expect(await r.json()).toEqual({ ok: true });
    expect(envio).toHaveBeenCalledTimes(1);
  });

  it('valida del lado del servidor: error 400 con el código y sin mail', async () => {
    envio.mockClear();
    const w = await cargar();
    const r = await w.fetch(pedido({ ...base, link: 'javascript:alert(1)' }), env);
    expect(r.status).toBe(400);
    expect(await r.json()).toEqual({ ok: false, error: 'link' });
    expect(envio).not.toHaveBeenCalled();
  });

  it('robot: dice ok pero no manda nada', async () => {
    envio.mockClear();
    const w = await cargar();
    const r = await w.fetch(pedido({ ...base, web: 'spam' }), env);
    expect(await r.json()).toEqual({ ok: true });
    expect(envio).not.toHaveBeenCalled();
  });

  it('rechaza otro origen, otro método, rutas desconocidas y pedidos gigantes', async () => {
    const w = await cargar();
    expect((await w.fetch(pedido(base, { origen: 'https://malo.com' }), env)).status).toBe(403);
    expect((await w.fetch(pedido(base, { origen: null }), env)).status).toBe(403);
    expect((await w.fetch(new Request(`${SITIO}/api/evento`, { method: 'GET' }), env)).status).toBe(405);
    expect((await w.fetch(new Request(`${SITIO}/api/otra`, { method: 'POST' }), env)).status).toBe(404);
    const grande = new Request(`${SITIO}/api/evento`, { method: 'POST', body: new FormData(), headers: { Origin: SITIO, 'Content-Length': String(20 * 1024 * 1024) } });
    expect((await w.fetch(grande, env)).status).toBe(413);
  });

  it('si el mail falla, devuelve 502 y no rompe', async () => {
    const w = await cargar();
    const roto = { ...env, MAIL: { send: vi.fn(async () => { throw new Error('x'); }) } };
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const r = await w.fetch(pedido(base), roto);
    expect(r.status).toBe(502);
    expect(await r.json()).toEqual({ ok: false, error: 'envio' });
  });
});
