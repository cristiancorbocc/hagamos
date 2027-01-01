import { describe, expect, it } from 'vitest';
import { anunciantePorId } from './anunciantes';
import {
  armarOnePager, numerosDelHtml, problemasDeMedicion, problemasDelHtml, problemasDeSegundaLectura, type FilaMedida, type Medicion,
} from './controlReporte';
import { renderOnePager, sumarDias } from './reporteAnunciante';
// @ts-expect-error módulo de scripts en JavaScript
import { medir } from '../../scripts/anunciantes/medir.mjs';

const bb = anunciantePorId('boardbuster')!;
const fila = (fecha: string, vistas: number, clics = 0, ubicacion = 'juegos'): FilaMedida => ({ fecha, ubicacion, vistas, clics });

/** Una medición que cierra, armada desde las filas. */
function medicion(filas: FilaMedida[], hasta: string, generado: string): Medicion {
  const suma = (xs: { vistas: number; clics: number }[]) => xs.reduce((s, x) => ({ vistas: s.vistas + x.vistas, clics: s.clics + x.clics }), { vistas: 0, clics: 0 });
  const dias = [...new Set(filas.map((f) => f.fecha))];
  return { anunciante: 'boardbuster', generado, desde: '2026-12-21', hasta, filas, porDia: dias.map((fecha) => ({ fecha, ...suma(filas.filter((f) => f.fecha === fecha)) })), total: suma(filas) };
}
// La semana del 21 al 27/12 tal como está en Analytics: 4 vistas de la tarjeta, todas en Juegos.
const real = medicion([fila('2026-12-22', 2), fila('2026-12-26', 1), fila('2026-12-27', 1)], '2026-12-27', '2026-12-28');
// La semana siguiente cruza de mes y suma otra ubicación (números de prueba).
const dosSemanas = medicion(
  [...real.filas, fila('2026-12-30', 6, 1), fila('2026-12-31', 3, 0, 'en_casa'), fila('2027-01-02', 1200, 2)], '2027-01-03', '2027-01-04');

const armar = (m: Medicion, desde: string, hasta: string) => {
  const d = armarOnePager(m, bb, desde, hasta);
  const html = renderOnePager(d, bb, { logoSrc: 'cid:logo' });
  return { d, html, n: (clave: string) => numerosDelHtml(html).get(clave)?.[0], problemas: problemasDelHtml(html, m, d) };
};

describe('reporte del anunciante: una sola medida en todo el reporte (dueño, 29/12/2026)', () => {
  it('semana del 21 al 27/12: arriba, mes, gráfico y tabla dicen 4', () => {
    const { html, n, problemas } = armar(real, '2026-12-21', '2026-12-27');
    expect(problemas).toEqual([]);
    for (const clave of ['semana-vistas', 'mes-vistas', 'barra-0', 'barras-total', 'tabla-vistas', 'espacio-0-vistas']) expect(n(clave)).toBe('4');
    expect(html).toContain('Total medido, del 21/12 al 27/12');
    expect(html).not.toMatch(/Visitas semanales a tus espacios|vistas de las páginas/);
  });

  it('pasa los controles de la tarea de los lunes de la compu del dueño (che-hagamos-reporte-boardbuster)', () => {
    const { html } = armar(real, '2026-12-21', '2026-12-27');
    for (const t of ['Tus espacios hoy', 'En lo que va de', 'Visitas semanales']) expect(html).toContain(t);
    for (const t of ['SEO', 'GEO', 'Search Console', 'IAs', 'otro período']) expect(html).not.toContain(t);
  });

  it('semana que cruza de mes: el gráfico suma el total y el mes lo explica', () => {
    const { html, n, problemas } = armar(dosSemanas, '2026-12-28', '2027-01-03');
    expect(problemas).toEqual([]);
    expect([n('barra-0'), n('barra-1'), n('barras-total')]).toEqual(['4', '1.209', '1.213']);
    expect([n('semana-vistas'), n('tabla-vistas'), n('mes-vistas'), n('mes-clics')]).toEqual(['1.209', '1.209', '1.200', '2']);
    expect(html).toContain('cuentan en ese mes');
  });

  it('el gráfico es una línea desde que salió la tarjeta: lo que no se midió va sin número, y no hay semanas futuras', () => {
    const { d } = armar(dosSemanas, '2026-12-28', '2027-01-03');
    expect(d.sinMedir).toEqual([{ desde: '2026-12-16', hasta: '2026-12-20' }]);
    for (const logoSrc of ['cid:logo', 'data:']) {
      const html = renderOnePager(d, bb, { logoSrc });
      expect(problemasDelHtml(html, dosSemanas, d)).toEqual([]);
      const orden = ['16/12<br>al 20/12', '21/12<br>al 27/12', '28/12<br>al 3/1'].map((x) => html.indexOf(x));
      expect(orden.every((x, i) => x > (orden[i - 1] ?? 0))).toBe(true);
      expect(html).toContain('Salió tu tarjeta<br>sin medir');
      // La línea empieza en la primera semana medida: dos puntos, no tres.
      if (logoSrc === 'data:') expect((/<polyline points="([^"]*)"/.exec(html)?.[1] ?? '').split(' ')).toHaveLength(2);
      expect(html).not.toContain('4/1<br>');
      // Gmail no admite SVG: solo va en el PDF.
      expect(html.includes('<svg')).toBe(logoSrc === 'data:');
    }
  });

  it('con muchas semanas sigue arrancando en la primera y los números que se escriben cierran', () => {
    const filas = Array.from({ length: 20 }, (_, i) => fila(sumarDias('2026-12-21', 7 * i), 10 + i));
    const hasta = sumarDias('2026-12-20', 7 * 20);
    const { d, html, problemas } = armar(medicion(filas, hasta, sumarDias(hasta, 1)), sumarDias(hasta, -6), hasta);
    expect(problemas).toEqual([]);
    expect(d.semanas).toHaveLength(20);
    expect(html).toContain('>16/12</td>');
  });

  it('si Analytics corrigió la semana ya enviada, lo dice', () => {
    const { d } = armar(dosSemanas, '2026-12-28', '2027-01-03');
    const html = renderOnePager({ ...d, ajuste: { desde: '2026-12-21', hasta: '2026-12-27', antes: 3, ahora: 4 } }, bb, { logoSrc: 'cid:logo' });
    expect(html).toContain('La semana del 21/12 al 27/12 pasó de 3 a 4');
  });
});

