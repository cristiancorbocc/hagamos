// Lo que falla, sale después (dueño, 12/12/2026): una red que no publicó vuelve a intentarse en los turnos siguientes
// (hasta 48 h), de a una pieza por turno; si la pieza ya no vale, la reemplaza una reserva.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
// @ts-expect-error módulo .mjs sin tipos
import { THREADS_TARDE_MIN, decidirYoutube, isDue } from '../../scripts/social/publish.mjs';
// @ts-expect-error módulo .mjs sin tipos
import { REDES_BASE, THREADS_VENTANA_MIN, anotarReintento, cerrada, enVentanaNormal, frenoEscrituraIg, pendientes, problemasDeReintento, planDelReintento, redesListas, redesPendientes, igPausado, sinPausadas, turnoActual } from '../../scripts/social/reintento.mjs';
// @ts-expect-error módulo .mjs sin tipos
import { prepararReserva } from '../../scripts/social/reintento-reserva.mjs';

const dirsCreados: string[] = [];
afterEach(() => {
  for (const d of dirsCreados.splice(0)) rmSync(d, { recursive: true, force: true });
});

const ms = (fecha: string, hora: string) => Date.parse(`${fecha}T${hora}:00-03:00`);
const POST_COMPLETA = { date: '2026-12-12', publishAt: '12:30', instagram: { format: 'reel' }, tiktok: { format: 'video' }, link: 'https://www.chehagamos.com/lugares/x' };
// Los tests de Instagram, Facebook y TikTok no ofrecen YouTube ni Threads (REDES_BASE); POST los apaga igual para no mezclar.
const POST = { ...POST_COMPLETA, youtube: { skip: true }, threads: { skip: true } };
const TODAS = [...REDES_BASE, 'youtube', 'threads'];
const SALIO = { id: '1', at: '2026-12-12T15:31:00Z' };

function repo(piezas: Record<string, { post?: unknown; pub?: unknown }>) {
  const root = mkdtempSync(join(tmpdir(), 'reintento-'));
  dirsCreados.push(root);
  for (const d of ['cola', 'publicado', 'reserva']) mkdirSync(join(root, d), { recursive: true });
  for (const [stem, { post, pub }] of Object.entries(piezas)) {
    if (post) writeFileSync(join(root, 'cola', `${stem}.json`), JSON.stringify(post));
    if (pub) writeFileSync(join(root, 'publicado', `${stem}.json`), JSON.stringify(pub));
  }
  const dirs = { cola: join(root, 'cola'), publicado: join(root, 'publicado'), estado: join(root, 'reintento.json'), podado: join(root, 'podado.json'), reserva: join(root, 'reserva'), usadas: join(root, 'reserva/usadas.json') };
  return { root, dirs };
}
const ahora = (fecha: string, hora: string) => ({ now: { date: fecha, time: hora }, ahoraMs: ms(fecha, hora) });
const valida = () => [];
const nadaValido = () => ['evento vencido'];

