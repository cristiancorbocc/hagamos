import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { AMARILLO, ROBOTS_RELOJ, ROJO, VERDE, corridaAMedir, crones, evaluarAgendaPc, evaluarReloj, parseCron, peorReloj, ultimaProgramada } from '../../scripts/lib/horarios.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { empujarConReintentos } from '../../scripts/lib/git-token.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { armarParte } from '../../scripts/lib/orquestador.mjs';
import { readFileSync } from 'node:fs';

const utc = (s: string) => Date.parse(`${s}Z`);

describe('horarios de los robots', () => {
  it('lee los crones de cada flujo y todos se pueden medir', () => {
    for (const r of ROBOTS_RELOJ) {
      const c = crones(readFileSync(`.github/workflows/${r.flujo}`, 'utf8'));
      expect(c.length, r.flujo).toBeGreaterThan(0);
      c.forEach((x: string) => parseCron(x));
    }
  });

  it('última hora programada: diaria, con lista de horas y de lunes', () => {
    expect(ultimaProgramada(utc('2026-12-11T08:00:00'), ['30 6 * * *'])).toBe(utc('2026-12-11T06:30:00'));
    expect(ultimaProgramada(utc('2026-12-11T05:00:00'), ['30 6 * * *'])).toBe(utc('2026-12-10T06:30:00'));
    expect(ultimaProgramada(utc('2026-12-11T14:00:00'), ['53 13,15 * * *'])).toBe(utc('2026-12-11T13:53:00'));
    // jueves 11/12/2026: el último lunes fue el 7
    expect(ultimaProgramada(utc('2026-12-11T14:00:00'), ['0 12 * * 1'])).toBe(utc('2026-12-07T12:00:00'));
    // varios crones: gana el más reciente (agenda: diario + lunes 21:00)
    expect(ultimaProgramada(utc('2026-12-08T03:00:00'), ['30 6 * * *', '0 21 * * 1'])).toBe(utc('2026-12-07T21:00:00'));
    expect(() => parseCron('*/5 * * * *')).toThrow();
  });

  const robot = { id: 'x', nombre: 'X', duraMin: 10 };
  const prog = utc('2026-12-11T06:30:00');
  it('semáforo: verde hasta 30 min, amarillo hasta 2 h, rojo si más o no llegó', () => {
    const ev = (corrida: number | null, ahora: number) => evaluarReloj(robot, { ahoraMs: ahora, programadaMs: prog, corridaMs: corrida });
    expect(ev(prog + 25 * 60e3, prog + 3 * 3600e3).estado).toBe(VERDE); // 25 min menos 10 de duración
    const tarde = ev(prog + 100 * 60e3, prog + 3 * 3600e3);
    expect(tarde.estado).toBe(AMARILLO);
    expect(tarde.atrasoMin).toBe(90);
    expect(ev(prog + 200 * 60e3, prog + 5 * 3600e3).estado).toBe(ROJO);
    // todavía no llegó: depende de cuánto pasó
    expect(ev(prog - 864e5, prog + 20 * 60e3).estado).toBe(VERDE);
    expect(ev(prog - 864e5, prog + 90 * 60e3).estado).toBe(AMARILLO);
    const no = ev(prog - 864e5, prog + 4 * 3600e3);
    expect(no.estado).toBe(ROJO);
    expect(no.nota).toContain('no llegó');
    expect(ev(null, prog + 4 * 3600e3).estado).toBe(ROJO);
    expect(peorReloj([{ estado: VERDE }, { estado: AMARILLO }])).toBe(AMARILLO);
  });

  it('mide el primer guardado desde la hora programada: una cron atrasada no tapa al reloj de Cloudflare', () => {
    const p = utc('2026-12-16T03:20:00');
    const reloj = utc('2026-12-16T03:46:00'); // lo pidió el Worker a las 00:45 ART
    const cronTarde = utc('2026-12-16T14:34:00'); // GitHub largó la cron 11 h después
    const ayer = utc('2026-12-15T23:23:00');
    expect(corridaAMedir([cronTarde, reloj, ayer], p)).toBe(reloj);
    expect(evaluarReloj(robot, { ahoraMs: cronTarde, programadaMs: p, corridaMs: corridaAMedir([cronTarde, reloj, ayer], p) }).estado).toBe(VERDE);
    // sin guardado desde la hora programada: el último, para que se vea "no llegó"
    expect(corridaAMedir([ayer, utc('2026-12-15T03:46:00')], p)).toBe(ayer);
    expect(corridaAMedir([], p)).toBeNull();
  });

  it('el parte muestra la tabla de puntualidad y suma al estado general', () => {
    const base = {
      fecha: '2026-12-11', hora: '10:00', senales: [], turnos: { estado: VERDE, vencidos: 0, problemas: [] },
      cobertura: { estado: VERDE, nota: '' }, feriados: [], guardian: { estado: VERDE, nota: '' },
      kpi: { estado: VERDE, filas: [], alertas: [] }, produccion: { estado: VERDE, nota: '' }, pedidos: [],
    };
    const { general, md } = armarParte({ ...base, relojes: [{ estado: ROJO, nombre: 'Agenda', nota: 'no llegó' }] });
    expect(general).toBe(ROJO);
    expect(md).toContain('## Puntualidad de los robots de Actions');
    expect(md).toContain('| 🔴 | Agenda | no llegó |');
  });
});

describe('guardar en main con reintentos', () => {
  const sinEspera = { intentos: 4, esperaMs: 0 };
  it('empuja a la primera si no hubo choque', () => {
    const llamadas: string[] = [];
    expect(empujarConReintentos((a: string[]) => (llamadas.push(a[0] ?? ""), 0), sinEspera)).toBe(true);
    expect(llamadas).toEqual(['pull', 'push']);
  });
  it('si el push falla porque otro empujó, vuelve a sumar y reintenta', () => {
    let pushes = 0;
    const ok = empujarConReintentos((a: string[]) => (a[0] === 'push' ? (++pushes < 2 ? 1 : 0) : 0), { intentos: 3, esperaMs: 0 });
    expect(ok).toBe(true);
    expect(pushes).toBe(2);
  });
  it('un rebase que choca se aborta y, agotados los intentos, devuelve false', () => {
    const llamadas: string[] = [];
    expect(empujarConReintentos((a: string[]) => (llamadas.push(a[0] ?? ""), a[0] === 'pull' ? 1 : 0), { intentos: 1, esperaMs: 0 })).toBe(false);
    expect(llamadas).toEqual(['pull', 'rebase']);
  });
});

describe('agenda desde la PC del dueño (18/12/2026)', () => {
  const h = 3_600_000;
  it('verde hasta 36 h, amarillo hasta 4 días, rojo después o si nunca subió', () => {
    expect(evaluarAgendaPc({ ahoraMs: 100 * h, ultimaMs: 70 * h }).estado).toBe(VERDE);
    expect(evaluarAgendaPc({ ahoraMs: 100 * h, ultimaMs: 40 * h }).estado).toBe(AMARILLO);
    expect(evaluarAgendaPc({ ahoraMs: 200 * h, ultimaMs: 50 * h }).estado).toBe(ROJO);
    expect(evaluarAgendaPc({ ahoraMs: 100 * h, ultimaMs: null }).estado).toBe(ROJO);
  });
});
