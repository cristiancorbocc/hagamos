// Plan del día y pruebas de redes (dueño, 21/12/2026). Sin red ni archivos.
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { MOLDES_ROBOT, MUNDOS, MUNDOS_POR_MOLDE, armarPlan, controlar, cumplimiento, diasPorArmar, evaluarPrueba, medicionComoExperimento, medidasDe, problemasDePruebas } from '../../scripts/social/plan-dia.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { MOLDES } from '../../scripts/social/pieza-molde.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { evaluar } from '../../scripts/lib/experimentos.mjs';

type Turno = { hora: string; stem: string; molde: string; rol: string; prueba?: string; mundo?: string };
const pesos = {
  moldes: {
    'gratis-y-bueno': { indice: 2, n: 4 }, 'ciudad-numeros': { indice: 1.17, n: 8 }, 'sin-sufrir': { indice: 1.09, n: 8 }, 'a-o-b': { indice: 1.01, n: 8 },
    'mito-o-verdad': { indice: 0.88, n: 1 }, 'se-termina': { indice: 0.86, n: 1 }, 'escapada-sin-auto': { indice: 0.84, n: 2 },
  },
};
const prueba = {
  id: 'p1', hipotesis: 'h', cambio: 'c', aplica: { molde: 'escapada-sin-auto' }, red: 'instagram', campo: 'alcance', horas: 48,
  umbral: 500, piezas: 6, aciertos: 4, inicio: '2026-12-29', lectura: '2027-01-11', estado: 'abierta', decision: null,
};
const seis = ['08:00', '12:30', '15:30', '18:30', '20:30', '22:00'];
const plan = (extra = {}) => armarPlan({ fecha: '2026-12-29', turnos: seis, pesos, ...extra }) as Turno[];

describe('plan del día', () => {
  it('4 de 6 turnos van a lo que más rinde, 2 a probar, sin repetir molde ni horario', () => {
    const p = plan();
    expect(p.filter((t) => t.rol === 'rinde').map((t) => t.molde).sort()).toEqual(['a-o-b', 'ciudad-numeros', 'gratis-y-bueno', 'sin-sufrir']);
    expect(p.filter((t) => t.rol === 'probar')).toHaveLength(2);
    expect(new Set(p.map((t) => t.molde)).size).toBe(6);
    expect(p.map((t) => t.hora)).toEqual(seis);
    expect(p[0]?.stem).toBe('2026-12-29-3');
  });
  it('con 4 turnos (desde febrero) uno es de Famoso por barrio y el resto son 2 y 1', () => {
    const p = armarPlan({ fecha: '2027-02-02', pesos }) as Turno[];
    expect(p.map((t) => t.rol).sort()).toEqual(['fijo', 'probar', 'rinde', 'rinde']);
  });
  it('Famoso por barrio va una vez por día, rota entre los turnos del medio y no se cambia por otro (dueño, 29/12/2026)', () => {
    // Enero, 6 turnos: cuatro del medio. Desde febrero, 4 turnos: dos del medio.
    for (const [mes, cuantos, horas] of [['2027-01', 6, ['12:30', '15:30', '18:30', '20:30']], ['2027-02', 4, ['15:30', '18:30', '15:30', '18:30']]] as const) {
      const historia: (Turno & { fecha: string })[] = [];
      for (const d of ['01', '02', '03', '04']) {
        const fecha = `${mes}-${d}`;
        const p = armarPlan({ fecha, pesos, historia }) as Turno[];
        expect(p).toHaveLength(cuantos);
        expect(p.filter((t) => t.molde === 'famoso-por-barrio')).toHaveLength(1);
        historia.push(...p.map((t) => ({ ...t, fecha })));
      }
      expect(historia.filter((t) => t.molde === 'famoso-por-barrio').map((t) => t.hora)).toEqual(horas);
    }
    const otro = { turnos: [{ hora: '15:30', stem: 'a', molde: 'famoso-por-barrio' }] };
    expect(controlar(otro, { a: { molde: 'a-o-b', cambioDePlan: 'Hoy preferimos otro tema para el turno.' } })).toHaveLength(1);
    expect(plan().some((t) => t.molde === 'famoso-por-barrio')).toBe(false);
  });
  it('la prueba abierta tiene su turno mientras le falten piezas y dentro de sus fechas', () => {
    expect(plan({ pruebas: [prueba] }).find((t) => t.prueba === 'p1')?.molde).toBe('escapada-sin-auto');
    const llena = Array.from({ length: 6 }, (_, i) => ({ stem: `x${i}`, fecha: '2026-12-28', hora: '08:00', molde: 'escapada-sin-auto', prueba: 'p1' }));
    expect(plan({ pruebas: [prueba], historia: llena }).some((t) => t.prueba)).toBe(false);
    expect(plan({ pruebas: [{ ...prueba, inicio: '2026-12-30' }] }).some((t) => t.prueba)).toBe(false);
  });
  it('un molde rota al horario donde menos salió', () => {
    const historia = seis.slice(0, 5).map((hora, i) => ({ stem: `s${i}`, fecha: `2026-12-2${i}`, hora, molde: 'gratis-y-bueno' }));
    expect(plan({ historia }).find((t) => t.molde === 'gratis-y-bueno')?.hora).toBe('22:00');
  });
  it('sin pesos igual llena todos los turnos, y todos los moldes existen', () => {
    expect(plan({ pesos: {} })).toHaveLength(6);
    for (const m of MOLDES_ROBOT) expect(MOLDES).toContain(m);
  });
  it('no cambia el plan de un día ya escrito ni dos veces en el mismo día', () => {
    expect(diasPorArmar({}, {}, '2026-12-22')).toEqual(['2026-12-24', '2026-12-25']);
    expect(diasPorArmar({ '2026-12-24': { generado: '2026-12-22' } }, {}, '2026-12-22')).toEqual(['2026-12-25']);
    expect(diasPorArmar({ '2026-12-24': { generado: '2026-12-21' } }, {}, '2026-12-22')).toEqual(['2026-12-24', '2026-12-25']);
    expect(diasPorArmar({}, { '2026-12-24-3': {} }, '2026-12-22')).toEqual(['2026-12-25']);
    expect(diasPorArmar({}, { '2026-12-24': {} }, '2026-12-22')).toEqual(['2026-12-25']);
    // Un extra (serie de barrios, -9) no es un turno: el día se arma igual.
    expect(diasPorArmar({}, { '2026-12-24-9': {} }, '2026-12-22')).toEqual(['2026-12-24', '2026-12-25']);
  });
});

