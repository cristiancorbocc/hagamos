import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo .mjs sin tipos
import { evaluar, leer, lineaResumen, reporteMarkdown, resolver, seguimientoGsc, validarRegistro } from '../scripts/lib/experimentos.mjs';
import registro from '../content/experimentos.json';
import ciclo from '../context/ciclo-semanal.json';
import type { Experimento, RegistroExperimentos } from './domain/experimentos';

const analytics = {
  generatedAt: '2026-12-14T09:00:00Z',
  searchConsole: {
    range: '2026-11-16 a 2026-12-13',
    pages: [
      { page: 'https://www.chehagamos.com/agenda/fin-de-ano', clicks: 9, impressions: 100, ctr: 9, position: 5.7 },
      { page: 'https://www.chehagamos.com/lugares/lacade', clicks: 1, impressions: 20, ctr: 5, position: 8 },
    ],
    queries: [
      { query: 'hormiga negra almagro', clicks: 2, impressions: 80, position: 9 },
      { query: 'hormiga negra', clicks: 1, impressions: 20, position: 10 },
    ],
  },
  events: [{ eventName: 'share', eventCount: 12 }],
  social: { rows: [{ sessions: 8, content: 'pieza-1' }, { sessions: 2, content: null }] },
};

const base = (metrica: unknown, extra: Partial<Experimento> = {}) =>
  ({
    id: 'T1',
    area: 'seo',
    hipotesis: 'h',
    metrica,
    fuente: 'f',
    linea_base: { valor: null, nota: 'sin línea base' },
    umbral: { texto: 'u' },
    inicio: '2026-12-10',
    lectura: '2026-12-14',
    estado: 'abierto',
    decision: null,
    ...extra,
  }) as Experimento;

describe('registro content/experimentos.json', () => {
  const reg = registro as unknown as RegistroExperimentos;
  it('es válido: umbral, fuente, línea base y fecha de lectura en cada uno', () => {
    expect(validarRegistro(reg, ciclo)).toEqual([]);
  });
  it('no inventa líneas base: si no hay valor, dice "sin línea base" o explica por qué', () => {
    for (const e of reg.experimentos.filter((x) => !x.ciclo)) {
      if (e.linea_base?.valor === null) expect(e.linea_base.nota.length).toBeGreaterThan(10);
    }
  });
  it('las pruebas P1 a P5 apuntan al ciclo semanal sin duplicar su umbral', () => {
    const p = reg.experimentos.filter((e) => e.ciclo);
    expect(p.map((e) => e.ciclo)).toEqual(['P1', 'P2', 'P3', 'P4', 'P5']);
    expect(p.every((e) => !e.umbral)).toBe(true);
  });
});

describe('validarRegistro', () => {
  it('frena el que no tiene umbral, el repetido y el cerrado sin decisión', () => {
    const e = base({ tipo: 'manual', fuente: 'x' });
    const malo = { experimentos: [{ ...e, umbral: undefined }, e, { ...e, estado: 'gano', decision: null }] };
    const err = validarRegistro(malo).join(' | ');
    expect(err).toContain('falta el umbral');
    expect(err).toContain('repetido');
    expect(err).toContain('cerrado sin decisión escrita');
  });
});

