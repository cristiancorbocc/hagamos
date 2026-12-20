import { describe, expect, it, vi } from 'vitest';
import * as cliente from './publicaEvento';
// @ts-expect-error módulo .mjs sin tipos
import * as worker from '../../infra/fichas/evento.mjs';

// Worker "Publicá tu evento gratis" (infra/fichas, dueño 17/12/2026): validación, mail y rutas. Dueño, 17/12 (noche):
// descripción larga, de 3 a 6 fotos y convocatoria de 100 personas para arriba.
const { armarMimeEvento, fechaValida, linkPublico, textoEvento, validarEvento } = worker;
const AHORA = new Date('2026-12-17T15:00:00Z');
const DESCRIPCION =
  'Ciclo de jazz en vivo con el cuarteto de la casa y una invitada distinta cada sábado. Arranca con standards clásicos y ' +
  'cierra con una zapada abierta a músicos del público. Hay barra con tragos y picadas, mesas y lugar para escuchar de pie. ' +
  'Es para todo público y conviene llegar temprano porque se llena.';
const base = {
  nombre: 'Ciclo de jazz',
  tipo: 'Recital',
  fecha: '2026-12-20',
  hora: '21:00',
  otrasFechas: '',
  lugar: 'Café Vinilo',
  direccion: 'Gorriti 3780',
  barrio: 'Palermo',
  caba: 'si',
  convocatoria: '100-300',
  entrada: 'con-entrada',
  link: 'https://www.cafevinilo.com.ar/jazz',
  descripcion: DESCRIPCION,
  credito: '',
  quien: 'Ana Pérez',
  rol: 'sala',
  email: 'hola@cafevinilo.com.ar',
  autorizo: 'si',
  web: '',
  t: '9000',
};
const foto = (type = 'image/jpeg', size = 300_000) => ({ type, size });
const tres = [foto(), foto(), foto()];

describe('validarEvento', () => {
  it('acepta una propuesta completa con 3 a 6 fotos', () => {
    const r = validarEvento(base, tres, AHORA);
    expect(r.evento).toMatchObject({ nombre: 'Ciclo de jazz', barrio: 'Palermo', convocatoria: '100-300', email: 'hola@cafevinilo.com.ar' });
    expect(validarEvento(base, [...tres, ...tres], AHORA).evento).toBeTruthy();
  });

  it('a los robots (trampa completa o formulario en menos de 3 s) les dice que sí sin mandar nada', () => {
    expect(validarEvento({ ...base, web: 'spam.com' }, tres, AHORA)).toEqual({ robot: true });
    expect(validarEvento({ ...base, t: '500' }, tres, AHORA)).toEqual({ robot: true });
    expect(validarEvento({ ...base, t: undefined }, tres, AHORA)).toEqual({ robot: true });
  });

  it('frena cada campo faltante o inválido con su código', () => {
    const err = (c: object, fotos: object[] = tres) => validarEvento({ ...base, ...c }, fotos, AHORA).error;
    expect(err({ nombre: ' ' })).toBe('nombre');
    expect(err({ tipo: 'Cumpleaños' })).toBe('tipo');
    expect(err({ fecha: '2026-12-10' })).toBe('fecha');
    expect(err({ fecha: '20/12' })).toBe('fecha');
    expect(err({ hora: '25:00' })).toBe('hora');
    expect(err({ lugar: '' })).toBe('lugar');
    expect(err({ direccion: 'x' })).toBe('direccion');
    expect(err({ barrio: '' })).toBe('barrio');
    expect(err({ caba: '' })).toBe('caba');
    expect(err({ convocatoria: 'menos-100' })).toBe('convocatoria');
    expect(err({ entrada: '' })).toBe('entrada');
    expect(err({ link: '' })).toBe('link');
    expect(err({ descripcion: 'Un recital muy lindo.' })).toBe('descripcion');
    expect(err({ descripcion: `${'a '.repeat(100)}` })).toBe('descripcion');
    expect(err({}, [foto(), foto()])).toBe('fotos');
    expect(err({}, [])).toBe('fotos');
    expect(err({ quien: '' })).toBe('quien');
    expect(err({ rol: 'otro' })).toBe('rol');
    expect(err({ email: 'hola@' })).toBe('email');
    expect(err({ email: 'a@b.com\r\nBcc: x@y.com' })).toBe('email');
    expect(err({ autorizo: '' })).toBe('permiso');
  });

  it('las fotos: solo JPEG, PNG o WebP, hasta 4 MB cada una, 12 MB en total y como mucho 6', () => {
    const err = (fotos: object[]) => validarEvento(base, fotos, AHORA).error;
    expect(err([foto('image/svg+xml'), foto(), foto()])).toBe('foto');
    expect(err([foto('application/pdf'), foto(), foto()])).toBe('foto');
    expect(err([foto('image/png', 0), foto(), foto()])).toBe('foto');
    expect(err([foto('image/png', 5 * 1024 * 1024), foto(), foto()])).toBe('foto');
    expect(err(Array.from({ length: 4 }, () => foto('image/jpeg', 3.5 * 1024 * 1024)))).toBe('foto');
    expect(err(Array.from({ length: 7 }, () => foto()))).toBe('fotos');
  });

  it('la fecha: de hoy (en Buenos Aires) a un año', () => {
    expect(fechaValida('2026-12-17', AHORA)).toBe('2026-12-17');
    expect(fechaValida('2026-12-16', AHORA)).toBe('');
    expect(fechaValida('2027-12-17', AHORA)).toBe('2027-12-17');
    expect(fechaValida('2027-12-18', AHORA)).toBe('');
    expect(fechaValida('2026-02-30', AHORA)).toBe('');
  });

  it('recorta los textos largos y saca los caracteres de control', () => {
    const r = validarEvento({ ...base, nombre: `Ciclo\r\nBcc: x@y.com${'a'.repeat(300)}`, descripcion: 'z'.repeat(5000) }, tres, AHORA);
    expect(r.evento.nombre).not.toMatch(/[\r\n]/);
    expect(r.evento.nombre.length).toBeLessThanOrEqual(120);
    expect(r.evento.descripcion.length).toBe(2500);
  });
});

