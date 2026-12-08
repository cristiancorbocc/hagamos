import { describe, expect, it } from 'vitest';
import { AGENDA_EVENTS } from './agenda';
import { empiezanPronto, faltanLabel, minutosBA } from './pronto';

const base = AGENDA_EVENTS[0]!;
const ev = (id: string, schedule: string) => ({ ...base, id, title: id, schedule });

describe('empieza pronto (07/12/2026)', () => {
  it('hora de Buenos Aires', () => {
    expect(minutosBA(new Date('2026-11-14T22:30:00Z'))).toBe(19 * 60 + 30);
    expect(minutosBA(new Date('2026-11-15T01:10:00Z'))).toBe(22 * 60 + 10);
  });

  it('solo funciones con hora que arrancan en las próximas 3 h, de la más próxima a la más lejana', () => {
    // Sábado 14/11/2026, 19:30 en Buenos Aires.
    const now = new Date('2026-11-14T22:30:00Z');
    const lista = [
      ev('tarde', 'Sábados, 17 h.'), // ya empezó
      ev('noche', 'Sábados, 22 h.'),
      ev('doble', 'Sábados, 19:30 y 21:30 h.'),
      ev('lejos', 'Sábados, 23:45 h.'), // más de 3 h
      ev('apertura', 'Sábados de 14 a 23 h.'), // horario de apertura: no es una función
    ];
    const r = empiezanPronto(lista, '2026-11-14', now);
    expect(r.map((x) => [x.event.id, x.hora, x.faltan])).toEqual([
      ['doble', '19:30', 0],
      ['noche', '22:00', 150],
    ]);
  });

  it('texto de cuánto falta', () => {
    expect(faltanLabel(0)).toBe('Empieza ahora');
    expect(faltanLabel(40)).toBe('En 40 min');
    expect(faltanLabel(60)).toBe('En 1 h');
    expect(faltanLabel(135)).toBe('En 2 h 15 min');
  });
});
