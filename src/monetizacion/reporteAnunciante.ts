/**
 * Reporte de rendimiento para anunciantes (dueño, 20/12/2026). Funciones PURAS: no leen GA ni archivos, así se prueban
 * con datos de juguete. `scripts/anunciantes/reporte.mjs` trae los datos, llama a esto y guarda los archivos fuera del
 * repo. Reglas: nada inventado ni inflado (con poca muestra el texto lo dice), sin precios, sin la palabra "app", todo
 * con estilos en línea y tablas (Gmail), sin JS ni imágenes externas.
 */
import { WORDMARK_CHE, WORDMARK_HEIGHT, WORDMARK_REST, WORDMARK_WIDTH } from '../brand/wordmark.ts';
import type { Anunciante } from './anunciantes.ts';

export interface DiaReporte {
  fecha: string; // AAAA-MM-DD
  vistas: number;
  personas: number;
  clics: number;
}
export interface DatosReporte {
  desde: string;
  hasta: string;
  porDia: DiaReporte[];
  /** Personas únicas del período (no es la suma de los días). */
  personas: number;
  canales: { nombre: string; sesiones: number }[];
  dispositivos: { nombre: string; personas: number }[];
  /** Vistas y clics por lugar donde está la pieza (dueño 20/12/2026: Juegos, Planes caseros, guía). */
  porUbicacion?: { nombre: string; vistas: number; clics: number; ruta?: string; desde?: string }[];
  /** One-pager: primer día con vistas de la tarjeta en pantalla. Es la única medida que usa: antes no hay dato. */
  medidoDesde?: string;
  /** One-pager: acumulado del mes (desde el 1 o desde el inicio de la campaña) hasta el fin del período. */
  mtd?: { desde: string; hasta: string; vistas: number; clics: number };
  /** One-pager: vistas de la tarjeta por semana (lunes a domingo), de la más vieja a la más nueva. */
  semanas?: { desde: string; hasta: string; vistas: number }[];
  /** One-pager: semanas desde que salió la tarjeta en las que sus vistas todavía no se medían. No llevan número. */
  sinMedir?: { desde: string; hasta: string }[];
  /** One-pager: la semana anterior cambió después de enviada (Analytics termina de contar hasta 2 días más tarde). */
  ajuste?: { desde: string; hasta: string; antes: number; ahora: number };
  /** Cómo le va en Google a cada guía de su rubro (Search Console: impresiones, clics y posición promedio). */
  enGoogle?: { titulo: string; ruta: string; busqueda: string; impresiones: number; clics: number; posicion: number | null; publicada?: string }[];
}
export interface Analisis {
  funciono: string[];
  haremos: string[];
}

export const COLORES = { paper: '#f6f5f2', surface: '#ffffff', ink: '#121212', muted: '#5b5b5f', brand: '#ff4a1c', accent: '#c42b0e', tint: '#ffe6de', border: '#e4e2dd' } as const;
export const CONTACTO = { mail: 'chehagamos@gmail.com', web: 'www.chehagamos.com' } as const;
/** Menos vistas que esto = muestra chica: el reporte lo dice y no saca conclusiones de rendimiento. */
export const MUESTRA_CHICA = 100;

const mayus = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const FECHA = /^(\d{4})-(\d{2})-(\d{2})$/;

