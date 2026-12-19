import { describe, expect, it } from 'vitest';
import { eventMetaDescription, eventSummary, eventWhen } from './eventSummary';

const base = { title: 'Feria de Mataderos', category: 'Ferias', venue: 'Feria de Mataderos', address: 'Av. Lisandro de la Torre y Av. de los Corrales', barrio: 'Mataderos', start: '2026-11-30', end: '2026-12-08', schedule: 'Domingos, de 11 a 19 h.', free: true as const, sourceName: 'Turismo BA' };

describe('respuesta primero en la página de cada actividad', () => {
  it('dice qué es, dónde, cuándo y cuánto, con el dato de la fuente', () => {
    const s = eventSummary(base, '2026-12-02');
    expect(s.text).toContain('Feria de Mataderos es una propuesta de');
    expect(s.text).toContain('en Feria de Mataderos, Mataderos');
    expect(s.text).toContain('con fechas publicadas hasta el martes 8 de diciembre de 2026');
    expect(s.text).toContain('Días y horarios: Domingos, de 11 a 19 h.');
    expect(s.text).toContain('gratis según la fuente');
    expect(s.faq.map((f) => f.q)).toEqual(['¿Cuándo es Feria de Mataderos?', '¿Dónde es Feria de Mataderos?', '¿Cuánto cuesta Feria de Mataderos?']);
  });
  it('"¿A qué hora es…?" solo con un día y una hora clara de la fuente (18/12/2026)', () => {
    const dia = { ...base, title: 'Final del Abierto', start: '2026-12-05', end: '2026-12-05' };
    const una = eventSummary({ ...dia, schedule: 'Sábado, 17 h.' }, '2026-12-02').faq.find((f) => f.q.startsWith('¿A qué hora'));
    expect(una?.q).toBe('¿A qué hora es Final del Abierto?');
    expect(una?.a).toBe('Empieza a las 17 h, según Turismo BA. Antes de ir, confirmá el horario en la fuente.');
    const dos = eventSummary({ ...dia, schedule: 'A las 19 y 21:30 h.' }, '2026-12-02').faq.find((f) => f.q.startsWith('¿A qué hora'));
    expect(dos?.a).toMatch(/^Hay funciones a las 19 y 21:30 h/);
    // Sin hora, varios días o en cartelera: no se inventa la pregunta.
    expect(eventSummary({ ...dia, schedule: '' }, '2026-12-02').faq.some((f) => f.q.startsWith('¿A qué hora'))).toBe(false);
    expect(eventSummary({ ...base, schedule: 'Domingos, 11 h.' }, '2026-12-02').faq.some((f) => f.q.startsWith('¿A qué hora'))).toBe(false);
  });

  it('fechas: un día, un rango futuro y en curso', () => {
    expect(eventWhen({ ...base, start: '2026-12-05', end: '2026-12-05' }, '2026-12-02')).toBe('el sábado 5 de diciembre de 2026');
    expect(eventWhen({ ...base, start: '2026-12-05', end: '2026-12-06' }, '2026-12-02')).toBe('del sábado 5 de diciembre al domingo 6 de diciembre de 2026');
  });
  it('lo que está en cartelera no inventa una fecha de cierre', () => {
    expect(eventSummary({ ...base, recurring: true }, '2026-12-02').text).toContain('en la Ciudad de Buenos Aires, en cartelera.');
  });
  it('sin precio en la fuente no inventa', () => {
    expect(eventSummary({ ...base, free: null }, '2026-12-02').text).toContain('La fuente no informa el precio');
  });
  it('la descripción para buscadores no usa la categoría "Otras actividades"', () => {
    const d = eventMetaDescription({ ...base, title: 'Generación: festival de streamers', category: 'Otros', venue: 'BA Ferial', barrio: 'Palermo', start: '2026-12-11', end: '2026-12-13' }, '2026-12-11');
    expect(d).toContain('Generación: festival de streamers en BA Ferial, Palermo, con fechas publicadas hasta el domingo 13 de diciembre de 2026.');
    expect(d).not.toMatch(/otras actividades/i);
    expect(eventMetaDescription(base, '2026-12-02')).toContain('ferias en Feria de Mataderos');
  });
  it('si la descripción larga no entra en 160, prueba solo la sala y sin el año antes de cortar', () => {
    const d = eventMetaDescription({ ...base, title: 'Cinco ritmos con Nadia: Navidad y fin de año en el Fuel', venue: 'Fuel Club de Música', address: 'Av. Corrientes 1234', barrio: 'San Nicolás', start: '2026-12-26', end: '2026-12-26' }, '2026-12-12');
    expect(d).not.toBeNull();
    expect(d!.length).toBeLessThanOrEqual(160);
  });
});