describe('sitio y Worker usan las mismas reglas', () => {
  it('mínimos, listas y permiso iguales', () => {
    expect(cliente.MIN_FOTOS_EVENTO).toBe(worker.MIN_FOTOS_EVENTO);
    expect(cliente.MAX_FOTOS_EVENTO).toBe(worker.MAX_FOTOS_EVENTO);
    expect(cliente.MIN_DESCRIPCION).toBe(worker.MIN_DESCRIPCION);
    expect(cliente.MAX_DESCRIPCION).toBe(worker.MAX_DESCRIPCION);
    expect([...cliente.TIPOS_EVENTO]).toEqual(worker.TIPOS_EVENTO);
    expect(cliente.CONVOCATORIAS).toEqual(worker.CONVOCATORIAS);
    expect(cliente.ENTRADAS).toEqual(worker.ENTRADAS);
    expect(cliente.ROLES).toEqual(worker.ROLES);
    expect(cliente.PERMISO_EVENTO).toBe(worker.PERMISO_EVENTO);
    expect([...cliente.DESTACAR_VALORES]).toEqual(worker.DESTACAR_VALORES);
    expect(cliente.hoyBA(AHORA)).toBe(worker.hoyBA(AHORA));
  });

  it('48 barrios de la Ciudad, sin repetir', () => {
    expect(cliente.BARRIOS_CABA).toHaveLength(48);
    expect(new Set(cliente.BARRIOS_CABA).size).toBe(48);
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
  const validado = validarEvento({ ...base, nombre: 'Ciclo\r\nBcc: malo@x.com' }, tres, AHORA).evento;
  const args = { evento: validado, de: 'fichas@chehagamos.com', para: 'chehagamos@gmail.com', fecha: new Date('2026-12-17T12:00:00Z'), idMensaje: 'abc-123' };
  const bytes = (type: string) => ({ type, bytes: new Uint8Array([1, 2, 3]) });

  it('texto del mail: todos los datos, la convocatoria y sin publicar todavía', () => {
    const t = textoEvento(validado, 3);
    expect(t).toContain('Link público: https://www.cafevinilo.com.ar/jazz');
    expect(t).toContain('Cuándo: 2026-12-20 a las 21:00');
    expect(t).toContain('Convocatoria esperada: Entre 100 y 300 personas');
    expect(t).toContain('Fotos: 3 adjuntas');
    expect(t).toContain(DESCRIPCION);
    expect(t).toContain('NO PUBLICAR TODAVÍA');
    expect(t).toContain('filtro de movimiento');
  });

  it('las cabeceras no se pueden romper con datos del visitante y adjunta cada foto', () => {
    const raw = armarMimeEvento({ ...args, fotos: [bytes('image/jpeg'), bytes('image/png'), bytes('image/webp')] }) as string;
    const cabeceras = raw.split('\r\n\r\n')[0] ?? '';
    expect(cabeceras.split('\r\n').filter((l) => l.startsWith('Bcc:'))).toHaveLength(0);
    expect(cabeceras).toContain('Reply-To: <hola@cafevinilo.com.ar>');
    expect(cabeceras).toContain('To: <chehagamos@gmail.com>');
    expect(raw).toContain('filename="evento-1.jpg"');
    expect(raw).toContain('filename="evento-2.png"');
    expect(raw).toContain('filename="evento-3.webp"');
  });
});

describe('Destacar mi evento (dueño, 20/12/2026)', () => {
  const args = { de: 'fichas@chehagamos.com', para: 'chehagamos@gmail.com', fecha: new Date('2026-12-17T12:00:00Z'), idMensaje: 'abc-123', fotos: [] };
  // El asunto va en base64 (=?UTF-8?B?…?=): se decodifica para leerlo.
  const asunto = (raw: string) => {
    const l = raw.split('\r\n').find((x) => x.startsWith('Subject:')) ?? '';
    const m = /=\?UTF-8\?B\?(.+)\?=/.exec(l);
    return m ? `Subject: ${Buffer.from(m[1]!, 'base64').toString('utf8')}` : l;
  };

  it('sin pedirlo (o "no"): destacar es false, asunto normal y sin línea de destacado', () => {
    for (const destacar of [undefined, '', 'no']) {
      const r = validarEvento({ ...base, destacar }, tres, AHORA);
      expect(r.evento.destacar).toBe(false);
      expect(asunto(armarMimeEvento({ ...args, evento: r.evento }))).toBe('Subject: Propuesta de evento: Ciclo de jazz');
      expect(textoEvento(r.evento, 3)).not.toContain('PIDE DESTACARLO');
    }
  });

  it('pidiéndolo: el asunto empieza con [DESTACAR] y el cuerpo lo dice claro, sin montos', () => {
    const r = validarEvento({ ...base, destacar: 'si' }, tres, AHORA);
    expect(r.evento.destacar).toBe(true);
    expect(asunto(armarMimeEvento({ ...args, evento: r.evento }))).toBe('Subject: [DESTACAR] Propuesta de evento: Ciclo de jazz');
    const t = textoEvento(r.evento, 3);
    expect(t).toContain('PIDE DESTACARLO');
    expect(t).toContain('confirmar el pago');
    expect(t).not.toMatch(/\$|USD|ARS/);
  });

  it('valor cerrado: cualquier otra cosa es un error y no se manda', () => {
    for (const malo of ['talvez', 'SI SI', 'true', '1']) expect(validarEvento({ ...base, destacar: malo }, tres, AHORA)).toEqual({ error: 'destacar' });
  });

  it('un nombre con saltos de línea no rompe la cabecera con [DESTACAR]', () => {
    const r = validarEvento({ ...base, destacar: 'si', nombre: 'Ciclo\r\nBcc: malo@x.com' }, tres, AHORA);
    const cab = armarMimeEvento({ ...args, evento: r.evento }).split('\r\n\r\n')[0] ?? '';
    expect(cab.split('\r\n').filter((l: string) => l.startsWith('Bcc:'))).toHaveLength(0);
  });

  it('el Worker acepta el campo y manda el mail con [DESTACAR]', async () => {
    vi.resetModules();
    vi.doMock('cloudflare:email', () => ({ EmailMessage: class { constructor(public de: string, public para: string, public raw: string) {} } }));
    // @ts-expect-error módulo .mjs sin tipos
    const w = (await import('../../infra/fichas/worker.mjs')).default as { fetch: (r: Request, env: unknown) => Promise<Response> };
    const envio = vi.fn(async (...args: unknown[]) => void args);
    const form = new FormData();
    for (const [k, v] of Object.entries({ ...base, fecha: new Date(Date.now() + 10 * 86_400_000).toISOString().slice(0, 10), destacar: 'si' })) form.set(k, v);
    for (let i = 0; i < 3; i++) form.append('fotos', new File([`f${i}`], `f${i}.jpg`, { type: 'image/jpeg' }));
    const r = await w.fetch(new Request('https://www.chehagamos.com/api/evento', { method: 'POST', body: form, headers: { Origin: 'https://www.chehagamos.com', 'Content-Length': '2000' } }), {
      MAIL: { send: envio }, REMITENTE: 'fichas@chehagamos.com', DESTINO: 'chehagamos@gmail.com',
    });
    expect(await r.json()).toEqual({ ok: true });
    const raw = (envio.mock.calls[0]![0] as { raw: string }).raw;
    const linea = raw.split('\r\n').find((x) => x.startsWith('Subject:')) ?? '';
    expect(Buffer.from(/=\?UTF-8\?B\?(.+)\?=/.exec(linea)![1]!, 'base64').toString('utf8')).toBe('[DESTACAR] Propuesta de evento: Ciclo de jazz');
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
  const fotoArchivo = (i: number) => new File([`foto-${i}`], `f${i}.jpg`, { type: 'image/jpeg' });
  function pedido(campos: Record<string, string>, { origen = SITIO, fotos = 3 }: { origen?: string | null; fotos?: number } = {}) {
    const form = new FormData();
    for (const [k, v] of Object.entries(campos)) form.set(k, v);
    for (let i = 0; i < fotos; i++) form.append('fotos', fotoArchivo(i));
    const headers: Record<string, string> = { 'Content-Length': '2000' };
    if (origen) headers.Origin = origen;
    return new Request(`${SITIO}/api/evento`, { method: 'POST', body: form, headers });
  }
  // La fecha tiene que ser futura respecto del reloj real del test.
  const futuro = { ...base, fecha: new Date(Date.now() + 10 * 86_400_000).toISOString().slice(0, 10) };

  it('manda el mail con una propuesta válida', async () => {
    envio.mockClear();
    const w = await cargar();
    const r = await w.fetch(pedido(futuro), env);
    expect(await r.json()).toEqual({ ok: true });
    expect(r.status).toBe(200);
    expect(envio).toHaveBeenCalledTimes(1);
  });

  it('valida del lado del servidor: error 400 con el código y sin mail', async () => {
    envio.mockClear();
    const w = await cargar();
    const r = await w.fetch(pedido({ ...futuro, link: 'javascript:alert(1)' }), env);
    expect(r.status).toBe(400);
    expect(await r.json()).toEqual({ ok: false, error: 'link' });
    const pocas = await w.fetch(pedido(futuro, { fotos: 2 }), env);
    expect(await pocas.json()).toEqual({ ok: false, error: 'fotos' });
    const muchas = await w.fetch(pedido(futuro, { fotos: 7 }), env);
    expect(await muchas.json()).toEqual({ ok: false, error: 'fotos' });
    expect(envio).not.toHaveBeenCalled();
  });

  it('robot: dice ok pero no manda nada', async () => {
    envio.mockClear();
    const w = await cargar();
    const r = await w.fetch(pedido({ ...futuro, web: 'spam' }), env);
    expect(await r.json()).toEqual({ ok: true });
    expect(envio).not.toHaveBeenCalled();
  });

  it('rechaza otro origen, otro método, rutas desconocidas y pedidos gigantes', async () => {
    const w = await cargar();
    expect((await w.fetch(pedido(futuro, { origen: 'https://malo.com' }), env)).status).toBe(403);
    expect((await w.fetch(pedido(futuro, { origen: null }), env)).status).toBe(403);
    expect((await w.fetch(new Request(`${SITIO}/api/evento`, { method: 'GET' }), env)).status).toBe(405);
    expect((await w.fetch(new Request(`${SITIO}/api/otra`, { method: 'POST' }), env)).status).toBe(404);
    const grande = new Request(`${SITIO}/api/evento`, { method: 'POST', body: new FormData(), headers: { Origin: SITIO, 'Content-Length': String(20 * 1024 * 1024) } });
    expect((await w.fetch(grande, env)).status).toBe(413);
  });

  it('si el mail falla, devuelve 502 y no rompe', async () => {
    const w = await cargar();
    const roto = { ...env, MAIL: { send: vi.fn(async () => { throw new Error('x'); }) } };
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const r = await w.fetch(pedido(futuro), roto);
    expect(r.status).toBe(502);
    expect(await r.json()).toEqual({ ok: false, error: 'envio' });
  });
});
