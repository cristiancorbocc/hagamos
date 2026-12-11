/**
 * QA exhaustivo del sorteo (dueño, 08/12/2026: "que esté perfecto para salir"): todas las combinaciones de 2, 3 y 4
 * equipos × 2, 3 y 4 preguntas × 30, 60 y 90 segundos, muchas semillas y partidas seguidas con memoria de vistos.
 * JUEGOS_QA=todas sube a 300 semillas por combinación.
 */
import { describe, expect, it } from 'vitest';
import { FAMOSOS } from './famosos';
import {
  CON_BARRIO,
  PARES_POR_CADENA,
  anio,
  armarPlan,
  cadenasPorEquipo,
  duracionEstimada,
  MINUTOS_MINIMOS,
  famoso,
  nuevaPartida,
  pistas,
  pistasFinal,
  protagonistas,
  reemplazarPregunta,
  sumarVistos,
  CON_HITOS,
  type CantidadPreguntas,
  type Plan,
  type Tiempo,
} from './famosoPorBarrio';

const TODAS = process.env.JUEGOS_QA === 'todas';
const SEMILLAS = TODAS ? 300 : 25;
const equipos = (n: number) => (['naranja', 'azul', 'verde', 'violeta'] as const).slice(0, n).map((color, i) => ({ nombre: `Equipo ${i + 1}`, color }));

function validar(plan: Plan, T: number, P: CantidadPreguntas) {
  expect(plan.r1).toHaveLength(T * P);
  expect(plan.r2).toHaveLength(2 * P);
  for (const q of [...plan.r4, ...plan.r6]) expect(CON_HITOS.map((f) => f.id)).toContain(q.famoso);
  expect(plan.r3).toHaveLength(T * cadenasPorEquipo(P));
  expect(plan.r4).toHaveLength(2 * P);
  expect(plan.r5).toHaveLength(T * P);
  expect(plan.r6).toHaveLength(1);
  expect(plan.desempate).toHaveLength(3);
  for (let e = 0; e < T; e++) {
    expect(plan.r1.filter((q) => q.equipo === e)).toHaveLength(P);
    expect(plan.r5.filter((q) => q.equipo === e)).toHaveLength(P);
    expect(plan.r3.filter((q) => q.equipo === e)).toHaveLength(cadenasPorEquipo(P));
  }
  // El turno rota: nunca el mismo equipo dos veces seguidas en las rondas por turno.
  for (const r of [plan.r1, plan.r5]) for (let k = 1; k < r.length; k++) expect(r[k]!.equipo).not.toBe(r[k - 1]!.equipo);
  // Ningún protagonista se repite en la partida.
  const prot = [...plan.r1, ...plan.r2, ...plan.r4, ...plan.r6].map((q) => q.famoso).concat(plan.desempate);
  expect(new Set(prot).size).toBe(prot.length);
  for (const q of plan.r1) {
    expect(new Set(q.opciones).size).toBe(4);
    expect(q.opciones).toContain(q.correcta);
    expect(famoso(q.famoso).barrio).toBe(q.correcta);
  }
  for (const c of plan.r3) {
    expect(c.pares).toHaveLength(PARES_POR_CADENA);
    for (const [a, b] of c.pares) {
      expect(a).not.toBe(b);
      expect(anio(famoso(a))).not.toBe(anio(famoso(b)));
    }
    // El que nació primero se queda para el par siguiente.
    for (let k = 0; k + 1 < c.pares.length; k++) {
      const [a, b] = c.pares[k]!.map(famoso);
      expect(c.pares[k + 1]).toContain((anio(a!) < anio(b!) ? a! : b!).id);
    }
  }
  for (const q of plan.r5) {
    expect(new Set(q.opciones).size).toBe(4);
    expect(q.opciones).toContain(q.intruso);
    expect(q.opciones.filter((o) => famoso(o).barrio === q.barrio)).toHaveLength(3);
    expect(famoso(q.intruso).barrio).toBeDefined();
    expect(famoso(q.intruso).barrio).not.toBe(q.barrio);
  }
  for (const q of [...plan.r4, ...plan.r6]) expect(q.variante).toBeTypeOf('number');
}

