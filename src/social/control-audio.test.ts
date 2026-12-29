import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { comoSuena, controlar, enPalabras, guionDeVoz } from '../../scripts/social/control-audio.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { motivoSinVideo } from '../../scripts/social/reemplazo.mjs';

const sano = { segundos: 40, volumen: -24, pico: -6, saturadas: 0, mudo: 0.4 };
const guion = ['¿Hielo en Fantasy Skate, en Villa Devoto, o volante en IronDriver?', 'Elegís entre más de doscientos autos y doscientos circuitos.', 'En la Casa de los Lirios, en Balvanera, desde 2003.', 'chehagamos punto com'];

describe('control de audio (dueño, 29/12/2026)', () => {
  it('la ortografía, los números y las palabras partidas del transcriptor no cuentan', () => {
    const r = controlar(guion, { ...sano, oye: '¿Yelo en Fantasy Skate, en villa de boto, o volante en Iron Driver? Elegís entre más de 200 autos y 200 circuitos. En la casa de los Lirios, en Balbanera, desde dos mil tres. Cheagamos.com' });
    expect(r.revisar).toEqual([]);
    expect(r.estado).toBe('bien');
    expect(comoSuena('Rivadavia')).toBe(comoSuena('ribadavia'));
    expect([16, 21, 45, 100, 294, 1810, 2003, 52072].map(enPalabras)).toEqual(['dieciseis', 'veintiuno', 'cuarenta y cinco', 'cien', 'doscientos noventa y cuatro', 'mil ochocientos diez', 'dos mil tres', 'cincuenta y dos mil setenta y dos']);
  });
  it('un nombre que se oye distinto queda para revisar y no frena', () => {
    const r = controlar(guion, { ...sano, oye: 'Hielo en Fantasy Skate, en Villa Devoto, o volante en IronDriver. Elegís entre más de 200 autos y 200 circuitos. En la Casa de los guirios, en Balvanera, desde 2003. chehagamos.com' });
    expect(r.estado).toBe('revisar');
    expect(r.revisar).toEqual(['el guion dice «Lirios» y se oye «guirios»']);
  });
  it('frena si falta un tramo, si no hay voz, si queda mudo o si satura', () => {
    const sin = controlar(guion, { ...sano, oye: '¿Hielo en Fantasy Skate, en Villa Devoto, o volante en IronDriver? En la Casa de los Lirios, en Balvanera, desde 2003. chehagamos.com' });
    expect(sin.graves).toEqual([`no se oye este tramo del guion: «${guion[1]}»`]);
    const todo = guion.join(' ');
    expect(controlar(guion, { ...sano, oye: '' }).graves).toEqual(['no se oye ninguna voz']);
    expect(controlar(guion, { ...sano, oye: todo, mudo: 4 }).estado).toBe('grave');
    expect(controlar(guion, { ...sano, oye: todo, saturadas: 9000 }).estado).toBe('grave');
    expect(controlar(guion, { ...sano, oye: todo }).estado).toBe('bien');
  });
  it('compara con el guion de esa versión, no con el principal', () => {
    const pieza = { segmentos: [{ k: 'a', texto: 'Uno.' }, { k: 'b', texto: 'Dos.' }], cierre: 'Fin.', cortes: { tiktok: { segmentos: [{ k: 'b', texto: 'Dos rápido.' }] } } };
    expect(guionDeVoz(pieza)).toEqual(['Uno.', 'Dos.', 'Fin.']);
    expect(guionDeVoz(pieza, 'tiktok')).toEqual(['Uno.', 'Dos rápido.', 'Fin.']);
  });
  it('el robot lo corre, rearma una vez si es grave y guarda el informe', () => {
    const yml = readFileSync('.github/workflows/moldes-auto.yml', 'utf8');
    expect(yml).toContain('scripts/social/control-audio.mjs "$STEM"');
    expect(yml).toContain('$STEM.audio.json');
    expect(yml).toMatch(/--require-hashes --only-binary :all: -r scripts\/social\/requirements-oir\.txt/);
  });
  it('si el video no pasó, 30 minutos antes entra una reserva y la hora se cumple', () => {
    const post = JSON.parse(readFileSync('content/social/reserva/barrio-casa-rosada-kavanagh-congreso.json', 'utf8'));
    const pieza = { ...post, publishAt: '15:30' };
    const sin = { existe: () => false };
    expect(motivoSinVideo(pieza, '2026-12-30-6', '15:05', sin)).toMatch(/control de audio/);
    expect(motivoSinVideo(pieza, '2026-12-30-6', '14:00', sin)).toBeNull(); // todavía puede llegar
    expect(motivoSinVideo(pieza, '2026-12-30-6', '15:05', { existe: () => true })).toBeNull();
    expect(motivoSinVideo({ ...pieza, molde: undefined }, '2026-12-30-6', '15:05', sin)).toBeNull();
  });
});
