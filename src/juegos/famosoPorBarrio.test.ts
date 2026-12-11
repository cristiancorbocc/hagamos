import { describe, expect, it } from 'vitest';
import { EXCLUIDOS, FAMOSOS } from './famosos';
import {
  BARRIOS_DE_TRES,
  CON_BARRIO,
  PARES_POR_CADENA,
  alternarAnulada,
  anio,
  anotar,
  armarPlan,
  avanzar,
  cadenasPorEquipo,
  duracionReal,
  duracionEstimada,
  famoso,
  ganadorDesempate,
  leerPartida,
  masCercanos,
  nuevaPartida,
  pistas,
  pistasFinal,
  CON_HITOS,
  armarCadena,
  hitosDe,
  indicesHitos,
  pistaOrigen,
  preguntasAnio,
  rng,
  leerVistos,
  sumarVistos,
  preguntaBarrio,
  puntajes,
  puntosAnio,
  puntosApuesta,
  puntosCadena,
  puntosPistas,
  puntosQuien,
  retomar,
  topeApuesta,
  type CantidadPreguntas,
  type Config,
} from './famosoPorBarrio';

const equipos = (n: number) => Array.from({ length: n }, (_, i) => ({ nombre: `E${i}`, color: 'naranja' as const }));
const config = (T: number, P: CantidadPreguntas, semilla = 1): Config => ({ equipos: equipos(T), preguntas: P, tiempo: 60, semilla });

describe('datos de los famosos', () => {
  it('ninguno de los que quedaron fuera a propósito vuelve a entrar (criterio 5: causas judiciales resonantes)', () => {
    expect(EXCLUIDOS).toContain('hector-veira');
    expect(FAMOSOS.filter((f) => EXCLUIDOS.includes(f.id)).map((f) => f.nombre)).toEqual([]);
  });

  it('Moria Casán y Gerardo Sofovich se quedan (decisión del dueño, 09/12/2026)', () => {
    const ids = FAMOSOS.map((f) => f.id);
    expect(ids).toContain('moria-casan');
    expect(ids).toContain('gerardo-sofovich');
    expect(EXCLUIDOS).not.toContain('moria-casan');
    expect(EXCLUIDOS).not.toContain('gerardo-sofovich');
  });

  it('son 146 (150 aprobados, menos 3 con datos que no coinciden y 1 excluido), sin ids repetidos, con fecha válida y Wikidata', () => {
    expect(FAMOSOS).toHaveLength(146);
    expect(new Set(FAMOSOS.map((f) => f.id)).size).toBe(146);
    for (const f of FAMOSOS) {
      expect(f.nacio).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(f.wikidata).toMatch(/^Q\d+$/);
      expect(f.disciplina.length).toBeGreaterThan(2);
      if (f.barrio) {
        expect(f.vinculo).toBeDefined();
        expect([1, 2]).toContain(f.fuentesBarrio);
      }
    }
  });
  it('alcanzan para "Del mismo barrio"', () => {
    expect(BARRIOS_DE_TRES.length).toBeGreaterThanOrEqual(8);
  });
  it('la pregunta de barrio usa el vínculo verificado', () => {
    expect(preguntaBarrio(famoso('charly-garcia'))).toBe('¿En qué barrio se crió Charly García?');
    expect(preguntaBarrio(famoso('trueno'))).toBe('¿En qué barrio nació Trueno?');
  });
  it('la primera pista es el barrio y el año', () => {
    expect(pistaOrigen(famoso('marta-minujin'))).toBe('Nací en San Telmo en 1943.');
    expect(pistaOrigen(famoso('charly-garcia'))).toBe('Nací en 1951 y me crié en Caballito.');
    // Todos son de la Ciudad: eso no es pista. Sin barrio verificado, el famoso no entra en ¿Quién soy? (dueño, 11/12).
    expect(CON_HITOS.every((f) => CON_BARRIO.includes(f))).toBe(true);
    for (const f of CON_HITOS) expect(pistaOrigen(f)).not.toMatch(/Ciudad de Buenos Aires|undefined/);
  });
});