describe('qué cuenta como pendiente', () => {
  it('lo que falló y ya salió de la ventana normal de 6 h queda pendiente; dentro de la ventana lo sigue cubriendo isDue', () => {
    const pub = { facebook: { id: 'f', url: 'u' }, tiktok: { publish_id: 'v3_1', estado: 'SEND_TO_USER_INBOX' } };
    expect(redesPendientes(POST, pub, { date: '2026-12-12', time: '15:30' }, ms('2026-12-12', '15:30'))).toEqual([]);
    expect(redesPendientes(POST, pub, { date: '2026-12-12', time: '20:30' }, ms('2026-12-12', '20:30'))).toEqual(['instagram']);
    expect(redesPendientes(POST, pub, { date: '2026-12-13', time: '08:00' }, ms('2026-12-13', '08:00'))).toEqual(['instagram']);
  });
  it('TikTok cuenta como enviado si llegó a la bandeja; un omitido a propósito no se reintenta', () => {
    expect(cerrada({ publish_id: 'v3_1', estado: 'SEND_TO_USER_INBOX' })).toBe(true);
    expect(cerrada({ omitido: '4 h: ...' })).toBe(true);
    expect(cerrada({ error: 'boom' })).toBe(false);
    expect(cerrada(undefined)).toBe(false);
    const pub = { instagram: { omitido: 'regla de 4 h' }, facebook: { id: 'f' }, tiktok: { publish_id: 'x' } };
    expect(redesPendientes(POST, pub, { date: '2026-12-13', time: '08:00' }, ms('2026-12-13', '08:00'))).toEqual([]);
  });
  it('pasadas las 48 h, una pieza futura o una que no va a esa red no cuentan', () => {
    expect(redesPendientes(POST, {}, { date: '2026-12-14', time: '13:00' }, ms('2026-12-14', '13:00'))).toEqual([]);
    expect(redesPendientes({ ...POST, date: '2026-12-13' }, {}, { date: '2026-12-12', time: '20:00' }, ms('2026-12-12', '20:00'))).toEqual([]);
    expect(redesPendientes({ ...POST, tiktok: undefined }, { instagram: SALIO, facebook: SALIO }, { date: '2026-12-13', time: '08:00' }, ms('2026-12-13', '08:00'))).toEqual([]);
    expect(redesPendientes({ ...POST, facebook: { skip: true } }, { instagram: SALIO, tiktok: SALIO }, { date: '2026-12-13', time: '08:00' }, ms('2026-12-13', '08:00'))).toEqual([]);
  });
  it('la ventana normal es la misma que isDue de publish.mjs', () => {
    for (const fecha of ['2026-12-11', '2026-12-12', '2026-12-13']) {
      for (const hora of ['00:00', '12:19', '12:20', '12:30', '18:29', '18:30', '18:31', '22:00', '23:59']) {
        const now = { date: fecha, time: hora };
        expect(enVentanaNormal(POST, now)).toBe(isDue(POST, undefined, now));
      }
    }
  });
  it('el turno en curso es el último de la cadencia que ya empezó', () => {
    expect(turnoActual('2026-12-12', '07:30')).toBeNull();
    expect(turnoActual('2026-12-12', '07:55')).toBe('2026-12-12T08:00');
    expect(turnoActual('2026-12-12', '18:44')).toBe('2026-12-12T18:30');
    expect(turnoActual('2026-12-12', '22:23')).toBe('2026-12-12T22:00');
  });
});

