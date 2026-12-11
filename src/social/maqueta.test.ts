// Maqueta del video (dueño, 11/12/2026: "los subtítulos se pisan con el texto, el texto con los mapas: hay que ordenar
// los videos como un todo"). Prueba la matemática pura de remotion/src/maqueta.ts con los peores casos (título de 3
// renglones, kicker de 2, porqué larguísimo, mapa, con y sin voz, subtítulos abajo y arriba) y las reglas del chequeo
// de choques (remotion/scripts/choques-reglas.mjs). El chequeo contra el DOM real corre con Chrome en
// remotion/scripts/choques.mjs (no en este test).
import { describe, expect, it } from 'vitest';
import { AIRE, SUBS_ALTO_MAX, bandaSubs, lodiceLaVoz, maquetaCierre, maquetaDato, maquetaParada, maquetaVersus, partirFrase, regionEscena, renglonesSubs, type EntradaParada, type Maqueta } from '../../remotion/src/maqueta';
import { frasesSubs } from '../../remotion/src/frases';
import { SUBS, ZONA } from '../../remotion/src/zonas';
import type { Palabra } from '../../remotion/src/marca';
// @ts-expect-error módulo .mjs sin tipos
import { ZONA_SEGURA, cuadrosAMedir, problemasDeCuadro, vozDePrueba } from '../../remotion/scripts/choques-reglas.mjs';

const base: EntradaParada = { conVoz: true, vozTexto: '', subs: 'abajo', chip: true, chipHora: false, nombre: 'Bar de Cao', factorTitulo: 1.08, mapa: 0 };
const NOMBRE_LARGO = 'Confitería y Restaurante Histórico del Molino de Callao';
const PORQUE_LARGO = 'Empezó como almacén de barrio en 1930 y hoy es el café histórico donde se juntan los vecinos de San Cristóbal, con mesas de mármol, medialunas calientes y una vidriera que no cambió en noventa años. '.repeat(2);

const choca = (m: Maqueta) => {
  const faltaMapa = m.mapa ? m.pilaTop < m.mapa.top + m.mapa.height + AIRE : false;
  return faltaMapa || m.pilaTop < m.region.top;
};

describe('franja de subtítulos', () => {
  it('dos renglones de subtítulo caben en la franja reservada', () => {
    expect(SUBS_ALTO_MAX).toBeLessThanOrEqual(SUBS.alto);
  });
  it('la franja de abajo queda dentro de la zona segura y la de arriba debajo de la barra de paradas', () => {
    const b = bandaSubs('abajo');
    expect(b.bottom).toBeLessThanOrEqual(1920 - ZONA.abajo);
    expect(b.top).toBeGreaterThan(ZONA.arriba);
    expect(bandaSubs('arriba', true).top).toBeGreaterThanOrEqual(ZONA.arriba + 60);
  });
  it('la escena con subtítulos abajo termina por encima de la franja; sin voz, en el borde de la zona', () => {
    expect(regionEscena(true, 'abajo', false).bottom).toBeLessThanOrEqual(bandaSubs('abajo').top - SUBS.aire);
    expect(regionEscena(false, 'abajo', false).bottom).toBeLessThanOrEqual(1920 - ZONA.abajo);
  });
});

describe('partirFrase: ningún subtítulo pasa de dos renglones', () => {
  const pal = (ws: string[]): Palabra[] => ws.map((w, i) => ({ w, t0: i * 0.4, t1: i * 0.4 + 0.35 }));
  it('una frase corta queda entera', () => {
    expect(partirFrase(pal(['A', 'una', 'cuadra', 'de']))).toHaveLength(1);
  });
  it('una frase de palabras largas se parte, cada mitad cabe en 2 renglones y no se pierde ni se reordena nada', () => {
    const f = pal(['extraordinariamente', 'espectacular', 'arquitectura', 'contemporánea', 'latinoamericana', 'internacional']);
    expect(renglonesSubs(f.map((p) => p.w))).toBeGreaterThan(2);
    const partes = partirFrase(f);
    expect(partes.length).toBeGreaterThan(1);
    for (const p of partes) expect(renglonesSubs(p.map((x) => x.w))).toBeLessThanOrEqual(2);
    expect(partes.flat().map((p) => p.w)).toEqual(f.map((p) => p.w));
  });
  it('frasesSubs: todas las frases de un guion largo respetan el tope', () => {
    const texto = 'Confitería extraordinariamente tradicional internacional, con arquitectura contemporánea latinoamericana y mesas espectaculares frente al Congreso.';
    const voz = vozDePrueba([texto]);
    for (const f of frasesSubs(voz.palabras)) expect(renglonesSubs(f.map((p: Palabra) => p.w))).toBeLessThanOrEqual(2);
  });
});