const partes = (f: string): [number, number, number] | null => {
  const m = FECHA.exec(f);
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null;
};
export const esFecha = (s: string): boolean => {
  const p = partes(s);
  if (!p) return false;
  const d = new Date(Date.UTC(p[0], p[1] - 1, p[2]));
  return d.getUTCFullYear() === p[0] && d.getUTCMonth() === p[1] - 1 && d.getUTCDate() === p[2];
};
export const sumarDias = (fecha: string, n: number): string => new Date(Date.parse(`${fecha}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10);
/** Días del período, contando los dos extremos. */
export const diasEntre = (desde: string, hasta: string): number => Math.round((Date.parse(`${hasta}T00:00:00Z`) - Date.parse(`${desde}T00:00:00Z`)) / 86400000) + 1;
export const fechaLarga = (f: string): string => {
  const p = partes(f);
  return p ? `${p[2]} ${MESES[p[1] - 1]} ${p[0]}` : f;
};
export const fechaCorta = (f: string): string => {
  const p = partes(f);
  return p ? `${p[2]}/${p[1]}` : f;
};

/** Porcentaje de clics sobre vistas (0–100, un decimal más si es chico). `null` si no hubo vistas. */
/** Canal de GA4 en castellano (el anunciante no tiene por qué saber qué es "Direct"). */
export const nombreCanal = (n: string) => (({ Direct: 'Directo', 'Organic Search': 'Buscadores (Google, Bing)', 'Organic Social': 'Redes sociales', Social: 'Redes sociales', Referral: 'Links de otros sitios', Display: 'Botones y banners (UTM)', 'Paid Social': 'Redes sociales (pago)', Unassigned: 'Sin clasificar' }) as Record<string, string>)[n] ?? n;

export function ctr(clics: number, vistas: number): number | null {
  if (!(vistas > 0) || !(clics >= 0)) return null;
  const p = (clics / vistas) * 100;
  return Math.round(p * 100) / 100;
}
export const fmtPct = (p: number | null): string => (p === null ? '—' : `${p.toLocaleString('es-AR', { maximumFractionDigits: 2 })} %`);
export const fmtNum = (n: number): string => Math.round(n).toLocaleString('es-AR');

/**
 * Período por defecto: desde el inicio de la campaña (o el 1.º del mes anterior si ya lleva más de un mes) hasta ayer.
 * `hoy` es la fecha de Buenos Aires (AAAA-MM-DD).
 */
export function periodoPorDefecto(a: Pick<Anunciante, 'inicio' | 'fin'>, hoy: string): { desde: string; hasta: string } {
  let hasta = sumarDias(hoy, -1);
  if (a.fin && a.fin < hasta) hasta = a.fin;
  const mesAnterior = (() => {
    const [y = 0, m = 1] = hasta.split("-").map(Number);
    const d = new Date(Date.UTC(y, m - 2, 1));
    return d.toISOString().slice(0, 10);
  })();
  const desde = a.inicio >= mesAnterior ? a.inicio : mesAnterior;
  return { desde: desde > hasta ? hasta : desde, hasta };
}

/** Semanas de 7 días que terminan en `hasta` (la última es la del reporte), sin arrancar antes de la semana del inicio. */
export function semanasHasta(inicio: string, hasta: string, n = 8): { desde: string; hasta: string }[] {
  const out: { desde: string; hasta: string }[] = [];
  for (let h = hasta; out.length < n; h = sumarDias(h, -7)) {
    const d = sumarDias(h, -6);
    if (h < inicio) break;
    out.unshift({ desde: d < inicio ? inicio : d, hasta: h });
  }
  return out;
}

/** Primer día del acumulado del mes: el 1 del mes de `hasta`, o el inicio de la campaña si es posterior. */
export const mtdDesde = (inicio: string, hasta: string): string => {
  const primero = `${hasta.slice(0, 8)}01`;
  return inicio > primero ? inicio : primero;
};

/** Una ruta del anunciante como expresión regular de GA4 (`/juegos` exacta, `/juegos/*` = todo lo de abajo). */
export function rutasARegex(rutas: string[]): string {
  const esc = (s: string) => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&');
  const partes = rutas.map((r) => (r.endsWith('/*') ? `${esc(r.slice(0, -2))}/.*` : `${esc(r.replace(/\/$/, '') || '/')}/?`));
  return `^(${partes.join('|')})$`;
}

/** Completa los días sin datos con ceros y ordena, para que el gráfico no tenga huecos. */
export function completarDias(desde: string, hasta: string, filas: DiaReporte[]): DiaReporte[] {
  const por = new Map(filas.map((f) => [f.fecha, f]));
  const out: DiaReporte[] = [];
  for (let f = desde; f <= hasta; f = sumarDias(f, 1)) out.push(por.get(f) ?? { fecha: f, vistas: 0, personas: 0, clics: 0 });
  return out;
}

export function totales(d: DatosReporte): { vistas: number; personas: number; clics: number; ctr: number | null } {
  const vistas = d.porDia.reduce((s, x) => s + x.vistas, 0);
  const clics = d.porDia.reduce((s, x) => s + x.clics, 0);
  return { vistas, personas: d.personas, clics, ctr: ctr(clics, vistas) };
}

/** Los días con más vistas (solo los que tuvieron alguna). */
export function mejoresDias(d: DatosReporte, n = 3): DiaReporte[] {
  return [...d.porDia].filter((x) => x.vistas > 0).sort((a, b) => b.vistas - a.vistas || a.fecha.localeCompare(b.fecha)).slice(0, n);
}

/**
 * Texto armado con reglas simples a partir de los datos. Es un borrador para editar antes de mandar: dice lo que los
 * números permiten decir y no más.
 */
export function armarAnalisis(d: DatosReporte, a: Anunciante): Analisis {
  const t = totales(d);
  const funciono: string[] = [];
  const haremos: string[] = [];
  const dias = d.porDia.length;
  if (t.vistas === 0) {
    funciono.push(`Todavía no registramos visitas en las páginas donde está ${a.pieza} en este período (${dias} ${dias === 1 ? 'día' : 'días'}).`);
    haremos.push('Revisar que la medición esté bien y llevar más gente a las páginas donde está tu pieza.');
  } else {
    funciono.push(`Las páginas donde está ${a.pieza} tuvieron ${fmtNum(t.vistas)} ${t.vistas === 1 ? 'visita' : 'visitas'} de ${fmtNum(t.personas)} ${t.personas === 1 ? 'persona' : 'personas'}.`);
    if (t.vistas < MUESTRA_CHICA) funciono.push(`Es una muestra todavía chica: con ${fmtNum(t.vistas)} visitas no se puede hablar de rendimiento, y los porcentajes de este reporte son solo orientativos.`);
    const mejor = mejoresDias(d, 1)[0];
    if (mejor && dias > 1) funciono.push(`El día con más movimiento fue el ${fechaLarga(mejor.fecha)}, con ${fmtNum(mejor.vistas)} ${mejor.vistas === 1 ? 'visita' : 'visitas'}.`);
    const canal = [...d.canales].sort((x, y) => y.sesiones - x.sesiones)[0];
    if (canal && canal.sesiones > 0) funciono.push(`La mayor parte de la gente llegó por "${nombreCanal(canal.nombre)}" (${fmtNum(canal.sesiones)} ${canal.sesiones === 1 ? 'visita' : 'visitas'}).`);
    if (t.clics === 0) funciono.push('Todavía no hubo clics en el botón. Con tan pocas visitas es normal, pero no lo vamos a maquillar: lo seguimos de cerca.');
    else funciono.push(`Hubo ${fmtNum(t.clics)} ${t.clics === 1 ? 'clic' : 'clics'} en el botón (${fmtPct(t.ctr)} de las visitas).`);
    if (t.vistas < MUESTRA_CHICA) haremos.push('Sumar tráfico a las páginas donde está tu pieza desde el resto del sitio.');
    if (t.clics === 0) haremos.push('Probar con el texto y el lugar del botón si el comportamiento sigue igual la semana próxima.');
    else haremos.push('Mantener la tarjeta donde está y repetir lo que trajo clics.');
  }
  for (const g of d.enGoogle ?? []) {
    if (g.impresiones === 0) funciono.push(`La guía "${g.titulo}" todavía no aparece en los resultados de Google: es normal en las primeras semanas de una página nueva.`);
    else funciono.push(`La guía "${g.titulo}" apareció ${fmtNum(g.impresiones)} ${g.impresiones === 1 ? 'vez' : 'veces'} en Google${g.posicion ? `, en la posición ${g.posicion.toLocaleString('es-AR', { maximumFractionDigits: 1 })} en promedio` : ''}, con ${fmtNum(g.clics)} ${g.clics === 1 ? 'clic' : 'clics'}.`);
  }
  if (d.enGoogle?.length) haremos.push('Seguir mejorando la guía con lo que busca la gente, para subir en Google y que las IAs la citen.');
  haremos.push('Mandarte el próximo reporte con los mismos números para comparar período contra período.');
  return { funciono, haremos };
}

export const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Logotipo como SVG autónomo (burbuja + palabra). Gmail no dibuja SVG: el script lo convierte a PNG para el mail. */
export function logoSvg(alto = 40): string {
  const anchoPalabra = (WORDMARK_WIDTH / WORDMARK_HEIGHT) * 24;
  const w = 30 + 8 + anchoPalabra;
  const escala = alto / 30;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(w * escala)}" height="${alto}" viewBox="0 0 ${w.toFixed(1)} 30">` +
    `<g transform="translate(0 -1)"><path fill="${COLORES.brand}" d="M16 3C8.8 3 3 8.2 3 14.6c0 3.6 1.8 6.8 4.7 8.9L6.5 29l6.1-3.3c1.1.3 2.2.4 3.4.4 7.2 0 13-5.2 13-11.5S23.2 3 16 3z"/>` +
    `<circle cx="10.5" cy="14.8" r="2.1" fill="#fff"/><circle cx="16" cy="14.8" r="2.1" fill="#fff"/><circle cx="21.5" cy="14.8" r="2.1" fill="#fff"/></g>` +
    `<g transform="translate(38 2.8) scale(${(24 / WORDMARK_HEIGHT).toFixed(5)})"><path fill="${COLORES.brand}" d="${WORDMARK_CHE}"/><path fill="${COLORES.ink}" d="${WORDMARK_REST}"/></g></svg>`
  );
}