describe('leer', () => {
  it('Search Console: gana si todo pasa, pierde si algo falla, sin datos si falta una página', () => {
    const m = (valor: number, match = '/agenda/fin-de-ano') => ({ tipo: 'gsc_checks', checks: [{ tipo: 'pagina', match, campo: 'position', op: '<=', valor }] });
    expect(leer(base(m(10)), { analytics }).propuesta).toBe('gano');
    expect(leer(base(m(5)), { analytics }).propuesta).toBe('perdio');
    const sin = leer(base(m(10, '/agenda/navidad')), { analytics });
    expect(sin.propuesta).toBe('sin_datos');
    expect(sin.falta).toContain('/agenda/navidad');
  });
  it('Search Console: si una comprobación con dato ya falla, pierde aunque otra página no figure (no queda "sin datos")', () => {
    const checks = [
      { tipo: 'pagina', match: '/agenda/fin-de-ano', campo: 'position', op: '<=', valor: 5 },
      { tipo: 'pagina', match: '/agenda/navidad', campo: 'position', op: '<=', valor: 10 },
    ];
    const r = leer(base({ tipo: 'gsc_checks', checks }), { analytics });
    expect(r.propuesta).toBe('perdio');
    expect(r.falta).toContain('/agenda/navidad');
    // si lo que tiene dato pasa y falta otra página, sigue sin datos
    checks[0]!.valor = 10;
    expect(leer(base({ tipo: 'gsc_checks', checks }), { analytics }).propuesta).toBe('sin_datos');
  });
  it('junta las consultas de una marca (clics sumados, posición ponderada)', () => {
    const m = { tipo: 'gsc_checks', checks: [{ tipo: 'consultas', match: 'hormiga negra', campo: 'clicks', op: '>=', valor: 3 }, { tipo: 'consultas', match: 'hormiga negra', campo: 'position', op: '<=', valor: 9.9 }] };
    const r = leer(base(m), { analytics });
    expect(r.propuesta).toBe('gano');
    expect(r.dato).toContain('clicks 3');
  });
  it('un dato anterior al cambio no cuenta', () => {
    const r = leer(base({ tipo: 'ga4_evento', evento: 'share', op: '>=', valor: 10 }, { inicio: '2026-12-14' }), { analytics });
    expect(r.propuesta).toBe('sin_datos');
    expect(r.falta).toContain('anterior');
    const rg = leer(base({ tipo: 'gsc_checks', checks: [] }, { inicio: '2026-12-13' }), { analytics });
    expect(rg.falta).toContain('termina antes del cambio');
  });
  it('GA4: evento contra el umbral; piezas en las sesiones de redes', () => {
    expect(leer(base({ tipo: 'ga4_evento', evento: 'share', op: '>=', valor: 10 }), { analytics }).propuesta).toBe('gano');
    expect(leer(base({ tipo: 'ga4_evento', evento: 'share', op: '>=', valor: 20 }), { analytics }).propuesta).toBe('perdio');
    const r = leer(base({ tipo: 'social_pieza_pct', op: '>=', valor: 80 }), { analytics });
    expect(r.propuesta).toBe('gano');
    expect(r.dato).toContain('80');
  });
  it('piezas en redes: solo desde el arranque y reconoce la pieza por página y día (links /fb/ sin utm_content)', () => {
    const social = {
      rows: [
        { date: '2026-12-04', network: 'facebook', content: null, landingPage: '/agenda/gratis', sessions: 5 },
        { date: '2026-12-12', network: 'facebook', content: null, landingPage: '/barrios/san-telmo', sessions: 3 },
        { date: '2026-12-12', network: 'threads', content: 'pieza-x', landingPage: '/hoy', sessions: 1 },
      ],
    };
    const piezas = [
      { stem: 'pieza-x', ruta: '/hoy', rutas: { threads: '/hoy' }, redes: { threads: '2026-12-12' } },
      { stem: 'pieza-y', ruta: '/barrios/san-telmo', rutas: { facebook: '/barrios/san-telmo' }, redes: { facebook: '2026-12-12' } },
    ];
    const e = base({ tipo: 'social_pieza_pct', op: '>=', valor: 80 }, { inicio: '2026-12-08' });
    const sin = leer(e, { analytics: { ...analytics, social } });
    expect(sin.dato).toContain('de 4 sesiones');
    expect(sin.propuesta).toBe('perdio');
    const con = leer(e, { analytics: { ...analytics, social }, piezas });
    expect(con.propuesta).toBe('gano');
    expect(con.dato).toContain('100');
  });
  it('métrica manual: sin datos y dice qué falta', () => {
    const r = leer(base({ tipo: 'manual', fuente: 'retención en TikTok Studio' }), { analytics });
    expect(r.propuesta).toBe('sin_datos');
    expect(r.falta).toContain('TikTok Studio');
  });
  it('una prueba del ciclo se evalúa con su propia lógica y su fuente única', () => {
    const e = resolver({ id: 'P1', area: 'seo', ciclo: 'P1', metrica: { tipo: 'ciclo' }, estado: 'abierto', decision: null }, ciclo);
    expect(e.lectura).toBe('2026-12-14');
    expect(e.umbral.texto).toContain('7');
    expect(['sin_datos', 'gano', 'perdio', 'repite']).toContain(leer(e, { analytics }).propuesta);
  });
});

