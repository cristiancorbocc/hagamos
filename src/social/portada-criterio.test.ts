import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo .mjs sin tipos
import { elegirPortada, medirLuz, motivosContraFoto } from '../../scripts/social/portada-criterio.mjs';

const buena = { protagonista: 'la Casa Rosada con la bandera', luz: 'celeste', estorbos: [], recorte: true, esDelLugar: true };

describe('criterio de portadas (dueño, 29/12/2026)', () => {
  it('una foto con un protagonista, buena luz y sin estorbos va', () => {
    expect(motivosContraFoto(buena, { estirada: 1, brillo: 130, color: 0.4 })).toEqual([]);
  });
  it('la que nadie miró no va, aunque mida bien', () => {
    expect(motivosContraFoto(undefined, { estirada: 1, brillo: 130, color: 0.4 })).toHaveLength(1);
  });
  it('cables y cielo gris la bajan (Palacio de los Bichos), y dice por qué', () => {
    const m = motivosContraFoto({ ...buena, luz: 'gris', estorbos: ['cables'] });
    expect(m.join(' ')).toContain('gris');
    expect(m.join(' ')).toContain('cables');
  });
  it('estirada, oscura o apagada no va; una noche oscura con luces, sí', () => {
    expect(motivosContraFoto(buena, { estirada: 1.6, brillo: 50, color: 0.05 })).toHaveLength(3);
    expect(motivosContraFoto({ ...buena, luz: 'noche' }, { estirada: 1, brillo: 50, color: 0.4 })).toEqual([]);
  });
  it('sin una foto que pase, va una pieza propia y quedan los motivos', () => {
    const r = elegirPortada({ fotos: [{ file: 'liceo.jpg', mirada: { ...buena, estorbos: ['cartel', 'poste'] } }], numero: '1872' });
    expect(r.tipo).toBe('numero');
    expect(r.descartadas[0].motivos[0]).toContain('poste');
  });
  it('mide brillo y color', () => {
    expect(medirLuz(Uint8Array.from([255, 255, 255, 0, 0, 0]))).toEqual({ brillo: 127.5, color: 0 });
    expect(medirLuz(Uint8Array.from([255, 0, 0])).color).toBe(1);
  });
});
