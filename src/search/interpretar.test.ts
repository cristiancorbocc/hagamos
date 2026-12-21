import { describe, expect, it } from 'vitest';
import { aciertos, interpretar, quitarTrozo, terminoParaMedir } from './interpretar';

// Lunes 21/12/2026.
const HOY = '2026-12-21';
const BARRIOS = ['Palermo', 'San Telmo', 'La Boca', 'Villa Crespo', 'Recoleta', 'Balvanera', 'Puerto Madero'];
const leer = (q: string) => interpretar(q, BARRIOS, HOY);

describe('intérprete de preguntas (dueño, 21/12/2026)', () => {
  it('“qué hago un domingo con lluvia en Palermo”: barrio, día y bajo techo; nada de texto suelto', () => {
    const i = leer('¿Qué hago un domingo con lluvia en Palermo?');
    expect(i.barrio).toBe('Palermo');
    expect(i.cuando).toMatchObject({ clave: 'dia', desde: '2026-12-27', etiqueta: 'Domingo' });
    expect(i.bajoTecho).toBe(true);
    expect(i.texto).toEqual([]);
    expect(i.esPregunta).toBe(true);
    expect(i.chips.map((c) => c.etiqueta)).toEqual(['Palermo', 'Domingo', 'Bajo techo']);
  });

  it('en inglés: “where to eat in San Telmo tonight”', () => {
    const i = leer('Where to eat in San Telmo tonight');
    expect(i.idioma).toBe('en');
    expect(i.tipo?.clave).toBe('comer');
    expect(i.barrio).toBe('San Telmo');
    expect(i.cuando?.clave).toBe('hoy');
    expect(i.momento).toBe('noche');
    expect(i.texto).toEqual([]);
  });

  it('“mañana” es el día siguiente, pero “a la mañana” es la franja (no cambia el día)', () => {
    expect(leer('teatro mañana').cuando).toMatchObject({ clave: 'manana', desde: '2026-12-22' });
    expect(leer('museos el sábado a la mañana').cuando).toMatchObject({ desde: '2026-12-26', etiqueta: 'Sábado' });
  });

  it('el finde, gratis y con chicos', () => {
    const i = leer('planes gratis para hacer con los chicos este finde');
    expect(i.gratis).toBe(true);
    expect(i.chicos).toBe(true);
    expect(i.cuando).toMatchObject({ clave: 'finde', desde: '2026-12-26', hasta: '2026-12-27' });
    expect(i.texto).toEqual([]);
  });

  it('el tipo más específico gana y el apodo de barrio apunta al barrio real', () => {
    expect(leer('una parrilla en la boca').tipo?.clave).toBe('parrilla');
    expect(leer('una parrilla en la boca').barrio).toBe('La Boca');
    expect(leer('bares en el abasto').barrio).toBe('Balvanera');
    expect(leer('dónde tomar algo en Villa Crespo')).toMatchObject({ barrio: 'Villa Crespo', tipo: { clave: 'bar' } });
  });

  it('un nombre propio queda como texto (no se pierde por los filtros)', () => {
    const i = leer('jardín japonés');
    expect(i.texto).toEqual(['jardin', 'japones']);
    expect(i.chips).toEqual([]);
    expect(leer('tango en San Telmo').tipo?.pistas).toContain('tango');
  });

  it('bajo techo le gana a “al aire libre” si vienen juntos', () => {
    const i = leer('algo al aire libre pero si llueve');
    expect(i.bajoTecho).toBe(true);
    expect(i.tipo).toBeUndefined();
  });

  it('tocar un chip saca ese pedazo y deja el resto como lo escribió la persona', () => {
    const q = '¿Qué hago el domingo en Palermo?';
    const chip = leer(q).chips.find((c) => c.clave === 'cuando')!;
    expect(quitarTrozo(q, chip.trozo)).toBe('¿Qué hago en Palermo?');
    expect(quitarTrozo('teatro con los chicos', 'con los chicos')).toBe('teatro');
  });

  it('las palabras cuentan por raíz: “museos” encuentra “Museo”', () => {
    expect(aciertos(['museos'], 'Museo Casa Carlos Gardel')).toBe(1);
    expect(aciertos(['bares', 'notables'], 'Bar notable')).toBe(2);
  });
});

describe('texto para medir (sin datos personales)', () => {
  it('limpia, acorta y oculta mails, teléfonos y links', () => {
    expect(terminoParaMedir('  Qué hago HOY en Palermo ')).toBe('que hago hoy en palermo');
    expect(terminoParaMedir('juan@gmail.com')).toBe('(oculto)');
    expect(terminoParaMedir('llamar 11 4567 8901')).toBe('(oculto)');
    expect(terminoParaMedir('www.algo.com')).toBe('(oculto)');
    expect(terminoParaMedir('año nuevo 2027')).toBe('ano nuevo 2027');
    expect(terminoParaMedir('x'.repeat(80))).toHaveLength(40);
  });
});