describe('evaluar y reporte', () => {
  const reg = { experimentos: [base({ tipo: 'manual', fuente: 'x' }, { id: 'A', lectura: '2026-12-16' }), base({ tipo: 'manual', fuente: 'y' }, { id: 'B', lectura: '2027-01-30' }), base({ tipo: 'manual', fuente: 'z' }, { id: 'C', estado: 'gano', decision: 'se queda' })] };
  const r = evaluar({ registro: reg, hoy: '2026-12-14', analytics });
  it('cuenta los que se leen esta semana (vencidos o a 7 días) y los sin datos', () => {
    expect(r.resumen).toMatchObject({ total: 3, abiertos: 2, paraLeer: 1, sinDatos: 1 });
    expect(lineaResumen(r)).toBe('1 experimento para leer esta semana, 1 sin datos (detalle en content/experimentos.md)');
  });
  it('el reporte es una tabla corta con las tres secciones', () => {
    const md = reporteMarkdown(r, '2026-12-14');
    expect(md).toContain('## Para leer esta semana');
    expect(md).toContain('## Abiertos más adelante');
    expect(md).toContain('## Cerrados');
    expect(md).toMatch(/\| A \| seo \|/);
  });
  it('el registro real se evalúa sin romper', () => {
    const real = evaluar({ registro: registro as unknown as RegistroExperimentos, ciclo, analytics, hoy: '2026-12-14' });
    expect(real.resumen.total).toBe((registro as unknown as RegistroExperimentos).experimentos.length);
    expect(real.resumen.paraLeer).toBeGreaterThan(0);
  });
});

describe('seguimiento de Search Console fuera del top 200 (orquestador, 20/12/2026)', () => {
  const exp = {
    id: 'X-1', estado: 'abierto', inicio: '2026-12-01', lectura: '2026-12-10',
    metrica: { tipo: 'gsc_checks', checks: [
      { tipo: 'pagina', match: ['/lugares/lacade'], campo: 'clicks', op: '>=', valor: 1 },
      { tipo: 'consultas', match: 'hormiga negra', campo: 'position', op: '<=', valor: 9.9 },
    ] },
  };
  const top = { page: 'https://www.chehagamos.com/agenda/fin-de-ano', clicks: 9, impressions: 100, ctr: 9, position: 5.7 };
  const larga = { page: 'https://www.chehagamos.com/lugares/lacade', clicks: 1, impressions: 12, ctr: 8.3, position: 8 };
  const otra = { page: 'https://www.chehagamos.com/lugares/otra', clicks: 0, impressions: 3, ctr: 0, position: 20 };
  const q = { query: 'hormiga negra almagro', clicks: 0, impressions: 5, ctr: 0, position: 9 };

  it('guarda solo las filas de experimentos abiertos que quedaron afuera del top', () => {
    const cerrado = { ...exp, id: 'X-2', estado: 'gano', metrica: { tipo: 'gsc_checks', checks: [{ tipo: 'pagina', match: ['/lugares/otra'], campo: 'clicks', op: '>=', valor: 1 }] } };
    const s = seguimientoGsc({ experimentos: [exp, cerrado] }, { pages: [top, larga, otra], queries: [q] }, { pages: [top], queries: [] });
    expect(s.pages).toEqual([larga]);
    expect(s.queries).toEqual([q]);
  });

  it('el evaluador lee las seguidas: deja de decir "sin datos"', () => {
    const r = leer(exp as never, { analytics: { generatedAt: '2026-12-20T09:00:00Z', searchConsole: { range: '2026-11-20 a 2026-12-18', pages: [top], queries: [], seguidas: { pages: [larga], queries: [q] } } } });
    expect(r.propuesta).toBe('gano');
  });
});