describe('mitad de entretenimiento (dueño, 28/12/2026)', () => {
  const mundos = (p: Turno[]) => p.filter((t) => t.mundo).map((t) => t.mundo);
  it('3 de 6 turnos y 2 de 4 llevan un mundo, distinto y que entra en su molde', () => {
    for (const [p, n] of [[plan(), 3], [armarPlan({ fecha: '2027-02-02', pesos }) as Turno[], 2]] as const) {
      expect(mundos(p)).toHaveLength(n);
      expect(new Set(mundos(p)).size).toBe(n);
      for (const t of p.filter((x) => x.mundo)) expect(MUNDOS_POR_MOLDE[t.molde]).toContain(t.mundo);
    }
  });
  it('se cumple aunque lo que más rinde sea todo gratis y cultural, y nunca en el turno de una prueba', () => {
    const cultural = { moldes: { 'gratis-y-bueno': { indice: 3, n: 9 }, 'barrio-que-no': { indice: 2.5, n: 9 }, 'escapada-sin-auto': { indice: 2, n: 1 } } };
    expect(mundos(armarPlan({ fecha: '2027-02-02', pesos: cultural }) as Turno[])).toHaveLength(2);
    const conPrueba = plan({ pruebas: [{ ...prueba, aplica: { molde: 'a-o-b' } }] });
    expect(conPrueba.find((t) => t.prueba)?.mundo).toBeUndefined();
    expect(mundos(conPrueba)).toHaveLength(3);
  });
  it('la noche va de tarde o de noche, y en 8 días salen los cuatro mundos (con el juego diario quedan 3 turnos libres)', () => {
    const historia: (Turno & { fecha: string })[] = [];
    for (let i = 2; i < 10; i++) {
      const fecha = `2027-01-0${i}`;
      const p = armarPlan({ fecha, pesos: { moldes: { ...pesos.moldes, 'a-o-b': { indice: 1.3, n: 11 } } }, historia }) as Turno[];
      for (const t of p) if (t.mundo === 'noche') expect(t.hora >= '15:30').toBe(true);
      historia.push(...p.map((t) => ({ ...t, fecha })));
    }
    for (const m of Object.keys(MUNDOS)) expect(historia.filter((t) => t.mundo === m).length).toBeGreaterThanOrEqual(2);
  });
  it('el control frena un turno sin mundo o con un museo, aunque haya cambio de plan', () => {
    const p = { turnos: [{ hora: '18:30', stem: 'a', molde: 'a-o-b', mundo: 'noche' }] };
    const tipo = (id?: string) => ({ malba: 'Museo', 'franks-bar': 'Coctelería' })[id ?? ''];
    const cambio = 'Sin fotos libres de los dos lugares.';
    expect(controlar(p, { a: { molde: 'sin-sufrir', cambioDePlan: cambio } }, tipo)).toHaveLength(1);
    expect(controlar(p, { a: { molde: 'a-o-b', mundo: 'noche', link: 'https://www.chehagamos.com/lugares/malba' } }, tipo)).toHaveLength(1);
    expect(controlar(p, { a: { molde: 'sin-sufrir', cambioDePlan: cambio, mundo: 'comer', link: 'https://www.chehagamos.com/lugares/franks-bar' } }, tipo)).toEqual([]);
  });
});

