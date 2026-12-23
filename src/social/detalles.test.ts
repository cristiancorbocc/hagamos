import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error: módulo .mjs sin tipos
import { frasesSueltas, problemasDeDetalles, problemasDeListas, problemasDeTexto } from '../../scripts/social/detalles.mjs';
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
  it('lo que la voz enumera se ve, y «DESDE» solo va con un año', () => {
    const cabildo = (nombres?: object[]) => ({ segmentos: [{ k: 'desg', texto: '¿Y adentro? Tres piezas clave: el Estandarte Real, el Arca de Caudales y un reglamento de milicias.' }], corte: { desg: { partes: [{ n: 3, nombres }] } } });
    expect(problemasDeListas(cabildo())).toHaveLength(1);
    expect(problemasDeListas(cabildo([{}, {}, {}]))).toEqual([]);
    expect(problemasDeListas({ corte: { prot: { anio: '380' } } })).toHaveLength(1);
    expect(problemasDeListas({ corte: { prot: { anio: '380', etiqueta: 'PASAJE SAN LORENZO' } } })).toEqual([]);
    expect(problemasDeListas({ corte: { prot: { anio: '1901' } } })).toEqual([]);
  });
  it('cuenta un relato y no palabras sueltas', () => {
    expect(frasesSueltas(['Sábado: Plaza Armenia, en Palermo. Calles adoquinadas.', 'Pasaje San Lorenzo 380. Ladrillos a la vista.'])).toHaveLength(4);
    expect(frasesSueltas(['El sábado seguí en la Plaza Armenia, en Palermo, entre calles adoquinadas.', 'Mito. Lo creó la Sociedad Central de Arquitectos.', '¿Plata justa?', 'Está en el Pasaje San Lorenzo 380, y todavía se ven sus ladrillos.'])).toEqual([]);
    const pieza = { segmentos: [{ k: 'a', texto: 'Calles adoquinadas. Una fuente.' }] };
    expect(problemasDeDetalles('2026-12-24-3', pieza, (p: unknown) => p).some((x: string) => /palabras sueltas/.test(x))).toBe(true);
    expect(problemasDeDetalles('2026-12-23-3', pieza, (p: unknown) => p)).toEqual([]);
  });
  it('la voz recibe «guardálo» y el subtítulo queda «guardalo»', () => {
    const py = readFileSync('remotion/moldes/herramientas/voz.py', 'utf8');
    expect(py).toContain('para_la_voz(texto)');
    expect(py).toContain('como_se_escribe(ch["text"])');
  });
});
