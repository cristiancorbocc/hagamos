// Planes repetidos (dueño, 09/12/2026; auditoría CUR-02): el sitio muestra una sola copia de cada plan, la que dura
// más, y la otra no tiene ficha. Las redes juzgan cada pieza contra esa misma agenda (leerAgenda), no contra los JSON
// crudos: una pieza que cita la copia oculta (o un id viejo del mismo plan, content/curaduria/alias-agenda.json) no sale
// y, en su turno, reemplazo.mjs la cambia por una reserva.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { AGENDA_REDIRECCIONES, CURRENT_EVENTS } from '../entry-server';
// @ts-expect-error módulo JS de scripts sin tipos
import { agendaDelSitio, copiaQueSeVe, leerAgenda } from '../../scripts/social/threads.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { motivoReemplazo, reemplazarDia } from '../../scripts/social/reemplazo.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { validatePost } from '../../scripts/social/validate.mjs';

type Agenda = Array<{ id: string }> & { ocultas: Record<string, string> };

const evento = (id: string, extra: Record<string, unknown> = {}) => ({
  id,
  title: 'Noche de jazz en la terraza',
  description: 'Jazz en vivo al aire libre.',
  category: 'Música',
  venue: 'Centro Cultural del Sur',
  address: 'Av. Caseros 1750',
  barrio: 'Barracas',
  lat: null,
  lng: null,
  free: null,
  start: '2026-12-11',
  end: '2026-12-11',
  days: ['2026-12-11'],
  schedule: 'Viernes 11, 21 h',
  sourceUrl: 'https://example.org/jazz',
  sourceName: 'Turismo BA',
  sourceLicense: 'CC BY 2.5 AR',
  fetchedAt: '2026-12-08',
  ...extra,
});
// La lectura semanal de la fuente abierta (solo el viernes) y la curada, que sigue el sábado y el domingo: se ve la curada.
const semanal = evento('tba-jazz');
const curada = evento('cur-jazz-terraza', { end: '2026-12-13', days: ['2026-12-11', '2026-12-12', '2026-12-13'], schedule: 'Viernes 11, sábado 12 y domingo 13, 21 h', sourceName: 'Centro Cultural del Sur' });
const agenda: Agenda = agendaDelSitio([semanal], [curada], '2026-12-10');

const pieza = (id: string) => ({
  date: '2026-12-11',
  publishAt: '12:30',
  pillar: 'Agenda',
  link: `https://www.chehagamos.com/agenda/${id}`,
  sources: [`content/events.json#${id}`],
  voz: { bloques: ['¡Viernes de jazz en la terraza!'] },
  instagram: { format: 'reel', caption: 'El viernes, jazz en la terraza. Todo en chehagamos.com' },
});
const AGENDA = /ya no está en la agenda|no tiene ficha propia|regla de 4 h|solo web/;
const MOTIVO = '"tba-jazz" no tiene ficha propia (el sitio lo redirige a "cur-jazz-terraza")';

