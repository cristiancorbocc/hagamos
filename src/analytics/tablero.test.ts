import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { accionesPor100, armarTablero, tableroMarkdown, tendencia } from '../../scripts/lib/tablero.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { cicloMarkdown, weeklyMarkdown } from '../../scripts/semanal.mjs';

const canal = (sessions: number) => ({ sessions });
const analytics = {
  goal: { target: 10000, sessions: 271, pct: 2.7, month: '2026-12' },
  last28: { activeUsers: 200 },
  events: [
    { eventName: 'compartir_whatsapp', eventCount: 6 },
    { eventName: 'guardar', eventCount: 4 },
  ],
  social: { byNetwork: { facebook: { sessions: 4 }, threads: { sessions: 9 } } },
  traffic: {
    last7: { google: canal(300), redes: canal(50), ias: canal(10), directo: canal(40) },
    prev7: { google: canal(200), redes: canal(0), ias: canal(10), directo: canal(40) },
  },
};

describe('tablero de crecimiento', () => {
  it('tendencia: sube, baja, igual, base chica y sin dato', () => {
    expect(tendencia(150, 100)).toBe('▲ 50 %');
    expect(tendencia(50, 100)).toBe('▼ 50 %');
    expect(tendencia(100, 100)).toBe('=');
    expect(tendencia(10, 0)).toContain('nuevo');
    expect(tendencia(141, 1)).toContain('base chica');
    expect(tendencia(5, null)).toBe('sin dato');
  });
  it('acciones por 100 personas: WhatsApp + guardar entre las personas de 28 días', () => {
    expect(accionesPor100(analytics)).toEqual({ valor: 5, acciones: 10, personas: 200 });
    expect(accionesPor100({}).valor).toBeNull();
  });
  it('arma los 5 números con valor, anterior, tendencia y meta', () => {
    const t = armarTablero({ analytics, anterior: null, today: '2026-12-14' });
    expect(t.numeros.map((x: { id: string }) => x.id)).toEqual(['N1', 'N2', 'N3', 'N4', 'N5']);
    const [n1, n2, n3, , n5] = t.numeros;
    expect(n1.actual).toBe(400);
    expect(n1.previo).toBe(250);
    expect(n1.meta).toBe(2258);
    expect(n2.pctMeta).toBe(Math.round((300 / 903) * 100));
    expect(n3.detalle).toContain('threads 9 · facebook 4');
    expect(n5.actual).toBe(5);
    expect(n5.tendencia).toBe('sin dato');
  });
  it('sin datos: todo "sin dato", nada inventado', () => {
    const t = armarTablero({ analytics: {}, anterior: null, today: '2026-12-14' });
    expect(t.numeros.every((x: { actual: unknown }) => x.actual === null)).toBe(true);
    expect(tableroMarkdown(t)).toContain('sin dato');
  });
  it('N5 toma la semana anterior del tablero guardado', () => {
    const anterior = { numeros: [{ id: 'N5', actual: 2.5 }] };
    expect(armarTablero({ analytics, anterior, today: 'x' }).numeros[4].tendencia).toBe('▲ 100 %');
  });
  it('el resumen del lunes lo pone arriba de todo', () => {
    const tablero = armarTablero({ analytics, anterior: null, today: '2026-12-14' });
    const md = weeklyMarkdown({ today: '2026-12-14', analytics, board: '', learnings: '', tablero });
    expect(md.indexOf('## Tablero de crecimiento')).toBeGreaterThan(-1);
    expect(md.indexOf('## Tablero de crecimiento')).toBeLessThan(md.indexOf('## Visitas'));
  });
  it('el ciclo avisa de las pruebas sin número del tablero', () => {
    const md = '- P1 · número: N2 · algo · cierre: 2026-12-20 · resultado: pendiente\n- P2 · otra · cierre: 2026-12-20 · resultado: pendiente';
    const c = cicloMarkdown(md, '2026-12-14');
    expect(c.sinNumero.map((p: { id: string }) => p.id)).toEqual(['P2']);
  });
});
