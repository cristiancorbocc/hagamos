import { describe, expect, it } from 'vitest';
import type { AgendaEvent } from './importer';
import { fechaSummary } from './fechaSummary';
import { planesPorHora } from './finDeAno';
import { preguntasDelDia, queAbre } from './queAbre31';
import { landingFromPath } from './landings';
import { timeOn } from './times';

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
    // 29/12/2026: lo que publicaron la Ciudad y el Banco Central, y los trenes solo en «Cómo volver», con quién lo dice.
    const que = queAbre(DIA).map((d) => d.que).join(' | ');
    expect(que).toMatch(/Museos de la Ciudad.*Ecoparque.*Bancos/);
    expect(que).not.toMatch(/tren|colectivo/i);
    expect(preguntasDelDia(DIA).find((p) => p.id === 'como-volver')?.a).toMatch(/según Trenes Argentinos.*Roca.*feriado.*confirmalo/);
  });

  it('si el horario trae la fecha exacta, vale esa hora y no la de todos los jueves', () => {
    const muestra = plan('muestra', 'Jueves a lunes de 12 a 20 h; miércoles de 11 a 20 h. Jueves 24 y jueves 31 de diciembre de 10 a 13 h. Cerrado el 25 de diciembre.', { start: '2026-09-20', end: '2027-03-15', recurring: true, weekdays: [0, 1, 3, 4, 5, 6], abre: [DIA] });
    const sinHoraEseDia = plan('cena', 'Jueves 24 y jueves 31 de diciembre, cena. Hora a confirmar en la fuente.');
    expect(planesPorHora([muestra, sinHoraEseDia], DIA, HOY).map((x) => [x.id, x.planes[0]!.hora])).toEqual([['dia', '10:00'], ['cena', null]]);
    // Los demás jueves, el horario de siempre.
    expect(timeOn(muestra, '2027-01-07')).toEqual({ kind: 'range', from: '12:00', to: '20:00' });
  });

  it('responde por los fuegos y la vuelta, solo para la fecha verificada', () => {
    const preguntas = fechaSummary(landingFromPath('/agenda/fin-de-ano', HOY)!, evs, HOY)!.faq.map((x) => x.q);
    expect(preguntas.filter((q) => /fuegos artificiales|Cómo volver/.test(q))).toHaveLength(2);
    expect(preguntasDelDia('2027-12-31')).toEqual([]);
  });

  it('título y texto nombran el Año Nuevo que llega', () => {
    const l = landingFromPath('/agenda/fin-de-ano', HOY)!;
    expect(l.seoTitle).toBe('Qué hacer el 31 de diciembre en Buenos Aires: Año Nuevo 2027');
    const s = fechaSummary(l, evs, HOY)!;
    expect(s.text).toContain('Año Nuevo 2027 en Buenos Aires hay 6 planes confirmados');
    expect(s.description!.length).toBeLessThanOrEqual(160);
  });
});
