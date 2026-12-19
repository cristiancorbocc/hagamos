import { describe, expect, it } from 'vitest';
import { AGENDA_EVENTS } from './agenda';
import { momentosDe, scheduleSegments, sinHora, startDateTime, timeLabel, timeOn } from './times';

const on = (schedule: string, iso: string) => {
  const info = timeOn({ schedule }, iso);
  return info ? timeLabel(info) : null;
};

// Semana de referencia: jue 12, vie 13, sáb 14, dom 15, lun 16, mar 17, mié 18 de noviembre de 2026.
describe('hora de inicio desde el texto de la fuente', () => {
  it('una hora para todos los días', () => {
    expect(on('Jueves a domingos, 20 horas', '2026-11-14')).toBe('20 h');
    expect(on('Sábados, 17:15 h.', '2026-11-14')).toBe('17:15 h');
    expect(on('Miércoles a sábados, 20.30 horas. Domingos, 19.30 horas', '2026-11-13')).toBe('20:30 h');
    expect(on('Miércoles a sábados, 20.30 horas. Domingos, 19.30 horas', '2026-11-15')).toBe('19:30 h');
  });

  it('cada día con su hora', () => {
    const s = 'Jueves, 21:30 h. Viernes, 21 h. Sábados, 22 h. Domingos, 20 h.';
    expect(on(s, '2026-11-12')).toBe('21:30 h');
    expect(on(s, '2026-11-13')).toBe('21 h');
    expect(on(s, '2026-11-14')).toBe('22 h');
    expect(on(s, '2026-11-15')).toBe('20 h');
    expect(on(s, '2026-11-16')).toBeNull(); // lunes: no hay función
  });

  it('varias funciones el mismo día', () => {
    const s = 'Jueves y viernes, 20:30 h. Sábados, 19:30 y 21:30 h. Domingos, 20 h.';
    expect(on(s, '2026-11-14')).toBe('19:30 y 21:30 h');
    expect(on('Todos los días, 10:30, 13, 15 y 17:30 h.', '2026-11-16')).toBe('10:30, 13, 15 y 17:30 h');
    expect(on('Jueves y viernes, 20:30. Sábado, 20 y 22 h. Domingo, 20:30 h.', '2026-11-12')).toBe('20:30 h');
  });

  it('horarios de apertura son un rango, no una función', () => {
    expect(on('Todos los días, de 10 a 18 h.', '2026-11-16')).toBe('de 10 a 18 h');
    expect(on('Martes a viernes, 14 a 19 horas. Sábados y domingos, 13 a 19 horas', '2026-11-14')).toBe('de 13 a 19 h');
    expect(on('Lunes, miércoles, jueves y viernes, de 11 a 19 h. Fines de semana y feriados, de 11 a 20 h.', '2026-11-15')).toBe('de 11 a 20 h');
  });

  it('las fechas no se confunden con horas y sin hora no se inventa', () => {
    expect(on('Del 12 al 25 de noviembre', '2026-11-14')).toBeNull();
    expect(on('Jueves, viernes y sábados', '2026-11-14')).toBeNull();
    expect(on('Del 15 de septiembre al 28 de noviembre, de lunes a sábados de 11 a 20 horas', '2026-11-14')).toBe('de 11 a 20 h');
    expect(scheduleSegments('A partir del 5 de noviembre')).toEqual([]);
    // Fecha numérica de la fuente (AllAccess): el mes no es una hora.
    expect(on('jue 11/03, 21:00 h. Entradas en AllAccess.', '2027-03-11')).toBe('21 h');
    expect(on('Sábado 14/11/2026 a las 20 h', '2026-11-14')).toBe('20 h');
  });

  it('datos estructurados: fecha con hora solo si hay una única función ese día', () => {
    expect(startDateTime({ schedule: 'Sábados, 20 h.', start: '2026-11-14' })).toBe('2026-11-14T20:00:00-03:00');
    expect(startDateTime({ schedule: 'Sábados, 19 y 21 h.', start: '2026-11-14' })).toBe('2026-11-14');
    expect(startDateTime({ schedule: 'Todos los días, de 10 a 18 h.', start: '2026-11-14' })).toBe('2026-11-14');
    expect(startDateTime({ schedule: 'Según la fuente', start: '2026-11-14' })).toBe('2026-11-14');
  });

  it('agenda real: ninguna hora imposible y buena cobertura', () => {
    let withTime = 0;
    // Teatrina y Bebop publican solo el día en lo que leemos: salen igual con el día (dueño, 09/12/2026) y no cuentan acá.
    const conHoraEnLaFuente = AGENDA_EVENTS.filter((e) => !/^(teatrina|bebop)-/.test(e.id));
    for (const e of AGENDA_EVENTS) {
      const segments = scheduleSegments(e.schedule);
      if (segments.length > 0 && conHoraEnLaFuente.includes(e)) withTime += 1;
      for (const s of segments) {
        const all = s.info.kind === 'times' ? s.info.times : [s.info.from, s.info.to];
        for (const t of all) expect(t).toMatch(/^([01]\d|2[0-3]):[0-5]\d$/);
      }
    }
    // Al menos la mitad de la agenda trae hora legible (hoy son bastantes más).
    expect(withTime / Math.max(conHoraEnLaFuente.length, 1)).toBeGreaterThan(0.5);
  });
});

describe('orden de las funciones', () => {
  it('respeta el orden de la fuente: la medianoche queda al final', () => {
    const info = timeOn({ schedule: 'Sábado 14, a las 19, 20, 21, 22, 23 y 00 h. Domingo 15, a las 17:30 h.' }, '2026-11-14');
    expect(timeLabel(info!)).toBe('19, 20, 21, 22, 23 y 0 h');
    expect(timeLabel(timeOn({ schedule: 'Sábado 14, a las 19, 20, 21, 22, 23 y 00 h. Domingo 15, a las 17:30 h.' }, '2026-11-15')!)).toBe('17:30 h');
  });
});

describe('momentosDe (filtro Tarde / Noche)', () => {
  const dia = '2026-12-10';
  it('una función a las 20 es de noche; a las 17, de tarde', () => {
    expect(momentosDe({ schedule: 'Jueves, 20 h' }, dia)).toEqual(['noche']);
    expect(momentosDe({ schedule: '17 horas' }, dia)).toEqual(['tarde']);
  });
  it('un horario que cruza las 20 cuenta para los dos', () => {
    expect(momentosDe({ schedule: 'de 14 a 22 h' }, dia).sort()).toEqual(['noche', 'tarde']);
    expect(momentosDe({ schedule: 'de 10 a 18 h' }, dia)).toEqual(['tarde']);
  });
  it('sin hora publicada no se adivina', () => {
    expect(momentosDe({ schedule: 'Sábado y domingo' }, dia)).toEqual([]);
  });
});

describe('plan sin hora de inicio (dueño, 09/12/2026)', () => {
  it('se reconoce para mostrar "hora a confirmar" sin inventar una hora', () => {
    expect(sinHora({ schedule: 'Sábado 19 de diciembre. Hora a confirmar en la fuente.' })).toBe(true);
    expect(timeOn({ schedule: 'Sábado 19 de diciembre' }, '2026-12-19')).toBeNull();
    expect(sinHora({ schedule: 'Sábado 19 de diciembre, 21 h.' })).toBe(false);
  });
});
