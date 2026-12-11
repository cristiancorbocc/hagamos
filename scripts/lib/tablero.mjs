// Tablero fijo de 5 números de crecimiento (Medición 7 → 8, 11/12/2026). Se lee cada lunes arriba del resumen
// semanal y en context/tablero.md. Cada prueba del ciclo semanal (context/ciclo-semanal.md) se ata a uno (N1 a N5).
// Todo sale de lo que ya baja el robot de analytics (content/analytics/latest.json): nada nuevo que correr.
// Faltante = "sin dato" (nunca se inventa). Las metas por número son una PROPUESTA ajustable (METAS, abajo).
import { existsSync, readFileSync } from 'node:fs';

/** Metas semanales como parte de la meta del mes (5.000 en diciembre ≈ 1.129 por semana). Ajustables. */
export const METAS = { parteGoogle: 0.4, parteRedes: 0.25, parteIAs: 0.05, accionesCada100: 5 };
const DIAS_MES = 31;

const n = (x) => (typeof x === 'number' ? x.toLocaleString('es-AR') : 'sin dato');
const num = (x) => (typeof x === 'number' && Number.isFinite(x) ? x : null);
const suma = (t) => (t ? Object.values(t).reduce((s, c) => s + (num(c?.sessions) ?? 0), 0) : null);

/** Tendencia contra la semana anterior: ▲ / ▼ / = con el cambio, o "sin dato" / "nuevo" cuando no hay base. */
export function tendencia(actual, previo, minBase = 10) {
  if (num(actual) == null || num(previo) == null) return 'sin dato';
  if (previo === 0) return actual === 0 ? '=' : 'nuevo (la semana anterior fue 0)';
  if (previo < minBase) return `${actual >= previo ? '▲' : '▼'} (de ${previo} a ${actual}, base chica)`;
  const d = Math.round(((actual - previo) / previo) * 100);
  return d === 0 ? '=' : `${d > 0 ? '▲' : '▼'} ${Math.abs(d)} %`;
}

/** Acciones de valor por cada 100 personas (últimos 28 días): compartir por WhatsApp + guardar. */
export function accionesPor100(analytics) {
  const ev = analytics?.events;
  const personas = num(analytics?.last28?.activeUsers);
  if (!Array.isArray(ev) || !personas) return { valor: null, acciones: null, personas };
  const cuenta = (nombre) => num(ev.find((e) => e.eventName === nombre)?.eventCount) ?? 0;
  const acciones = cuenta('compartir_whatsapp') + cuenta('guardar');
  return { valor: Math.round((acciones / personas) * 1000) / 10, acciones, personas };
}

/**
 * Arma los 5 números. `anterior` = tablero guardado hace ~7 días (para los que no tienen semana anterior en GA4).
 * Devuelve { numeros: [{ id, nombre, porque, actual, previo, meta, unidad, tendencia, detalle }], fecha }.
 */
export function armarTablero({ analytics = {}, anterior = null, today }) {
  const t7 = analytics.traffic?.last7;
  const p7 = analytics.traffic?.prev7;
  const metaSemana = Math.round(((analytics.goal?.target ?? 5000) * 7) / DIAS_MES);
  const redes = analytics.social?.byNetwork ?? {};
  const porRed = Object.entries(redes)
    .sort((a, b) => (b[1].sessions ?? 0) - (a[1].sessions ?? 0))
    .map(([r, v]) => `${r} ${v.sessions}`)
    .join(' · ');
  const acc = accionesPor100(analytics);
  const prevAcc = num(anterior?.numeros?.find((x) => x.id === 'N5')?.actual);
  const mk = (id, nombre, porque, actual, previo, meta, unidad, detalle = '') => ({
    id,
    nombre,
    porque,
    actual,
    previo,
    meta,
    unidad,
    pctMeta: num(actual) != null && meta ? Math.round((actual / meta) * 100) : null,
    tendencia: tendencia(actual, previo, unidad === 'por 100' ? 0 : 10),
    detalle,
  });
  const numeros = [
    mk('N1', 'Personas por semana', 'Es la meta madre: 5.000 en diciembre (desde 2027, el mes anterior + 20 %); todo lo demás explica por qué llegamos o no.', suma(t7), suma(p7), metaSemana, 'visitas', `Meta del mes: ${n(analytics.goal?.sessions)} de ${n(analytics.goal?.target)} (${analytics.goal?.pct ?? 'sin dato'} %).`),
    mk('N2', 'Personas desde Google', 'El canal que escala solo (SEO/GEO) y el que más decide qué contenido hacer.', num(t7?.google?.sessions), num(p7?.google?.sessions), Math.round(metaSemana * METAS.parteGoogle), 'visitas'),
    mk('N3', 'Personas desde redes', 'Mide si las 5 redes traen gente al sitio y no solo vistas.', num(t7?.redes?.sessions), num(p7?.redes?.sessions), Math.round(metaSemana * METAS.parteRedes), 'visitas', porRed ? `Por red (28 días): ${porRed}.` : 'Por red: sin dato.'),
    mk('N4', 'Personas desde IAs', 'Mide si ChatGPT, Gemini y compañía nos recomiendan (GEO/AEO).', num(t7?.ias?.sessions), num(p7?.ias?.sessions), Math.round(metaSemana * METAS.parteIAs), 'visitas'),
    mk('N5', 'Acciones de valor por cada 100 personas', 'Dice si la gente que llega hace algo útil (compartir por WhatsApp o guardar), no solo mira.', acc.valor, prevAcc, METAS.accionesCada100, 'por 100', acc.acciones == null ? 'sin dato' : `${acc.acciones} acciones (WhatsApp + guardar) en 28 días entre ${acc.personas} personas. "Cómo llegar": todavía sin evento en GA4.`),
  ];
  return { fecha: today, numeros };
}

export function tableroMarkdown(tab, { titulo = true } = {}) {
  const fila = (x) => `| ${x.id} · ${x.nombre} | ${n(x.actual)} | ${n(x.previo)} | ${x.tendencia} | ${n(x.meta)}${x.pctMeta != null ? ` (${x.pctMeta} %)` : ''} |`;
  return [
    ...(titulo ? [`# Tablero de crecimiento (${tab.fecha})`, ''] : []),
    '5 números fijos, se leen cada lunes. Cada prueba de `context/ciclo-semanal.md` se ata a uno. Metas semanales: propuesta (parte de las 10.000 de diciembre), se ajustan en `scripts/lib/tablero.mjs`.',
    '',
    '| Número | Esta semana | Anterior | Tendencia | Meta semanal |',
    '|---|---|---|---|---|',
    ...tab.numeros.map(fila),
    '',
    ...tab.numeros.map((x) => `- **${x.id}**: ${x.porque}${x.detalle ? ` ${x.detalle}` : ''}`),
    '',
  ].join('\n');
}

export function leerJson(f) {
  try {
    return existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : null;
  } catch {
    return null;
  }
}