describe('control: frena si algo no cierra', () => {
  const frena = (m: Medicion, motivo: RegExp, desde = '2026-12-21', hasta = '2026-12-27') => expect(problemasDeMedicion(m, bb, desde, hasta).join(' | ')).toMatch(motivo);

  it('una medición sana pasa', () => {
    expect(problemasDeMedicion(real, bb, '2026-12-21', '2026-12-27')).toEqual([]);
    expect(problemasDeMedicion(dosSemanas, bb, '2026-12-28', '2027-01-03')).toEqual([]);
    expect(problemasDeMedicion(medicion([], '2026-12-27', '2026-12-28'), bb, '2026-12-21', '2026-12-27')).toEqual([]);
  });

  it('las filas contra Analytics: por día y en total', () => {
    frena({ ...real, total: { vistas: 5, clics: 0 } }, /las filas suman 4 vistas.*total de Analytics es 5/);
    frena({ ...real, porDia: [...real.porDia, { fecha: '2026-12-24', vistas: 1, clics: 0 }] }, /el 24\/12 las ubicaciones suman 0 vistas/);
  });

  it('medición vieja, período sin medir o de otro anunciante', () => {
    frena(real, /no cubre hasta el 3\/1 /, '2026-12-28', '2027-01-03');
    frena({ ...real, generado: '2026-12-27' }, /no cubre/);
    frena(real, /antes de que se contaran/, '2026-12-16', '2026-12-20');
    frena({ ...real, anunciante: 'otro' }, /es de «otro»/);
  });

  it('ubicación sin cargar, fila repetida, número raro o más clics que vistas', () => {
    frena(medicion([fila('2026-12-22', 1, 0, 'nueva')], '2026-12-27', '2026-12-28'), /ubicación que no está cargada/);
    frena(medicion([fila('2026-12-22', 1), fila('2026-12-22', 1)], '2026-12-27', '2026-12-28'), /fila repetida/);
    frena(medicion([fila('2026-12-22', 1.5)], '2026-12-27', '2026-12-28'), /número inválido/);
    frena(medicion([fila('2026-12-22', 1, 3)], '2026-12-27', '2026-12-28'), /más clics/);
  });

  it('la segunda lectura tiene que dar igual, ubicación por ubicación', () => {
    const d = armarOnePager(real, bb, '2026-12-21', '2026-12-27');
    const cero = { vistas: 0, clics: 0 };
    expect(problemasDeSegundaLectura(d, bb, { juegos: { vistas: 4, clics: 0 }, en_casa: cero, guia_alquiler: cero })).toEqual([]);
    expect(problemasDeSegundaLectura(d, bb, { juegos: { vistas: 6, clics: 0 }, en_casa: cero, guia_alquiler: cero }).join()).toMatch(/dice 4 vistas.*segunda lectura 6/);
    expect(problemasDeSegundaLectura(d, bb, { juegos: { vistas: 4, clics: 0 } })).toHaveLength(2);
    expect(problemasDeSegundaLectura(d, bb, undefined)).toHaveLength(1);
  });

  it('lee el HTML terminado: el caso del 28/12 (4 arriba, 9 en el mes, 6 en el gráfico) se frena', () => {
    const { d, html } = armar(real, '2026-12-21', '2026-12-27');
    const malo = html.replace('<span data-n="mes-vistas">4<', '<span data-n="mes-vistas">9<').replace('<span data-n="barra-0">4<', '<span data-n="barra-0">6<');
    const p = problemasDelHtml(malo, real, d);
    expect(p).toHaveLength(2);
    expect(p.join(' | ')).toMatch(/acumulado del mes, vistas: el reporte dice 9 y Analytics da 4.*21\/12 al 27\/12: el reporte dice 6/);
    expect(problemasDelHtml(html.replace('<span data-n="espacio-0-vistas">4<', '<span data-n="espacio-0-vistas">3<'), real, d).join()).toMatch(/renglones de la tabla suman 3/);
    expect(problemasDelHtml('<p>4</p>', real, d).length).toBeGreaterThan(5);
  });
});

describe('medir.mjs: pide lo mismo de tres maneras', () => {
  it('arma filas, días y total; un clic sin ubicación es de Juegos', async () => {
    const ga = (b: { dimensions?: { name: string }[]; dimensionFilter: unknown }) => {
      const vistas = JSON.stringify(b.dimensionFilter).includes('anuncio_visible');
      const n = b.dimensions?.length ?? 0;
      const base = vistas ? [{ date: '20261222', 'customEvent:label': 'juegos', eventCount: 2 }] : [{ date: '20261222', 'customEvent:label': '(not set)', eventCount: 1 }];
      return Promise.resolve(n ? base : [{ eventCount: vistas ? 2 : 1 }]);
    };
    const m: Medicion = await medir(bb, ga, '2026-12-28');
    expect(m).toEqual(medicion([fila('2026-12-22', 2, 1)], '2026-12-27', '2026-12-28'));
    expect(problemasDeMedicion(m, bb, '2026-12-21', '2026-12-27')).toEqual([]);
  });
});
