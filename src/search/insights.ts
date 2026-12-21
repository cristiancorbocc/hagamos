/**
 * El buscador como fuente de insights (dueño, 21/12/2026). Arma el reporte "Qué busca la gente" a partir de las filas
 * de GA4 (eventos site_search y no_results). Lo corre scripts/busquedas.mjs todos los días con los últimos 28 días.
 *
 * Privacidad: el repo es público y el reporte se guarda en content/analytics/. Por eso un texto buscado solo aparece si
 * lo buscaron 3 personas o más en el período (nunca la frase suelta de alguien) y si pasó la limpieza del sitio
 * (terminoParaMedir: sin mails, teléfonos ni links). Lo demás se cuenta, pero no se muestra.
 */

export const MINIMO_PERSONAS = 3;

/**
 * Nombre de cada tipo de plan (copia de TIPOS en interpretar.ts: este archivo lo importa un script de Node, que no
 * resuelve los imports sin extensión de interpretar.ts). Un test verifica que las dos listas coincidan.
 */
export const TIPO_NOMBRE: Record<string, string> = {
  'parrilla': 'Parrilla',
  'pizza': 'Pizza',
  'helado': 'Helado',
  'bodegon': 'Bodegón',
  'cerveza': 'Cerveza',
  'cocteles': 'Tragos',
  'cafe': 'Café',
  'stand-up': 'Stand-up',
  'tango': 'Tango',
  'teatro': 'Teatro',
  'musica': 'Música en vivo',
  'bailar': 'Para bailar',
  'museo': 'Museos y muestras',
  'cine': 'Cine',
  'feria': 'Ferias y mercados',
  'vista': 'Vistas',
  'aire-libre': 'Al aire libre',
  'paseo': 'Para pasear',
  'bar': 'Bares',
  'comer': 'Para comer',
  'deporte': 'Deporte y aventura',
  'clases': 'Clases',
};

/**
 * Significancia estadística (dueño, 21/12/2026: "usar eso cuando tengamos un muestreo con significancia estadística
 * para armar guías y páginas"). Dos condiciones, las dos con confianza del 95 %:
 * 1. Muestra lista: al menos 400 personas que buscaron en el período. Con 400, el margen de error de cualquier
 *    porcentaje es de ±5 puntos como mucho. Antes de eso el reporte se arma igual, pero nada se usa para contenido.
 * 2. Señal firme, por fila: al menos 10 personas y el piso del intervalo de Wilson de "personas que pidieron esto /
 *    personas que buscaron" de 2 % o más. En palabras: con 95 % de confianza, 2 de cada 100 personas que buscan en
 *    el sitio piden eso. Solo las filas con señal firme se convierten en guías o páginas.
 */
export const MUESTRA_MINIMA = 400;
export const PERSONAS_MINIMAS_SENAL = 10;
export const PISO_SENAL = 0.02;

/** Piso del intervalo de Wilson al 95 % (z = 1,96) para k éxitos en n. */
export function wilsonPiso(k: number, n: number): number {
  if (n <= 0) return 0;
  const z = 1.96;
  const p = k / n;
  const den = 1 + (z * z) / n;
  const centro = p + (z * z) / (2 * n);
  const margen = z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n));
  return Math.max(0, (centro - margen) / den);
}

export const esSenalFirme = (personas: number, personasQueBuscaron: number) =>
  personas >= PERSONAS_MINIMAS_SENAL && wilsonPiso(Math.min(personas, personasQueBuscaron), personasQueBuscaron) >= PISO_SENAL;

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
  /** Personas distintas que buscaron algo en el período (la base de la muestra). */
  personasQueBuscaron: number;
  /** Combinaciones tipo + barrio (la forma de casi toda guía: "parrillas en Palermo"), con personas. */
  combinaciones: ReadonlyArray<{ eventName: string; tipo: string; barrio: string; busquedas: number; personas: number }>;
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
const pct1 = (x: number) => `${(x * 100).toFixed(1).replace('.', ',')} %`;