describe('sorteo de la partida', () => {
  for (const T of [2, 3, 4])
    for (const P of [2, 3, 4] as const)
      it(`${T} equipos, ${P} preguntas: misma cantidad para todos y sin repetir protagonistas`, () => {
        for (const semilla of [1, 2, 3, 99, 12345]) {
          const plan = armarPlan(config(T, P, semilla));
          expect(plan.r1).toHaveLength(T * P);
          expect(plan.r5).toHaveLength(T * P);
          expect(plan.r2).toHaveLength(2 * P);
          expect(preguntasAnio(P)).toBe(2 * P);
          expect(plan.r4).toHaveLength(2 * P);
          expect(plan.r3).toHaveLength(T * cadenasPorEquipo(P));
          for (let e = 0; e < T; e++) {
            expect(plan.r1.filter((q) => q.equipo === e)).toHaveLength(P);
            expect(plan.r5.filter((q) => q.equipo === e)).toHaveLength(P);
            expect(plan.r3.filter((q) => q.equipo === e)).toHaveLength(cadenasPorEquipo(P));
          }
          const prot = [...plan.r1.map((q) => q.famoso), ...plan.r2.map((q) => q.famoso), ...plan.r4.map((q) => q.famoso), ...plan.r6.map((q) => q.famoso), ...plan.desempate];
          expect(new Set(prot).size).toBe(prot.length);
          for (const q of plan.r1) {
            expect(new Set(q.opciones).size).toBe(4);
            expect(q.opciones).toContain(q.correcta);
            expect(famoso(q.famoso).barrio).toBe(q.correcta);
          }
          for (const c of plan.r3) {
            expect(c.pares).toHaveLength(PARES_POR_CADENA);
            for (const [a, b] of c.pares) expect(anio(famoso(a))).not.toBe(anio(famoso(b)));
          }
          for (const q of plan.r5) {
            expect(new Set(q.opciones).size).toBe(4);
            const otros = q.opciones.filter((o) => o !== q.intruso);
            expect(otros.every((o) => famoso(o).barrio === q.barrio)).toBe(true);
            expect(famoso(q.intruso).barrio).not.toBe(q.barrio);
          }
        }
      });

  it('la misma semilla da la misma partida', () => {
    expect(armarPlan(config(3, 3, 7))).toEqual(armarPlan(config(3, 3, 7)));
  });
  it('las rondas de barrio solo usan famosos con barrio', () => {
    const ids = new Set(CON_BARRIO.map((f) => f.id));
    const plan = armarPlan(config(4, 4));
    expect(plan.r1.every((q) => ids.has(q.famoso))).toBe(true);
  });
});

