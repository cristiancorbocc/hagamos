/**
 * El buscador como fuente de insights (dueño, 21/12/2026). Arma el reporte "Qué busca la gente" a partir de las filas
 * de GA4 (eventos site_search y no_results). Lo corre scripts/busquedas.mjs todos los días con los últimos 7 días.
 *
 * Privacidad: el repo es público y el reporte se guarda en content/analytics/. Por eso un texto buscado solo aparece si
 * lo buscaron 3 personas o más en la semana (nunca la frase suelta de alguien) y si pasó la limpieza del sitio
 * (terminoParaMedir: sin mails, teléfonos ni links). Lo demás se cuenta, pero no se muestra.
 */

export const MINIMO_PERSONAS = 3;

export interface FilaTermino {
  eventName: string;
  /** El texto limpio (customEvent:label). */
  termino: string;
  busquedas: number;
  personas: number;
}

export interface FilaFaceta {
  eventName: string;
  valor: string;
  busquedas: number;
}

export interface DatosBusquedas {
  desde: string;
  hasta: string;
  terminos: readonly FilaTermino[];
  tipos: readonly FilaFaceta[];
  barrios: readonly FilaFaceta[];
  cuando: readonly FilaFaceta[];
  idiomas: readonly FilaFaceta[];
}

const VACIO = new Set(['', '(not set)', '(oculto)', 'undefined']);
const CUANDO: Record<string, string> = { hoy: 'Hoy', manana: 'Mañana', finde: 'Este finde', semana: 'Esta semana', dia: 'Un día puntual' };
const IDIOMA: Record<string, string> = { es: 'Español', en: 'Inglés' };

/** Suma por término (un mismo texto puede venir en varias filas) y separa lo que se puede mostrar. */
function agrupar(filas: readonly FilaTermino[], evento: string) {
  const m = new Map<string, { busquedas: number; personas: number }>();
  for (const f of filas) {
    if (f.eventName !== evento) continue;
    const t = f.termino.trim();
    if (VACIO.has(t)) continue;
    const a = m.get(t) ?? { busquedas: 0, personas: 0 };
    a.busquedas += f.busquedas;
    a.personas += f.personas;
    m.set(t, a);
  }
  const todos = [...m.entries()].map(([termino, v]) => ({ termino, ...v }));
  const visibles = todos.filter((x) => x.personas >= MINIMO_PERSONAS).sort((a, b) => b.personas - a.personas || b.busquedas - a.busquedas);
  const ocultas = todos.filter((x) => x.personas < MINIMO_PERSONAS).reduce((n, x) => n + x.busquedas, 0);
  return { visibles, ocultas };
}

function faceta(filas: readonly FilaFaceta[], nombres: Record<string, string> = {}) {
  const m = new Map<string, { buscadas: number; sinResultado: number }>();
  for (const f of filas) {
    if (VACIO.has(f.valor.trim())) continue;
    const a = m.get(f.valor) ?? { buscadas: 0, sinResultado: 0 };
    if (f.eventName === 'no_results') a.sinResultado += f.busquedas;
    a.buscadas += f.busquedas;
    m.set(f.valor, a);
  }
  return [...m.entries()]
    .map(([valor, v]) => ({ valor: nombres[valor] ?? valor.replace(/-/g, ' '), ...v }))
    .sort((a, b) => b.buscadas - a.buscadas)
    .slice(0, 12);
}

const celda = (s: string) => s.replace(/\|/g, '/');

export function armarReporteBusquedas(d: DatosBusquedas): { markdown: string; resumen: Record<string, unknown> } {
  const sin = agrupar(d.terminos, 'no_results');
  const con = agrupar(d.terminos, 'site_search');
  const total = d.terminos.reduce((n, f) => n + f.busquedas, 0);
  const totalSin = d.terminos.filter((f) => f.eventName === 'no_results').reduce((n, f) => n + f.busquedas, 0);
  const pct = total ? Math.round((totalSin / total) * 100) : 0;
  const tabla = (filas: Array<{ termino: string; personas: number; busquedas: number }>) =>
    filas.length
      ? ['| Búsqueda | Personas | Veces |', '|---|---:|---:|', ...filas.slice(0, 20).map((x) => `| ${celda(x.termino)} | ${x.personas} | ${x.busquedas} |`)].join('\n')
      : '_Todavía ninguna búsqueda la hicieron 3 personas o más._';
  const tablaFaceta = (titulo: string, filas: ReturnType<typeof faceta>) =>
    filas.length
      ? [`**${titulo}**`, '', '| | Búsquedas | Sin resultado |', '|---|---:|---:|', ...filas.map((x) => `| ${celda(x.valor)} | ${x.buscadas} | ${x.sinResultado} |`)].join('\n')
      : `**${titulo}**: sin datos todavía.`;

  const md = [
    '# Qué busca la gente en el sitio',
    '',
    `Del ${d.desde} al ${d.hasta} (últimos 7 días, solo personas). Lo arma \`scripts/busquedas.mjs\` todos los días.`,
    '',
    `- **${total}** búsquedas; **${totalSin}** sin resultado (${pct} %).`,
    `- Por privacidad solo se muestran los textos que buscaron ${MINIMO_PERSONAS} personas o más. Quedaron sin mostrar ${sin.ocultas + con.ocultas} búsquedas.`,
    '',
    '## Lo que buscan y no encuentran',
    '',
    'Es la lista de trabajo: cada fila es contenido que falta (curadores) o una página que conviene crear (SEO).',
    '',
    tabla(sin.visibles),
    '',
    '## Lo más buscado',
    '',
    tabla(con.visibles),
    '',
    '## Qué piden (lo que entendió el buscador)',
    '',
    tablaFaceta('Tipo de plan', faceta(d.tipos)),
    '',
    tablaFaceta('Barrio', faceta(d.barrios)),
    '',
    tablaFaceta('Cuándo', faceta(d.cuando, CUANDO)),
    '',
    ...(d.idiomas.length ? [tablaFaceta('Idioma', faceta(d.idiomas, IDIOMA)), ''] : []),
    '## Cómo se usa',
    '',
    '- **Curadores** (agenda, lugares, escapadas, gastronomía): si algo de "no encuentran" existe en Buenos Aires y tiene fuente abierta, se suma.',
    '- **SEO** (`content/seo/prioridades.md`): una búsqueda repetida sin resultado es candidata a guía o página nueva.',
    '- **Producto**: si muchos turistas buscan algo que el sitio no cubre (por ejemplo, dónde dormir), se anota como propuesta para el dueño.',
    '',
  ].join('\n');
  return {
    markdown: md,
    resumen: {
      desde: d.desde,
      hasta: d.hasta,
      total,
      sinResultado: totalSin,
      noEncuentran: sin.visibles.slice(0, 20),
      masBuscado: con.visibles.slice(0, 20),
    },
  };
}
