import { describe, expect, it } from 'vitest';
import {
  copyDeVideo,
  creditosDeVideo,
  MAX_CHARS,
  baEpoch,
  chequeoHorario,
  claveThreads,
  goesToThreads,
  horaDelEvento,
  prepararThreads,
  repetido,
  sanitize,
  thMode,
  thReady,
  threadsLink,
  threadsProblems,
  threadsText,
  // @ts-expect-error módulo .mjs sin tipos
} from '../../scripts/social/threads.mjs';

const post = {
  date: '2026-12-07',
  publishAt: '12:30',
  pillar: 'Plan para hoy',
  link: 'https://www.chehagamos.com/lugares/feria-mataderos',
  sources: ['src/places/places.ts#feria-mataderos'],
  slides: [
    { kind: 'cover', title: 'Domingo por el oeste: 3 planes' },
    { kind: 'item', title: 'Feria de Mataderos', lines: ['Comidas regionales y folclore en la calle.'] },
    { kind: 'item', title: 'Museo del Automóvil', lines: ['Villa Real: los coches de Fangio.'] },
    { kind: 'item', title: 'Parque Chacabuco', lines: ['Pileta pública y anfiteatro.'] },
    { kind: 'item', title: 'Plaza Irlanda', lines: ['Picnic bajo los árboles.'] },
    { kind: 'closing', title: 'Guardalo para el domingo', subtitle: 'Más planes en chehagamos.com' },
  ],
};

const evento = (over: object) => ({ id: 'ev', title: 'Recital', start: '2026-12-07', end: '2026-12-07', days: ['2026-12-07'], schedule: 'Domingo 7, 21 h', ...over });