describe('reintento: falla en un turno, sale en el siguiente', () => {
  const piezas = () => ({ '2026-12-12': { post: POST, pub: { facebook: SALIO, tiktok: { publish_id: 'v3_1' } } } });

  it('falla IG en el turno 1 (12:30, sin registro) → el turno 2 que ya no está en la ventana la publica', () => {
    const { dirs } = repo(piezas());
    const turno1 = planDelReintento({ ...ahora('2026-12-12', '18:44'), dirs, validar: valida });
    expect(turno1).toMatchObject({ accion: 'original', stem: '2026-12-12', red: 'instagram', turno: '2026-12-12T18:30' });
    // Sale: publish.mjs la anota en el registro y el turno queda marcado.
    writeFileSync(join(dirs.publicado, '2026-12-12.json'), JSON.stringify({ facebook: SALIO, tiktok: { publish_id: 'v3_1' }, instagram: SALIO }));
    anotarReintento({ turno: turno1.turno, stem: '2026-12-12', red: 'instagram', salio: true, modo: 'original', hoy: '2026-12-12' }, dirs.estado);
    expect(pendientes({ ...ahora('2026-12-12', '20:44'), dirs })).toEqual([]);
    expect(planDelReintento({ ...ahora('2026-12-12', '20:44'), dirs, validar: valida }).accion).toBe('nada');
  });

  it('un turno hace un solo reintento: el respaldo y el Worker del mismo turno no lo repiten', () => {
    const { dirs } = repo(piezas());
    const a = planDelReintento({ ...ahora('2026-12-12', '18:40'), dirs, validar: valida });
    anotarReintento({ turno: a.turno, stem: a.stem, red: a.red, salio: false, modo: 'original', hoy: '2026-12-12' }, dirs.estado);
    expect(planDelReintento({ ...ahora('2026-12-12', '18:53'), dirs, validar: valida })).toMatchObject({ accion: 'nada', motivo: expect.stringMatching(/ya tuvo/) });
  });

  it('falla dos veces → sigue pendiente en los turnos siguientes (no se pierde)', () => {
    const { dirs } = repo(piezas());
    for (const [hora, turno] of [['18:44', '2026-12-12T18:30'], ['20:44', '2026-12-12T20:30']] as [string, string][]) {
      const p = planDelReintento({ ...ahora('2026-12-12', hora), dirs, validar: valida });
      expect(p).toMatchObject({ accion: 'original', turno });
      anotarReintento({ turno: p.turno, stem: p.stem, red: p.red, salio: false, modo: 'original', hoy: '2026-12-12' }, dirs.estado);
    }
    const tercero = planDelReintento({ ...ahora('2026-12-12', '22:20'), dirs, validar: valida });
    expect(tercero).toMatchObject({ accion: 'original', stem: '2026-12-12', red: 'instagram', intentos: 2 });
    // Al día siguiente, todavía dentro de las 48 h, sigue en la fila.
    anotarReintento({ turno: tercero.turno, stem: '2026-12-12', red: 'instagram', salio: false, modo: 'original', hoy: '2026-12-12' }, dirs.estado);
    expect(planDelReintento({ ...ahora('2026-12-13', '12:40'), dirs, validar: valida })).toMatchObject({ accion: 'original', stem: '2026-12-12', red: 'instagram' });
  });

  it('la más vieja primero; la que agotó sus intentos pasa al final para no tapar a las demás', () => {
    const { dirs } = repo({
      '2026-12-11': { post: { ...POST, date: '2026-12-11' }, pub: { facebook: SALIO, tiktok: SALIO } },
      '2026-12-12': { post: POST, pub: { facebook: SALIO, tiktok: SALIO } },
    });
    const ahoraTarde = ahora('2026-12-12', '20:44');
    expect(pendientes({ ...ahoraTarde, dirs }).map((p: { stem: string }) => p.stem)).toEqual(['2026-12-11', '2026-12-12']);
    for (let i = 0; i < 3; i++) anotarReintento({ turno: `2026-12-12T0${i}:00`, stem: '2026-12-11', red: 'instagram', salio: false, modo: 'original', hoy: '2026-12-12' }, dirs.estado);
    expect(pendientes({ ...ahoraTarde, dirs }).map((p: { stem: string }) => p.stem)).toEqual(['2026-12-12', '2026-12-11']);
  });

  it('una pieza podada (medios borrados) no se reintenta', () => {
    const { dirs } = repo(piezas());
    writeFileSync(dirs.podado, JSON.stringify({ '2026-12-12': '2026-12-12' }));
    expect(pendientes({ ...ahora('2026-12-12', '20:44'), dirs })).toEqual([]);
  });
});

