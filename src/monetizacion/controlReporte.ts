/**
 * De dónde salen los números del reporte semanal a un anunciante y el control que lo frena (dueño, 29/12/2026: «El
 * reporte tiene que tener consistencia… que esté chequeado 1000 veces para que no se mande información falsa»).
 *
 * Una sola medida: «vistas» = veces que la tarjeta estuvo en pantalla (`anuncio_visible`). Todos los números del reporte
 * salen de las mismas filas por día y ubicación (`armarOnePager`), así que no pueden contradecirse. Antes de guardar
 * nada se comprueba que esas filas cierren contra Analytics y que lo escrito en el HTML sea lo mismo. Funciones PURAS.
 */
import type { Anunciante } from './anunciantes.ts';
import { ctr, esFecha, fechaCorta, fmtNum, fmtPct, llevaNumero, mtdDesde, semanasHasta, sumarDias, type DatosReporte } from './reporteAnunciante.ts';

/** Primer día completo con vistas reales de la tarjeta. Antes solo había visitas a las páginas: otra medida, no se suma. */
export const VISTAS_DESDE = '2026-12-21';

export interface FilaMedida {
  fecha: string;
  /** `label` del evento en GA4 = `id` de la ubicación en anunciantes.ts. */
  ubicacion: string;
  vistas: number;
  clics: number;
}
/** Lo que deja `scripts/anunciantes/medir.mjs`: los mismos números pedidos a Analytics de tres maneras. */
export interface Medicion {
  anunciante: string;
  /** Día en que se consultó (Buenos Aires). */
  generado: string;
  desde: string;
  hasta: string;
  filas: FilaMedida[];
  /** Segunda consulta: por día, sin separar por ubicación. */
  porDia: { fecha: string; vistas: number; clics: number }[];
  /** Tercera consulta: todo junto. */
  total: { vistas: number; clics: number };
}
/** Lectura aparte de la semana, con el conector de Analytics (`--datos`). */
export type SegundaLectura = Record<string, { vistas?: unknown; clics?: unknown } | undefined>;

export const inicioMedicion = (a: Pick<Anunciante, 'inicio'>): string => (a.inicio > VISTAS_DESDE ? a.inicio : VISTAS_DESDE);

const sumar = (filas: readonly { fecha: string; vistas: number; clics: number }[], desde: string, hasta: string) =>
  filas.reduce((s, f) => (f.fecha >= desde && f.fecha <= hasta ? { vistas: s.vistas + f.vistas, clics: s.clics + f.clics } : s), { vistas: 0, clics: 0 });

const entero = (n: unknown): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 0;
const rango = (d: string, h: string) => `del ${fechaCorta(d)} al ${fechaCorta(h)}`;

/** ¿Se puede confiar en la medición para un reporte de `desde` a `hasta`? Lista vacía = sí. */
export function problemasDeMedicion(m: Medicion, a: Anunciante, desde: string, hasta: string): string[] {
  const p: string[] = [];
  if (m.anunciante !== a.id) p.push(`la medición es de «${m.anunciante}», no de «${a.id}»`);
  if (!esFecha(m.generado) || !esFecha(m.desde) || !esFecha(m.hasta)) return [...p, 'la medición no tiene bien las fechas'];
  if (m.desde !== inicioMedicion(a)) p.push(`la medición arranca el ${fechaCorta(m.desde)} y tendría que arrancar el ${fechaCorta(inicioMedicion(a))}`);
  if (desde < m.desde) p.push(`el período empieza el ${fechaCorta(desde)}, antes de que se contaran las vistas de la tarjeta (${fechaCorta(m.desde)})`);
  if (hasta > m.hasta || m.generado <= hasta) p.push(`la medición es del ${fechaCorta(m.generado)} y no cubre hasta el ${fechaCorta(hasta)} inclusive`);

  const ubicaciones = new Map((a.ubicaciones ?? []).map((u) => [u.id, u]));
  const vistos = new Set<string>();
  for (const f of m.filas) {
    const donde = `${fechaCorta(f.fecha)}, ${f.ubicacion}`;
    const u = ubicaciones.get(f.ubicacion);
    if (!entero(f.vistas) || !entero(f.clics)) p.push(`número inválido (${donde})`);
    if (!esFecha(f.fecha) || f.fecha < m.desde || f.fecha > m.hasta) p.push(`día fuera de la medición (${donde})`);
    if (!u) p.push(`hay datos de una ubicación que no está cargada (${donde})`);
    else if (u.desde && f.fecha < u.desde) p.push(`hay datos de «${u.nombre}» antes de que tuviera la tarjeta (${donde})`);
    const clave = `${f.fecha}|${f.ubicacion}`;
    if (vistos.has(clave)) p.push(`fila repetida (${donde})`);
    vistos.add(clave);
  }

  // Contra la fuente: la suma de las filas tiene que dar lo mismo que Analytics sin separar.
  const fechas = [...new Set([...m.filas, ...m.porDia].map((f) => f.fecha))].sort();
  for (const f of fechas) {
    const x = sumar(m.filas, f, f);
    const y = sumar(m.porDia, f, f);
    if (x.vistas !== y.vistas || x.clics !== y.clics) p.push(`el ${fechaCorta(f)} las ubicaciones suman ${x.vistas} vistas y ${x.clics} clics, y Analytics da ${y.vistas} y ${y.clics}`);
  }
  const s = sumar(m.filas, m.desde, m.hasta);
  if (s.vistas !== m.total.vistas || s.clics !== m.total.clics) p.push(`las filas suman ${s.vistas} vistas y ${s.clics} clics, y el total de Analytics es ${m.total.vistas} y ${m.total.clics}`);
  if (s.clics > s.vistas) p.push(`hay más clics (${s.clics}) que vistas (${s.vistas}): se está perdiendo la cuenta de vistas`);
  return p;
}

