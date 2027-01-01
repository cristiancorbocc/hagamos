// Dueño, 29/12/2026: «doble chequea las fotos que utilizamos para el contenido, porque tienen que ser las mejores».
import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { EN_OBRA, estirada, problemasDeCriterio, problemasDeEstirada } from '../../scripts/social/fotos-criterio.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { sirve } from '../../scripts/social/banco-commons.mjs';

const con = (file: string, extra = {}) => ({ fotos: { a: { file, ...extra } } });
const fichas = new Map<string, unknown>([
  ['mirada.jpg', { file: 'mirada.jpg', apto: true }], ['sin mirar.jpg', { file: 'sin mirar.jpg' }],
  ['descartada.jpg', { file: 'descartada.jpg', apto: false, nota: 'en obra' }], ['sala.jpg', { file: 'sala.jpg', cats: ['Teatro Colón under construction'] }],
]);

describe('criterio de las fotos de redes', () => {
  it('reconoce un lugar en obra o cerrado, y no confunde Obras Sanitarias ni una obra de teatro', () => {
    for (const t of ['CABA - San Nicolás - Teatro Colón en obras.jpg', 'GCBA - Obras en el Teatro San Martín (02).jpg', 'Pizzería El Griego cerrado por refacción.jpg', 'Building scaffolding.jpg']) {
      expect(EN_OBRA.test(t), t).toBe(true);
      expect(sirve({ file: t, cats: [] }), t).toBe(false);
    }
    for (const t of ['Palacio de Obras Sanitarias.jpg', 'Obra de teatro en la calle.jpg', 'Obras de arte del Malba.jpg']) expect(EN_OBRA.test(t), t).toBe(false);
  });
  it('la foto del teatro en obra ya no pasa', () => {
    const [e] = problemasDeCriterio('2027-01-03', con('GCBA - Sala Casa Cuberta del Teatro San Martín (07).jpg'));
    expect(e).toMatch(/descartada en el banco: en obra/);
  });
  it('desde el 3/1 una foto de Commons sin mirar frena; con ✓ o con "ve" pasa', () => {
    expect(problemasDeCriterio('2027-01-03', con('mirada.jpg'), fichas)).toEqual([]);
    expect(problemasDeCriterio('2027-01-03', con('sin mirar.jpg'), fichas)).toHaveLength(1);
    expect(problemasDeCriterio('2027-01-03', con('sin mirar.jpg', { ve: 'linda foto' }), fichas)).toHaveLength(1);
    expect(problemasDeCriterio('2027-01-03', con('sin mirar.jpg', { ve: 'el teatro abierto, de día, con la cartelera' }), fichas)).toEqual([]);
    expect(problemasDeCriterio('2026-12-31', con('sin mirar.jpg'), fichas)).toEqual([]);
    expect(problemasDeCriterio('2026-12-31', con('descartada.jpg'), fichas)).toHaveLength(1);
    expect(problemasDeCriterio('2026-12-31', con('sala.jpg'), fichas)).toHaveLength(1);
    expect(problemasDeCriterio('2026-12-28', con('descartada.jpg'), fichas)).toEqual([]);
  });
  it('mide cuánto se estira una toma y frena más del doble', () => {
    expect(estirada([2160, 3840], 1)).toBeCloseTo(0.5);
    expect(estirada([1920, 1080], 1)).toBeCloseTo(1.78, 1); // apaisada: manda el alto
    const pieza = (w: number) => ({ corte: { x: { src: '@foto:a', a: { w }, b: { w } } } });
    expect(problemasDeEstirada(pieza(1), { a: { medida: [1920, 1440] } })).toEqual([]);
    expect(problemasDeEstirada(pieza(1), { a: { medida: [490, 367] } })).toHaveLength(1);
    expect(problemasDeEstirada({ ...pieza(1), componente: 'barrio' }, { a: { medida: [490, 367] } })).toEqual([]);
  });
  it('las reservas y las piezas guardadas tienen todas sus fotos miradas', () => {
    const dir = 'remotion/moldes/auto';
    const malas = ['piezas', 'guardadas'].flatMap((d) => readdirSync(`${dir}/${d}`).filter((f) => f.endsWith('.json') && (d === 'guardadas' || f.startsWith('reserva-')))
      .flatMap((f) => problemasDeCriterio('2027-01-03', JSON.parse(readFileSync(`${dir}/${d}/${f}`, 'utf8'))).map((x: string) => `${f}: ${x}`)));
    expect(malas).toEqual([]);
  });
});
