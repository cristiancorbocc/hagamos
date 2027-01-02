import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo .mjs sin tipos
import { MUSICA, VARIANTES, armarFamoso } from '../../scripts/social/famoso-del-dia.mjs';
// @ts-expect-error módulo .mjs sin tipos
import { problemasDeDetalles } from '../../scripts/social/detalles.mjs';
// @ts-expect-error módulo .mjs sin tipos
import { conCorte } from '../../remotion/moldes/herramientas/cortes.mjs';
// @ts-expect-error módulo .mjs sin tipos
import { frasesVedadas } from '../../scripts/social/validate.mjs';
import { EXCLUIDOS, FAMOSOS } from '../juegos/famosos';
import MAPA from '../../remotion/moldes/datos/barrios-svg.json';
import { llano } from '../../remotion/moldes/src/barrioLlano';
import { anchoDe, tamQueEntra } from '../../remotion/moldes/src/anchoArchivo';

/** 90 días seguidos, como los va a armar el robot. */
const dias = () => {
  const usados: Record<string, string> = {};
  return Array.from({ length: 90 }, (_, i) => {
    const fecha = new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10);
    const antes = { ...usados };
    const r = armarFamoso({ fecha, hora: '15:30', stem: `${fecha}-6`, usados: antes, musicaUsada: {}, variante: VARIANTES[i % 3] });
    for (const id of r.cola.famosos) usados[id] = fecha;
    return { fecha, antes, ...r };
  });
};

describe('Famoso por barrio, una pieza por día (dueño, 29/12/2026)', () => {
  const todos = dias();
  it('siempre dice que es gratis, en familia y con amigos, y cierra en chehagamos.com/juegos', () => {
    for (const { pieza, cola } of todos) {
      for (const p of [pieza, conCorte(pieza, 'tiktok'), conCorte(pieza, 'youtube')]) {
        const voz = p.segmentos.map((s: { texto: string }) => s.texto).join(' ');
        expect(frasesVedadas(voz)).toEqual([]);
        expect(voz).toMatch(/totalmente gratis/);
        expect(voz).toMatch(/familia/);
        expect(voz).toMatch(/amigos/);
        expect(voz).toMatch(/chehagamos punto com barra juegos$/);
      }
      expect(pieza.corte.web.url).toBe('chehagamos.com/juegos');
      expect(cola.link).toBe('https://www.chehagamos.com/juegos');
      expect(frasesVedadas(JSON.stringify(cola))).toEqual([]);
      expect(JSON.stringify(cola)).not.toMatch(/\bapp\b/i);
      expect(cola.slides[0].title.length).toBeLessThanOrEqual(70);
      expect(cola.youtube.title.length).toBeLessThanOrEqual(100);
    }
  });
  it('da 3 segundos reales de reloj para contestar, y el armador entiende la marca (dueño, 01/01/2027)', () => {
    for (const { pieza } of todos) for (const r of pieza.corte.items) {
      const m = /^@([\w-]+)(?:\.(voz|fin))?(?::([^#+]+?)(?:#(\d+))?)?([+-][\d.]+)?$/.exec(r.tCount)!;
      const antes = pieza.segmentos[pieza.segmentos.findIndex((s: { k: string }) => s.k === m[1]) - 1];
      expect(Number(m[5])).toBe(-3);
      expect(antes.gap).toBeGreaterThanOrEqual(3);
    }
  });
  it('todos los barrios de los famosos están en el mapa del video, aunque se escriban distinto (03/01/2027)', () => {
    const claves = new Set(Object.keys(MAPA.barrios).map(llano));
    for (const f of FAMOSOS) if (f.barrio) expect(claves, f.barrio).toContain(llano(f.barrio));
  });
  it('ningún famoso vuelve antes de 25 días ni aparece uno excluido', () => {
    for (const { fecha, antes, cola } of todos) for (const id of cola.famosos) {
      expect(EXCLUIDOS).not.toContain(id);
      if (antes[id]) expect((Date.parse(fecha) - Date.parse(antes[id])) / 864e5).toBeGreaterThanOrEqual(25);
    }
  });
  it('las respuestas salen de los datos del juego', () => {
    for (const { pieza, cola } of todos) for (const r of pieza.corte.items) {
      const f = FAMOSOS.find((x) => x.nombre === (r.nombre ?? r.opciones[r.correcta]))!;
      expect(cola.famosos).toContain(f.id);
      if (pieza.variante === 'barrio') { expect(r.opciones[r.correcta]).toBe(f.barrio); expect(f.fuentesBarrio).toBe(2); expect(new Set(r.opciones).size).toBe(3); }
      if (pieza.variante === 'primero') { const otro = FAMOSOS.find((x) => x.nombre === r.opciones[1 - r.correcta])!; expect(f.nacio < otro.nacio).toBe(true); }
    }
  });
  it('pasa los controles de relato y elige la música que hace más que no suena', () => {
    for (const { fecha, pieza } of todos) expect(problemasDeDetalles(`${fecha}-6`, pieza, conCorte)).toEqual([]);
    const musicaUsada = Object.fromEntries(MUSICA.map((m: string, i: number) => [m, i === 4 ? '2026-12-01' : '2026-12-29']));
    expect(armarFamoso({ fecha: '2027-01-01', hora: '15:30', stem: 'x', musicaUsada }).pieza.musica.titulo).toBe(MUSICA[4]);
  });
  it('ningún nombre ni barrio se sale del cuadro (03/01/2027: «Alejandro» salía sin la última letra)', () => {
    expect(anchoDe('ALEJANDRO', 150, -5)).toBeGreaterThan(936);
    for (const f of FAMOSOS) {
      for (const w of f.nombre.split(' ')) expect(anchoDe(w, tamQueEntra(w, 150, 936, -5), -5), w).toBeLessThanOrEqual(936);
      if (f.barrio) expect(tamQueEntra(f.barrio, 130, 936, -4), f.barrio).toBeGreaterThan(60);
    }
  });
});
