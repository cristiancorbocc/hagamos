import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { fechasDelTexto, soloWebProblems, vigencia7Problems } from '../../scripts/social/vigencia7.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { variedadDiaProblems } from '../../scripts/social/formatos-editoriales.mjs';

// Desde el 09/12/2026 la vara de 7 días solo rige para las reservas (atemporales); el resto, la verdad del día.
const pieza = (titulo: string, extra: Record<string, unknown> = {}) => ({ date: '2026-12-10', publishAt: '12:30', link: 'https://www.chehagamos.com/lugares', slides: [{ kind: 'cover', title: titulo }], reemplazo: { reserva: 'r' }, ...extra });
const delDia = (titulo: string, extra: Record<string, unknown> = {}) => ({ date: '2026-12-10', publishAt: '12:30', link: 'https://www.chehagamos.com/lugares', slides: [{ kind: 'cover', title: titulo }], ...extra });

describe('Sin vigencia de 7 días desde el 09/12 (dueño): la pieza es verdad el día que sale', () => {
  it('deja decir "hoy", "esta noche" o "este finde"', () => {
    for (const t of ['Hoy sábado: 3 planes', 'Planes para esta noche', 'Para este finde', 'Cerrá el finde largo', 'Último día de la muestra'])
      expect(vigencia7Problems(delDia(t)), t).toEqual([]);
  });
  it('frena una fecha que ya pasó cuando sale la pieza, no la del día ni las que vienen', () => {
    expect(vigencia7Problems(delDia('Fue el 5/12: ahora va otra')).join(' ')).toMatch(/05\/12.*ya pasó/);
    expect(vigencia7Problems(delDia('Solo el 10/12'))).toEqual([]);
    expect(vigencia7Problems(delDia('Solo el 13/12'))).toEqual([]);
  });
  it('frena un evento sin funciones desde el día en que sale; el del sábado siguiente pasa', () => {
    const agenda = [
      { id: 'terminado', title: 'Terminado', days: ['2026-12-08'] },
      { id: 'recital', title: 'Recital', days: ['2026-12-12'] },
    ];
    const conEvento = (id: string) => delDia('3 planes con música', { sources: [`content/curated-events.json#${id}`] });
    expect(vigencia7Problems(conEvento('terminado'), { agenda }).join(' ')).toMatch(/Terminado.*ya no tiene funciones/);
    expect(vigencia7Problems(conEvento('recital'), { agenda })).toEqual([]);
  });
  it('rige desde el turno de las 12:30 del 09/12; antes, la vara de 7 días', () => {
    expect(vigencia7Problems({ ...delDia('Hoy sábado'), date: '2026-12-09', publishAt: '10:30' })).not.toEqual([]);
    expect(vigencia7Problems({ ...delDia('Hoy sábado'), date: '2026-12-09', publishAt: '12:30' })).toEqual([]);
  });
});

describe('Vigencia de 7 días en las reservas (dueño, 08/12/2026; desde el 09/12 solo reservas)', () => {
  it('frena lo que caduca y deja pasar el momento genérico', () => {
    for (const t of ['Hoy sábado: 3 planes', 'Planes para esta noche', 'Mañana es feriado: 3 salidas', 'Para este finde', 'Cerrá el finde largo', 'Último día de la muestra', 'Si hoy te quedás en casa'])
      expect(vigencia7Problems(pieza(t)).length, t).toBeGreaterThan(0);
    for (const t of ['3 planes para un sábado a la tarde', 'Para el finde: 3 mercados', 'Abrió en 1923 y hoy es bar notable', 'Puente Alsina y sus esquinas', 'Mirá qué hacer hoy en la web', 'Para la mañana del domingo'])
      expect(vigencia7Problems(pieza(t)), t).toEqual([]);
  });
  it('fechas: solo las que siguen vigentes una semana después', () => {
    expect(fechasDelTexto('del 5/12 al 31 de diciembre', '2026-12-10')).toEqual(['2026-12-05', '2026-12-31']);
    expect(vigencia7Problems(pieza('Muestra abierta hasta el 31/12'))).toEqual([]);
    expect(vigencia7Problems(pieza('Solo el 13/12')).join(' ')).toMatch(/13\/12/);
  });
  it('eventos: tienen que tener función 7 días después', () => {
    const agenda = [
      { id: 'recital', title: 'Recital', days: ['2026-12-12'] },
      { id: 'feria', title: 'Feria', start: '2026-01-01', end: '2026-12-31', weekdays: [0] },
    ];
    const conEvento = (id: string) => pieza('3 planes con música', { sources: [`content/curated-events.json#${id}`] });
    expect(vigencia7Problems(conEvento('recital'), { agenda }).join(' ')).toMatch(/Recital/);
    expect(vigencia7Problems(conEvento('feria'), { agenda })).toEqual([]);
  });
  it('rige desde la próxima publicación al pedido (08/12 15:30), no antes', () => {
    expect(vigencia7Problems({ ...pieza('Hoy sábado'), date: '2026-12-08', publishAt: '12:30' })).toEqual([]);
    expect(vigencia7Problems({ ...pieza('Hoy sábado'), date: '2026-12-08', publishAt: '15:30' })).not.toEqual([]);
  });
});

describe('Solo web (dueño, 08/12/2026)', () => {
  const agenda = [
    { id: 'solo', title: 'Corporum Solidorum: cierre', redes: false, days: ['2026-12-20'] },
    { id: 'libre', title: 'Feria de diseño', days: ['2026-12-20'] },
  ];
  it('frena la pieza que usa o nombra una actividad con redes: false', () => {
    expect(soloWebProblems(pieza('3 planes', { sources: ['content/curated-events.json#solo'] }), { agenda }).join(' ')).toMatch(/solo web/);
    expect(soloWebProblems(pieza('Corporum Solidorum en San Telmo'), { agenda }).join(' ')).toMatch(/solo web/);
  });
  it('deja pasar el resto', () => {
    expect(soloWebProblems(pieza('3 planes', { sources: ['content/curated-events.json#libre'] }), { agenda })).toEqual([]);
    expect(soloWebProblems(pieza('Feria de diseño en Palermo'), { agenda })).toEqual([]);
  });
});

describe('Variedad del día (dueño, 08/12/2026)', () => {
  it('tope de 2 por formato por día', () => {
    const cola = [1, 2].map((n) => ({ stem: `2026-12-10-${n + 1}`, post: { date: '2026-12-10', formatoEditorial: 'duelo' } }));
    expect(variedadDiaProblems({ date: '2026-12-10', formatoEditorial: 'duelo' }, '2026-12-10', cola).join(' ')).toMatch(/tope 2/);
    expect(variedadDiaProblems({ date: '2026-12-10', formatoEditorial: 'ranking' }, '2026-12-10', cola)).toEqual([]);
  });
});