describe('control del plan', () => {
  const p = { turnos: [{ hora: '08:00', stem: 'a', molde: 'a-o-b' }, { hora: '12:30', stem: 'b', molde: 'sin-sufrir', prueba: 'p1' }] };
  it('frena otro molde o una prueba sin marcar', () => {
    expect(controlar(p, { a: { molde: 'mito-o-verdad' }, b: { molde: 'sin-sufrir' } })).toHaveLength(2);
    expect(controlar(p, { a: { molde: 'a-o-b' }, b: { molde: 'sin-sufrir', prueba: 'p1' } })).toEqual([]);
  });
  it('acepta un cambio explicado, y sin plan o sin pieza no dice nada', () => {
    expect(controlar(p, { a: { molde: 'mito-o-verdad', cambioDePlan: 'Sin fotos libres de los dos lugares.' } })).toEqual([]);
    expect(controlar(p, { a: { molde: 'mito-o-verdad', cambioDePlan: 'porque sí' } })).toHaveLength(1);
    expect(controlar(undefined, { a: { molde: 'x' } })).toEqual([]);
  });
  it('cuenta cuántos turnos siguieron el plan', () => {
    expect(cumplimiento({ d: p }, { a: { molde: 'a-o-b' }, b: { molde: 'a-o-b' } })).toEqual({ escritos: 2, siguen: 1 });
  });
});

describe('pruebas que se cierran solas', () => {
  const con = (...valores: number[]) => valores.map((valor, i) => ({ stem: `s${i}`, valor }));
  it('gana apenas junta los aciertos y pierde apenas no los puede juntar', () => {
    expect(evaluarPrueba(prueba, con(900, 800, 700, 600), '2027-01-03')).toMatchObject({ estado: 'gano', cerrada: '2027-01-03' });
    expect(evaluarPrueba(prueba, con(900, 80, 70), '2027-01-03').estado).toBe('abierta');
    expect(evaluarPrueba(prueba, con(900, 80, 70, 60), '2027-01-03').estado).toBe('perdio');
  });
  it('sin definirse a la fecha sigue una semana más, una sola vez', () => {
    const una = evaluarPrueba(prueba, con(900), '2027-01-12');
    expect(una).toMatchObject({ estado: 'abierta', prorrogada: true, lectura: '2027-01-19' });
    expect(evaluarPrueba(una, con(900), '2027-01-20')).toMatchObject({ estado: 'sin_datos' });
  });
  it('solo cuenta las piezas de esa prueba, de su red y con las horas cumplidas', () => {
    const f = { stem: 'a', red: 'instagram', prueba: 'p1', alcance: 700, edad: 50 };
    expect(medidasDe(prueba, [f, { ...f, edad: 30 }, { ...f, red: 'tiktok' }, { ...f, prueba: null }])).toEqual([{ stem: 'a', valor: 700, edad: 50 }]);
  });
  it('el registro rechaza lo que no se puede medir y más de dos a la vez', () => {
    expect(problemasDePruebas([prueba])).toEqual([]);
    expect(problemasDePruebas([{ ...prueba, red: 'tiktok' }])).toHaveLength(1);
    expect(problemasDePruebas([{ ...prueba, estado: 'gano' }])).toHaveLength(1);
    expect(problemasDePruebas(['1', '2', '3'].map((id) => ({ ...prueba, id })))).toHaveLength(1);
  });
  it('se ve en el registro único de experimentos', () => {
    const e = medicionComoExperimento({ ...prueba, resultado: { medidas: 2, aciertos: 1 } });
    const r = evaluar({ registro: { experimentos: [e] }, hoy: '2027-01-08' });
    expect(r.filas[0].dato).toBe('1 de 2 piezas pasaron la meta');
  });
});
