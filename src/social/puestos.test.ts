// La voz y el número de la placa dicen el mismo puesto (dueño, 12/12/2026: "en las pizzerías arranca la locución de
// tercera a primera pero las placas van de 1 a 3. Necesito no vuelva a ocurrir").
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { numerosVisibles, ordinalDicho, ordinalEn, puestoDe, puestosProblems } from '../../scripts/social/puestos.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { editorialProblems } from '../../scripts/social/validate.mjs';

const leer = (stem: string) => JSON.parse(readFileSync(`content/social/cola/${stem}.json`, 'utf8'));

describe('puestos de un ranking', () => {
  it('lee el puesto del texto y no confunde números sueltos', () => {
    expect(ordinalEn('Tercera: sigue en el mismo local')).toBe(3);
    expect(ordinalEn('3. Parque Lezama')).toBe(3);
    expect(ordinalEn('Primero: miles de rosales')).toBe(1);
    expect(ordinalEn('Puesto 2')).toBe(2);
    expect(ordinalEn('36 Billares')).toBeNull();
    expect(ordinalEn('9 de Julio')).toBeNull();
    expect(ordinalEn('Dos cuadras de feria')).toBeNull();
    expect(ordinalDicho('Y primera, *Güerrín*, abierta desde 1932.')).toBe(1);
    expect(ordinalDicho('¡Pizza de sábado! Tres clásicos, pero una sola primera.')).toBeNull();
  });

  it('las placas de las pizzerías (12/12) muestran 03, 02, 01, igual que la voz', () => {
    const post = leer('2026-12-12-7');
    expect(numerosVisibles(post.slides)).toEqual([3, 2, 1]);
    expect(puestosProblems({ ...post, date: '2026-12-13' })).toEqual([]);
  });

  it('"numero" manda sobre el lugar en la fila', () => {
    expect(puestoDe({ kind: 'item', title: 'Saverio', numero: 1 })).toBe(1);
    expect(numerosVisibles([{ kind: 'item', title: 'A' }, { kind: 'item', title: 'B' }])).toEqual([1, 2]);
  });

  it('frena la pieza si la voz cuenta al revés de las placas', () => {
    const post = {
      date: '2026-12-14',
      formatoEditorial: 'ranking',
      slides: [
        { kind: 'cover', title: '3 cafés' },
        { kind: 'item', title: 'Café A', numero: 1 },
        { kind: 'item', title: 'Café B', numero: 2 },
        { kind: 'item', title: 'Café C', numero: 3 },
        { kind: 'closing', title: 'Mandáselo' },
      ],
      voz: { bloques: ['Tres cafés.', 'Tercero: *Café A*.', 'Segundo: *Café B*.', 'Y primero, *Café C*.'] },
    };
    const p = puestosProblems(post).join(' ');
    expect(p).toMatch(/"Café A" sale con el 01 pero voz.bloques\[1\] dice "tercera"/);
    expect(p).toMatch(/"Café C" sale con el 03/);
    // Y entra en el control general de la cola.
    expect(editorialProblems(post, { cola: [], usos: [] }).join(' ')).toMatch(/la voz y el número de la placa tienen que coincidir/);
  });

  it('un ranking sin puesto en una placa no pasa', () => {
    const post = {
      date: '2026-12-14',
      formatoEditorial: 'ranking',
      slides: [{ kind: 'item', title: 'La Biela', lines: ['Café de 1850.'] }],
      voz: { bloques: ['Bares.', 'La Biela, frente a la Recoleta.'] },
    };
    expect(puestosProblems(post).join(' ')).toMatch(/no tiene puesto/);
  });

  it('"numero" que contradice el texto de la placa', () => {
    const post = { date: '2026-12-14', slides: [{ kind: 'item', title: 'Rosedal', numero: 2, lines: ['Primero: miles de rosales.'] }] };
    expect(puestosProblems(post).join(' ')).toMatch(/"numero" 2 y el texto dice "primera"/);
  });

  it('un "Primero, …" suelto en un paseo no frena la pieza', () => {
    const post = {
      date: '2026-12-14',
      formatoEditorial: 'como-hacer',
      slides: [{ kind: 'cover', title: 'x' }, { kind: 'item', title: 'Feria' }, { kind: 'item', title: 'Museo' }],
      voz: { bloques: ['Domingo.', 'Arrancá por la feria.', 'Primero, pasá por el museo.'] },
    };
    expect(puestosProblems(post)).toEqual([]);
  });

  it('en Remotion la voz cuenta en el orden de las paradas', () => {
    const post = { date: '2026-12-14', remotion: { paradas: [{ nombre: 'A' }, { nombre: 'B' }] }, voz: { bloques: ['x', 'Segunda: A.', 'Primera: B.'] } };
    expect(puestosProblems(post).length).toBe(2);
  });

  it('ninguna pieza de la cola desde el 13/12 tiene el desfase', () => {
    const stems = readdirSync('content/social/cola')
      .filter((f) => /^\d{4}-\d{2}-\d{2}(-\d)?\.json$/.test(f) && f >= '2026-12-13')
      .map((f) => f.slice(0, -5));
    expect(stems).toContain('2026-12-13-3');
    expect(stems.filter((s) => puestosProblems(leer(s)).length)).toEqual([]);
  });
});