describe('sorteo: todas las combinaciones', () => {
  for (const T of [2, 3, 4])
    for (const P of [2, 3, 4] as const)
      for (const t of [30, 60, 90] as const)
        it(`${T} equipos · ${P} preguntas · ${t} s`, () => {
          for (let s = 1; s <= SEMILLAS; s++) {
            const p = nuevaPartida({ equipos: equipos(T), preguntas: P, tiempo: t as Tiempo, semilla: s * 7919 + T * 31 + P });
            validar(p.plan, T, P);
            // Una pregunta cortada se reemplaza por otra válida en cualquier ronda.
            for (const ronda of [1, 2, 3, 4, 5, 6]) {
              const i = 0;
              validar(reemplazarPregunta(p.plan, ronda, i, s + ronda), T, P);
            }
          }
          // Piso del dueño (09/12/2026): ninguna partida de menos de 20 minutos.
          expect(duracionEstimada(T, P, t as Tiempo)).toBeGreaterThanOrEqual(MINUTOS_MINIMOS);
        }, 600_000);
});

describe('partida tras partida (memoria de vistos)', () => {
  for (const T of [2, 3, 4])
    for (const P of [2, 3, 4] as const)
      it(`${T} equipos · ${P} preguntas: 40 partidas seguidas sin fallar y rotando`, () => {
        let vistos: string[] = [];
        const aparecidos = new Set<string>();
        for (let k = 0; k < 40; k++) {
          const plan = armarPlan({ equipos: equipos(T), preguntas: P, semilla: 1000 + k }, vistos);
          validar(plan, T, P);
          // Mientras queden famosos sin salir en cada grupo, la pregunta usa uno nuevo. "¿Quién soy?" y la final salen
          // de un grupo más chico (con hitos y barrio), que comparte famosos con la ronda 1.
          const conPistas = [...plan.r4, ...plan.r6].map((q) => q.famoso);
          const nuevos = [...plan.r2.map((q) => q.famoso), ...conPistas];
          const sinSalir = FAMOSOS.filter((f) => !vistos.includes(f.id)).length;
          const sinSalirPistas = CON_HITOS.filter((f) => !vistos.includes(f.id)).length;
          if (sinSalirPistas >= conPistas.length + plan.r1.length && sinSalir >= nuevos.length + plan.r1.length)
            for (const id of nuevos) expect(vistos).not.toContain(id);
          protagonistas(plan).forEach((id) => aparecidos.add(id));
          vistos = sumarVistos(vistos, plan);
          expect(vistos.length).toBeLessThanOrEqual(FAMOSOS.length);
        }
        // En 40 partidas aparecen todos los famosos.
        expect(aparecidos.size).toBe(FAMOSOS.length);
      }, 600_000);
});

describe('pistas de todos los famosos', () => {
  it('cada famoso, con cualquier sorteo, tiene pistas completas y sin datos vacíos', () => {
    for (const f of CON_HITOS)
      for (let v = 0; v < (TODAS ? 200 : 40); v++) {
        const ps = [...pistas(f, v), ...pistasFinal(f, v), ...pistas(f)];
        for (const t of ps) {
          expect(t, f.id).not.toMatch(/undefined|NaN|null|\(\)|\s\./);
          expect(t.length, f.id).toBeGreaterThan(8);
        }
        expect(new Set(pistas(f, v)).size).toBe(5);
        // Ninguna pista dice el nombre.
        const apellido = f.nombre.split(' ').at(-1)!;
        for (const t of ps) if (apellido.length > 3) expect(t.includes(apellido), `${f.id}: ${t}`).toBe(false);
        expect(CON_BARRIO).toContain(f);
      }
  }, 600_000);
});