describe('maquetaParada: nada se pisa', () => {
  const casos: [string, Partial<EntradaParada>][] = [
    ['título de 3 renglones, porqué largo, mapa, voz, subtítulos abajo', { nombre: NOMBRE_LARGO, porque: PORQUE_LARGO, mapa: 300, antes: 'A una cuadra de Corrientes y de todo lo demás:' }],
    ['kicker de 2 renglones sin voz', { conVoz: false, antes: 'Café histórico entre cafés de barrio y de la costanera norte:', nombre: 'Bar de Cao', porque: 'Empezó como almacén.' }],
    ['tarjeta editorial (mapa 340 y número fijo) con voz', { mapa: 340, alturaFija: 210, nombre: NOMBRE_LARGO, porque: PORQUE_LARGO }],
    ['subtítulos arriba y barra de paradas', { subs: 'arriba', recorrido: true, mapa: 300, nombre: NOMBRE_LARGO, porque: PORQUE_LARGO }],
    ['evitar sin voz', { conVoz: false, evitar: 'Ir un sábado a la tarde', porque: PORQUE_LARGO, mapa: 300 }],
    ['con hora y chips', { chipHora: true, porque: PORQUE_LARGO, mapa: 300, nombre: 'Museo Nacional de Arte Decorativo' }],
  ];
  for (const [nombre, extra] of casos)
    it(nombre, () => {
      const m = maquetaParada({ ...base, ...extra });
      expect(m.entra).toBe(true);
      expect(choca(m)).toBe(false);
      // La pila se apoya sobre la franja de subtítulos (nunca la pisa) y el mapa queda dentro de la zona segura.
      if (m.subs && (extra.subs ?? 'abajo') === 'abajo') expect(1920 - m.pilaAbajo).toBeLessThanOrEqual(m.subs.top - SUBS.aire);
      if (m.subs && extra.subs === 'arriba') expect(m.pilaTop).toBeGreaterThanOrEqual(m.subs.bottom);
      if (m.mapa) {
        expect(m.mapa.left).toBeGreaterThanOrEqual(ZONA.izq);
        expect(m.mapa.left + m.mapa.width).toBeLessThanOrEqual(ZONA.x2);
        expect(m.mapa.top).toBeGreaterThanOrEqual(ZONA.arriba);
        if (m.subs && extra.subs === 'arriba') expect(m.mapa.top).toBeGreaterThanOrEqual(m.subs.bottom);
        else if (m.subs) expect(m.mapa.top + m.mapa.height).toBeLessThanOrEqual(m.subs.top);
      }
      expect(m.pilaTop).toBeGreaterThanOrEqual(ZONA.arriba);
    });

  it('el recorte va en el orden del dueño: primero el mapa, después el porqué, después el título', () => {
    const m = maquetaParada({ ...base, mapa: 300, nombre: NOMBRE_LARGO, porque: PORQUE_LARGO });
    const notas = m.notas;
    const iMapa = notas.findIndex((n) => n.startsWith('mapa de'));
    const iPorque = notas.findIndex((n) => n.includes('porqué'));
    const iTitulo = notas.findIndex((n) => n.startsWith('título'));
    if (iPorque >= 0) expect(iMapa).toBeGreaterThanOrEqual(0);
    if (iTitulo >= 0) expect(iPorque).toBeGreaterThanOrEqual(0);
    if (iPorque >= 0 && iTitulo >= 0) expect(iPorque).toBeLessThan(iTitulo);
  });

  it('con voz, el kicker que repite lo que dice la voz no se dibuja; sin voz sí', () => {
    const voz = 'Los Galgos: a una cuadra de Corrientes, abierto desde 1930.';
    expect(maquetaParada({ ...base, antes: 'A una cuadra de Corrientes:', vozTexto: voz }).kicker).toBeNull();
    expect(maquetaParada({ ...base, conVoz: false, antes: 'A una cuadra de Corrientes:' }).kicker).not.toBeNull();
    expect(maquetaParada({ ...base, antes: 'Entrada libre para todos los públicos:', vozTexto: voz }).kicker).not.toBeNull();
    expect(lodiceLaVoz('Café histórico entre cafés de barrio:', 'Hoy es un café histórico de San Cristóbal. ¿Teatro o barrio?')).toBe(true);
  });

  it('el kicker de dos renglones cuenta con sus dos renglones (no se monta sobre el título)', () => {
    const m = maquetaParada({ ...base, conVoz: false, antes: 'Café histórico entre cafés de barrio y de la costanera norte:', mapa: 0 });
    expect(m.kicker!.lineas.length).toBeGreaterThanOrEqual(1);
    expect(m.kicker!.alto).toBeGreaterThanOrEqual(m.kicker!.lineas.length * m.kicker!.tamaño);
  });

  it('el nivel que pide el chequeo de choques fuerza un recorte más', () => {
    const a = maquetaParada({ ...base, mapa: 300, porque: 'Corto.' });
    const b = maquetaParada({ ...base, mapa: 300, porque: 'Corto.', nivel: 2 });
    expect(b.recorte).toBeGreaterThan(a.recorte);
    expect(b.mapa === null || (a.mapa !== null && b.mapa.width < a.mapa.width)).toBe(true);
  });
});