describe('las redes usan la agenda que muestra el sitio', () => {
  it('la copia oculta no está; queda anotada con la copia que se ve', () => {
    expect(agenda.map((e) => e.id)).toEqual(['cur-jazz-terraza']);
    expect(agenda.ocultas).toEqual({ 'tba-jazz': 'cur-jazz-terraza' });
    expect(copiaQueSeVe('tba-jazz', agenda)).toBe('cur-jazz-terraza');
    expect(copiaQueSeVe('cur-jazz-terraza', agenda)).toBeNull();
    expect(copiaQueSeVe('constructor', agenda)).toBeNull();
    expect(copiaQueSeVe('tba-jazz', [semanal, curada])).toBeNull();
  });

  it('un id viejo del mismo plan (alias) cuenta como ausente y dice qué ficha linkear', () => {
    const conAlias: Agenda = agendaDelSitio([semanal], [curada], '2026-12-10', {
      'cur-jazz-2025': { destino: 'cur-jazz-terraza', desde: '2026-12-09', motivo: 'el mismo plan sigue como cur-jazz-terraza' },
    });
    expect(conAlias.ocultas).toEqual({ 'tba-jazz': 'cur-jazz-terraza', 'cur-jazz-2025': 'cur-jazz-terraza' });
    expect(motivoReemplazo(pieza('cur-jazz-2025'), conAlias)).toBe('"cur-jazz-2025" no tiene ficha propia (el sitio lo redirige a "cur-jazz-terraza")');
    expect(validatePost(pieza('cur-jazz-2025'), { agenda: conAlias, hoy: '2026-12-10' }).join('\n')).toContain('citá y linkeá /agenda/cur-jazz-terraza');
  });

  it('con los datos reales, leerAgenda da exactamente las fichas y las redirecciones que publica el build', () => {
    const real: Agenda = leerAgenda();
    expect(real.map((e) => e.id).sort()).toEqual(CURRENT_EVENTS.map((e) => e.id).sort());
    expect(real.ocultas).toEqual(AGENDA_REDIRECCIONES);
  });

  it('validate.mjs frena la pieza que cita la copia oculta y dice cuál linkear', () => {
    const problemas: string[] = validatePost(pieza('tba-jazz'), { agenda, hoy: '2026-12-10' }).filter((x: string) => AGENDA.test(x));
    expect(problemas).toEqual([
      expect.stringMatching(/^agenda: "tba-jazz" no tiene ficha propia \(copia repetida o id viejo; el sitio lo redirige a "cur-jazz-terraza"\): citá y linkeá \/agenda\/cur-jazz-terraza; si no, en su turno, reemplazo\.mjs/),
    ]);
    expect(validatePost(pieza('cur-jazz-terraza'), { agenda, hoy: '2026-12-10' }).join('\n')).not.toMatch(AGENDA);
    // Antes se leían los JSON crudos: con las dos copias, la oculta pasaba todos los controles.
    expect(validatePost(pieza('tba-jazz'), { agenda: [semanal, curada], hoy: '2026-12-10' }).join('\n')).not.toMatch(AGENDA);
  });

  it('reemplazo.mjs la detecta en su turno, aunque solo esté en el link o solo en las fuentes', () => {
    const motivo = MOTIVO;
    expect(motivoReemplazo(pieza('tba-jazz'), agenda)).toBe(motivo);
    expect(motivoReemplazo({ ...pieza('tba-jazz'), sources: ['src/places/places.ts#x'] }, agenda)).toBe(motivo);
    expect(motivoReemplazo({ ...pieza('cur-jazz-terraza'), sources: ['content/events.json#tba-jazz'] }, agenda)).toBe(motivo);
    expect(motivoReemplazo(pieza('cur-jazz-terraza'), agenda)).toBeNull();
  });

  it('en el turno, la pieza se cambia por una reserva en el mismo horario y la original guarda el motivo', () => {
    const base = mkdtempSync(join(tmpdir(), 'agenda-visible-'));
    try {
      const dirs = { cola: join(base, 'cola'), publicado: join(base, 'publicado'), reemplazadas: join(base, 'reemplazadas'), reserva: join(base, 'reserva'), usadas: join(base, 'reserva', 'usadas.json') };
      for (const d of [dirs.cola, dirs.publicado, dirs.reserva]) mkdirSync(d, { recursive: true });
      const escribir = (f: string, x: unknown) => writeFileSync(f, JSON.stringify(x));
      const leer = (f: string) => JSON.parse(readFileSync(f, 'utf8'));
      escribir(join(dirs.cola, '2026-12-11.json'), pieza('tba-jazz'));
      escribir(join(dirs.cola, '2026-12-11-6.json'), { ...pieza('cur-jazz-terraza'), publishAt: '15:30' });
      escribir(join(dirs.reserva, 'duelo-pizza.json'), { reserva: 'Duelo de pizzerías', link: 'https://www.chehagamos.com/lugares', voz: { bloques: ['¡Fugazzeta o muzza!'] } });
      const log: string[] = [];
      const { hechos } = reemplazarDia('2026-12-11', { dirs, agenda, hoy: '2026-12-10', validar: () => [], sirve: () => true, contexto: () => ({}), log: (m: string) => log.push(m) });
      expect(hechos).toEqual(['2026-12-11']);
      expect(leer(join(dirs.cola, '2026-12-11.json'))).toMatchObject({ date: '2026-12-11', publishAt: '12:30', link: 'https://www.chehagamos.com/lugares', reemplazo: { reserva: 'duelo-pizza' } });
      expect(leer(join(dirs.reemplazadas, '2026-12-11.json')).motivoReemplazo).toBe(MOTIVO);
      expect(log.join('\n')).toContain('2026-12-11 (12:30): "tba-jazz" no tiene ficha propia');
      // La que linkea la copia que se ve sale como estaba.
      expect(leer(join(dirs.cola, '2026-12-11-6.json')).link).toBe('https://www.chehagamos.com/agenda/cur-jazz-terraza');
      expect(existsSync(join(dirs.reemplazadas, '2026-12-11-6.json'))).toBe(false);
    } finally {
      rmSync(base, { recursive: true, force: true });
    }
  });
});
