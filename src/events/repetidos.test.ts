import { describe, expect, it } from 'vitest';
import { mismoPlan, type AgendaEvent } from './importer';

const ev = (o: Partial<AgendaEvent>): AgendaEvent => ({
  id: 'x', title: '', description: '', category: 'Música', venue: 'Bebop Club', address: 'Uriarte 1658', barrio: 'Palermo', lat: null, lng: null, free: null,
  start: '2026-12-30', end: '2026-12-30', schedule: 'mié 30/12, 20:00 h.', sourceUrl: 'https://a.com', sourceName: 'A', sourceLicense: 'x', fetchedAt: '2026-12-26', ...o,
});

// Pares reales que se veían dos veces el 26/12/2026, y pares parecidos que son dos planes.
describe('repetidos entre fuentes', () => {
  it('una función suelta de un ciclo semanal, con el detalle después de los dos puntos o la barra', () => {
    const ciclo = ev({ id: 'cur-1', title: 'Bebop R&B Collective: miércoles de diciembre', start: '2026-12-09', days: ['2026-12-09', '2026-12-30'], schedule: 'Miércoles 9 y 30 de diciembre a las 22.30 h.' });
    expect(mismoPlan(ev({ title: 'BEBOP R&B COLLECTIVE | TODOS LOS MIÉRCOLES', schedule: 'mié 30/12. Hora a confirmar en la fuente.' }), ciclo)).toBe(true);
    const semanal = ev({ id: 'cur-2', title: 'La Cachivachería Milonga', start: '2026-12-10', end: '2027-01-20', weekdays: [3], schedule: 'Semanal, los miércoles a las 20 h' });
    expect(mismoPlan(ev({ title: 'La Cachivachería' }), semanal)).toBe(true);
  });

  it('la misma dirección con otro nombre de sala', () => {
    const a = ev({ title: 'Piazzolla Tango Show Buenos Aires', venue: 'Teatro Astor Piazzolla', address: 'Florida 165, subsuelo de Galería Güemes' });
    expect(mismoPlan(a, ev({ id: 'cur-3', title: 'Piazzolla Tango Show', venue: 'Piazzolla Tango (Galería Güemes)', address: 'Florida 165' }))).toBe(true);
    expect(mismoPlan(a, ev({ id: 'cur-3', title: 'Piazzolla Tango Show', venue: 'Otra', address: 'Florida 1650' }))).toBe(false);
  });

  it('las tandas de entradas de una misma fiesta', () => {
    const t = (n: string) => ev({ id: n, title: `CHANA CLUB · AÑO NUEVO (después de las ${n})` });
    expect(mismoPlan(t('1AM'), t('2AM'))).toBe(true);
  });

  it('no junta dos películas de un ciclo ni una película con una muestra parecida', () => {
    const cine = (id: string, title: string) => ev({ id, title, venue: 'Cine del Recoleta', sourceName: id });
    expect(mismoPlan(cine('a', 'Año 2000: carrera mortal (ciclo Rutas salvajes)'), cine('b', 'Una historia sencilla (ciclo Rutas salvajes)'))).toBe(false);
    const ciclo = ev({ id: 'c', title: 'Rutas salvajes', venue: 'Cine del Recoleta', start: '2026-12-26', end: '2026-12-27', days: ['2026-12-26', '2026-12-27'] });
    expect(mismoPlan({ ...cine('a', 'Año 2000: carrera mortal (ciclo Rutas salvajes)'), start: '2026-12-06', end: '2026-12-26', days: ['2026-12-06', '2026-12-26'] }, ciclo)).toBe(false);
    const muestra = ev({ id: 'cur-4', title: 'Viva Frida', venue: 'MALBA', start: '2026-09-20', end: '2027-03-15', weekdays: [3, 5], schedule: 'De 12 a 20 h' });
    expect(mismoPlan(ev({ title: 'Frida, naturaleza viva', venue: 'Malba', start: '2027-03-05', end: '2027-03-05' }), muestra)).toBe(false);
  });

  it('no junta dos shows de la misma noche en la misma sala', () => {
    expect(mismoPlan(ev({ title: 'Joy Brown Sextet' }), ev({ id: 'y', title: 'Dante Picca Sextet', sourceName: 'B', schedule: 'mié 30/12, 22:30 h.' }))).toBe(false);
  });
});