describe('maquetaDato, versus y cierre', () => {
  it('el dato entra con el texto más largo, con y sin mapa, y no pisa la franja de subtítulos', () => {
    const texto = 'Se inauguró en 1930 y todavía conserva las mesas de mármol originales, la barra de madera y el reloj del salón.';
    for (const mapa of [0, 340]) {
      const m = maquetaDato({ conVoz: true, texto, mapa, alturaFija: mapa ? 210 : 0 });
      expect(m.entra).toBe(true);
      expect(1920 - m.pilaAbajo).toBeLessThanOrEqual(m.subs!.top - SUBS.aire);
      if (m.mapa) expect(m.mapa.top + m.mapa.height + AIRE).toBeLessThanOrEqual(m.pilaTop);
    }
  });

  it('versus con voz: el nombre de B cabe entre el VS y los subtítulos y nada se cruza', () => {
    const v = maquetaVersus(true, 'abajo');
    expect(v.nombreB.bottom).toBeLessThanOrEqual(v.subs!.top - SUBS.aire);
    expect(v.nombreB.top).toBeGreaterThanOrEqual(v.vs.top + v.vs.height);
    expect(v.nombreA.bottom).toBeLessThanOrEqual(v.vs.top);
    expect(v.nombreA.top).toBeGreaterThanOrEqual(v.etiqueta.bottom);
    expect(v.nombreB.bottom - v.nombreB.top).toBeGreaterThanOrEqual(100);
  });
  it('duelo: A arriba de la pregunta, B abajo, ninguna en la franja de subtítulos', () => {
    const v = maquetaVersus(true, 'abajo');
    expect(v.filaA.top + v.filaA.alto).toBeLessThanOrEqual(v.pregunta.top);
    expect(v.filaB.top).toBeGreaterThanOrEqual(v.pregunta.top + v.pregunta.height);
    expect(v.filaB.top + v.filaB.alto).toBeLessThanOrEqual(v.subs!.top - SUBS.aire);
    expect(v.filaA.top).toBeGreaterThanOrEqual(ZONA.arriba);
  });
  it('versus sin voz mantiene el corte al medio', () => {
    expect(maquetaVersus(false).corte).toBe(960);
  });
  it('el logo del cierre queda debajo de la frase y dentro de la zona', () => {
    const c = maquetaCierre();
    expect(c.logo.top).toBeGreaterThan(c.frase.bottom);
    expect(c.logo.bottom).toBeLessThanOrEqual(1920 - ZONA.abajo + 20);
  });
});

describe('reglas del chequeo de choques', () => {
  const capa = (c: string, x: number, y: number, w: number, h: number, extra = {}) => ({ c, e: 'a', listo: true, x, y, w, h, ...extra });
  it('detecta dos capas que se cruzan (subtítulo contra título)', () => {
    const ps = problemasDeCuadro([capa('titulo', 90, 1000, 700, 200), capa('subs', 90, 1150, 700, 170)]);
    expect(ps.some((p: { tipo: string }) => p.tipo === 'cruce')).toBe(true);
  });
  it('detecta el mapa debajo del texto', () => {
    expect(problemasDeCuadro([capa('mapa', 580, 380, 300, 300), capa('kicker', 90, 600, 700, 120)])).toHaveLength(1);
  });
  it('capas separadas y dentro de la zona no dan problemas', () => {
    expect(problemasDeCuadro([capa('mapa', 580, 380, 300, 300), capa('titulo', 90, 720, 700, 300), capa('subs', 100, 1170, 700, 168)])).toEqual([]);
  });
  it('una capa fuera de la zona segura se marca; una que todavía rebota (no lista) no cuenta', () => {
    expect(problemasDeCuadro([capa('titulo', 90, 1300, 700, 200)]).some((p: { tipo: string }) => p.tipo === 'zona')).toBe(true);
    expect(problemasDeCuadro([capa('titulo', 90, 1000, 700, 200, { listo: false }), capa('subs', 90, 1150, 700, 170)])).toEqual([]);
  });
  it('la zona es la universal', () => {
    expect(ZONA_SEGURA).toEqual({ x: ZONA.izq, y: ZONA.arriba, x2: ZONA.x2, y2: 1920 - ZONA.abajo });
  });
  it('cuadrosAMedir cubre todo el video y vozDePrueba da marcas crecientes', () => {
    const fs = cuadrosAMedir(900, 12);
    expect(fs[0]).toBeLessThanOrEqual(12);
    expect(fs.at(-1)).toBeGreaterThan(880);
    const v = vozDePrueba(['Uno dos tres.', 'Cuatro cinco.']);
    expect(v.bloques).toHaveLength(2);
    expect(v.bloques[1].desde).toBeGreaterThan(v.bloques[0].hasta);
    for (let i = 1; i < v.palabras.length; i++) expect(v.palabras[i].t0).toBeGreaterThanOrEqual(v.palabras[i - 1].t1);
  });
});