describe('reintento: la pieza ya no vale → reserva en ese turno extra', () => {
  const reserva = { id: 'museos-lluvia', link: 'https://www.chehagamos.com/lugares', publishAt: '08:00', date: 'x', instagram: { format: 'reel' }, tiktok: { format: 'video' } };
  const armar = () => {
    const r = repo({ '2026-12-12': { post: POST, pub: { facebook: SALIO, tiktok: { publish_id: 'v3_1' } } } });
    writeFileSync(join(r.dirs.reserva, 'museos-lluvia.json'), JSON.stringify(reserva));
    return r;
  };

  it('vencida o fuera de calendario: la acción es "reserva", con los problemas a la vista', () => {
    const { dirs } = armar();
    const plan = planDelReintento({ ...ahora('2026-12-12', '20:44'), dirs, validar: nadaValido });
    expect(plan).toMatchObject({ accion: 'reserva', stem: '2026-12-12', red: 'instagram', problemas: ['evento vencido'] });
  });

  it('arma la reserva en un archivo libre, solo para la red que faltaba, cierra la original y marca el turno', () => {
    const { dirs } = armar();
    const now = { date: '2026-12-12', time: '20:44' };
    const plan = planDelReintento({ now, ahoraMs: ms('2026-12-12', '20:44'), dirs, validar: nadaValido });
    const nuevo = prepararReserva(plan, { now, dirs, sirve: () => true, validar: valida, contexto: () => ({}), log: () => {} });
    expect(nuevo).toBe('2026-12-12-2');
    const pieza = JSON.parse(readFileSync(join(dirs.cola, '2026-12-12-2.json'), 'utf8'));
    expect(pieza).toMatchObject({ date: '2026-12-12', publishAt: '20:30', reemplazo: { reserva: 'museos-lluvia' } });
    const reg = JSON.parse(readFileSync(join(dirs.publicado, '2026-12-12-2.json'), 'utf8'));
    expect(Object.keys(reg).sort()).toEqual(['facebook', 'threads', 'tiktok', 'x', 'youtube']);
    expect(reg.instagram).toBeUndefined();
    expect(reg.facebook.omitido).toMatch(/solo en instagram/);
    const original = JSON.parse(readFileSync(join(dirs.publicado, '2026-12-12.json'), 'utf8'));
    expect(original.instagram.omitido).toMatch(/museos-lluvia/);
    expect(original.facebook).toMatchObject({ id: '1' });
    expect(JSON.parse(readFileSync(dirs.usadas, 'utf8'))).toEqual([{ id: 'museos-lluvia', dia: '2026-12-12', stem: '2026-12-12-2' }]);
    // El turno ya reintentó y la original dejó de estar pendiente.
    expect(planDelReintento({ now, ahoraMs: ms('2026-12-12', '20:44'), dirs, validar: nadaValido }).accion).toBe('nada');
    expect(pendientes({ now, ahoraMs: ms('2026-12-12', '20:44'), dirs })).toEqual([]);
  });

  it('sin archivo libre en la cola o sin reserva que valide, la pieza sigue pendiente (no se pierde)', () => {
    const { dirs } = armar();
    const now = { date: '2026-12-12', time: '20:44' };
    const plan = planDelReintento({ now, ahoraMs: ms('2026-12-12', '20:44'), dirs, validar: nadaValido });
    expect(prepararReserva(plan, { now, dirs, validar: nadaValido, contexto: () => ({}), log: () => {} })).toBeNull();
    expect(existsSync(join(dirs.cola, '2026-12-12-2.json'))).toBe(false);
    for (const s of ['-2', '-5', '-9']) writeFileSync(join(dirs.cola, `2026-12-12${s}.json`), '{}');
    expect(prepararReserva(plan, { now, dirs, sirve: () => true, validar: valida, contexto: () => ({}), log: () => {} })).toBeNull();
    expect(pendientes({ now, ahoraMs: ms('2026-12-12', '20:44'), dirs }).map((p: { stem: string }) => p.stem)).toEqual(['2026-12-12']);
  });
});