export interface OpcionesHtml {
  /** `src` del logo: `cid:logo` para el mail, data URI para el archivo suelto. */
  logoSrc: string;
  /** Texto editable (si falta, lo arma `armarAnalisis`). */
  analisis?: Analisis;
  generado?: string; // AAAA-MM-DD
}

const FUENTE = "Archivo,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const celda = (t: string, estilo = '') => `<td style="font-family:${FUENTE};${estilo}">${t}</td>`;

/** Número marcado para que el control lo lea del HTML terminado (`numerosDelHtml`, controlReporte.ts). */
const marcar = (clave: string, valor: string): string => `<span data-n="${clave}">${esc(valor)}</span>`;

function numeroGrande(valor: string, rotulo: string, nota: string, color: string, clave?: string): string {
  return (
    `<td width="33%" valign="top" style="padding:6px;">` +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${COLORES.surface};border:1px solid ${COLORES.border};border-radius:14px;"><tr>` +
    `<td style="padding:18px 14px;font-family:${FUENTE};text-align:center;">` +
    `<div style="font-size:40px;line-height:44px;font-weight:800;letter-spacing:-1px;color:${color};">${clave ? marcar(clave, valor) : esc(valor)}</div>` +
    `<div style="font-size:14px;font-weight:700;color:${COLORES.ink};margin-top:4px;">${esc(rotulo)}</div>` +
    `<div style="font-size:12px;line-height:16px;color:${COLORES.muted};margin-top:4px;">${esc(nota)}</div>` +
    `</td></tr></table></td>`
  );
}

