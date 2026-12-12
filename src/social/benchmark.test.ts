// Estudio mensual de cuentas parecidas (hagamos-redes-alcance §8): scripts/social/benchmark.mjs. Sin red ni APIs.
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { alcanceRelativo, informeMd, mediana, porFormato, primerLunes, propias, tocaHoy, validarCuentas } from '../../scripts/social/benchmark.mjs';

const cuenta = (o = {}) => ({ red: 'tiktok', cuenta: '@guia', url: 'https://www.tiktok.com/@guia', seguidores: 1000, observado: '2026-12-14', piezas: [{ url: 'https://www.tiktok.com/@guia/video/1', vistas: 5000, formato: 'lista' }, { url: 'https://www.tiktok.com/@guia/video/2', vistas: 1000, formato: 'mapa' }, { url: 'https://www.tiktok.com/@guia/video/3', vistas: 3000, formato: 'lista' }], ...o });

describe('fechas', () => {
  it('el primer lunes del mes', () => {
    expect(primerLunes('2026-12')).toBe('2026-12-07');
    expect(primerLunes('2027-01')).toBe('2027-01-04');
    expect(primerLunes('2027-03')).toBe('2027-03-01');
  });
  it('toca solo ese día', () => {
    expect(tocaHoy('2027-01-04')).toBe(true);
    expect(tocaHoy('2027-01-11')).toBe(false);
  });
});

describe('cuentas', () => {
  it('mediana y alcance relativo', () => {
    expect(mediana([3, 1, 2])).toBe(2);
    expect(mediana([1, 2, 3, 4])).toBe(2.5);
    expect(mediana([])).toBeNull();
    expect(alcanceRelativo(cuenta())).toBe(3);
  });
  it('rechaza datos sin fuente pública ni fecha', () => {
    expect(validarCuentas([cuenta()])).toEqual([]);
    const m = validarCuentas([cuenta({ url: 'http://x', observado: 'ayer', seguidores: 0, red: 'x' })]).join('|');
    expect(m).toMatch(/red desconocida/);
    expect(m).toMatch(/url/);
    expect(m).toMatch(/observado/);
    expect(m).toMatch(/seguidores/);
  });
  it('pone primero el formato que más alcance da', () => {
    const f = porFormato([cuenta()]);
    expect(f[0]).toEqual({ formato: 'lista', piezas: 2, alcance: 4 });
    expect(f[1].formato).toBe('mapa');
  });
});

describe('propias e informe', () => {
  it('calcula vistas por seguidor de los datos guardados', () => {
    const datos = { 'content/social/datos/instagram.json': { account: { followers_count: 20 }, media: [{ insights: { views: 10 } }, { insights: { views: 30 } }] } };
    const p = propias((f: string) => datos[f as keyof typeof datos] ?? null);
    expect(p).toEqual([{ red: 'instagram', seguidores: 20, piezas: 2, vistasTipicas: 20, alcance: 1 }]);
  });
  it('sin cuentas no inventa nada y pide cargarlas', () => {
    const md = informeMd('2027-01', { hoy: '2027-01-04' });
    expect(md).toMatch(/Todavía no hay cuentas cargadas/);
    expect(md).toMatch(/primer estudio/);
  });
  it('con cuentas arma tabla, formatos y avisa lo que falta', () => {
    const md = informeMd('2027-01', { cuentas: [cuenta()], nuestras: [], hoy: '2027-01-04', previoExiste: true });
    expect(md).toMatch(/\[@guia\]\(https:\/\/www\.tiktok\.com\/@guia\)/);
    expect(md).toMatch(/\| lista \| 2 \| 4 \|/);
    expect(md).toMatch(/tiktok: 1 cuenta, faltan 2/);
    expect(md).toMatch(/mes anterior/);
  });
});