describe('reintento de YouTube y Threads (12/12/2026)', () => {
  const ya = { instagram: SALIO, facebook: SALIO, tiktok: { publish_id: 'v3_1' } };
  const tarde = { date: '2026-12-12', time: '20:44' };
  const piezas = (pub: unknown = ya, post: unknown = POST_COMPLETA) => ({ '2026-12-12': { post, pub } });

  it('si YouTube falló (sin registro) y ya pasaron las 6 h, el turno siguiente lo reintenta; sin credenciales no se ofrece', () => {
    const { dirs } = repo(piezas());
    expect(pendientes({ ...ahora('2026-12-12', '20:44'), dirs, redes: TODAS }).map((p: { red: string }) => p.red)).toEqual(['youtube', 'threads']);
    expect(pendientes({ ...ahora('2026-12-12', '20:44'), dirs })).toEqual([]);
    expect(planDelReintento({ ...ahora('2026-12-12', '20:44'), dirs, validar: valida, redes: TODAS })).toMatchObject({ accion: 'original', red: 'youtube', stem: '2026-12-12' });
    // Dentro de las 6 h lo sigue cubriendo el bucle normal de publish.mjs.
    expect(redesPendientes(POST_COMPLETA, ya, { date: '2026-12-12', time: '15:00' }, ms('2026-12-12', '15:00'), 48, TODAS)).toEqual(['threads']);
  });

  it('lo que ya salió no se duplica: con id en YouTube y en Threads no queda nada pendiente', () => {
    const { dirs } = repo(piezas({ ...ya, youtube: { id: 'yt1', url: 'u' }, threads: { id: 'th1' } }));
    expect(pendientes({ ...ahora('2026-12-13', '08:00'), dirs, redes: TODAS })).toEqual([]);
    expect(planDelReintento({ ...ahora('2026-12-13', '08:00'), dirs, validar: valida, redes: TODAS }).accion).toBe('nada');
  });

  it('el "se quedó sin YouTube" de publish.mjs no cierra la red; un omitido a propósito (regla de 4 h, Threads repetido) sí', () => {
    const perdido = { omitido: 'se quedó sin YouTube: venció su ventana (6 h desde las 12:30, nunca de otro día) sin subir', recuperable: true };
    expect(cerrada(perdido)).toBe(false);
    expect(cerrada({ omitido: 'se quedó sin YouTube: venció su ventana' })).toBe(false); // anotado antes de la marca
    expect(cerrada({ omitido: '4 h: el evento empieza en menos de 4 h' })).toBe(true);
    const { dirs } = repo(piezas({ ...ya, youtube: perdido, threads: { omitido: '4 h: ...' } }));
    expect(pendientes({ ...ahora('2026-12-13', '08:00'), dirs, redes: TODAS }).map((p: { red: string }) => p.red)).toEqual(['youtube']);
    const cerradas = repo(piezas({ ...ya, youtube: { omitido: 'sin video del día' }, threads: { omitido: 'repetido' } }));
    expect(pendientes({ ...ahora('2026-12-13', '08:00'), dirs: cerradas.dirs, redes: TODAS })).toEqual([]);
  });

  it('una pieza sin video no va a YouTube y una sin link no va a Threads', () => {
    const solaFoto = { ...POST_COMPLETA, instagram: { format: 'carousel' }, tiktok: undefined, link: undefined };
    expect(redesPendientes(solaFoto, { instagram: SALIO, facebook: SALIO }, tarde, ms('2026-12-12', '20:44'), 48, TODAS)).toEqual([]);
  });

  it('Threads tiene su ventana de 1 h (la misma de publish.mjs): pasada esa hora, el reintento lo toma', () => {
    expect(THREADS_VENTANA_MIN).toBe(THREADS_TARDE_MIN);
    expect(enVentanaNormal(POST_COMPLETA, { date: '2026-12-12', time: '13:30' }, 'threads')).toBe(true);
    expect(enVentanaNormal(POST_COMPLETA, { date: '2026-12-12', time: '13:31' }, 'threads')).toBe(false);
    expect(enVentanaNormal(POST_COMPLETA, { date: '2026-12-12', time: '13:31' }, 'youtube')).toBe(true);
  });

  it('vencida: la reserva sale solo en YouTube (o Threads), y la original queda cerrada en esa red', () => {
    const { dirs } = repo(piezas());
    writeFileSync(join(dirs.reserva, 'museos-lluvia.json'), JSON.stringify({ id: 'museos-lluvia', link: 'https://www.chehagamos.com/lugares', publishAt: '08:00', date: 'x', instagram: { format: 'reel' }, tiktok: { format: 'video' } }));
    const now = tarde;
    const plan = planDelReintento({ now, ahoraMs: ms('2026-12-12', '20:44'), dirs, validar: nadaValido, redes: TODAS });
    expect(plan).toMatchObject({ accion: 'reserva', red: 'youtube', problemas: ['evento vencido'] });
    expect(prepararReserva(plan, { now, dirs, sirve: () => true, validar: valida, contexto: () => ({}), log: () => {} })).toBe('2026-12-12-2');
    const reg = JSON.parse(readFileSync(join(dirs.publicado, '2026-12-12-2.json'), 'utf8'));
    expect(reg.youtube).toBeUndefined();
    expect(reg.threads.omitido).toMatch(/solo en youtube/);
    expect(JSON.parse(readFileSync(join(dirs.publicado, '2026-12-12.json'), 'utf8')).youtube.omitido).toMatch(/museos-lluvia/);
    expect(pendientes({ now, ahoraMs: ms('2026-12-12', '20:44'), dirs, redes: TODAS }).map((p: { red: string }) => p.red)).toEqual(['threads']);
  });

  it('un turno = un solo reintento; una falla sigue en la fila hasta las 48 h', () => {
    const { dirs } = repo(piezas());
    const a = planDelReintento({ ...ahora('2026-12-12', '20:44'), dirs, validar: valida, redes: TODAS });
    anotarReintento({ turno: a.turno, stem: a.stem, red: a.red, salio: false, modo: 'original', hoy: '2026-12-12' }, dirs.estado);
    expect(planDelReintento({ ...ahora('2026-12-12', '20:55'), dirs, validar: valida, redes: TODAS }).accion).toBe('nada');
    expect(pendientes({ ...ahora('2026-12-13', '12:40'), dirs, redes: TODAS })[0]).toMatchObject({ red: 'youtube', intentos: 1 });
    expect(pendientes({ ...ahora('2026-12-14', '12:40'), dirs, redes: TODAS })).toEqual([]);
  });

  it('YouTube en reintento respeta cuota, video y auditoría; sin esas trabas sube como atrasada', () => {
    const post = POST_COMPLETA;
    const otroDia = { date: '2026-12-13', time: '08:00' };
    const sin = (extra: object) => decidirYoutube(post, {}, otroDia, { reintento: true, ...extra });
    expect(sin({})).toMatchObject({ sube: true, atrasada: true });
    expect(sin({ quedanHoy: 0 })).toMatchObject({ sube: false });
    expect(sin({ hayVideo: false })).toMatchObject({ sube: false, falla: true });
    expect(sin({ esperandoAuditoria: true })).toMatchObject({ sube: false });
    expect(decidirYoutube(post, { youtube: { id: 'yt' } }, otroDia, { reintento: true })).toBeNull();
    expect(decidirYoutube(post, {}, otroDia)).toBeNull(); // sin reintento, de otro día no sube
  });

  it('redesListas: YouTube y Threads solo con credenciales (y YouTube no con la auditoría pendiente)', () => {
    expect(redesListas({})).toEqual(REDES_BASE);
    expect(redesListas({ YT_CLIENT_ID: 'a', YT_CLIENT_SECRET: 'b', YT_REFRESH_TOKEN: 'c', THREADS_ACCESS_TOKEN: 'd' })).toEqual(TODAS);
    expect(redesListas({ YT_LISTO: 'true', THREADS_LISTO: 'false' })).toEqual([...REDES_BASE, 'youtube']);
    expect(redesListas({ YT_LISTO: 'true' }, { ytBloqueado: true })).toEqual(REDES_BASE);
  });
});

