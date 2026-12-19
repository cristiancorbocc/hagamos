// Auditoría 09/12/2026 (RED-17): publish.mjs validaba en cada turno TODAS las piezas del día, también las que ya habían
// salido en todas sus redes. Si un curador o el importador sacaba un evento de la agenda a media tarde, la pieza de las
// 12:30 ya publicada ponía en rojo cada turno siguiente ("no pasa el control") y le llegaba una falsa alarma al dueño.
// Lo que ya salió no se vuelve a validar; lo pendiente sigue con el control completo.
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { controlDelTurno, quedaPorSalir } from '../../scripts/social/publish.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { validatePost } from '../../scripts/social/validate.mjs';

const HOY = '2026-12-11';
const ev = { id: 'cur-recital-x', title: 'Recital X', days: [HOY], schedule: 'Viernes 11, 21 h' };
const pieza = {
  date: HOY,
  publishAt: '12:30',
  pillar: 'Agenda',
  link: 'https://www.chehagamos.com/agenda/cur-recital-x',
  sources: ['content/curated-events.json#cur-recital-x'],
  voz: { bloques: ['¡Viernes de recital!'] },
  instagram: { format: 'reel', caption: 'El viernes, recital. Todo en chehagamos.com' },
  tiktok: { format: 'video', title: 'Recital del viernes', caption: 'El viernes, recital. Todo en chehagamos.com' },
};
// Lo que deja publish.mjs cuando la pieza salió en todas sus redes (historias y Threads incluidos).
const todo = {
  instagram: { id: '1' },
  stories: { ids: ['2'] },
  tiktok: { publish_id: 'v_inbox_url~3' },
  facebook: { id: '4' },
  threads: { id: '5' },
  youtube: { id: 'y6' },
};
const omitido = { omitido: '4 h: "cur-recital-x" no está en la agenda (¿vencido?)', at: `${HOY}T15:25:00.000Z` };
const a = (time: string, date = HOY) => ({ date, time });
// La agenda del turno, sin el evento (lo sacó el curador) o con él. `hoy` para validate.mjs; el reloj, para la versión
// que todavía lo toma de la hora del sistema.
const sinEvento = { agenda: [], hoy: HOY };
const conEvento = { agenda: [ev], hoy: HOY };
const AGENDA = /no está en la agenda/;
const sinClaves = <T extends object>(o: T, ...claves: string[]) => Object.fromEntries(Object.entries(o).filter(([k]) => !claves.includes(k)));

describe('lo que ya salió no vuelve a pasar el control en cada turno (RED-17)', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    // 15:20 de Buenos Aires: arranca el turno de las 15:30 y la pieza de las 12:30 ya salió.
    vi.setSystemTime(new Date(`${HOY}T18:20:00Z`));
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('el caso: la pieza cita un evento que el curador sacó de la agenda a media tarde', () => {
    expect(validatePost(pieza, sinEvento).join('\n')).toMatch(AGENDA);
    expect(validatePost(pieza, conEvento).join('\n')).not.toMatch(AGENDA);
  });

  it('una pieza publicada en todas sus redes no frena la corrida aunque su evento ya no esté', () => {
    expect(controlDelTurno(pieza, todo, a('15:20'), sinEvento)).toEqual([]);
    // Alcanza con las cuatro redes del turno: Threads (ventana de 1 h y control propio) y las historias no cuentan.
    expect(controlDelTurno(pieza, sinClaves(todo, 'threads', 'stories'), a('15:20'), sinEvento)).toEqual([]);
    // Lo que publish.mjs dio por omitido (regla de 4 h) tampoco se reintenta: nada que frenar.
    expect(controlDelTurno(pieza, { instagram: omitido, tiktok: omitido, facebook: omitido, youtube: omitido }, a('15:20'), sinEvento)).toEqual([]);
  });

  it('una pendiente sí: la que no salió todavía y la que salió solo en algunas redes', () => {
    // Por salir: antes de su hora y en su turno.
    expect(controlDelTurno(pieza, {}, a('08:00'), sinEvento).join('\n')).toMatch(AGENDA);
    expect(controlDelTurno(pieza, {}, a('12:22'), sinEvento).join('\n')).toMatch(AGENDA);
    // A medio salir: Instagram sí, el resto no; o todo menos YouTube.
    expect(controlDelTurno(pieza, { instagram: { id: '1' } }, a('12:40'), sinEvento).join('\n')).toMatch(AGENDA);
    expect(controlDelTurno(pieza, sinClaves(todo, 'youtube'), a('15:20'), sinEvento).join('\n')).toMatch(AGENDA);
    // Con el evento en la agenda, la misma pieza pendiente pasa la parte de la agenda.
    expect(controlDelTurno(pieza, {}, a('12:22'), conEvento).join('\n')).not.toMatch(AGENDA);
  });

  it('quedaPorSalir: Instagram, TikTok, Facebook y YouTube, cada una hasta 6 h después de su hora', () => {
    expect(quedaPorSalir(pieza, {}, a('09:00'))).toBe(true);
    expect(quedaPorSalir(pieza, todo, a('12:35'))).toBe(false);
    const soloInstagram = { instagram: { id: '1' } };
    // 6 h después de las 12:30, isDue todavía reintenta lo que falta; un minuto más tarde ninguna red lo retoma.
    expect(quedaPorSalir(pieza, soloInstagram, a('18:30'))).toBe(true);
    expect(quedaPorSalir(pieza, soloInstagram, a('18:31'))).toBe(false);
    // Solo cuentan las redes que le tocan: sin bloque de TikTok, TikTok no; con youtube.skip, YouTube no.
    const sinTiktok = sinClaves(pieza, 'tiktok');
    expect(quedaPorSalir(sinTiktok, sinClaves(todo, 'tiktok'), a('12:40'))).toBe(false);
    expect(quedaPorSalir(pieza, sinClaves(todo, 'tiktok'), a('12:40'))).toBe(true);
    expect(quedaPorSalir({ ...pieza, youtube: { skip: true } }, sinClaves(todo, 'youtube'), a('12:40'))).toBe(false);
    // Threads y X no cuentan (X sin claves nunca deja registro).
    expect(quedaPorSalir(pieza, sinClaves(todo, 'threads'), a('12:40'))).toBe(false);
    // Otro día: la de mañana está por salir; la de ayer, no.
    expect(quedaPorSalir({ ...pieza, date: '2026-12-12' }, {}, a('23:00'))).toBe(true);
    expect(quedaPorSalir({ ...pieza, date: '2026-12-10' }, {}, a('09:00'))).toBe(false);
    // Mal armada: cuenta como pendiente y el control completo dice qué le falta.
    expect(quedaPorSalir({ ...pieza, publishAt: undefined }, todo, a('15:20'))).toBe(true);
    expect(quedaPorSalir({ ...pieza, date: '11/12' }, todo, a('15:20'))).toBe(true);
  });

  it('el bucle de publish.mjs pasa cada pieza por este control (no por validatePost directo)', () => {
    const src = readFileSync('scripts/social/publish.mjs', 'utf8');
    expect(src).toMatch(/const problems = controlDelTurno\(queued, published, now(, \{ stem \})?\);/);
    expect(src).not.toMatch(/problems = validatePost\(queued\)/);
  });
});
