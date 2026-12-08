import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { fechasDelTexto, vigencia7Problems } from '../../scripts/social/vigencia7.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { variedadDiaProblems } from '../../scripts/social/formatos-editoriales.mjs';

const pieza = (titulo: string, extra: Record<string, unknown> = {}) => ({ date: '2026-12-10', publishAt: '12:30', link: 'https://www.chehagamos.com/lugares', slides: [{ kind: 'cover', title: titulo }], ...extra });

describe('Vigencia de 7 días (dueño, 08/12/2026)', () => {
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

describe('Variedad del día (dueño, 08/12/2026)', () => {
  it('tope de 2 por formato por día', () => {
    const cola = [1, 2].map((n) => ({ stem: `2026-12-10-${n + 1}`, post: { date: '2026-12-10', formatoEditorial: 'duelo' } }));
    expect(variedadDiaProblems({ date: '2026-12-10', formatoEditorial: 'duelo' }, '2026-12-10', cola).join(' ')).toMatch(/tope 2/);
    expect(variedadDiaProblems({ date: '2026-12-10', formatoEditorial: 'ranking' }, '2026-12-10', cola)).toEqual([]);
  });
});