describe('RED-14: reintento de un reel sin voz', () => {
  it('si el video quedó mudo y la pieza pide voz, la pieza ya no vale (va una reserva)', () => {
    const root = mkdtempSync(join(tmpdir(), 'sinvoz-'));
    writeFileSync(join(root, 'x.calidad.json'), JSON.stringify({ voz: null }));
    writeFileSync(join(root, 'y.calidad.json'), JSON.stringify({ voz: 'Elena' }));
    const o = { now: { date: '2026-12-13', time: '12:00' }, turno: '2026-12-13T12:30', validar: () => [], dirs: { videos: root } };
    expect(problemasDeReintento({ voz: { texto: 'hola' } }, 'x', o).join()).toMatch(/sin voz/);
    expect(problemasDeReintento({ voz: { texto: 'hola' } }, 'y', o)).toEqual([]);
    expect(problemasDeReintento({}, 'x', o)).toEqual([]);
    expect(problemasDeReintento({ voz: { texto: 'hola' } }, 'sin-sello', o)).toEqual([]);
    rmSync(root, { recursive: true, force: true });
  });

  it('en pausa nada escribe en Instagram por la API; leer sí (dueño, 28/12/2026)', () => {
    for (const m of ['POST', 'delete']) expect(() => frenoEscrituraIg(m, true)).toThrow(/en pausa/);
    expect(() => frenoEscrituraIg(undefined, true)).not.toThrow();
    expect(() => frenoEscrituraIg('POST', false)).not.toThrow();
  });

  it('la pausa de Instagram saca solo a Instagram (dueño, 24/12/2026)', () => {
    expect(sinPausadas(TODAS, true)).toEqual(['facebook', 'tiktok', 'youtube', 'threads']);
    expect(sinPausadas(TODAS, false)).toEqual(TODAS);
    expect(igPausado('content/social/no-existe')).toBe(false);
    const pub = { instagram: { omitido: 'Instagram en pausa', at: '2026-12-24T15:30:00Z' } };
    expect(cerrada(pub.instagram)).toBe(true); // al volver no sale de golpe
  });
});