describe('Threads: texto', () => {
  it('arma gancho + hasta 3 planes + cierre que lleva a la tarjeta, dentro de 480', () => {
    const t = threadsText(post);
    expect(t.split('\n')[0]).toBe('Domingo por el oeste: 3 planes');
    expect(t).toContain('• Feria de Mataderos. Comidas regionales y folclore en la calle.');
    expect(t).toContain('Y 1 más en el link.');
    expect(t).not.toContain('Plaza Irlanda');
    expect(t.length).toBeLessThanOrEqual(MAX_CHARS);
    expect(threadsProblems(t)).toEqual([]);
  });

  // Dueño, 09/12/2026: «quedan horribles las utms». En un post de texto el link va solo en la tarjeta (link_attachment,
  // con la UTM; Threads muestra foto, título y dominio); en un video, corto y medido en el texto.
  it('post de texto: sin URL en el texto, cierra invitando al link de abajo, y la tarjeta lleva la UTM', () => {
    const t = threadsText(post);
    expect(t).not.toContain('chehagamos.com/');
    expect(t.endsWith('Guardalo para el domingo. Feria de Mataderos: cómo llegar y la fuente para confirmar horarios, en el link de abajo.')).toBe(true);
    const prep = prepararThreads(post, { stem: 's', nowMs: baEpoch('2026-12-07', '08:00'), hoy: '2026-12-07', agenda: [], historial: [] });
    expect(prep.sale).toBe(true);
    expect(prep.payload).toEqual({ media_type: 'TEXT', text: t, link_attachment: 'https://www.chehagamos.com/lugares/feria-mataderos?utm_source=threads&utm_medium=social&utm_campaign=perfil&utm_content=s' });
    expect(threadsLink(post.link, 's')).toBe(prep.payload.link_attachment);
  });

  it('post de video (sin tarjeta): el link va en el texto, corto y medido, y sin él no sale', () => {
    const t = threadsText(post, { tarjeta: false });
    expect(t.endsWith('Guardalo para el domingo. Feria de Mataderos: cómo llegar y la fuente para confirmar horarios: https://www.chehagamos.com/th/lugares/feria-mataderos')).toBe(true);
    expect(t).not.toContain('utm_');
    expect(threadsProblems(t, { tarjeta: false })).toEqual([]);
    expect(threadsProblems('Domingo en Mataderos.', { tarjeta: false })).toContain('falta el link a chehagamos.com');
    expect(threadsProblems('Domingo en Mataderos.', { tarjeta: true })).toEqual([]);
    const v = prepararThreads(post, { stem: 's', nowMs: baEpoch('2026-12-07', '08:00'), hoy: '2026-12-07', agenda: [], historial: [], mode: 'video', hayVideo: true, videoUrl: 'https://www.chehagamos.com/redes/v/s.mp4' });
    expect(v.payload.text).toContain('https://www.chehagamos.com/th/lugares/feria-mataderos');
    expect(v.sale).toBe(true);
  });

  it('acorta y saca líneas antes de pasarse de 480 (nunca corta palabras)', () => {
    const largo = { ...post, slides: post.slides.map((s) => (s.kind === 'item' ? { ...s, lines: ['x'.repeat(10) + ' ' + 'palabra '.repeat(30)] } : s)) };
    const t = threadsText(largo);
    expect(t.length).toBeLessThanOrEqual(MAX_CHARS);
    expect(t).toContain('Feria de Mataderos: cómo llegar y la fuente para confirmar horarios, en el link de abajo.');
    const v = threadsText(largo, { tarjeta: false });
    expect(v.length).toBeLessThanOrEqual(MAX_CHARS);
    expect(v).toContain('chehagamos.com/th/');
  });

  it('usa el texto propio de la cola: con tarjeta va tal cual; en un video se le suma el link si no lo trae', () => {
    const propio = { ...post, threads: { text: '¿Domingo sin plan? Mataderos te espera.' } };
    expect(threadsText(propio)).toBe('¿Domingo sin plan? Mataderos te espera.');
    expect(threadsText(propio, { tarjeta: false })).toBe('¿Domingo sin plan? Mataderos te espera.\n\nhttps://www.chehagamos.com/th/lugares/feria-mataderos');
    // Si el texto propio trae un link al sitio, se acorta y se mide igual.
    const conLink = { ...post, threads: { text: 'Mataderos: https://www.chehagamos.com/lugares/feria-mataderos' } };
    expect(threadsText(conLink, { tarjeta: false })).toBe('Mataderos: https://www.chehagamos.com/th/lugares/feria-mataderos');
  });

  // Control del 28/12/2026: en los moldes sin líneas de planes salía «¿De qué barrio es?» repetido y sin nombres.
  it('sin líneas de planes usa el texto de Facebook de la pieza, sin su link; si no entra, saca oraciones enteras', () => {
    const molde = {
      ...post,
      slides: [{ kind: 'cover', title: '¿De qué barrio es?' }, { kind: 'closing', title: 'Che, hagamos' }],
      instagram: { format: 'reel', caption: 'Tres rondas.' },
      facebook: { text: '¿En qué barrio está el Abasto Shopping? Jugá las tres rondas y contanos cuántas acertaste. Más juegos: https://www.chehagamos.com/juegos\n\nFotos: Wikimedia Commons' },
    };
    const t = threadsText(molde);
    expect(t).toBe('¿En qué barrio está el Abasto Shopping?\n\nJugá las tres rondas y contanos cuántas acertaste.\n\nFeria de Mataderos: cómo llegar y la fuente para confirmar horarios, en el link de abajo.');
    expect(threadsProblems(t)).toEqual([]);
    const largo = { ...molde, facebook: { text: `¿Gancho? ${'Una oración bastante larga de relleno. '.repeat(20)}¿Con quién vas? https://www.chehagamos.com/juegos` } };
    const l = threadsText(largo);
    expect(l.length).toBeLessThanOrEqual(MAX_CHARS);
    expect(l.startsWith('¿Gancho?')).toBe(true);
    expect(l).toContain('relleno. ¿Con quién vas?');
  });

  it('frena secretos, links ajenos, “app”, precios y marketing', () => {
    expect(threadsProblems('Mirá https://otro.com')).toContain('solo links a https://www.chehagamos.com');
    expect(threadsProblems(`token EAA${'a'.repeat(70)} https://www.chehagamos.com/`).join()).toMatch(/secreto/);
    expect(threadsProblems('Bajate la app https://www.chehagamos.com/').join()).toMatch(/app/);
    expect(threadsProblems('Entrada $ 5000 https://www.chehagamos.com/').join()).toMatch(/precios/);
    expect(threadsProblems('Un plan imperdible https://www.chehagamos.com/').join()).toMatch(/marketing/);
  });

  it('sanitiza caracteres invisibles y de control', () => {
    expect(sanitize('Hola\u200B  che\u0007\n\n\n\nchau')).toBe('Hola che\n\nchau');
  });
});

