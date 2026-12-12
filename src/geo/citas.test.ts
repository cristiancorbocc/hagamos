import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo .mjs sin tipos
import { leerCelda, leerPlantilla, plantillaMarkdown, sumar } from '../../scripts/lib/citas.mjs';
import datos from '../../content/geo/preguntas.json';

const { ias, preguntas } = datos as { ias: string[]; preguntas: { n: number; id: string; idioma: string; pregunta: string; url: string }[] };

/** Completa las celdas (5 IAs + "cita a") de las filas indicadas. */
function rellenar(md: string, filas: Record<number, string[]>): string {
  return md
    .split('\n')
    .map((l: string) => {
      const n = /^\|\s*(\d+)\s*\|/.exec(l);
      const v = n ? filas[Number(n[1])] : undefined;
      if (!v) return l;
      const c = l.replace(/^\|/, '').replace(/\|\s*$/, '').split('|');
      return '|' + [...c.slice(0, 3), ...v.map((x) => ` ${x} `)].join('|') + '|';
    })
    .join('\n');
}

describe('preguntas fijas de citas en IAs', () => {
  it('son 20, únicas y con URL nuestra', () => {
    expect(preguntas).toHaveLength(20);
    expect(new Set(preguntas.map((p) => p.id)).size).toBe(20);
    expect(new Set(preguntas.map((p) => p.pregunta)).size).toBe(20);
    for (const p of preguntas) expect(p.url).toMatch(/^https:\/\/www\.chehagamos\.com\/[a-z0-9/-]*$/);
  });
  it('mezclan español e inglés y cubren los temas pedidos', () => {
    expect(preguntas.some((p) => p.idioma === 'en')).toBe(true);
    const ids = preguntas.map((p) => p.id).join(' ');
    for (const t of ['hoy', 'finde', 'gratis', 'chicos', 'noche', 'navidad', 'escapadas', 'bodegones', 'pizzerias']) expect(ids).toContain(t);
  });
});

describe('citas.mjs', () => {
  it('lee las celdas', () => {
    expect(leerCelda('L')).toBe('L');
    expect(leerCelda(' n ')).toBe('N');
    expect(leerCelda('No')).toBe('no');
    expect(leerCelda('')).toBeNull();
    expect(leerCelda('-')).toBeNull();
    expect(leerCelda('capaz')).toBeUndefined();
  });
  it('la plantilla trae una fila por pregunta y se lee de vuelta sin medir', () => {
    const md = plantillaMarkdown('2026-12-14', preguntas, ias);
    const med = leerPlantilla(md, 'citas-2026-12-14.md', ias);
    expect(med.fecha).toBe('2026-12-14');
    expect(med.filas).toHaveLength(20);
    expect(med.errores).toEqual([]);
    const meses = sumar([med], ias);
    expect(meses['2026-12'].pct_preguntas_citadas).toBeNull();
    expect(meses['2026-12'].ias.ChatGPT.pct_citadas).toBeNull();
  });
  it('suma por IA y por mes, con la última medición del mes', () => {
    const md = rellenar(plantillaMarkdown('2026-12-14', preguntas, ias), { 1: ['L', 'no', 'N', '-', 'no', 'ChatGPT: otro.com'], 2: ['no', 'no', 'no', 'no', 'no', ''] });
    const med = leerPlantilla(md, 'citas-2026-12-14.md', ias);
    expect(med.errores).toEqual([]);
    const m = sumar([med], ias)['2026-12'];
    expect(m.ias.ChatGPT).toMatchObject({ medidas: 2, nombra: 1, linkea: 1, pct_citadas: 50 });
    expect(m.ias.Gemini.medidas).toBe(1);
    expect(m.preguntas_citadas_en_alguna_ia).toBe(1);
    expect(m.pct_preguntas_citadas).toBe(5);
    expect(m.quien_gana_en_su_lugar[0].texto).toContain('otro.com');
    const nuevo = leerPlantilla(plantillaMarkdown('2026-12-28', preguntas, ias), 'citas-2026-12-28.md', ias);
    expect(sumar([med, nuevo], ias)['2026-12'].medicion).toBe('2026-12-28');
  });
  it('avisa una celda inválida', () => {
    const md = rellenar(plantillaMarkdown('2026-12-14', preguntas, ias), { 3: ['capaz', '', '', '', '', ''] });
    expect(leerPlantilla(md, 'citas-2026-12-14.md', ias).errores.length).toBeGreaterThan(0);
  });
});