/** Gráfico de barras por día con tablas (Gmail no dibuja SVG en el cuerpo del mail). */
function graficoPorDia(dias: DiaReporte[]): string {
  const max = Math.max(1, ...dias.map((x) => x.vistas));
  const alto = 110;
  const ancho = `${(100 / dias.length).toFixed(3)}%`;
  const barras = dias
    .map((x) => {
      const h = x.vistas === 0 ? 2 : Math.max(4, Math.round((x.vistas / max) * alto));
      const color = x.vistas === 0 ? COLORES.border : COLORES.brand;
      return `<td width="${ancho}" valign="bottom" align="center" style="padding:0 1px;height:${alto + 18}px;font-family:${FUENTE};font-size:10px;color:${COLORES.muted};"><div style="font-size:10px;line-height:14px;color:${COLORES.ink};font-weight:700;">${x.vistas > 0 ? fmtNum(x.vistas) : ''}</div><div style="height:${h}px;background:${color};border-radius:4px 4px 0 0;font-size:0;line-height:0;">&nbsp;</div></td>`;
    })
    .join('');
  const etiqueta = (x: DiaReporte, i: number) => {
    const cada = Math.max(1, Math.ceil(dias.length / 10));
    return `<td align="center" style="padding-top:4px;font-family:${FUENTE};font-size:10px;color:${COLORES.muted};">${i % cada === 0 ? fechaCorta(x.fecha) : ''}</td>`;
  };
  return (
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="table-layout:fixed;"><tr>${barras}</tr>` +
    `<tr>${dias.map(etiqueta).join('')}</tr></table>`
  );
}

function listaTabla(titulo: string, filas: [string, string][], vacio: string): string {
  const cuerpo = filas.length
    ? filas.map(([a, b]) => `<tr>${celda(esc(a), `padding:7px 0;font-size:14px;color:${COLORES.ink};border-bottom:1px solid ${COLORES.border};`)}${celda(esc(b), `padding:7px 0;font-size:14px;font-weight:700;text-align:right;color:${COLORES.ink};border-bottom:1px solid ${COLORES.border};`)}</tr>`).join('')
    : `<tr>${celda(esc(vacio), `padding:7px 0;font-size:14px;color:${COLORES.muted};`)}</tr>`;
  return `<div style="font-family:${FUENTE};font-size:15px;font-weight:800;color:${COLORES.ink};margin-bottom:4px;">${esc(titulo)}</div><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${cuerpo}</table>`;
}

const bullets = (items: string[]) =>
  `<ul style="margin:0;padding-left:20px;font-family:${FUENTE};font-size:15px;line-height:22px;color:${COLORES.ink};">${items.map((i) => `<li style="margin-bottom:6px;">${esc(i)}</li>`).join('')}</ul>`;

const seccion = (titulo: string, contenido: string) =>
  `<tr><td style="padding:10px 6px 0 6px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${COLORES.surface};border:1px solid ${COLORES.border};border-radius:14px;"><tr><td style="padding:18px 20px;font-family:${FUENTE};">` +
  `<div style="font-size:18px;font-weight:800;letter-spacing:-0.3px;color:${COLORES.ink};margin-bottom:10px;">${esc(titulo)}</div>${contenido}</td></tr></table></td></tr>`;

/** El asunto del mail. Sin cifras, sin precios. */
export const asuntoReporte = (a: Anunciante, d: Pick<DatosReporte, 'desde' | 'hasta'>): string => `${a.marca} en Che, hagamos: cómo viene tu publicidad (${fechaCorta(d.desde)} al ${fechaCorta(d.hasta)})`;

export function renderHtml(d: DatosReporte, a: Anunciante, o: OpcionesHtml): string {
  const t = totales(d);
  const an = o.analisis ?? armarAnalisis(d, a);
  const dias = d.porDia.length;
  const acento = a.colores?.principal && /^#[0-9a-f]{6}$/i.test(a.colores.principal) ? a.colores.principal : COLORES.brand;
  const top = mejoresDias(d, 3);
  const canales = [...d.canales].filter((c) => c.sesiones > 0).sort((x, y) => y.sesiones - x.sesiones).slice(0, 5);
  const disp = [...d.dispositivos].filter((c) => c.personas > 0).sort((x, y) => y.personas - x.personas);
  const nombreDisp =(n: string) => ({ mobile: 'Celular', desktop: 'Computadora', tablet: 'Tablet' })[n] ?? n;
  const totalDisp = disp.reduce((s, x) => s + x.personas, 0);
  const rutas = a.rutas.map((r) => r.replace('/*', '/…')).join(', ');

  const resumen =
    `<tr><td style="padding:4px 0 0 0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>` +
    numeroGrande(fmtNum(t.vistas), t.vistas === 1 ? 'Visita' : 'Visitas', 'a las páginas donde está tu pieza', COLORES.accent) +
    numeroGrande(fmtNum(t.personas), t.personas === 1 ? 'Persona' : 'Personas', 'que entraron, contadas una sola vez', COLORES.ink) +
    numeroGrande(fmtNum(t.clics), t.clics === 1 ? 'Clic' : 'Clics', t.ctr === null ? 'sin visitas para calcular el porcentaje' : `${fmtPct(t.ctr)} de las visitas`, COLORES.accent) +
    `</tr></table></td></tr>`;

  const topTxt = top.length ? listaTabla('Los días con más visitas', top.map((x) => [fechaLarga(x.fecha), `${fmtNum(x.vistas)} ${x.vistas === 1 ? 'visita' : 'visitas'}`]), '') : '';
  const grafico =
    `<div style="font-family:${FUENTE};font-size:13px;color:${COLORES.muted};margin-bottom:8px;">Visitas por día a ${esc(rutas)}</div>` +
    graficoPorDia(d.porDia) +
    (top.length ? `<div style="margin-top:14px;">${topTxt}</div>` : '');

  const origen = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>` +
    `<td width="50%" valign="top" style="padding-right:12px;">${listaTabla('De dónde vino la gente', canales.map((c) => [nombreCanal(c.nombre), fmtNum(c.sesiones)]), 'Todavía sin datos.')}</td>` +
    `<td width="50%" valign="top" style="padding-left:12px;">${listaTabla('Desde qué dispositivo', disp.map((c) => [nombreDisp(c.nombre), totalDisp ? `${Math.round((c.personas / totalDisp) * 100)} %` : '—']), 'Todavía sin datos.')}</td>` +
    `</tr></table>`;

  const hicimos = [
    `${mayus(a.pieza)} está publicada desde el ${fechaLarga(a.inicio)}, siempre marcada como "Patrocinado" y con link ${a.cupon ? `y cupón ${a.cupon} ` : ''}hacia ${a.marca}.`,
    ...(a.ubicaciones && a.ubicaciones.length > 1 ? [`La tarjeta está en ${a.ubicaciones.length} lugares del sitio: ${a.ubicaciones.map((u) => u.nombre).join(', ')}. Medimos cada uno por separado.`] : []),
    ...(a.guias ?? []).map((g) => `Escribimos y publicamos la guía "${g.titulo}" para responder la búsqueda "${g.busqueda}" en Google y en las IAs (ChatGPT, Gemini, Perplexity), con tu cupón marcado como patrocinado.`),
    'Medimos cada clic del botón con Google Analytics 4, sin datos personales y sin contar robots ni pruebas internas.',
  ];

  const metodo =
    `Período: ${fechaLarga(d.desde)} al ${fechaLarga(d.hasta)} (${dias} ${dias === 1 ? 'día' : 'días'}, hora de Buenos Aires). Fuente: Google Analytics 4 de www.chehagamos.com${d.enGoogle?.length ? ' y Google Search Console para la guía' : ''}, solo personas (sin robots, sin pruebas internas), sin datos personales. ` +
    `"Visitas" son las veces que alguien entró a ${esc(rutas)}; no es cuántas veces se vio tu pieza en pantalla, que es otra medida. ` +
    `"Clics" son los clics en el botón de tu pieza. El porcentaje es clics ÷ visitas. "Personas" cuenta cada visitante una sola vez en el período.`;

  return (
    `<!DOCTYPE html><html lang="es-AR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(asuntoReporte(a, d))}</title>` +
    `<style>@media print{body{-webkit-print-color-adjust:exact;print-color-adjust:exact}}</style></head>` +
    `<body style="margin:0;padding:0;background:${COLORES.paper};">` +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${COLORES.paper};"><tr><td align="center" style="padding:20px 10px;">` +
    `<table role="presentation" width="640" cellpadding="0" cellspacing="0" style="width:100%;max-width:640px;">` +
    // Portada
    `<tr><td style="padding:6px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${COLORES.surface};border:1px solid ${COLORES.border};border-radius:18px;border-top:8px solid ${COLORES.brand};"><tr><td style="padding:26px 26px 24px 26px;font-family:${FUENTE};">` +
    `<img src="${esc(o.logoSrc)}" alt="Che, hagamos" height="38" style="display:block;height:38px;width:auto;border:0;margin-bottom:22px;">` +
    `<div style="font-size:13px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:${COLORES.accent};">Reporte de publicidad</div>` +
    `<div style="font-size:34px;line-height:38px;font-weight:800;letter-spacing:-1px;color:${COLORES.ink};margin:6px 0 8px 0;">${esc(a.marca)} <span style="color:${COLORES.muted};font-weight:600;">×</span> Che, hagamos</div>` +
    `<div style="font-size:16px;line-height:22px;color:${COLORES.muted};">${esc(a.rubro)} · del ${fechaLarga(d.desde)} al ${fechaLarga(d.hasta)}</div>` +
    `<div style="margin-top:16px;"><span style="display:inline-block;background:${COLORES.tint};color:${COLORES.accent};font-size:12px;font-weight:700;padding:5px 11px;border-radius:99px;">Patrocinado</span> ` +
    `<span style="display:inline-block;border:2px solid ${acento};color:${COLORES.ink};font-size:12px;font-weight:700;padding:3px 11px;border-radius:99px;">${esc(a.marca)}</span></div>` +
    `<div style="font-size:15px;line-height:22px;color:${COLORES.ink};margin-top:18px;">Hola. Te contamos cómo viene tu publicidad en Che, hagamos, con números reales y sin maquillaje: lo que funcionó, lo que todavía no y lo que vamos a hacer.</div>` +
    `</td></tr></table></td></tr>` +
    resumen +
    seccion('Cómo fue el período', grafico) +
    (d.porUbicacion && d.porUbicacion.length > 1
      ? seccion('Dónde se vio tu pieza', listaTabla('', d.porUbicacion.map((u) => [u.nombre, `${fmtNum(u.vistas)} ${u.vistas === 1 ? 'vista' : 'vistas'} · ${fmtNum(u.clics)} ${u.clics === 1 ? 'clic' : 'clics'}`]), 'Todavía sin datos.'))
      : '') +
    (d.enGoogle?.length
      ? seccion('Tu rubro en Google y en las IAs', `<div style="font-family:${FUENTE};font-size:14px;line-height:21px;color:${COLORES.ink};margin-bottom:10px;">Escribimos una guía que responde la búsqueda de tu rubro, con tu cupón marcado como patrocinado. Así le va en Google (Search Console):</div>` +
          listaTabla('', d.enGoogle.flatMap((g) => [
            [`"${g.busqueda}"`, g.titulo] as [string, string],
            ['Apariciones en Google', fmtNum(g.impresiones)] as [string, string],
            ['Clics desde Google', fmtNum(g.clics)] as [string, string],
            ['Posición promedio', g.posicion ? g.posicion.toLocaleString('es-AR', { maximumFractionDigits: 1 }) : 'todavía sin datos'] as [string, string],
          ]), 'Todavía sin datos.'))
      : '') +
    seccion('Quiénes entraron y desde dónde', origen) +
    seccion('Qué hicimos', bullets(hicimos)) +
    seccion('Qué funcionó', bullets(an.funciono)) +
    seccion('Qué vamos a hacer', bullets(an.haremos)) +
    // Método, contacto y firma
    `<tr><td style="padding:10px 6px 0 6px;"><div style="font-family:${FUENTE};font-size:12px;line-height:18px;color:${COLORES.muted};padding:6px 4px;"><b>Nota de método.</b> ${metodo}</div></td></tr>` +
    `<tr><td style="padding:10px 6px 0 6px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${COLORES.ink};border-radius:14px;"><tr><td style="padding:18px 22px;font-family:${FUENTE};color:#f5f5f7;font-size:14px;line-height:21px;">` +
    `<div style="font-weight:800;font-size:16px;">ClaudiA</div><div style="color:#d4d4d8;">Asistente de IA de Che, hagamos</div>` +
    `<div style="margin-top:10px;color:#d4d4d8;">¿Querés ver algo más, otro período o ajustar la pieza? Respondé este mail.</div>` +
    `<div style="margin-top:10px;color:#ff7a57;font-weight:700;">${CONTACTO.web} · ${CONTACTO.mail}</div>` +
    `<div style="margin-top:2px;color:#a1a1aa;font-size:12px;">La guía de entretenimiento de Buenos Aires</div>` +
    `</td></tr></table></td></tr>` +
    `</table></td></tr></table></body></html>`
  );
}