/** Todos los números del one-pager, sacados de las mismas filas. */
export function armarOnePager(m: Medicion, a: Anunciante, desde: string, hasta: string): DatosReporte {
  const inicio = inicioMedicion(a);
  const mes = mtdDesde(inicio, hasta);
  return {
    desde,
    hasta,
    porDia: [],
    personas: 0,
    canales: [],
    dispositivos: [],
    medidoDesde: inicio,
    porUbicacion: (a.ubicaciones ?? [])
      .filter((u) => !u.desde || u.desde <= hasta)
      .map((u) => ({ nombre: u.nombre, ruta: (u.rutas[0] ?? '').replace('/*', ''), desde: u.desde, ...sumar(m.filas.filter((f) => f.ubicacion === u.id), desde, hasta) })),
    mtd: { desde: mes, hasta, ...sumar(m.filas, mes, hasta) },
    // Desde que salió la tarjeta, sin tope de semanas (dueño, 29/12/2026).
    sinMedir: a.inicio < inicio ? semanasHasta(a.inicio, sumarDias(inicio, -1), Infinity) : [],
    semanas: semanasHasta(inicio, hasta, Infinity).map((w) => ({ ...w, vistas: sumar(m.filas, w.desde, w.hasta).vistas })),
  };
}

/** La semana leída aparte con el conector tiene que dar igual, ubicación por ubicación. */
export function problemasDeSegundaLectura(d: DatosReporte, a: Anunciante, lectura: SegundaLectura | undefined): string[] {
  if (!lectura) return ['la segunda lectura de Analytics no trae las ubicaciones'];
  const p: string[] = [];
  for (const u of a.ubicaciones ?? []) {
    const x = d.porUbicacion?.find((y) => y.nombre === u.nombre);
    if (!x) continue;
    const y = lectura[u.id];
    if (!y || !entero(y.vistas) || !entero(y.clics)) p.push(`la segunda lectura no trae vistas y clics de «${u.nombre}»`);
    else if (y.vistas !== x.vistas || y.clics !== x.clics) p.push(`«${u.nombre}»: el reporte dice ${x.vistas} vistas y ${x.clics} clics, y la segunda lectura ${y.vistas} y ${y.clics}`);
  }
  for (const id of Object.keys(lectura)) if (!a.ubicaciones?.some((u) => u.id === id)) p.push(`la segunda lectura trae una ubicación que no está cargada (${id})`);
  return p;
}

/** Los números tal como quedaron escritos en el HTML (`data-n`). */
export function numerosDelHtml(html: string): Map<string, string[]> {
  const out = new Map<string, string[]>();
  for (const [, clave = '', valor = ''] of html.matchAll(/<span data-n="([^"]+)">([^<]*)<\/span>/g)) out.set(clave, [...(out.get(clave) ?? []), valor]);
  return out;
}

/**
 * Último control, sobre lo que se va a leer: recalcula cada número desde la consulta por día de Analytics (no desde lo
 * que usó el reporte) y lo compara con el que quedó escrito.
 */
export function problemasDelHtml(html: string, m: Medicion, d: DatosReporte): string[] {
  const n = numerosDelHtml(html);
  const p: string[] = [];
  const debe = (clave: string, nombre: string, valor: string) => {
    const hay = n.get(clave) ?? [];
    if (hay.length !== 1) p.push(`${nombre}: aparece ${hay.length} veces en el reporte`);
    else if (hay[0] !== valor) p.push(`${nombre}: el reporte dice ${hay[0]} y Analytics da ${valor}`);
  };
  const bloque = (clave: string, nombre: string, x: { vistas: number; clics: number }) => {
    debe(`${clave}-vistas`, `${nombre}, vistas`, fmtNum(x.vistas));
    debe(`${clave}-clics`, `${nombre}, clics`, fmtNum(x.clics));
    debe(`${clave}-ctr`, `${nombre}, CTR`, fmtPct(ctr(x.clics, x.vistas)));
  };
  const semana = sumar(m.porDia, d.desde, d.hasta);
  bloque('semana', `semana ${rango(d.desde, d.hasta)}`, semana);
  bloque('tabla', 'total de la tabla de espacios', semana);
  if (d.mtd) bloque('mes', 'acumulado del mes', sumar(m.porDia, d.mtd.desde, d.mtd.hasta));
  const semanas = d.semanas ?? [];
  const antes = d.sinMedir?.length ?? 0;
  semanas.forEach((w, i) => llevaNumero(i + antes, semanas.length + antes) && debe(`barra-${i}`, `gráfico, semana ${rango(w.desde, w.hasta)}`, fmtNum(sumar(m.porDia, w.desde, w.hasta).vistas)));
  const primera = semanas[0];
  if (!primera) p.push('el gráfico no tiene ninguna semana');
  else debe('barras-total', 'total del gráfico', fmtNum(sumar(m.porDia, primera.desde, d.hasta).vistas));
  // Lo que se ve sumado en la tabla tiene que ser la suma de sus renglones.
  const leer = (s: string | undefined) => Number((s ?? '').replace(/\./g, ''));
  for (const que of ['vistas', 'clics'] as const) {
    const renglones = (d.porUbicacion ?? []).reduce((s, _, i) => s + leer(n.get(`espacio-${i}-${que}`)?.[0]), 0);
    if (renglones !== semana[que]) p.push(`los renglones de la tabla suman ${renglones} ${que} y la semana tiene ${semana[que]}`);
  }
  return p;
}
