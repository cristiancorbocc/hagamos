// Lo que falla, sale después (dueño, 12/12/2026): una red que no publicó vuelve a intentarse en los turnos siguientes
// (hasta 48 h), de a una pieza por turno; si la pieza ya no vale, la reemplaza una reserva.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
// @ts-expect-error módulo .mjs sin tipos
import { isDue } from '../../scripts/social/publish.mjs';
// @ts-expect-error módulo .mjs sin tipos
import { anotarReintento, cerrada, enVentanaNormal, pendientes, planDelReintento, redesPendientes, turnoActual } from '../../scripts/social/reintento.mjs';
// @ts-expect-error módulo .mjs sin tipos
import { prepararReserva } from '../../scripts/social/reintento-reserva.mjs';

const dirsCreados: string[] = [];
afterEach(() => {
  for (const d of dirsCreados.splice(0)) rmSync(d, { recursive: true, force: true });
});

const ms = (fecha: string, hora: string) => Date.parse(`${fecha}T${hora}:00-03:00`);
const POST = { date: '2026-12-12', publishAt: '12:30', instagram: { format: 'reel' }, tiktok: { format: 'video' }, link: 'https://www.chehagamos.com/lugares/x' };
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
    const nuevo = prepararReserva(plan, { now, dirs, validar: valida, contexto: () => ({}), log: () => {} });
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
    expect(prepararReserva(plan, { now, dirs, validar: valida, contexto: () => ({}), log: () => {} })).toBeNull();
    expect(pendientes({ now, ahoraMs: ms('2026-12-12', '20:44'), dirs }).map((p: { stem: string }) => p.stem)).toEqual(['2026-12-12']);
  });
});