describe('puntos', () => {
  it('año por cercanía', () => {
    expect(puntosAnio(1959, 1959)).toBe(10);
    expect(puntosAnio(1957, 1959)).toBe(6);
    expect(puntosAnio(1964, 1959)).toBe(3);
    expect(puntosAnio(1965, 1959)).toBe(0);
  });
  it('+2 al más cercano solo si nadie lo clavó; empate = los dos', () => {
    expect(masCercanos([1950, 1959], 1959)).toEqual([]);
    expect(masCercanos([1950, 1968, null], 1959)).toEqual([0, 1]);
    expect(masCercanos([1950, 1957, null], 1959)).toEqual([1]);
  });
  it('mano a mano (2 equipos) el +2 del más cercano no cuenta', () => {
    expect(masCercanos([1950, 1957], 1959)).toEqual([]);
    expect(masCercanos([1950, null], 1959)).toEqual([]);
  });
  it('cadena: el que nació primero se queda y desafía al siguiente', () => {
    for (let s = 1; s <= 200; s++) {
      const pares = armarCadena(rng(s));
      expect(pares).toHaveLength(PARES_POR_CADENA);
      const ids = new Set(pares.flat());
      expect(ids.size).toBe(PARES_POR_CADENA + 1);
      for (let k = 0; k + 1 < pares.length; k++) {
        const [a, b] = pares[k]!.map(famoso);
        const antes = anio(a!) < anio(b!) ? a! : b!;
        expect(pares[k + 1]).toContain(antes.id);
      }
    }
  });
  it('cadena, pistas y apuestas', () => {
    expect(puntosCadena(3)).toBe(6);
    expect(puntosCadena(8)).toBe(20);
    expect([1, 2, 3, 4, 5].map(puntosPistas)).toEqual([10, 8, 6, 4, 2]);
    expect(puntosQuien(2, true)).toBe(8);
    expect(puntosQuien(2, false)).toBe(0);
    expect(puntosQuien(null, true)).toBe(0);
    expect(puntosApuesta(50, true, 30)).toBe(30);
    expect(puntosApuesta(8, true, 4)).toBe(4);
    expect(puntosApuesta(10, true, 0)).toBe(0);
    expect(topeApuesta(37)).toBe(37);
    expect(puntosApuesta(20, false, 12)).toBe(-12);
  });
  it('desempate: gana el más cercano; si empatan, otra pregunta', () => {
    expect(ganadorDesempate([{ equipo: 0, anio: 1950 }, { equipo: 2, anio: 1955 }], 1956)).toBe(2);
    expect(ganadorDesempate([{ equipo: 0, anio: 1950 }, { equipo: 2, anio: 1962 }], 1956)).toBeNull();
  });
  it('duración estimada (tabla de las reglas)', () => {
    expect(duracionEstimada(2, 2, 60)).toBe(39);
    expect(duracionEstimada(2, 3, 60)).toBe(56);
    expect(duracionEstimada(4, 4, 60)).toBe(105);
    expect(duracionEstimada(2, 3, 30)).toBeLessThan(duracionEstimada(2, 3, 90));
  });
});