describe('Threads: regla de 4 horas (hora de Buenos Aires)', () => {
  it('lee la hora más temprana o la apertura, y no inventa', () => {
    expect(horaDelEvento('Jueves, 21:30 h. Viernes, 21 h.')).toEqual({ kind: 'times', times: ['21:00', '21:30'] });
    expect(horaDelEvento('Miércoles a domingos, 14 a 20 h')).toEqual({ kind: 'range', from: '14:00', to: '20:00' });
    expect(horaDelEvento('Domingo 6 de diciembre de 20 a 2: DJ 20.30')).toEqual({ kind: 'range', from: '20:00', to: '02:00' });
    expect(horaDelEvento('Sábado y domingo')).toBeNull();
  });

  it('sale con 4 h o más; no sale con menos, si ya empezó o si terminó', () => {
    const e = evento({});
    expect(chequeoHorario(e, baEpoch('2026-12-07', '17:00'), '2026-12-07').ok).toBe(true);
    expect(chequeoHorario(e, baEpoch('2026-12-07', '17:01'), '2026-12-07').ok).toBe(false);
    expect(chequeoHorario(e, baEpoch('2026-12-07', '22:00'), '2026-12-07').ok).toBe(false);
    expect(chequeoHorario(e, baEpoch('2026-12-08', '10:00'), '2026-12-08').motivo).toMatch(/terminó/);
  });

  it('hoy sin hora no sale; un día futuro sin hora sí', () => {
    const sinHora = evento({ schedule: 'Domingo' });
    expect(chequeoHorario(sinHora, baEpoch('2026-12-07', '08:00'), '2026-12-07').ok).toBe(false);
    expect(chequeoHorario(sinHora, baEpoch('2026-12-06', '08:00'), '2026-12-06').ok).toBe(true);
  });

  it('una publicación de agenda no sale si un evento no llega a las 4 h', () => {
    const p = { ...post, link: 'https://www.chehagamos.com/agenda/hoy', sources: ['content/curated-events.json#ev'] };
    const ok = prepararThreads(p, { stem: 's', nowMs: baEpoch('2026-12-07', '12:30'), hoy: '2026-12-07', agenda: [evento({})], historial: [] });
    expect(ok.sale).toBe(true);
    const tarde = prepararThreads(p, { stem: 's', nowMs: baEpoch('2026-12-07', '18:30'), hoy: '2026-12-07', agenda: [evento({})], historial: [] });
    expect(tarde.sale).toBe(false);
    expect(tarde.motivos[0]).toMatch(/^4 h:/);
    const vencido = prepararThreads(p, { stem: 's', nowMs: baEpoch('2026-12-07', '12:30'), hoy: '2026-12-07', agenda: [], historial: [] });
    expect(vencido.motivos.join()).toMatch(/no está en la agenda/);
  });
});

