// Análisis semanal de contenido y pedidos a horario (dueño, 28/12/2026). Sin red.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { CATALOGO, agruparVeces, conVeces, informe, pruebasNuevas, semanas } from '../../scripts/social/analisis-semanal.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { MOLDES_ROBOT, problemasDePruebas } from '../../scripts/social/plan-dia.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { A_HORARIO, hayQuePedir, pedir, tocan } from '../../scripts/pedir-a-horario.mjs';

const fila = (stem: string, red: string, vistas: number, molde: string) => ({ stem, red, vistas, molde, gancho: 'pregunta', turno: 'noche' });
const filas = [
  ...[100, 100, 100].map((v, i) => fila(`2026-12-0${i + 1}`, 'tiktok', v, 'sin-sufrir')),
  ...[10, 10, 10].map((v, i) => fila(`2026-12-0${i + 1}`, 'youtube', v, 'sin-sufrir')),
  fila('2026-12-22', 'tiktok', 300, 'barrio-que-no'), fila('2026-12-22', 'youtube', 1, 'barrio-que-no'), fila('2026-12-28', 'tiktok', 900, 'a-o-b'),
];

describe('análisis semanal de contenido', () => {
  it('la semana es de lunes a domingo, corra el día que corra', () => {
    for (const hoy of ['2026-12-28', '2026-12-30', '2027-01-03']) expect(semanas(hoy)).toMatchObject({ desde: '2026-12-21', hasta: '2026-12-27', antesDesde: '2026-12-14', antesHasta: '2026-12-20' });
  });
  it('cada red se compara contra su propia mediana', () => {
    const { base, filas: f } = conVeces(filas);
    expect(base).toMatchObject({ tiktok: 100, youtube: 10, instagram: null });
    expect(agruparVeces(f.filter((x: { red: string }) => x.red === 'tiktok'), 'molde')[0]).toMatchObject({ valor: 'a-o-b', n: 1, veces: 9 });
  });
  it('el informe toma solo la semana pasada y separa lo que la red no mostró', () => {
    const md = informe({ hoy: '2026-12-28', filas, ganchos: { '2026-12-22': '¿Esto es Moscú?' }, escritas: ['2026-12-22'] });
    expect(md).toContain('# Contenido de la semana 21/12 al 27/12');
    expect(md).toContain('La mejor: **«¿Esto es Moscú?»**, 300 vistas en TikTok (3,0 veces lo normal)');
    expect(md).toContain('La red casi no mostró esta');
    expect(md).not.toMatch(/NaN|undefined|null/);
    expect(informe({ hoy: '2026-12-28', filas: [] })).not.toMatch(/NaN|undefined|null/);
  });
  it('abre pruebas válidas, sin pasar de dos ni repetir una ya hecha', () => {
    const f = conVeces(filas).filas;
    const n = pruebasNuevas({ filas: f, hoy: '2026-12-28' });
    expect(n.map((p: { id: string }) => p.id)).toEqual(['sin-sufrir-pregunta']);
    expect(n[0]).toMatchObject({ umbral: 130, red: 'tiktok', inicio: '2026-12-31' });
    expect(problemasDePruebas(n)).toEqual([]);
    expect(pruebasNuevas({ filas: f, hoy: '2027-01-04', pruebas: [{ ...n[0], estado: 'perdio' }] })).toEqual([]);
    expect(pruebasNuevas({ filas: f, hoy: '2026-12-28', max: 0 })).toEqual([]);
    for (const c of CATALOGO) expect(MOLDES_ROBOT).toContain(c.molde);
  });
  it('las pruebas abiertas en el repo se pueden medir solas (Instagram va a mano desde el 24/12)', () => {
    const { pruebas } = JSON.parse(readFileSync('content/social/pruebas.json', 'utf8'));
    expect(problemasDePruebas(pruebas)).toEqual([]);
    for (const p of pruebas.filter((x: { estado: string }) => x.estado === 'abierta')) expect(p.red).not.toBe('instagram');
  });
});

describe('reportes a horario', () => {
  const t = (s: string) => Date.parse(s);
  // Lista de ejemplo: la real se achica a medida que los reportes pasan al servidor propio.
  const lista = [{ workflow: 'reporte-semanal.yml', desde: '10:50', dias: [1] }, { workflow: 'semanal.yml', desde: '11:08', dias: [1] }];
  const nombres = (s: string) => tocan(t(s), lista).map((x: { workflow: string }) => x.workflow);
  it('los semanales solo el lunes; el diario lo manda el servidor propio', () => {
    expect(nombres('2026-12-29T10:58:00Z')).toEqual([]);
    expect(nombres('2026-12-28T10:58:00Z')).toEqual(['reporte-semanal.yml']);
    expect(nombres('2026-12-28T11:13:00Z')).toHaveLength(2);
    expect(nombres('2026-12-29T01:00:00Z')).toEqual([]);
  });
  it('no pide lo que ya salió o corre; reintenta lo que falló hasta tres veces', () => {
    const mal = { status: 'completed', conclusion: 'failure' };
    expect(hayQuePedir([])).toBe(true);
    expect(hayQuePedir([mal])).toBe(true);
    expect(hayQuePedir([mal, mal, mal])).toBe(false);
    expect(hayQuePedir([mal, { status: 'completed', conclusion: 'success' }])).toBe(false);
    expect(hayQuePedir([{ status: 'in_progress', conclusion: null }])).toBe(false);
  });
  it('si uno no se puede pedir, los demás salen igual', async () => {
    let n = 0;
    const falso = async (_u: string, o: { method?: string }) => (o.method ? { status: n++ ? 204 : 500 } : { ok: true, status: 200, json: async () => ({ workflow_runs: [] }) });
    const r = await pedir({ ahora: t('2026-12-28T11:13:00Z'), repo: 'a/b', token: 'x', lista, fetchImpl: falso });
    expect(r).toEqual(['reporte-semanal.yml: no se pudo pedir (GitHub respondió 500)', 'semanal.yml: pedido']);
  });
  it('redes.yml lo corre después del turno y los flujos existen y se pueden pedir', () => {
    const redes = readFileSync('.github/workflows/redes.yml', 'utf8');
    expect(redes).toMatch(/reportes-a-horario:\n {4}needs: turno/);
    for (const x of A_HORARIO) expect(readFileSync(`.github/workflows/${x.workflow}`, 'utf8')).toContain('workflow_dispatch');
  });
});
