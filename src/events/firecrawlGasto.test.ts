import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { gastoHoy, gastoPorQuien, hostRuta, leerLibro, registrarGasto, yaLeidaHoy } from '../../scripts/lib/firecrawl-gasto.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { decidir } from '../../scripts/lib/firecrawl-presupuesto.mjs';

const saldo = (restante: number) => ({ restante, plan: 1000, inicio: '2026-12-06T20:44:24Z', fin: '2027-01-06T20:44:24Z' });
const conf = { holgura: 25, base: null, altaPorcentaje: 0.4, altaMinimo: 3, sinDatoPorDia: 3 };
const ahora = Date.parse('2026-12-24T17:00:00Z');

describe('libro de gasto de Firecrawl', () => {
  const file = join(mkdtempSync(join(tmpdir(), 'fc-gasto-')), 'gasto.json');
  it('guarda host y ruta sin parámetros y cuenta por quién', () => {
    registrarGasto({ quien: 'import-events', url: 'https://www.sitio.com.ar/agenda?token=secreto#x', creditos: 1 }, file, ahora);
    registrarGasto({ quien: 'curador', url: 'https://otro.com/a', creditos: 2 }, file, ahora);
    const libro = leerLibro(file);
    expect(libro[0]).toMatchObject({ quien: 'import-events', host: 'sitio.com.ar', ruta: '/agenda', c: 1 });
    expect(readFileSync(file, 'utf8')).not.toMatch(/secreto/);
    expect(gastoHoy(libro, { ahora })).toBe(3);
    expect(gastoHoy(libro, { quien: 'curador', ahora })).toBe(2);
    expect(gastoPorQuien(libro)[0]).toEqual({ quien: 'curador', creditos: 2 });
    expect(yaLeidaHoy(libro, 'import-events', 'https://sitio.com.ar/agenda?otra=1', ahora)).toBe(true);
    expect(yaLeidaHoy(libro, 'curador', 'https://sitio.com.ar/agenda', ahora)).toBe(false);
  });
  it('descarta lo de más de 60 días', () => {
    registrarGasto({ quien: 'viejo', url: 'https://x.com/', creditos: 1 }, file, ahora - 70 * 86_400_000);
    registrarGasto({ quien: 'nuevo', url: 'https://x.com/', creditos: 1 }, file, ahora);
    expect(leerLibro(file).some((l: { quien: string }) => l.quien === 'viejo')).toBe(false);
  });
  it('host inválido no rompe', () => expect(hostRuta('no es url').host).toBe('desconocido'));
});

describe('decidir con tope de prioridad alta y sin saldo', () => {
  it('la prioridad alta tiene su tope diario (40 % del ritmo, mínimo 3)', () => {
    // 300 créditos / ~13 días = 22 por día → tope 8
    expect(decidir(saldo(300), conf, { ahora, prioridad: 'alta', gasto: { alta: 7 } }).ok).toBe(true);
    const tope = decidir(saldo(300), conf, { ahora, prioridad: 'alta', gasto: { alta: 8 } });
    expect(tope.ok).toBe(false);
    expect(tope.motivo).toMatch(/tope 8/);
    // con poco saldo el mínimo es 3
    expect(decidir(saldo(20), conf, { ahora, prioridad: 'alta', gasto: { alta: 3 } }).ok).toBe(false);
    expect(decidir(saldo(20), conf, { ahora, prioridad: 'alta', gasto: { alta: 2 } }).ok).toBe(true);
  });
  it('el piso sigue frenando a la prioridad alta', () => {
    expect(decidir(saldo(5), conf, { ahora, prioridad: 'alta' }).ok).toBe(false);
  });
  it('sin saldo legible deja pasar pocos por día, no ilimitado', () => {
    expect(decidir(null, conf, { ahora, gasto: { total: 2 } }).ok).toBe(true);
    expect(decidir(null, conf, { ahora, gasto: { total: 3 } }).ok).toBe(false);
    expect(decidir(null, conf, { ahora, prioridad: 'alta', gasto: { total: 3 } }).ok).toBe(false);
  });
});
