import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error: módulo .mjs sin tipos
import { barrioEnNombre, problemasDeBarrioEnNombre, problemasDeTextosConBarrio, seContestaSola } from '../../scripts/social/nombre-barrio.mjs';
// @ts-expect-error: módulo .mjs sin tipos
import { problemasDeCortes } from '../../scripts/social/video-por-red.mjs';
// @ts-expect-error: módulo .mjs sin tipos
import { conCorte } from '../../remotion/moldes/herramientas/cortes.mjs';

const flores = '¿La Basílica de San José de Flores está en Roma? No. Está en Flores.';
const rincon = (nombre: string, texto: string) => ({ molde: 'barrio-que-no', nombre, segmentos: [{ k: 'a', texto }] });

describe('El nombre del lugar no contesta la pregunta (dueño, 29/12/2026)', () => {
  it('frena el video de la Basílica de Flores, que se escapó el 29/12', () => {
    expect(problemasDeBarrioEnNombre(rincon('Basílica de San José de Flores', flores), [], conCorte).join()).toContain('se contesta sola');
    expect(problemasDeCortes('reserva-rincon-x', rincon('Basílica de San José de Flores', flores), conCorte).join()).toContain('se contesta sola');
  });
  it('lo frena en cualquier molde, en la pantalla y en los textos de las redes', () => {
    expect(problemasDeBarrioEnNombre({ molde: 'mito-o-verdad', segmentos: [{ texto: '¿Dónde queda la Estación Retiro?' }, { texto: 'Queda en Retiro.' }] }, [], conCorte)).toHaveLength(1);
    expect(problemasDeBarrioEnNombre({ corte: { gancho: { pregunta: ['¿LA FERIA', 'DE MATADEROS', 'ESTÁ EN SALTA?'], lugar: 'ESTÁ EN MATADEROS' } } }, [], conCorte).join()).toContain('pantalla');
    expect(problemasDeTextosConBarrio({ youtube: { title: '¿La Basílica de San José de Flores está en Roma? No, está en Flores #Shorts' }, facebook: { text: flores } })).toHaveLength(2);
  });
  it('deja pasar las preguntas que sí tienen respuesta', () => {
    for (const t of ['¿El Edificio Otto Wulff está en Viena? No. Está en Monserrat.', '¿Cuánto mide el Monumento de los Españoles, en Palermo? ¡Más de veinticuatro metros!', '¿Finde en Palermo? Tres planes.']) expect(seContestaSola(t)).toBeNull();
    expect(barrioEnNombre('Casa Viacava')).toBeNull();
    expect(barrioEnNombre('Floreria Atlántico')).toBeNull();
    expect(barrioEnNombre('Museo de La Boca')).toBe('la boca');
  });
  it('ninguna pieza escrita desde el 30/12 ni ninguna reserva tiene el error', () => {
    const dir = 'remotion/moldes/auto/piezas', cola = 'content/social/cola';
    const malas = readdirSync(dir).map((f) => f.replace('.json', '')).filter((s) => s.startsWith('reserva-') || s >= '2026-12-30').flatMap((s) => [
      ...problemasDeBarrioEnNombre(JSON.parse(readFileSync(`${dir}/${s}.json`, 'utf8')), ['tiktok', 'youtube'].filter((c) => JSON.parse(readFileSync(`${dir}/${s}.json`, 'utf8')).cortes?.[c]), conCorte),
      ...(existsSync(`${cola}/${s}.json`) ? problemasDeTextosConBarrio(JSON.parse(readFileSync(`${cola}/${s}.json`, 'utf8'))) : []),
    ].map((e) => `${s}: ${e}`));
    expect(malas).toEqual([]);
  });
});
