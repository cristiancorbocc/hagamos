import { describe, expect, it } from 'vitest';
import { datedLanding, landingFromPath } from './landings';
import { landingSummary } from './landingSummary';
import type { AgendaEvent } from './importer';

const ev = (id: string, category: string, free: boolean | null, start: string, end: string): AgendaEvent =>
  ({ id, title: `Obra ${id}`, venue: `Sala ${id}`, barrio: 'Palermo', category, free, start, end, schedule: '', sourceUrl: 'https://x', sourceName: 'Fuente', sourceLicense: 'CC' }) as unknown as AgendaEvent;

// Miércoles 2/12/2026: el finde es sábado 5 y domingo 6.
const TODAY = '2026-12-02';
const events = [ev('a', 'Teatro', null, '2026-12-01', '2026-12-31'), ev('b', 'Teatro', true, '2026-12-05', '2026-12-06'), ev('c', 'Música', true, '2026-12-05', '2026-12-05'), ev('d', 'Cine', null, '2026-12-20', '2026-12-21')];

describe('respuesta primero en /agenda/hoy y /agenda/este-finde', () => {
  it('el finde responde con fechas, cantidad, tipos y lo gratis', () => {
    const s = landingSummary(landingFromPath('/agenda/este-finde')!, events, TODAY)!;
    expect(s.text).toMatch(/^Este fin de semana, del sábado 5 de diciembre al domingo 6 de diciembre de 2026, hay 3 actividades/);
    expect(s.text).toContain('entre ellas 2 de teatro');
    expect(s.text).toContain('2 son gratis');
    expect(s.text).not.toContain('Obra d');
    expect(s.faq[0]!.q).toBe('¿Hay feriado cerca de este fin de semana en Buenos Aires?');
    expect(s.faq[0]!.a).toContain('/agenda/feriado-8-de-diciembre');
    expect(s.faq.some((f) => f.q === '¿Qué hay gratis este fin de semana en Buenos Aires?')).toBe(true);
    expect(s.faq.length).toBeGreaterThanOrEqual(2);
  });

  it('hoy usa la fecha de hoy', () => {
    const s = landingSummary(landingFromPath('/agenda/hoy')!, events, TODAY)!;
    expect(s.text).toMatch(/^Hoy, miércoles 2 de diciembre de 2026, hay 1 actividad /);
    expect(s.faq.some((f) => f.q.includes('gratis'))).toBe(false);
  });

  it('gratis lleva respuesta directa y preguntas solo si hay actividades gratis', () => {
    const s = landingSummary(landingFromPath('/agenda/gratis')!, events, TODAY);
    if (s) {
      expect(s.text).toMatch(/actividad(es)? gratis/);
      expect(s.faq.length).toBeGreaterThanOrEqual(3);
    }
    expect(landingSummary(landingFromPath('/agenda/gratis')!, [], TODAY)).toBeNull();
  });

  it('gratis responde «esta semana» con las fechas reales y cuenta solo esos 7 días', () => {
    const s = landingSummary(landingFromPath('/agenda/gratis')!, events, TODAY)!;
    expect(s.text).toMatch(/^Esta semana, del miércoles 2 de diciembre al martes 8 de diciembre, hay 2 eventos gratis/);
    expect(s.description!.length).toBeLessThanOrEqual(160);
    expect(s.faq[0]!.q).toBe('¿Qué eventos gratis hay esta semana en Buenos Aires?');
    expect(datedLanding(landingFromPath('/agenda/gratis')!, TODAY).seoTitle).toBe('Eventos gratis en Buenos Aires esta semana (2/12 al 8/12)');
  });

  it('no aplica a zonas ni sin actividades', () => {
    expect(landingSummary(landingFromPath('/agenda/este-finde')!, [], TODAY)).toBeNull();
  });
});

describe('feriadoCercano', () => {
  it('detecta el feriado del martes 8 de diciembre de 2026 para el fin de semana del 5 y 6', async () => {
    const { feriadoCercano } = await import('./landingSummary');
    expect(feriadoCercano('2026-12-05', '2026-12-06')?.date).toBe('2026-12-08');
  });
  it('no avisa si no hay feriado cerca', async () => {
    const { feriadoCercano } = await import('./landingSummary');
    expect(feriadoCercano('2026-12-12', '2026-12-13')).toBeNull();
  });
});
