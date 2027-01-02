import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error script sin tipos
import { eml } from '../../scripts/lib/eml.mjs';
// @ts-expect-error script sin tipos
import { armarHtml, armarHtmlSemanal, juntarIas, loImportante } from '../../scripts/lib/reporte-html.mjs';

const par = (actual: number, previo: number) => ({ actual, previo });
const ses = (sesiones: number, comprometidas: number, usuarios: number) => ({ sesiones, comprometidas, usuarios });
const datos = (extra = {}) => ({
  fecha: '2026-12-31',
  dias: Array.from({ length: 14 }, (_, i) => ({ fecha: `2026-12-${18 + i}`, sesiones: 10 + i })),
  dia: { actual: ses(182, 116, 175), previo: ses(150, 112, 143) },
  semana: { actual: ses(1136, 831, 1038), previo: ses(292, 218, 261) },
  eventos: { dia: {}, semana: { guardar: par(31, 12) } },
  canales: [{ canal: 'Directo', ...par(330, 120) }, { canal: 'Redes sociales', ...par(40, 62) }],
  seo: { organicas: { dia: par(3, 2), semana: par(200, 54) }, gsc: null },
  geo: { ia: { ...par(502, 47), fuentes: [] }, bing: par(9, 6) },
  meta: { mes: 1856, objetivo: 2000, diasRestantes: 0 },
  ...extra,
});

describe('reporte diario con gráficos', () => {
  it('abre con el titular y dibuja 14 días, sin imágenes ni SVG', () => {
    const h = armarHtml(datos());
    expect(h).toContain('182 sesiones ayer, 21 % más que anteayer');
    expect(h.match(/<td valign="bottom"/g)).toHaveLength(14);
    expect(h).not.toMatch(/<img|<svg|<script|NaN|undefined|Infinity/);
  });
  it('el último día del mes dice cuánto faltó; antes, cuánto hace falta por día', () => {
    expect(armarHtml(datos())).toContain('El mes cerró: faltaron 144 sesiones');
    expect(armarHtml(datos({ meta: { mes: 1000, objetivo: 2000, diasRestantes: 10 } }))).toContain('100 por día');
    expect(armarHtml(datos({ meta: { mes: 2100, objetivo: 2000, diasRestantes: 3 } }))).toContain('¡Meta cumplida!');
  });
  it('lo importante sale de los números: mejor día, lo que crece y lo que cae', () => {
    expect(loImportante(datos())).toEqual([
      'Fue el mejor día de las últimas dos semanas.',
      expect.stringContaining('<b>Directo</b>: 210 sesiones más'),
      expect.stringContaining('<b>Redes sociales</b>: 22 sesiones menos'),
    ]);
  });
  it('con todo en cero no rompe ni festeja', () => {
    const cero = ses(0, 0, 0), x = { actual: cero, previo: cero };
    const d = datos({ dias: [], dia: x, semana: x, canales: [], eventos: { dia: {}, semana: {} }, geo: { ia: { ...par(0, 0), fuentes: [] }, bing: par(0, 0) }, meta: null });
    expect(armarHtml(d)).not.toMatch(/NaN|undefined|Infinity/);
    expect(loImportante(d)).toEqual([]);
  });
  it('escapa lo que escribe la gente en Google y avisa si el reporte del anunciante está frenado', () => {
    const gsc = { rango: '2026-12-24 a 2026-12-30', actual: { clics: 1, impresiones: 2, posicion: 3 }, previo: { clics: 0, impresiones: 0, posicion: 0 }, consultas: [{ query: '<img src=x>', impresiones: 2, posicion: 3, clics: 1 }] };
    const p = { clicks: par(1, 0), personas: par(1, 0), vistas: par(10, 5) };
    const h = armarHtml(datos({ seo: { organicas: { dia: par(1, 1), semana: par(1, 1) }, gsc }, patrocinio: { marca: 'Marca', dia: p, semana: p }, controlAnunciante: { lunes: true, semana: '', problemas: ['faltan clics'] } }));
    expect(h).not.toContain('<img');
    expect(h).toContain('24/12 a 30/12');
    expect(h).toContain('está frenado');
  });
  it('junta ChatGPT y OpenAI', () => {
    expect(juntarIas([{ fuente: 'claude.ai', sesiones: 1 }, { fuente: 'chatgpt.com', sesiones: 5 }, { fuente: 'openai', sesiones: 2 }])).toEqual([{ nombre: 'ChatGPT', actual: 7 }, { nombre: 'Claude', actual: 1 }]);
  });
});

describe('reporte semanal con gráficos', () => {
  const semanal = (extra = {}) => ({
    desde: '2026-12-21', hasta: '2026-12-27',
    semana: datos().semana,
    dias: Array.from({ length: 7 }, (_, i) => ({ fecha: `2026-12-${21 + i}`, actual: 30 + i * 10, previo: 20 })),
    eventos: { guardar: par(31, 12) },
    canales: datos().canales,
    paginas: [{ pagina: '<b>/agenda', sesiones: 40 }],
    seo: { organicas: par(200, 54), gsc: null },
    geo: datos().geo,
    meta: { mes: 1000, objetivo: 2000, diasRestantes: 4 },
    ...extra,
  });
  it('abre con el titular, los 7 días en pares y lo importante', () => {
    const h = armarHtmlSemanal(semanal());
    expect(h).toContain('1.136 sesiones en la semana, 289 % más que la anterior');
    expect(h).toContain('21 de diciembre al 27 de diciembre');
    expect(h.match(/<td width="50%" valign="bottom"/g)).toHaveLength(14);
    expect(h).toContain('El mejor día fue el <b>domingo 27</b>, con 90 sesiones.');
    expect(h).toContain('250 por día');
    expect(h).not.toContain('<b>/agenda');
    expect(h).not.toMatch(/<img|<svg|<script|NaN|undefined|Infinity/);
  });
  it('con todo en cero no rompe', () => {
    const cero = ses(0, 0, 0);
    const h = armarHtmlSemanal(semanal({ semana: { actual: cero, previo: cero }, dias: [], eventos: {}, canales: [], paginas: [], meta: null }));
    expect(h).not.toMatch(/NaN|undefined|Infinity/);
  });
  it('el mail lleva el diseño y el texto de respaldo, y el aviso menciona al dueño solo si el mail no salió', () => {
    const m = eml('hola ñ', '📈 Reporte', '<p>ñ</p>');
    expect(m).toContain('multipart/alternative');
    for (const t of ['hola ñ', '<p>ñ</p>']) expect(m).toContain(Buffer.from(t).toString('base64'));
    expect(eml('hola', 'x')).not.toContain('multipart');
    const w = readFileSync('.github/workflows/reporte-semanal.yml', 'utf8');
    expect(w).toContain(`[ "$MANDADO" = "true" ] || printf '\\n\\n@%s'`);
    expect(w.indexOf('mandado=true')).toBeGreaterThan(w.indexOf('curl --silent --show-error --fail'));
  });
});