describe('historial y partida', () => {
  it('el marcador es la suma del historial; anular no borra', () => {
    let p = nuevaPartida(config(2, 3));
    p = anotar(p, { ronda: 1, equipo: 0, puntos: 10, motivo: 'acertó', tipo: 'juego' });
    p = anotar(p, { ronda: 1, equipo: 1, puntos: 5, motivo: 'rebote', tipo: 'juego' });
    expect(puntajes(p)).toEqual([10, 5]);
    p = alternarAnulada(p, 1);
    expect(puntajes(p)).toEqual([0, 5]);
    expect(p.historial).toHaveLength(2);
    expect(p.historial[0]!.anulada).toBe(true);
  });
  it('recorre las rondas con pausa entre cada una', () => {
    let p = nuevaPartida(config(2, 2));
    const fases: string[] = [];
    for (let k = 0; k < 200 && p.fase.tipo !== 'fin'; k++) {
      p = avanzar(p);
      fases.push(p.fase.tipo === 'pausa' ? `pausa${p.fase.ronda}` : p.fase.tipo);
    }
    expect(fases.filter((f) => f.startsWith('pausa'))).toEqual(['pausa1', 'pausa2', 'pausa3', 'pausa4', 'pausa5']);
    expect(fases).toContain('apuestas');
    // Todos empatados en 0: hay desempate antes del fin.
    expect(fases.at(-2)).toBe('desempate');
  });
  it('si se corta con una pregunta en pantalla, se sortea otra para el mismo equipo', () => {
    let p = avanzar(avanzar(nuevaPartida(config(2, 3))));
    expect(p.fase).toEqual({ tipo: 'pregunta', ronda: 1, i: 0 });
    const antes = p.plan.r1[0]!;
    p = retomar(p);
    expect(p.plan.r1[0]!.famoso).not.toBe(antes.famoso);
    expect(p.plan.r1[0]!.equipo).toBe(antes.equipo);
  });
  it('lee solo partidas válidas y no vencidas', () => {
    const p = nuevaPartida(config(2, 3), 1000);
    expect(leerPartida(JSON.stringify(p), 2000)).not.toBeNull();
    expect(leerPartida(JSON.stringify(p), 1000 + 13 * 3600 * 1000)).toBeNull();
    expect(leerPartida('{roto', 2000)).toBeNull();
    expect(leerPartida(null)).toBeNull();
  });

  it('las pistas: barrio y año primero, después hitos en orden, sin mes ni iniciales', () => {
    expect(CON_HITOS.length).toBeGreaterThanOrEqual(50);
    for (const f of CON_HITOS) {
      const juegos = new Set<string>();
      for (let v = 1; v <= 40; v++) {
        const idx = indicesHitos(f, v);
        juegos.add(idx.join());
        expect(idx).toHaveLength(4);
        expect([...idx].sort((a, b) => a - b)).toEqual(idx);
        expect(new Set(idx).size).toBe(4);
        const ps = pistas(f, v);
        expect(ps).toHaveLength(5);
        expect(ps[0]).toBe(pistaOrigen(f));
        for (const t of ps) expect(t, f.id).not.toMatch(/iniciales|Mi nombre empieza|Lo mío es/);
        const fin = pistasFinal(f, v);
        expect(fin).toHaveLength(3);
        expect(fin[2]).toBe(hitosDe(f).at(-1));
      }
      if (hitosDe(f).length >= 6) expect(juegos.size, f.id).toBeGreaterThan(4);
    }
  });

  it('partida tras partida salen famosos nuevos hasta agotar la lista', () => {
    const equipos = [
      { nombre: 'A', color: 'naranja' as const },
      { nombre: 'B', color: 'azul' as const },
      { nombre: 'C', color: 'verde' as const },
    ];
    let vistos: string[] = [];
    const salieron: string[] = [];
    for (let k = 0; k < 6; k++) {
      const plan = armarPlan({ equipos, preguntas: 3, semilla: 100 + k }, vistos);
      const prota = [...plan.r2, ...plan.r4, ...plan.r6].map((q) => q.famoso);
      // Mientras queden famosos sin salir, ninguno se repite entre partidas ("¿Quién soy?" sale de un grupo más chico).
      const conPistas = [...plan.r4, ...plan.r6].map((q) => q.famoso);
      const quedanPistas = CON_HITOS.filter((f) => !vistos.includes(f.id)).length;
      if (salieron.length + prota.length <= FAMOSOS.length && quedanPistas >= conPistas.length + plan.r1.length)
        for (const id of prota) expect(salieron).not.toContain(id);
      salieron.push(...prota, ...plan.r1.map((q) => q.famoso));
      vistos = sumarVistos(vistos, plan);
    }
    expect(new Set(vistos).size).toBe(vistos.length);
    expect(leerVistos(JSON.stringify(['charly-garcia', 'no-existe', 3]))).toEqual(['charly-garcia']);
    expect(leerVistos('{roto')).toEqual([]);
  });
});

describe('duración real (prueba cronometrada con dos mesas, JUE-06)', () => {
  it('anota cuándo arranca cada ronda y cuándo termina; el final muestra los minutos', () => {
    let p = nuevaPartida(config(2, 3), 0);
    expect(duracionReal(p)).toBeNull();
    let t = 0;
    while (p.fase.tipo !== 'fin') {
      t += 60_000;
      p = avanzar(p, t);
    }
    const d = duracionReal(p)!;
    expect(d.rondas).toHaveLength(6);
    expect(d.rondas.every((m) => m >= 1)).toBe(true);
    expect(d.rondas.reduce((a, b) => a + b, 0)).toBe(d.total);
    // Sobrevive a guardarse en el navegador (las claves vuelven como texto).
    expect(duracionReal(JSON.parse(JSON.stringify(p)))).toEqual(d);
    // Una partida guardada antes de esto, o a medias, no muestra duración.
    expect(duracionReal({ tiempos: { rondas: { 1: 0 }, fin: 60_000 } })).toBeNull();
  });
});
