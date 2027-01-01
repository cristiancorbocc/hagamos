// Dueño, 07/12/2026: "Cuando algo está mal planificado, hay que reemplazarlo con otro contenido. Siempre hay que
// mantener la hora de publicación."
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { FECHA_PATHS } from '../events/fechas';
import { LANDINGS, LANDING_ALIASES } from '../events/landings';
import { matchRoute } from '../router';
// @ts-expect-error módulo JS de scripts sin tipos
import { elegirReserva, motivoReemplazo, piezaDeReserva, reemplazarDia, reservasDisponibles, turnosVacios } from '../../scripts/social/reemplazo.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { idsDeAgenda, validatePost } from '../../scripts/social/validate.mjs';

const agenda = [{ id: 'show', title: 'Show', days: ['2026-12-10'], schedule: 'Jueves 10, 20 h' }];
const original = { date: '2026-12-10', publishAt: '20:30', link: 'https://www.chehagamos.com/agenda/show', sources: ['content/events.json#show'], voz: { bloques: ['¡¿Jueves y en vivo?! Tres shows.'] } };

describe('reemplazo en el mismo horario', () => {
  it('detecta la pieza que no llega a la regla de 4 h a la hora de su turno', () => {
    expect(motivoReemplazo(original, agenda)).toMatch(/empieza en -30 min/);
    expect(motivoReemplazo({ ...original, publishAt: '15:30' }, agenda)).toBeNull();
  });

  it('la reserva sale en la misma fecha y hora, y no se repite antes de 45 días', () => {
    const r = { id: 'museos-lluvia', link: 'https://www.chehagamos.com/lugares', publishAt: '08:00', date: 'x' };
    const p = piezaDeReserva(r, original);
    expect(p).toMatchObject({ date: '2026-12-10', publishAt: '20:30', reemplazo: { reserva: 'museos-lluvia' } });
    expect(p.id).toBeUndefined();
    const reservas = [{ id: 'a' }, { id: 'b' }];
    expect(reservasDisponibles(reservas, [{ id: 'a', dia: '2026-12-01' }], '2026-12-10').map((x: { id: string }) => x.id)).toEqual(['b']);
    expect(reservasDisponibles(reservas, [{ id: 'a', dia: '2026-10-01' }], '2026-12-10').map((x: { id: string }) => x.id)).toEqual(['b', 'a']);
  });

  it('elige la primera reserva que valida para ese turno; si ninguna valida, null', () => {
    const reservas = [{ id: 'a' }, { id: 'b' }];
    const validar = (p: { reemplazo: { reserva: string } }) => (p.reemplazo.reserva === 'a' ? ['repite formato'] : []);
    expect(elegirReserva(original, '2026-12-10-8', { reservas, usadas: [], validar }).reserva.id).toBe('b');
    expect(elegirReserva(original, '2026-12-10-8', { reservas, usadas: [], validar: () => ['x'] })).toBeNull();
  });
  it('un turno sin pieza recibe reserva desde 30 min antes y hasta 6 h después (dueño: ningún turno vacío)', () => {
    const todos = ['2026-12-08-3', '2026-12-08-5', '2026-12-08', '2026-12-08-6', '2026-12-08-2', '2026-12-08-7', '2026-12-08-8', '2026-12-08-4'];
    expect(turnosVacios('2026-12-08', todos, '12:00')).toEqual([]);
    expect(turnosVacios('2026-12-08', [], '07:29')).toEqual([]);
    expect(turnosVacios('2026-12-08', [], '07:30')).toEqual([{ hora: '08:00', stem: '2026-12-08-3' }]);
    expect(turnosVacios('2026-12-08', ['2026-12-08-3'], '10:15').map((x: { hora: string }) => x.hora)).toEqual(['10:30']);
    expect(turnosVacios('2026-12-08', [], '14:30').map((x: { hora: string }) => x.hora)).toEqual(['10:30', '12:30']);
  });
  it('desde el 10/12/2026 no pide reserva para las 10:30 ni las 17:30 (6 turnos por día; dueño, 09/12)', () => {
    expect(turnosVacios('2026-12-10', ['2026-12-10-3'], '10:15')).toEqual([]);
    expect(turnosVacios('2026-12-10', ['2026-12-10-3', '2026-12-10', '2026-12-10-6'], '17:15')).toEqual([]);
    expect(turnosVacios('2026-12-10', [], '12:10').map((x: { hora: string }) => x.hora)).toEqual(['08:00', '12:30']);
    // Del 14/12 al 31/12/2026 vuelven los 6 por día (dueño, 13/12 tarde): 12:30 y 20:30 también piden reserva.
    expect(turnosVacios('2026-12-14', ['2026-12-14-3'], '12:10').map((x: { hora: string }) => x.hora)).toEqual(['12:30']);
    // En enero de 2027 siguen los 6 (dueño, 29/12/2026).
    expect(turnosVacios('2027-01-04', ['2027-01-04-3'], '12:10').map((x: { hora: string }) => x.hora)).toEqual(['12:30']);
    // Desde el 01/02/2027, 4 por día (08:00, 15:30, 18:30 y 22:00): ni 12:30 ni 20:30.
    expect(turnosVacios('2027-02-04', ['2027-02-04-3'], '12:10')).toEqual([]);
    expect(turnosVacios('2027-02-04', ['2027-02-04-3', '2027-02-04-6'], '20:15')).toEqual([{ hora: '18:30', stem: '2027-02-04-7' }]);
  });
});

