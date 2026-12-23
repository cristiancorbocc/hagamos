import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error: módulo .mjs sin tipos
import { problemasDeDetalles, problemasDeListas, problemasDeTexto } from '../../scripts/social/detalles.mjs';
// @ts-expect-error: módulo .mjs sin tipos
import { conCorte } from '../../remotion/moldes/herramientas/cortes.mjs';

describe('Detalles antes de publicar (dueño, 22/12/2026)', () => {
  it('«mandáselo» dice a quién', () => {
    expect(problemasDeTexto(['Guardalo y mandáselo.'])).toHaveLength(1);
    expect(problemasDeTexto(['Guardalo, mandáselo y suscribite.'])).toHaveLength(1);
    expect(problemasDeTexto(['Guardalo y mandáselo a quien no te lo va a creer.', 'Mandáselo al que no tiene plan.'])).toEqual([]);
  });
  it('una persona va con nombre y apellido', () => {
    expect(problemasDeTexto(['Las regaló un exrector de la UBA.'])).toHaveLength(1);
    expect(problemasDeTexto(['La dibujó un arquitecto ruso.'])).toHaveLength(1);
    expect(problemasDeTexto(['Las regaló Guillermo Jaim Etcheverry, exrector de la UBA.', 'Lo hizo un arquitecto, Mario Roberto Álvarez, un arquitecto porteño.', 'Mandáselo a tu amigo arquitecto.'])).toEqual([]);
  });
  it('todas las piezas y reservas cumplen, en sus tres versiones', () => {
    const dir = 'remotion/moldes/auto/piezas';
    const mal = readdirSync(dir).filter((f) => f.endsWith('.json')).flatMap((f) => {
      const stem = f.replace('.json', '');
      return problemasDeDetalles(stem, JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')), conCorte).map((x: string) => `${stem} ${x}`);
    });
    expect(mal).toEqual([]);
  });
  it('el cartel final también dice a quién', () => {
    const pieza = (lineas: string[]) => ({ segmentos: [], corte: { fin: { lineas } } });
    expect(problemasDeDetalles('2026-12-25', pieza(['GUARDALO', 'Y MANDÁSELO']), conCorte)).toHaveLength(1);
    expect(problemasDeDetalles('2026-12-25', pieza(['GUARDALO Y', 'MANDÁSELO A', 'TU OFICINA']), conCorte)).toEqual([]);
  });
  it('si anuncia tres, muestra los tres', () => {
    const pieza = (titulo: string[], texto: string, n: number) => ({ segmentos: [{ k: 'dos', texto }], corte: { pasos: [{ t: '@dos', titulo, chips: Array.from({ length: n }, (_, i) => ({ t: String(i) })) }] } });
    expect(problemasDeListas(pieza(['RECORRÉ', 'LAS TRES'], '', 2))).toHaveLength(1);
    expect(problemasDeListas(pieza(['RECORRÉ'], 'Dos: recorré las tres plazas: la del Huerto, la de los Niños y la del Sol.', 2))).toHaveLength(1);
    expect(problemasDeListas(pieza(['RECORRÉ', 'LAS TRES'], '', 3))).toEqual([]);
    expect(problemasDeListas(pieza(['SUBÍ AL', 'MIRADOR'], 'Dos: subí al mirador.', 1))).toEqual([]);
  });
  it('la voz recibe «guardálo» y el subtítulo queda «guardalo»', () => {
    const py = readFileSync('remotion/moldes/herramientas/voz.py', 'utf8');
    expect(py).toContain('para_la_voz(texto)');
    expect(py).toContain('como_se_escribe(ch["text"])');
  });
});