describe('Threads: repetidos, modos y credenciales', () => {
  it('la misma URL no vuelve en 7 días; en páginas de lista se compara el texto', () => {
    const clave = claveThreads(post, 'x');
    expect(clave).toBe('url:/lugares/feria-mataderos');
    const ahora = Date.parse('2026-12-10T12:00:00Z');
    expect(repetido(clave, [{ clave, stem: 'a', at: '2026-12-05T12:00:00Z' }], ahora)).toBeTruthy();
    expect(repetido(clave, [{ clave, stem: 'a', at: '2026-12-01T12:00:00Z' }], ahora)).toBeNull();
    expect(claveThreads({ ...post, link: 'https://www.chehagamos.com/agenda/hoy' }, 'x')).toMatch(/^texto:/);
  });

  it('las fechas especiales, los meses y los barrios son listas: se repiten por texto, no por URL (25/12/2026)', () => {
    for (const link of ['/agenda/navidad', '/agenda/ano-nuevo/', '/agenda/enero-2027', '/barrios/san-telmo', '/hoy/palermo']) {
      expect(claveThreads({ ...post, link: `https://www.chehagamos.com${link}` }, 'x')).toMatch(/^texto:/);
    }
    const a = claveThreads({ ...post, link: 'https://www.chehagamos.com/agenda/navidad' }, 'texto uno');
    const b = claveThreads({ ...post, link: 'https://www.chehagamos.com/agenda/navidad' }, 'texto dos');
    expect(a).not.toBe(b);
    expect(claveThreads({ ...post, link: 'https://www.chehagamos.com/agenda/cur-un-plan' }, 'x')).toBe('url:/agenda/cur-un-plan');
  });

  it('el mismo texto a otra página de lista no es repetido; a la misma página, sí (27/12/2026)', () => {
    const texto = '3 planes gratis que se terminan';
    const navidad = claveThreads({ ...post, link: 'https://www.chehagamos.com/agenda/navidad' }, texto);
    const finDeAno = claveThreads({ ...post, link: 'https://www.chehagamos.com/agenda/fin-de-ano' }, texto);
    expect(finDeAno).not.toBe(navidad);
    expect(claveThreads({ ...post, link: 'https://www.chehagamos.com/agenda/navidad/' }, texto)).toBe(navidad);
    const ahora = Date.parse('2026-12-27T18:30:00Z');
    expect(repetido(finDeAno, [{ clave: navidad, stem: '2026-12-25-4', at: '2026-12-25T15:00:00Z' }], ahora)).toBeNull();
    expect(repetido(navidad, [{ clave: navidad, stem: '2026-12-25-4', at: '2026-12-25T15:00:00Z' }], ahora)).toBeTruthy();
  });

  it('texto por defecto; video solo con THREADS_MODE=video y el .mp4 listo', () => {
    expect(thMode({})).toBe('text');
    const base = { stem: 's', nowMs: baEpoch('2026-12-07', '08:00'), hoy: '2026-12-07', agenda: [], historial: [] };
    expect(prepararThreads(post, { ...base, mode: 'video', hayVideo: false }).payload.media_type).toBe('TEXT');
    const v = prepararThreads(post, { ...base, mode: 'video', hayVideo: true, videoUrl: 'https://www.chehagamos.com/redes/v/s.mp4' });
    expect(v.payload).toMatchObject({ media_type: 'VIDEO', video_url: 'https://www.chehagamos.com/redes/v/s.mp4' });
  });

  it('sin credenciales se saltea; "threads": { skip } la deja afuera', () => {
    expect(thReady({})).toBe(false);
    expect(thReady({ THREADS_ACCESS_TOKEN: 't' })).toBe(true);
    expect(thReady({ THREADS_USER_ID: '1' })).toBe(false);
    expect(goesToThreads({ ...post, threads: { skip: true } })).toBe(false);
  });
});

describe('Threads: sin recuperar turnos viejos', () => {
  it('sale hasta 60 min tarde, no más', async () => {
    // @ts-expect-error módulo .mjs sin tipos
    const { threadsATiempo } = await import('../../scripts/social/publish.mjs');
    expect(threadsATiempo({ publishAt: '18:30' }, { time: '19:30' })).toBe(true);
    expect(threadsATiempo({ publishAt: '15:30' }, { time: '20:27' })).toBe(false);
  });
});