// Auditoría 09/12/2026 (CUR-01, ING-01, AUT-07, RED-17): si el Quality Gate saca de la agenda un evento que cita una
// pieza por salir, no se rompe el check de todo el repo (cola.test.ts): validate.mjs la frena y reemplazo.mjs la cambia
// por una reserva en el mismo horario.
describe('pieza pendiente que cita un evento que ya no está en la agenda', () => {
  const ev = { id: 'cur-recital-x', title: 'Recital X', days: ['2026-12-11'], schedule: 'Viernes 11, 21 h' };
  const pieza = {
    date: '2026-12-11',
    publishAt: '12:30',
    pillar: 'Agenda',
    link: 'https://www.chehagamos.com/agenda/cur-recital-x',
    sources: ['content/curated-events.json#cur-recital-x'],
    voz: { bloques: ['¡Viernes de recital!'] },
    instagram: { format: 'reel', caption: 'El viernes, recital. Todo en chehagamos.com' },
  };
  const AGENDA = /ya no está en la agenda|regla de 4 h|solo web/;

  it('reconoce el evento en sources, link, textos y threads.evento, y nunca una página de lista', () => {
    expect(idsDeAgenda(pieza)).toEqual(['cur-recital-x']);
    expect(idsDeAgenda({ link: 'https://www.chehagamos.com/agenda/tba-kjfp2c?utm_source=instagram' })).toEqual(['tba-kjfp2c']);
    expect(idsDeAgenda({ tiktok: { caption: 'Más en https://www.chehagamos.com/agenda/pl-4mrbpo.' } })).toEqual(['pl-4mrbpo']);
    expect(idsDeAgenda({ threads: { evento: ['ct-abc12'] } })).toEqual(['ct-abc12']);
    for (const id of ['cur-viva-frida-malba-2026', 'tba-kjfp2c', 'ct-abc12', 'pl-4mrbpo']) {
      expect(matchRoute(`/agenda/${id}`)).toEqual({ name: 'event', id });
      expect(idsDeAgenda({ link: `https://www.chehagamos.com/agenda/${id}` }), id).toEqual([id]);
    }
    const listas = [...LANDINGS.map((l) => l.path), ...FECHA_PATHS, ...Object.values(LANDING_ALIASES), '/agenda', '/agenda/diciembre-2026', '/agenda/categoria/teatro', '/agenda/zona/norte'];
    for (const path of listas) {
      expect(matchRoute(path).name, path).not.toBe('event');
      expect(idsDeAgenda({ link: `https://www.chehagamos.com${path}` }), path).toEqual([]);
    }
  });

  it('validate.mjs la frena una sola vez; la forma (cola.test.ts) no depende de la agenda', () => {
    const sinEvento: string[] = validatePost(pieza, { agenda: [], hoy: '2026-12-10' });
    expect(sinEvento.filter((x) => AGENDA.test(x))).toEqual([expect.stringMatching(/^agenda: "cur-recital-x" ya no está en la agenda .*reemplazo\.mjs/)]);
    expect(validatePost(pieza, { agenda: [ev], hoy: '2026-12-10' }).join('\n')).not.toMatch(AGENDA);
    expect(validatePost(pieza, { sinAgenda: true, hoy: '2026-12-10' }).join('\n')).not.toMatch(AGENDA);
    // Lo que ya salió (un día pasado) no se juzga contra la agenda de hoy.
    expect(validatePost(pieza, { agenda: [], hoy: '2026-12-12' }).join('\n')).not.toMatch(AGENDA);
  });

  it('reemplazo.mjs la detecta en su turno, también si el evento solo está en el link', () => {
    expect(motivoReemplazo(pieza, [])).toBe('"cur-recital-x" ya no está en la agenda');
    expect(motivoReemplazo({ ...pieza, sources: ['src/places/places.ts#x'] }, [])).toBe('"cur-recital-x" ya no está en la agenda');
    expect(motivoReemplazo(pieza, [ev])).toBeNull();
    // Una actividad que pasó a "solo web" (redes: false) tampoco sale: también va la reserva.
    expect(motivoReemplazo(pieza, [{ ...ev, redes: false }])).toMatch(/solo web/);
  });

  it('reemplazo.mjs la cambia por una reserva en el mismo horario, guarda la original y avisa si quedan menos de 4', () => {
    const base = mkdtempSync(join(tmpdir(), 'reemplazo-'));
    try {
      const dirs = { cola: join(base, 'cola'), publicado: join(base, 'publicado'), reemplazadas: join(base, 'reemplazadas'), reserva: join(base, 'reserva'), usadas: join(base, 'reserva', 'usadas.json') };
      for (const d of [dirs.cola, dirs.publicado, dirs.reserva]) mkdirSync(d, { recursive: true });
      const escribir = (f: string, x: unknown) => writeFileSync(f, JSON.stringify(x));
      const leer = (f: string) => JSON.parse(readFileSync(f, 'utf8'));
      escribir(join(dirs.cola, '2026-12-11.json'), pieza);
      // Otra del día que no cita la agenda y una que ya salió (aunque cite el evento): quedan como están.
      const deLugares = { ...pieza, publishAt: '18:30', link: 'https://www.chehagamos.com/lugares', sources: ['src/places/places.ts#x'] };
      escribir(join(dirs.cola, '2026-12-11-7.json'), deLugares);
      escribir(join(dirs.cola, '2026-12-11-3.json'), { ...pieza, publishAt: '08:00' });
      escribir(join(dirs.publicado, '2026-12-11-3.json'), { instagram: { id: '1' } });
      escribir(join(dirs.reserva, 'duelo-pizza.json'), { reserva: 'Duelo de pizzerías', link: 'https://www.chehagamos.com/lugares', voz: { bloques: ['¡Fugazzeta o muzza!'] } });
      escribir(join(dirs.reserva, 'museos-lluvia.json'), { reserva: 'Si llueve', link: 'https://www.chehagamos.com/lugares' });
      const opciones = (log: string[], prueba = false) => ({ dirs, prueba, agenda: [], hoy: '2026-12-10', validar: () => [], sirve: () => true, contexto: () => ({}), log: (m: string) => log.push(m) });

      // --prueba: informa sin escribir.
      expect(reemplazarDia('2026-12-11', opciones([], true)).hechos).toEqual(['2026-12-11']);
      expect(leer(join(dirs.cola, '2026-12-11.json'))).toEqual(pieza);
      expect(existsSync(dirs.usadas)).toBe(false);

      const log: string[] = [];
      expect(reemplazarDia('2026-12-11', opciones(log))).toEqual({ hechos: ['2026-12-11'], libres: 1 });
      expect(leer(join(dirs.cola, '2026-12-11.json'))).toMatchObject({ date: '2026-12-11', publishAt: '12:30', link: 'https://www.chehagamos.com/lugares', reemplazo: { de: '¡Viernes de recital!', reserva: 'duelo-pizza' } });
      expect(leer(join(dirs.reemplazadas, '2026-12-11.json'))).toMatchObject({ ...pieza, motivoReemplazo: '"cur-recital-x" ya no está en la agenda' });
      expect(leer(dirs.usadas)).toEqual([{ id: 'duelo-pizza', dia: '2026-12-11', stem: '2026-12-11' }]);
      expect(log.join('\n')).toContain('2026-12-11 (12:30): "cur-recital-x" ya no está en la agenda → reserva duelo-pizza');
      expect(log.join('\n')).toContain('::warning::quedan 1 reservas disponibles (mínimo 4)');
      expect(leer(join(dirs.cola, '2026-12-11-7.json'))).toEqual(deLugares);
      expect(leer(join(dirs.cola, '2026-12-11-3.json')).reemplazo).toBeUndefined();
      // La reserva ya puesta no se vuelve a cambiar.
      expect(reemplazarDia('2026-12-11', opciones([])).hechos).toEqual([]);
    } finally {
      rmSync(base, { recursive: true, force: true });
    }
  });
});
