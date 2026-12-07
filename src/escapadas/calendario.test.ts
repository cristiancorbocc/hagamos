import { describe, expect, it } from 'vitest';
import { escapadaGoogleUrl, escapadaIcs, proximoSabado } from './calendario';

const tigre = { slug: 'tigre', nombre: 'Tigre y el Delta', minutos: 32, partido: 'Tigre' };

describe('agendar una escapada', () => {
  it('propone el próximo sábado (o hoy si es sábado)', () => {
    expect(proximoSabado('2026-12-07')).toBe('2026-12-12');
    expect(proximoSabado('2026-12-12')).toBe('2026-12-12');
  });
  it('el día va de 9 h a la vuelta de las 18 h más el viaje, en hora de Buenos Aires', () => {
    const ics = escapadaIcs(tigre, '2026-12-12', new Date('2026-12-07T12:00:00Z'));
    expect(ics).toContain('DTSTART:20261212T120000Z');
    expect(ics).toContain('DTEND:20261212T213200Z');
    expect(ics).toContain('sugerida');
    expect(escapadaGoogleUrl(tigre, '2026-12-12')).toContain('dates=20261212T120000Z%2F20261212T213200Z');
  });
});