describe('Regla de 4 h en la cola (las cinco redes)', () => {
  it('frena al armar la cola una pieza con un evento que empieza menos de 4 h después del turno', async () => {
    // @ts-expect-error módulo .mjs sin tipos
    const { validatePost } = await import('../../scripts/social/validate.mjs');
    const ev = evento({ start: '2027-01-10', end: '2027-01-10', days: ['2027-01-10'], schedule: 'Domingo 10, 19 h' });
    const pieza = { ...post, date: '2027-01-10', publishAt: '17:30', sources: ['content/curated-events.json#ev'] };
    expect(validatePost(pieza, { agenda: [ev] }).join(' ')).toMatch(/regla de 4 h/);
    expect(validatePost({ ...pieza, publishAt: '12:30' }, { agenda: [ev] }).join(' ')).not.toMatch(/regla de 4 h/);
  });
});

// Dueño, 07/12/2026: "¿Por qué no salió nada en redes luego de 4 h?". La pieza "Mañana también es feriado" se frenó
// porque se juzgó la función de HOY, y una muestra abierta "de 14 a 20 h" contaba como empezada.
// @ts-expect-error módulo JS de scripts sin tipos
import { diaDelPlan } from '../../scripts/social/threads.mjs';
describe('regla de 4 h: día del plan y horario de apertura', () => {
  it('una pieza que habla de mañana se juzga con la función de mañana', () => {
    expect(diaDelPlan({ instagram: { caption: 'Mañana martes es feriado: 3 planes' } }, '2026-12-07')).toBe('2026-12-08');
    expect(diaDelPlan({ instagram: { caption: 'Un plan para la mañana' } }, '2026-12-07')).toBe('2026-12-07');
    expect(diaDelPlan({ diaDelPlan: '2026-12-09', instagram: { caption: 'Hoy' } }, '2026-12-07')).toBe('2026-12-09');
    const e = evento({ schedule: 'Todos los días, 10 h', days: undefined, start: '2026-12-01', end: '2026-12-20' });
    expect(chequeoHorario(e, baEpoch('2026-12-07', '22:00'), '2026-12-07').ok).toBe(false);
    expect(chequeoHorario(e, baEpoch('2026-12-07', '22:00'), '2026-12-07', '2026-12-08').ok).toBe(true);
  });
  it('una muestra abierta sale si quedan 4 h antes del cierre', () => {
    const m = evento({ schedule: 'Todos los días, de 10 a 20 h', days: undefined, start: '2026-12-01', end: '2026-12-20' });
    expect(chequeoHorario(m, baEpoch('2026-12-07', '12:00'), '2026-12-07')).toMatchObject({ ok: true, que: 'cierra' });
    expect(chequeoHorario(m, baEpoch('2026-12-07', '17:30'), '2026-12-07').ok).toBe(false);
  });
});

import { vi } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { publicarThreads, esLinkInvalido, ESPERAS_LINK_MS, esContenedorPerdido } from '../../scripts/social/threads.mjs';