export function armarReporteBusquedas(d: DatosBusquedas): { markdown: string; resumen: Record<string, unknown> } {
  const n = d.personasQueBuscaron;
  const lista = n >= MUESTRA_MINIMA;
  const firme = (personas: number) => lista && esSenalFirme(personas, n);
  const sin = agrupar(d.terminos, 'no_results');
  const con = agrupar(d.terminos, 'site_search');
  const total = d.terminos.reduce((s, f) => s + f.busquedas, 0);
  const totalSin = d.terminos.filter((f) => f.eventName === 'no_results').reduce((s, f) => s + f.busquedas, 0);
  const pct = total ? Math.round((totalSin / total) * 100) : 0;

  // Combinaciones tipo + barrio: se suman buscadas y sin resultado; las personas pueden repetirse entre los dos
  // eventos, así que para la señal se toma la mayor de las dos (estimación conservadora).
  const combos = new Map<string, { tipo: string; barrio: string; personas: number; busquedas: number; sinResultado: number }>();
  for (const c of d.combinaciones) {
    if (VACIO.has(c.tipo) || VACIO.has(c.barrio)) continue;
    const k = `${c.tipo}|${c.barrio}`;
    const a = combos.get(k) ?? { tipo: TIPO_NOMBRE[c.tipo] ?? c.tipo, barrio: c.barrio.replace(/-/g, ' '), personas: 0, busquedas: 0, sinResultado: 0 };
    a.personas = Math.max(a.personas, c.personas);
    a.busquedas += c.busquedas;
    if (c.eventName === 'no_results') a.sinResultado += c.busquedas;
    combos.set(k, a);
  }
  const listaCombos = [...combos.values()].filter((x) => x.personas >= MINIMO_PERSONAS).sort((a, b) => b.personas - a.personas);

  const marca = (personas: number) => (firme(personas) ? 'Sí' : '—');
  const tabla = (filas: Array<{ termino: string; personas: number; busquedas: number }>) =>
    filas.length
      ? ['| Búsqueda | Personas | Veces | Piso 95 % | Señal firme |', '|---|---:|---:|---:|:---:|', ...filas.slice(0, 20).map((x) => `| ${celda(x.termino)} | ${x.personas} | ${x.busquedas} | ${pct1(wilsonPiso(Math.min(x.personas, n), n))} | ${marca(x.personas)} |`)].join('\n')
      : '_Todavía ninguna búsqueda la hicieron 3 personas o más._';
  const tablaFaceta = (titulo: string, filas: ReturnType<typeof faceta>) =>
    filas.length
      ? [`**${titulo}**`, '', '| | Búsquedas | Sin resultado |', '|---|---:|---:|', ...filas.map((x) => `| ${celda(x.valor)} | ${x.buscadas} | ${x.sinResultado} |`)].join('\n')
      : `**${titulo}**: sin datos todavía.`;
  const firmesSin = sin.visibles.filter((x) => firme(x.personas));
  const firmesCombos = listaCombos.filter((x) => firme(x.personas));

  const md = [
    '# Qué busca la gente en el sitio',
    '',
    `Del ${d.desde} al ${d.hasta} (últimos 28 días, solo personas). Lo arma \`scripts/busquedas.mjs\` todos los días.`,
    '',
    lista
      ? `**Muestra: LISTA** (${n} personas buscaron; hacen falta ${MUESTRA_MINIMA}). Las filas con "Señal firme: Sí" ya se pueden convertir en guías y páginas.`
      : `**Muestra: TODAVÍA NO ALCANZA** (${n} de ${MUESTRA_MINIMA} personas). Nada de este reporte se usa para armar guías ni páginas hasta llegar a ${MUESTRA_MINIMA}.`,
    '',
    `- **${total}** búsquedas; **${totalSin}** sin resultado (${pct} %).`,
    `- Por privacidad solo se muestran los textos que buscaron ${MINIMO_PERSONAS} personas o más. Quedaron sin mostrar ${sin.ocultas + con.ocultas} búsquedas.`,
    `- Señal firme = ${PERSONAS_MINIMAS_SENAL} personas o más y, con 95 % de confianza, al menos ${PISO_SENAL * 100} de cada 100 personas que buscan piden eso ("Piso 95 %", intervalo de Wilson).`,
    '',
    '## Para armar guías y páginas (solo señal firme)',
    '',
    lista
      ? firmesSin.length + firmesCombos.length
        ? [
            ...firmesCombos.map((x) => `- **${celda(x.tipo)} en ${celda(x.barrio)}**: ${x.personas} personas (${x.sinResultado} búsquedas sin resultado).`),
            ...firmesSin.map((x) => `- **"${celda(x.termino)}"** sin resultado: ${x.personas} personas.`),
          ].join('\n')
        : '_Muestra lista, pero ninguna fila llega a señal firme todavía._'
      : '_Esperando muestra suficiente._',
    '',
    '## Lo que buscan y no encuentran',
    '',
    tabla(sin.visibles),
    '',
    '## Lo más buscado',
    '',
    tabla(con.visibles),
    '',
    '## Tipo de plan + barrio',
    '',
    listaCombos.length
      ? ['| Tipo | Barrio | Personas | Búsquedas | Sin resultado | Señal firme |', '|---|---|---:|---:|---:|:---:|', ...listaCombos.slice(0, 20).map((x) => `| ${celda(x.tipo)} | ${celda(x.barrio)} | ${x.personas} | ${x.busquedas} | ${x.sinResultado} | ${marca(x.personas)} |`)].join('\n')
      : '_Todavía ninguna combinación la pidieron 3 personas o más._',
    '',
    '## Qué piden (lo que entendió el buscador)',
    '',
    tablaFaceta('Tipo de plan', faceta(d.tipos, TIPO_NOMBRE)),
    '',
    tablaFaceta('Barrio', faceta(d.barrios)),
    '',
    tablaFaceta('Cuándo', faceta(d.cuando, CUANDO)),
    '',
    ...(d.idiomas.length ? [tablaFaceta('Idioma', faceta(d.idiomas, IDIOMA)), ''] : []),
    '## Cómo se usa',
    '',
    `- **Guías y páginas** (SEO, \`content/seo/prioridades.md\`): solo con la muestra LISTA y solo las filas con señal firme. Lo demás es contexto, nunca motivo para crear contenido.`,
    '- **Producto**: si una señal firme pide algo que el sitio no cubre (por ejemplo, dónde dormir), se anota como propuesta para el dueño.',
    '',
  ].join('\n');
  return {
    markdown: md,
    resumen: {
      desde: d.desde,
      hasta: d.hasta,
      personasQueBuscaron: n,
      muestraLista: lista,
      total,
      sinResultado: totalSin,
      senalFirme: { combinaciones: firmesCombos, sinResultado: firmesSin },
      noEncuentran: sin.visibles.slice(0, 20),
      masBuscado: con.visibles.slice(0, 20),
    },
  };
}