/**
 * One-pager semanal (dueño, 20/12/2026): solo los espacios que ocupa, vistas, clics y CTR. Sin estrategia, sin SEO/GEO
 * (compite con la del anunciante), sin canales ni análisis. Entra en una página A4.
 */

const MESES_LARGOS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

function mtdHtml(m: NonNullable<DatosReporte['mtd']>, semanaDesde: string): string {
  const c = (valor: string, rotulo: string) =>
    `<td width="33%" align="center" style="font-family:${FUENTE};padding:4px;"><div style="font-size:26px;line-height:30px;font-weight:800;color:${COLORES.ink};">${valor}</div><div style="font-size:12px;color:${COLORES.muted};">${rotulo}</div></td>`;
  return (
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>${c(marcar('mes-vistas', fmtNum(m.vistas)), m.vistas === 1 ? 'vista de tu tarjeta' : 'vistas de tu tarjeta')}${c(marcar('mes-clics', fmtNum(m.clics)), m.clics === 1 ? 'clic' : 'clics')}${c(marcar('mes-ctr', fmtPct(ctr(m.clics, m.vistas))), 'CTR')}</tr></table>` +
    `<div style="font-family:${FUENTE};font-size:12px;color:${COLORES.muted};text-align:center;margin-top:6px;">Del ${fechaLarga(m.desde)} al ${fechaLarga(m.hasta)}${semanaDesde.slice(0, 7) < m.desde.slice(0, 7) ? '. Los días de esta semana que cayeron en el mes anterior cuentan en ese mes.' : ''}</div>`
  );
}

/** Analytics termina de contar hasta 2 días después: si una semana ya enviada cambió, se dice. */
const ajusteHtml = (x: DatosReporte['ajuste']): string =>
  x ? `<div style="font-family:${FUENTE};font-size:12px;line-height:18px;color:${COLORES.muted};margin-top:6px;">La semana del ${fechaCorta(x.desde)} al ${fechaCorta(x.hasta)} pasó de ${fmtNum(x.antes)} a ${fmtNum(x.ahora)}: Google Analytics terminó de contarla después de que te mandamos el reporte.</div>` : '';

/** Con muchas semanas no entran todos los números: se escriben el primero, el último y uno cada tantos. La línea pasa por todas. */
export function llevaNumero(i: number, total: number): boolean {
  const cada = Math.ceil(total / 9);
  return i === 0 || ((total - 1 - i) % cada === 0 && i >= cada);
}

/**
 * Gráfico de línea con las vistas de la tarjeta, semana a semana, desde que salió (dueño, 29/12/2026: «literalmente una
 * línea semana a semana… que arranque desde el primer momento»). Las semanas de antes de medir van con una marca gris sobre
 * el eje («Salió tu tarjeta, sin medir») y sin línea: unirlas con la primera medida diría que subió desde cero. Sin semanas futuras. En el PDF la línea es un SVG; en el mail, que no
 * admite SVG, son columnas finitas de una tabla, cada una a su altura y pintadas con el borde (los fondos se pueden perder).
 */
function graficoDeLinea(semanas: NonNullable<DatosReporte['semanas']>, sinMedir: NonNullable<DatosReporte['sinMedir']>, enMail: boolean): string {
  const primera = semanas[0];
  const ultima = semanas.at(-1);
  if (!primera || !ultima) return '';
  const puntos: { desde: string; hasta: string; vistas?: number }[] = [...sinMedir, ...semanas];
  const n = puntos.length;
  const max = Math.max(1, ...semanas.map((x) => x.vistas));
  const ALTO = 96;
  const TRAZO = 3;
  const lado = n > 9 ? 8 : 12;
  const alturas = puntos.map((x) => 8 + (ALTO * (x.vistas ?? 0)) / max);
  const color = (medida: boolean) => (medida ? COLORES.brand : COLORES.muted);
  const px = (x: number) => `${Math.max(0, Math.round(x * 10) / 10)}px`;
  const rotulo = (x: (typeof puntos)[number], i: number): string => {
    if (!llevaNumero(i, n)) return '';
    if (x.vistas === undefined) return `<div style="font-size:11px;line-height:13px;padding-bottom:4px;color:${COLORES.muted}">${i === 0 ? 'Salió tu tarjeta<br>' : ''}sin medir</div>`;
    return `<div style="font-size:${n > 6 ? 12 : x.vistas > 999 ? 14 : 18}px;line-height:22px;font-weight:800;color:${x === ultima ? COLORES.accent : COLORES.ink}">${marcar(`barra-${i - sinMedir.length}`, fmtNum(x.vistas))}</div>`;
  };
  const tabla = (filas: string, estilo = '') => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="table-layout:fixed;border-collapse:collapse${estilo}"><tr valign="bottom">${filas}</tr></table>`;

  const dibujoPdf = (): string => {
    const x = (i: number) => ((i + 0.5) * 100) / n;
    const linea = semanas.map((_, k) => `${(x(sinMedir.length + k) * 10).toFixed(1)},${(ALTO + 40 - (alturas[sinMedir.length + k] ?? 0)).toFixed(1)}`).join(' ');
    const marcas = puntos
      .map((p, i) => {
        const abajo = alturas[i] ?? 0;
        const medida = p.vistas !== undefined;
        return (
          `<div style="position:absolute;left:${x(i).toFixed(3)}%;bottom:${px(abajo - lado / 2)};width:${lado}px;height:${lado}px;margin-left:-${lado / 2}px;box-sizing:border-box;border-radius:50%;border:3px solid ${color(medida)};background:${medida ? COLORES.brand : COLORES.surface}"></div>` +
          `<div style="position:absolute;left:${x(i).toFixed(3)}%;bottom:${px(abajo + lado / 2)};width:${medida ? '60px;margin-left:-30px' : `${(100 / n).toFixed(3)}%;margin-left:-${(50 / n).toFixed(3)}%`};text-align:center;font-family:${FUENTE}">${rotulo(p, i)}</div>`
        );
      })
      .join('');
    return (
      `<div style="position:relative;height:${ALTO + 40}px;border-bottom:1px solid ${COLORES.border}"><svg width="100%" height="${ALTO + 40}" viewBox="0 0 1000 ${ALTO + 40}" preserveAspectRatio="none" style="position:absolute;left:0;top:0;display:block">` +
      `<polyline points="${linea}" fill="none" vector-effect="non-scaling-stroke" stroke-width="${TRAZO}" stroke-linejoin="round" stroke="${COLORES.brand}"/></svg>${marcas}</div>`
    );
  };

  const dibujoMail = (): string => {
    /** Altura de la línea en la posición `t` (0 = primera semana, 1 = la siguiente…). */
    const y = (t: number): number => {
      const i = Math.min(Math.max(Math.floor(t), 0), n - 1);
      const de = alturas[i] ?? 0;
      return de + ((alturas[i + 1] ?? de) - de) * (t - i);
    };
    const anchoSemana = 560 / n;
    /** Parte de la semana, a cada lado del punto, que queda debajo del número. */
    const borde = Math.min(0.5, 30 / anchoSemana);
    const orilla = Math.min(borde, lado / 2 / anchoSemana);
    const columnas = (t0: number, t1: number, piso: number): string => {
      const cuantas = Math.max(t1 - t0 > 1e-9 ? 2 : 0, Math.round(((t1 - t0) * anchoSemana) / 5));
      return Array.from({ length: cuantas }, (_, k) => {
        const de = t0 + ((t1 - t0) * k) / cuantas;
        const a = t0 + ((t1 - t0) * (k + 1)) / cuantas;
        if (de < sinMedir.length - 1e-9 || a > n - 1 + 1e-9) return '<td></td>';
        const abajo = Math.min(y(de), y(a)) - TRAZO / 2 - piso;
        return `<td style="padding:0 0 ${px(abajo)}"><div style="border-top:${px(Math.abs(y(a) - y(de)) + TRAZO)} solid ${COLORES.brand}"></div></td>`;
      }).join('');
    };
    return tabla(
      puntos
        .map((x, i) => {
          const alto = alturas[i] ?? 0;
          const medida = x.vistas !== undefined;
          const piso = medida ? Math.max(0, Math.floor(Math.min(y(Math.max(i - borde, sinMedir.length)), y(i + borde), alto - lado / 2) - TRAZO)) : 0;
          const punto = `<td width="${lado}" style="width:${lado}px;padding:0 0 ${px(alto - lado / 2 - piso)}"><div style="box-sizing:border-box;height:${lado}px;border-radius:50%;border:${medida ? lado / 2 : 3}px solid ${color(medida)}"></div></td>`;
          // Sin línea al lado, la marca de una semana sin medir usa todo el ancho.
          if (!medida) return `<td align="center" style="padding:0;font-family:${FUENTE}">${rotulo(x, i)}${tabla(`<td></td>${punto}<td></td>`)}</td>`;
          return `<td style="padding:0">${tabla(
            columnas(i - 0.5, i - borde, 0) +
              `<td width="${(borde * 200).toFixed(1)}%" align="center" style="padding:0 0 ${piso}px;font-family:${FUENTE}">${rotulo(x, i)}${tabla(columnas(i - borde, i - orilla, piso) + punto + columnas(i + orilla, i + borde, piso))}</td>` +
              columnas(i + borde, i + 0.5, 0),
          )}</td>`;
        })
        .join(''),
      `;border-bottom:1px solid ${COLORES.border}`,
    );
  };

  const fechas = puntos
    .map((x, i) => `<td align="center" valign="top" style="padding:6px 1px 0 1px;font-family:${FUENTE};font-size:11px;line-height:14px;color:${x === ultima ? COLORES.ink : COLORES.muted};${x === ultima ? 'font-weight:700;' : ''}">${llevaNumero(i, n) ? `${fechaCorta(x.desde)}${n > 9 ? '' : `<br>al ${fechaCorta(x.hasta)}`}` : ''}</td>`)
    .join('');
  const total = semanas.reduce((suma, x) => suma + x.vistas, 0);
  const salida = sinMedir[0];
  return (
    (enMail ? dibujoMail() : dibujoPdf()) +
    tabla(fechas) +
    `<div style="font-family:${FUENTE};font-size:14px;line-height:20px;color:${COLORES.ink};margin-top:14px;"><b>Total${salida ? ' medido,' : ''} del ${fechaCorta(primera.desde)} al ${fechaCorta(ultima.hasta)}:</b> ${marcar('barras-total', fmtNum(total))} ${total === 1 ? 'vista' : 'vistas'}</div>` +
    (salida ? `<div style="font-family:${FUENTE};font-size:12px;line-height:18px;color:${COLORES.muted};margin-top:4px;">Tu tarjeta salió el ${fechaCorta(salida.desde)} y sus vistas se miden desde el ${fechaCorta(primera.desde)}. Por eso la línea empieza ahí.</div>` : '')
  );
}

export function renderOnePager(d: DatosReporte, a: Anunciante, o: OpcionesHtml): string {
  const ubic = d.porUbicacion?.length ? d.porUbicacion : [{ nombre: a.pieza, ruta: undefined, desde: undefined, vistas: 0, clics: 0 }];
  const vistasU = ubic.reduce((s, u) => s + u.vistas, 0);
  const clicsU = ubic.reduce((s, u) => s + u.clics, 0);
  const ctrU = ctr(clicsU, vistasU);
  const th = (x: string, al = 'left') => `<td style="font-family:${FUENTE};font-size:12px;font-weight:700;letter-spacing:.5px;text-transform:uppercase;color:${COLORES.muted};padding:0 0 8px ${al === 'right' ? '18px' : '0'};text-align:${al};border-bottom:2px solid ${COLORES.ink};">${x}</td>`;
  const td = (x: string, al = 'left', fuerte = false) => `<td style="font-family:${FUENTE};font-size:14px;${fuerte ? 'font-weight:700;' : ''}color:${COLORES.ink};padding:10px 0 10px ${al === 'right' ? '18px' : '0'};text-align:${al};border-bottom:1px solid ${COLORES.border};">${x}</td>`;
  const filas = ubic
    .map((u, i) => `<tr>${td(`<b>${esc(u.nombre)}</b>${u.ruta ? `<br><span style="color:${COLORES.muted};font-size:12px;">chehagamos.com${esc(u.ruta)}</span>` : ''}${u.desde && u.desde > d.desde ? `<br><span style="color:${COLORES.accent};font-size:12px;font-weight:700;">Nuevo: desde el ${fechaLarga(u.desde)}</span>` : ''}`)}${td(marcar(`espacio-${i}-vistas`, fmtNum(u.vistas)), 'right')}${td(marcar(`espacio-${i}-clics`, fmtNum(u.clics)), 'right')}${td(fmtPct(ctr(u.clics, u.vistas)), 'right', true)}</tr>`)
    .join('');
  const tabla =
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>${th('Espacio')}${th('Vistas', 'right')}${th('Clics', 'right')}${th('CTR', 'right')}</tr>${filas}` +
    `<tr>${td('<b>Total</b>')}${td(marcar('tabla-vistas', fmtNum(vistasU)), 'right', true)}${td(marcar('tabla-clics', fmtNum(clicsU)), 'right', true)}${td(marcar('tabla-ctr', fmtPct(ctrU)), 'right', true)}</tr></table>`;
  const nota =
    '"Vistas": veces que tu tarjeta estuvo al menos a la mitad en pantalla durante 1 segundo (estándar del mercado).' +
    (d.medidoDesde && d.medidoDesde > a.inicio ? ` Las contamos desde el ${fechaLarga(d.medidoDesde)}. El gráfico "Visitas semanales" de los primeros reportes contaba entradas a las páginas: es otra medida y no se suma con esta.` : '');
  const metodo =
    `Del ${fechaLarga(d.desde)} al ${fechaLarga(d.hasta)}, hora de Buenos Aires. ${nota} "Clics": toques en tu tarjeta, que lleva a tu sitio. CTR = clics ÷ vistas. ` +
    'Fuente: Google Analytics 4 de www.chehagamos.com, solo personas (sin robots ni pruebas internas) y sin datos personales. Tu link lleva UTM: lo ves también en tu propio Analytics.';
  return (
    `<!DOCTYPE html><html lang="es-AR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(`${a.marca} en Che, hagamos · semana del ${fechaLarga(d.desde)} al ${fechaLarga(d.hasta)}`)}</title>` +
    `<style>@media print{body{-webkit-print-color-adjust:exact;print-color-adjust:exact}}</style></head>` +
    `<body style="margin:0;padding:0;background:${COLORES.paper};">` +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${COLORES.paper};"><tr><td align="center" style="padding:20px 10px;">` +
    `<table role="presentation" width="640" cellpadding="0" cellspacing="0" style="width:100%;max-width:640px;">` +
    `<tr><td style="padding:6px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${COLORES.surface};border:1px solid ${COLORES.border};border-radius:18px;border-top:8px solid ${COLORES.brand};"><tr><td style="padding:26px 26px 22px 26px;font-family:${FUENTE};">` +
    `<img src="${esc(o.logoSrc)}" alt="Che, hagamos" height="34" style="display:block;height:34px;width:auto;border:0;margin-bottom:18px;">` +
    `<div style="font-size:13px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:${COLORES.accent};">Reporte semanal</div>` +
    `<div style="font-size:30px;line-height:34px;font-weight:800;letter-spacing:-1px;color:${COLORES.ink};margin:6px 0 6px 0;">${esc(a.marca)} <span style="color:${COLORES.muted};font-weight:600;">×</span> Che, hagamos</div>` +
    `<div style="font-size:15px;line-height:22px;color:${COLORES.muted};">Semana del ${fechaLarga(d.desde)} al ${fechaLarga(d.hasta)}${a.cupon ? ` · cupón <b style="color:${COLORES.ink};">${esc(a.cupon)}</b>` : ''}</div>` +
    `</td></tr></table></td></tr>` +
    `<tr><td style="padding:4px 0 0 0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>` +
    numeroGrande(fmtNum(vistasU), vistasU === 1 ? 'Vista' : 'Vistas', 'de tu tarjeta en pantalla', COLORES.accent, 'semana-vistas') +
    numeroGrande(fmtNum(clicsU), clicsU === 1 ? 'Clic' : 'Clics', 'en tu tarjeta, hacia tu sitio', COLORES.ink, 'semana-clics') +
    numeroGrande(fmtPct(ctrU), 'CTR', 'clics ÷ vistas', COLORES.accent, 'semana-ctr') +
    `</tr></table></td></tr>` +
    (d.mtd ? seccion(`En lo que va de ${MESES_LARGOS[Number(d.mtd.hasta.slice(5, 7)) - 1]}`, mtdHtml(d.mtd, d.desde)) : '') +
    (d.semanas?.length ? seccion('Vistas de tu tarjeta, semana por semana', graficoDeLinea(d.semanas, d.sinMedir ?? [], o.logoSrc.startsWith('cid:')) + ajusteHtml(d.ajuste)) : '') +
    seccion(`Tus espacios hoy (${ubic.length})`, `<div style="font-family:${FUENTE};font-size:14px;line-height:21px;color:${COLORES.ink};margin-bottom:12px;">Tu tarjeta está publicada desde el ${fechaLarga(a.inicio)}, siempre marcada como "Patrocinado". Estos son los espacios que ocupa y cómo rindió cada uno esta semana:</div>` + tabla) +
    `<tr><td style="padding:10px 6px 0 6px;"><div style="font-family:${FUENTE};font-size:12px;line-height:18px;color:${COLORES.muted};padding:6px 4px;"><b>Cómo medimos.</b> ${metodo}</div></td></tr>` +
    `<tr><td style="padding:10px 6px 0 6px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${COLORES.ink}" style="background:${COLORES.ink};border-radius:14px;"><tr><td style="padding:16px 22px;font-family:${FUENTE};color:#f5f5f7;font-size:14px;line-height:21px;">` +
    `<div style="font-weight:800;font-size:16px;">ClaudiA</div><div style="color:#d4d4d8;">Asistente de IA de Che, hagamos</div>` +
    `<div style="margin-top:8px;color:#ff7a57;font-weight:700;">${CONTACTO.web} · ${CONTACTO.mail}</div>` +
    `</td></tr></table></td></tr>` +
    `</table></td></tr></table></body></html>`
  );
}
