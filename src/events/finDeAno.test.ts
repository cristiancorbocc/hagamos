import { describe, expect, it } from 'vitest';
import type { AgendaEvent } from './importer';
import { fechaSummary } from './fechaSummary';
import { planesPorHora } from './finDeAno';
import { queAbre } from './queAbre31';
import { landingFromPath } from './landings';

const HOY = '2026-12-23';
const DIA = '2026-12-31';
const plan = (id: string, schedule: string, extra: Partial<AgendaEvent> = {}): AgendaEvent =>
  ({ id, title: `Plan ${id}`, category: 'Fiesta', free: null, start: DIA, end: DIA, venue: 'Sala', schedule, sourceUrl: 'https://x.test', fetchedAt: HOY, ...extra }) as unknown as AgendaEvent;

describe('El 31 de diciembre, por hora', () => {
  const evs = [
    plan('madrugada', 'Jueves 31 de diciembre, 01:30 h.'),
    plan('boliche', 'Jueves 31 de diciembre, 23:59 h.'),
    plan('cena', 'Jueves 31 de diciembre, 20:30 h.'),
    plan('carrera', 'Jueves 31 de diciembre, 07:30 h.'),
    plan('sin', 'Jueves 31 de diciembre. Hora a confirmar en la fuente.'),
    plan('cena-sin-hora', 'Jueves 31 de diciembre, a la noche. Hora de inicio a confirmar en la fuente.'),
    plan('otro-dia', 'Sábado, 20 h.', { start: '2026-12-26', end: '2026-12-26' }),
  ];

  it('ordena por hora, la madrugada va después de la medianoche y sin hora al final', () => {
    const t = planesPorHora(evs, DIA, HOY);
    expect(t.map((x) => [x.id, ...x.planes.map((p) => `${p.event.id} ${p.hora}`)])).toEqual([
      ['dia', 'carrera 07:30'],
      ['cena', 'cena 20:30', 'cena-sin-hora null'],
      ['brindis', 'boliche 23:59', 'madrugada 01:30'],
      ['sin-hora', 'sin null'],
    ]);
  });

  it('qué abre y qué cierra: cada dato con fuente oficial, y solo para la fecha verificada', () => {
    expect(queAbre(DIA).length).toBeGreaterThanOrEqual(5);
    for (const d of queAbre(DIA)) expect(d.url).toMatch(/^https:\/\/(?:[^/]*\.)?(?:[a-z]+\.gob\.ar|malba\.org\.ar|teatrocolon\.org\.ar)\//);
    expect(queAbre('2027-12-31')).toEqual([]);
    const faq = fechaSummary(landingFromPath('/agenda/fin-de-ano', HOY)!, evs, HOY)!.faq;
    expect(faq.find((x) => x.q.startsWith('¿Qué abre y qué cierra'))?.a).toContain('Subte: de 6 a 21:30 h');
  });

  it('título y texto nombran el Año Nuevo que llega', () => {
    const l = landingFromPath('/agenda/fin-de-ano', HOY)!;
    expect(l.seoTitle).toBe('Qué hacer el 31 de diciembre en Buenos Aires: Año Nuevo 2027');
    const s = fechaSummary(l, evs, HOY)!;
    expect(s.text).toContain('Año Nuevo 2027 en Buenos Aires hay 6 planes confirmados');
    expect(s.description!.length).toBeLessThanOrEqual(160);
  });
});