describe('Threads: reintento por "Invalid Link Attachment" (orquestador, 14/12/2026)', () => {
  const prep = { payload: { media_type: 'TEXT', text: 'hola', link_attachment: 'https://www.chehagamos.com/hoy' }, clave: 'url:/hoy' };
  const resp = (data: unknown, ok = true) => ({ ok, status: ok ? 200 : 400, json: async () => data });
  const linkInvalido = { error: { message: 'Fatal', error_user_title: 'Invalid Link Attachment', error_subcode: 4279047, code: -1 } };

  it('reconoce el error', () => {
    expect(esLinkInvalido('Threads POST /x/threads → Fatal (Invalid Link Attachment: ...) [-1/4279047]')).toBe(true);
    expect(esLinkInvalido('Threads POST → Invalid OAuth access token')).toBe(false);
  });

  it('reintenta en la misma corrida y publica', async () => {
    const calls: string[] = [];
    let intentos = 0;
    vi.stubGlobal('fetch', async (u: URL | string, init?: { method?: string }) => {
      const url = String(u);
      calls.push(`${init?.method ?? 'GET'} ${url.split('?')[0]}`);
      if (url.endsWith('/threads') && init?.method === 'POST') return ++intentos < 3 ? resp(linkInvalido, false) : resp({ id: 'c1' });
      if (url.includes('/c1')) return resp({ status: 'FINISHED' });
      if (url.endsWith('/threads_publish')) return resp({ id: 'p1' });
      return resp({ permalink: 'https://www.threads.com/@chehagamos/post/x' });
    });
    const esperas: number[] = [];
    const r = await publicarThreads(prep, { env: { THREADS_ACCESS_TOKEN: 't' }, sleep: async (ms: number) => { esperas.push(ms); } });
    vi.unstubAllGlobals();
    expect(r.id).toBe('p1');
    expect(intentos).toBe(3);
    expect(esperas.slice(0, 2)).toEqual((ESPERAS_LINK_MS as number[]).slice(0, 2));
  });

  it('RED-02: la tarjeta tarda más de 90 s en leerse y igual sale en la misma corrida, dentro de ±10 min', async () => {
    let intentos = 0;
    vi.stubGlobal('fetch', async (u: URL | string, init?: { method?: string }) => {
      const url = String(u);
      if (url.endsWith('/threads') && init?.method === 'POST') return ++intentos < 5 ? resp(linkInvalido, false) : resp({ id: 'c1' });
      if (url.includes('/c1')) return resp({ status: 'FINISHED' });
      if (url.endsWith('/threads_publish')) return resp({ id: 'p1' });
      return resp({ permalink: 'https://www.threads.com/@chehagamos/post/x' });
    });
    let esperado = 0;
    const r = await publicarThreads(prep, { env: { THREADS_ACCESS_TOKEN: 't' }, sleep: async (ms: number) => { esperado += ms; } });
    vi.unstubAllGlobals();
    expect(r.id).toBe('p1');
    expect((ESPERAS_LINK_MS as number[]).reduce((a, b) => a + b, 0)).toBeLessThanOrEqual(9 * 60000);
    expect(esperado).toBeGreaterThan(90000);
  });

  it('RED-02 (22/12): si el link es inválido al publicar, espera, arma otro contenedor y sale', async () => {
    let contenedores = 0;
    let publicaciones = 0;
    vi.stubGlobal('fetch', async (u: URL | string, init?: { method?: string }) => {
      const url = String(u);
      if (url.endsWith('/threads') && init?.method === 'POST') return resp({ id: `c${++contenedores}` });
      if (/\/c\d/.test(url)) return resp({ status: 'FINISHED' });
      if (url.endsWith('/threads_publish')) return ++publicaciones < 3 ? resp(linkInvalido, false) : resp({ id: 'p1' });
      return resp({ permalink: 'https://www.threads.com/@chehagamos/post/x' });
    });
    const esperas: number[] = [];
    const r = await publicarThreads(prep, { env: { THREADS_ACCESS_TOKEN: 't' }, sleep: async (ms: number) => { esperas.push(ms); } });
    vi.unstubAllGlobals();
    expect(r.id).toBe('p1');
    expect(contenedores).toBe(3);
    expect(esperas).toEqual((ESPERAS_LINK_MS as number[]).slice(0, 2));
  });

  it('RED-02 (22/12): al publicar tampoco espera para siempre', async () => {
    let esperado = 0;
    vi.stubGlobal('fetch', async (u: URL | string, init?: { method?: string }) => {
      const url = String(u);
      if (url.endsWith('/threads') && init?.method === 'POST') return resp({ id: 'c1' });
      if (url.includes('/c1')) return resp({ status: 'FINISHED' });
      return resp(linkInvalido, false);
    });
    await expect(publicarThreads(prep, { env: { THREADS_ACCESS_TOKEN: 't' }, sleep: async (ms: number) => { esperado += ms; } })).rejects.toThrow(/Invalid Link/);
    vi.unstubAllGlobals();
    expect(esperado).toBe((ESPERAS_LINK_MS as number[]).reduce((a, b) => a + b, 0));
  });

  it('después de los reintentos, el error sigue saliendo', async () => {
    vi.stubGlobal('fetch', async () => resp(linkInvalido, false));
    await expect(publicarThreads(prep, { env: { THREADS_ACCESS_TOKEN: 't' }, sleep: async () => {} })).rejects.toThrow();
    vi.unstubAllGlobals();
  });
});

