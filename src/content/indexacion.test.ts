import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo .mjs sin tipos (corre en Node, no en el sitio)
import { AMARILLO, ROJO, VERDE, detectarCorte, evaluarPagina, lineaIndexacion, paginasClave, rutasDeMes } from '../../scripts/lib/indexacion.mjs';

// Impresiones reales de /agenda/fin-de-ano (Search Console, 22/12/2026): cortó de golpe después del 14/12.
const FIN_DE_ANO = { '2026-12-11': 15, '2026-12-12': 12, '2026-12-13': 21, '2026-12-14': 18 };
const PASS = (ultimoRastreo: string) => ({ veredicto: 'PASS', cobertura: 'Indexada', ultimoRastreo });

describe('alarma de páginas que dejan de aparecer en Google (SA-02)', () => {
  it('el 31/12 hubiera saltado con los datos del 17/12, al tercer día sin impresiones', () => {
    expect(detectarCorte(FIN_DE_ANO, '2026-12-16')).toBeNull();
    expect(detectarCorte(FIN_DE_ANO, '2026-12-17')).toEqual({ ultimo: '2026-12-14', sin: 3, promedio: 9 });
    const p = evaluarPagina({ ruta: '/agenda/fin-de-ano', dias: FIN_DE_ANO, inspeccion: PASS('2026-12-06T01:14:37Z'), esFecha: true }, { hasta: '2026-12-20', hoy: '2026-12-22' });
    expect(p.estado).toBe(ROJO);
    expect(p.motivos.join(' ')).toContain('sin impresiones desde el 15/12');
    expect(p.motivos.join(' ')).toContain('no la relee desde el 06/12');
  });

  it('no hace ruido con páginas que casi no aparecían ni con una que nunca apareció', () => {
    expect(detectarCorte({ '2026-12-10': 2, '2026-12-14': 1 }, '2026-12-20')).toBeNull();
    expect(detectarCorte({}, '2026-12-20')).toBeNull();
  });

  it('copia vieja en una página de fecha: amarillo; en las demás, nada', () => {
    const base = { ruta: '/x', dias: { '2026-12-20': 9 }, inspeccion: PASS('2026-12-05T21:00:00Z') };
    expect(evaluarPagina({ ...base, esFecha: true }, { hasta: '2026-12-20', hoy: '2026-12-22' }).estado).toBe(AMARILLO);
    expect(evaluarPagina({ ...base, esFecha: false }, { hasta: '2026-12-20', hoy: '2026-12-22' }).estado).toBe(VERDE);
  });

  it('fuera del índice: rojo si ya aparecía, amarillo si es nueva', () => {
    const fuera = { veredicto: 'NEUTRAL', cobertura: 'Rastreada: actualmente sin indexar', ultimoRastreo: null };
    const ctx = { hasta: '2026-12-20', hoy: '2026-12-22' };
    expect(evaluarPagina({ ruta: '/x', dias: { '2026-12-20': 9 }, inspeccion: fuera, esFecha: false }, ctx).estado).toBe(ROJO);
    expect(evaluarPagina({ ruta: '/x', dias: {}, inspeccion: fuera, esFecha: false }, ctx).estado).toBe(AMARILLO);
  });

  it('las claves incluyen siempre las fijas, los meses y las fechas que vienen', () => {
    expect(rutasDeMes('2026-12-22')).toEqual(['/agenda/diciembre-2026', '/agenda/enero-2027']);
    const claves = paginasClave({ fechas: ['/agenda/navidad'], hoy: '2026-12-22', porClics: ['/', ...Array.from({ length: 50 }, (_, i) => `/p${i}`)] });
    expect(claves).toHaveLength(30);
    expect(claves).toEqual(expect.arrayContaining(['/', '/agenda/este-finde', '/agenda/navidad', '/p0']));
  });

  it('la línea del parte: primero lo rojo, y avisa si la medición quedó vieja', () => {
    const reporte = {
      generado: '2026-12-22T08:00:00Z',
      paginas: [
        { ruta: '/a', estado: AMARILLO, motivos: ['copia vieja'] },
        { ruta: '/b', estado: ROJO, motivos: ['sin impresiones'] },
        { ruta: '/c', estado: VERDE, motivos: [] },
      ],
    };
    const l = lineaIndexacion(reporte, '2026-12-22');
    expect(l.estado).toBe(ROJO);
    expect(l.nota.indexOf('/b')).toBeLessThan(l.nota.indexOf('/a'));
    expect(lineaIndexacion(reporte, '2026-12-26').nota).toContain('4 días');
    expect(lineaIndexacion(null, '2026-12-22').estado).toBe(AMARILLO);
  });

  it('un plan terminado que ya no existe (404) no es alarma; una página fija que da 404 sí', () => {
    // Caso real (01/01/2027): la Feria de Mataderos del 27/12 cortó impresiones porque terminó y el sitio la retiró.
    const MATADEROS = { '2026-12-21': 9, '2026-12-22': 11, '2026-12-23': 10, '2026-12-24': 8, '2026-12-25': 12, '2026-12-26': 10, '2026-12-27': 10 };
    const ctx = { hasta: '2026-12-30', hoy: '2027-01-01' };
    const base = { ruta: '/agenda/cur-feria-de-mataderos-27-dic-2026', dias: MATADEROS, inspeccion: PASS('2026-12-15T19:40:19Z'), esFecha: false };
    expect(evaluarPagina(base, ctx).estado).toBe(ROJO);
    expect(evaluarPagina({ ...base, http: 200 }, ctx).estado).toBe(ROJO);
    const retirada = evaluarPagina({ ...base, http: 404 }, ctx);
    expect(retirada.estado).toBe(VERDE);
    expect(retirada.retirada).toBe(true);
    expect(evaluarPagina({ ...base, ruta: '/agenda/hoy', esFija: true, http: 404 }, ctx)).toMatchObject({ estado: ROJO, motivos: ['la página da 404 en producción'] });
  });
});
