// Aprendizaje por seguidores (dueño, 18/12/2026): historial diario, atribución y pesos de moldes. Sin red ni archivos.
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { fotoSeguidores, lineaSeguidores, registrarFoto, resumenSeguidores, variacion } from '../../scripts/lib/seguidores.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { franjaDe, indicePorDim, observar, pesosDeMoldes } from '../../scripts/lib/pesos-seguidores.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { aprender } from '../../scripts/social/aprender-seguidores.mjs';

describe('foto de seguidores', () => {
  it('saca el conteo de cada red y omite las que no dan dato', () => {
    const f = fotoSeguidores({
      instagram: { account: { followers_count: 75 } },
      facebook: { account: { followers: 1 } },
      youtube: { account: { subscriberCount: '13', hiddenSubscriberCount: false } },
      tiktok: { account: { follower_count: 23 } },
      threads: { account: {} },
    });
    expect(f).toEqual({ instagram: 75, facebook: 1, youtube: 13, tiktok: 23 });
  });
  it('suscriptores ocultos de YouTube no son un dato', () => {
    expect(fotoSeguidores({ youtube: { account: { subscriberCount: '0', hiddenSubscriberCount: true } } })).toEqual({});
  });
  it('registra por día y calcula la variación de 7 días', () => {
    let h = { fechas: {} };
    h = registrarFoto(h, '2026-12-11', { instagram: 60 });
    h = registrarFoto(h, '2026-12-18', { instagram: 75, tiktok: 23 });
    expect(variacion(h, 'instagram', '2026-12-11', '2026-12-18')).toBe(15);
    expect(variacion(h, 'tiktok', '2026-12-11', '2026-12-18')).toBeNull();
    expect(lineaSeguidores(h, '2026-12-18')).toContain('Instagram 75 (+15 en 7 días)');
    expect(resumenSeguidores(h, '2026-12-18').find((r: { red: string; delta7: number | null }) => r.red === 'tiktok').delta7).toBeNull();
  });
});

describe('atribución', () => {
  const piezas = [
    { stem: 'a', molde: 'a-o-b', tema: 'Palermo', publishAt: '08:00', redes: { facebook: { fecha: '2026-12-17' }, youtube: { fecha: '2026-12-17' } } },
    { stem: 'b', molde: 'gratis-y-bueno', tema: 'Boedo', publishAt: '20:00', redes: { facebook: { fecha: '2026-12-17' } } },
  ];
  it('reparte el aumento del día entre las piezas de la red', () => {
    const o = observar(piezas, (red: string) => (red === 'facebook' ? 4 : null));
    expect(o.filter((x: { red: string; ganancia: number }) => x.red === 'facebook').map((x: { red: string; ganancia: number }) => x.ganancia)).toEqual([2, 2]);
    expect(o.some((x: { red: string; ganancia: number }) => x.red === 'youtube')).toBe(false); // sin dato no cuenta como cero
  });
  it('usa los follows propios y reparte solo lo que sobra', () => {
    const p = [{ ...piezas[0], redes: { instagram: { fecha: '2026-12-17', follows: 3 } } }, { ...piezas[1], redes: { instagram: { fecha: '2026-12-17', follows: null } } }];
    const o = observar(p, () => 5);
    expect(o.map((x: { red: string; ganancia: number }) => x.ganancia)).toEqual([3, 2]);
  });
  it('sin follows propios reparte en proporción al alcance (sonda de Meta 18/12)', () => {
    const p = [{ ...piezas[0], redes: { instagram: { fecha: '2026-12-17', follows: null, alcance: 300 } } }, { ...piezas[1], redes: { instagram: { fecha: '2026-12-17', follows: null, alcance: 100 } } }];
    const o = observar(p, () => 8);
    expect(o.map((x: { ganancia: number }) => x.ganancia)).toEqual([6, 2]);
  });
  it('franjas de turno', () => {
    expect([franjaDe('08:00'), franjaDe('14:00'), franjaDe('21:00'), franjaDe('')]).toEqual(['mañana', 'tarde', 'noche', 'sin hora']);
  });
});

describe('shrinkage y pesos', () => {
  const o = (molde: string, ganancia: number) => ({ red: 'instagram', molde, tema: 't', turno: 'noche', ganancia });
  it('un molde con 1 pieza afortunada no se dispara', () => {
    const ind = indicePorDim([o('a-o-b', 10), ...Array.from({ length: 9 }, () => o('guia', 0))], 'molde');
    expect(ind['a-o-b'].indice).toBeLessThan(5);
    expect(ind['a-o-b'].indice).toBeGreaterThan(1);
  });
  it('70 % a los que ganan con datos y piso de exploración para todos; suma 1', () => {
    const w = pesosDeMoldes(['x', 'y', 'z'], { x: { n: 8, indice: 1.6 }, y: { n: 8, indice: 0.5 }, z: { n: 1, indice: 3 } });
    expect(w.x.estado).toBe('explotar');
    expect(w.z.estado).toContain('pocos datos');
    expect(w.x.peso).toBeCloseTo(0.7 + 0.1, 2);
    expect(w.y.peso).toBeCloseTo(0.1, 2);
    expect(w.z.peso).toBeGreaterThan(0);
    expect(w.x.peso + w.y.peso + w.z.peso).toBeCloseTo(1, 2);
  });
  it('sin ganadores todo es exploración pareja', () => {
    const w = pesosDeMoldes(['x', 'y'], {});
    expect(w.x.peso).toBe(0.5);
  });
});

describe('aprender (sin archivos)', () => {
  it('de punta a punta con historial y piezas', () => {
    const hist = { fechas: { '2026-12-16': { facebook: 1 }, '2026-12-17': { facebook: 5 } } };
    const piezas = [{ stem: 'a', molde: 'a-o-b', tema: 'Palermo', publishAt: '08:00', redes: { facebook: { fecha: '2026-12-17' } } }];
    const r = aprender({ hist, piezas, hoy: '2026-12-18', moldes: ['a-o-b', 'gratis-y-bueno'] });
    expect(r.salida.observaciones).toBe(1);
    expect(r.salida.moldes['gratis-y-bueno'].peso).toBeGreaterThan(0);
    expect(r.md).toContain('Seguidores');
  });
  it('sin historial no inventa nada', () => {
    const r = aprender({ hist: { fechas: {} }, piezas: [], hoy: '2026-12-18', moldes: ['a-o-b'] });
    expect(r.salida.observaciones).toBe(0);
    expect(r.md).toContain('Todavía sin historial');
  });
});