describe('Threads: contenedor perdido (RED-02, turno 12:30 del 17/12/2026)', () => {
  const prep = { payload: { media_type: 'TEXT', text: 'hola', link_attachment: 'https://www.chehagamos.com/hoy' }, clave: 'url:/hoy' };
  const resp = (data: unknown, ok = true) => ({ ok, status: ok ? 200 : 400, json: async () => data });
  const perdido = { error: { message: 'The requested resource does not exist', error_user_title: 'Media Not Found', error_user_msg: 'The media with id c1 cannot be found.', code: 24, error_subcode: 4279009 } };

  it('reconoce el error', () => {
    expect(esContenedorPerdido('Threads: The requested resource does not exist (Media Not Found: The media with id 1 cannot be found.) [24/4279009]')).toBe(true);
    expect(esContenedorPerdido('Invalid OAuth access token')).toBe(false);
  });

  it('si Threads pierde el contenedor al publicar, arma otro en la misma corrida y sale', async () => {
    let contenedores = 0;
    let publicaciones = 0;
    vi.stubGlobal('fetch', async (u: URL | string, init?: { method?: string }) => {
      const url = String(u);
      if (url.endsWith('/threads') && init?.method === 'POST') return resp({ id: `c${++contenedores}` });
      if (/\/c\d/.test(url)) return resp({ status: 'FINISHED' });
      if (url.endsWith('/threads_publish')) return ++publicaciones === 1 ? resp(perdido, false) : resp({ id: 'p1' });
      return resp({ permalink: 'https://www.threads.com/@chehagamos/post/x' });
    });
    const r = await publicarThreads(prep, { env: { THREADS_ACCESS_TOKEN: 't' }, sleep: async () => {} });
    vi.unstubAllGlobals();
    expect(r.id).toBe('p1');
    expect(contenedores).toBe(2);
  });

  it('si se pierde siempre, después de 2 contenedores nuevos el error sale', async () => {
    let contenedores = 0;
    vi.stubGlobal('fetch', async (u: URL | string, init?: { method?: string }) => {
      const url = String(u);
      if (url.endsWith('/threads') && init?.method === 'POST') return resp({ id: `c${++contenedores}` });
      if (/\/c\d/.test(url)) return resp({ status: 'FINISHED' });
      return resp(perdido, false);
    });
    await expect(publicarThreads(prep, { env: { THREADS_ACCESS_TOKEN: 't' }, sleep: async () => {} })).rejects.toThrow(/Media Not Found/);
    vi.unstubAllGlobals();
    expect(contenedores).toBe(3);
  });
});

describe('Threads todo video (dueño, 28/12/2026)', () => {
  const pieza = {
    piezaDelDueno: { aprobada: '2026-12-28' },
    link: 'https://www.chehagamos.com/lugares/parque-de-los-ninos',
    facebook: { text: '¿Lunes? El parque tiene bicisendas, según la Ciudad. Confirmalo en la fuente. ¿Con quién vas? https://www.chehagamos.com/lugares/parque-de-los-ninos\n\nMúsica: «Chase Pulse», Kevin MacLeod (incompetech.com), CC BY 4.0\n\nFotos: Wikimedia Commons (créditos en el video). Fotos ilustrativas.' },
  };
  it('el copy va sin citas de música, fotos ni fuentes, con el link en su renglón', () => {
    expect(copyDeVideo(pieza, 'https://www.chehagamos.com/th/x')).toBe('¿Lunes? El parque tiene bicisendas. Confirmá antes de ir. ¿Con quién vas?\n\nhttps://www.chehagamos.com/th/x');
  });
  it('el crédito que exige la licencia de la música va en una respuesta, solo si es CC BY', () => {
    expect(creditosDeVideo(pieza)).toBe('Música: «Chase Pulse», Kevin MacLeod (incompetech.com), CC BY 4.0. Fotos ilustrativas.');
    expect(creditosDeVideo({ facebook: { text: 'Hola' } })).toBeNull();
  });
});
