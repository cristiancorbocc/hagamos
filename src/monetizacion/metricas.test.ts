import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo .mjs sin tipos (scripts del reporte privado de publicidad)
import { costoContrato, diasPorTipo, metricas, montoEnPeriodo } from '../../scripts/publicidad/metricas.mjs';

// Tarifas de PRUEBA (las reales viven en el archivo privado de contratos, nunca en el repo público).
const T = { dia_lun_mie: 10, dia_jue_dom: 20, multiplicador_video: 3, redes_publicacion: 5 };

describe('cobro por día de la publicidad directa', () => {
  it('separa lunes a miércoles de jueves a domingo', () => {
    // 2027-01-04 es lunes: una semana entera = 3 + 4.
    expect(diasPorTipo('2027-01-04', '2027-01-10')).toEqual({ lunAMie: 3, jueADom: 4, total: 7 });
    expect(diasPorTipo('2027-01-07', '2027-01-07')).toEqual({ lunAMie: 0, jueADom: 1, total: 1 });
  });

  it('una semana de imagen, de video (3 veces) y con una publicación en redes', () => {
    const semana = { desde: '2027-01-04', hasta: '2027-01-10' };
    expect(costoContrato({ ...semana, formato: 'tarjeta' }, T)).toBe(3 * 10 + 4 * 20);
    expect(costoContrato({ ...semana, formato: 'video' }, T)).toBe((3 * 10 + 4 * 20) * 3);
    expect(costoContrato({ ...semana, formato: 'banner', redes: 1 }, T)).toBe(110 + 5);
    expect(costoContrato({ ...semana, formato: 'banner', descuento_pct: 10 }, T)).toBe(99);
    expect(costoContrato({ ...semana, formato: 'banner', monto: 42 }, T)).toBe(42);
  });

  it('prorratea a un período parcial', () => {
    expect(montoEnPeriodo({ desde: '2027-01-04', hasta: '2027-01-10', formato: 'tarjeta' }, T, '2027-01-01', '2027-01-05')).toBeCloseTo((110 * 2) / 7, 2);
    expect(montoEnPeriodo({ desde: '2027-01-04', hasta: '2027-01-10', formato: 'tarjeta' }, T, '2027-02-01', '2027-02-05')).toBe(0);
  });
});

describe('métricas sobre lo visible (IAB/MRC)', () => {
  it('visibilidad, CTR, CPM, vCPM y CPC', () => {
    const m = metricas({ impresiones: 2000, visibles: 1500, clics: 15 }, 300);
    expect(m.noVisibles).toBe(500);
    expect(m.visibilidadPct).toBe(75);
    expect(m.ctrPct).toBe(0.75);
    expect(m.ctrVisiblePct).toBe(1);
    expect(m.cpm).toBe(150);
    expect(m.vcpm).toBe(200);
    expect(m.cpc).toBe(20);
    expect(m.video).toBeNull();
  });

  it('video: cuartos, completos y costo por vista completa; sin datos no divide por cero', () => {
    const m = metricas({ impresiones: 100, visibles: 80, clics: 0, video: { inicio: 60, '25': 50, '50': 40, '75': 35, '100': 30 } }, 90);
    expect(m.video).toEqual({ inicio: 60, p25: 50, p50: 40, p75: 35, completos: 30, completoPct: 50, costoPorCompleto: 3 });
    expect(m.cpc).toBeNull();
    expect(metricas({}, 0).visibilidadPct).toBeNull();
  });
});
