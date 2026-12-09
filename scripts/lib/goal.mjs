// Meta de visitas del mes (dueño, 09/12/2026): "son para diciembre" (10.000; antes 100.000, decisión del 02/12/2026) y
// "luego el objetivo tiene que ser 20% de crecimiento por mes en 2027": desde enero, cada mes = sesiones reales del mes
// anterior + 20 %. "Visita" = sesión de GA4 de una persona (desde el 08/12/2026, sin pruebas ni robots: ver
// ga-report.mjs). Además se lleva engagedSessions (sesiones con interacción), el número que el dueño mira como "de
// verdad". El reporte de las 04:30 (scripts/ga-report.mjs) calcula la meta y el ritmo y los deja en
// content/analytics/latest.json → goal (fuente única: los reportes diario y semanal la leen de ahí).

import { readFileSync } from 'node:fs';

export const META_DICIEMBRE = { month: '2026-12', sessions: 10_000 };
export const CRECIMIENTO_MENSUAL = 0.2;

const daysIn = (month) => new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0)).getUTCDate();
/** Último día del mes 'AAAA-MM' → 'AAAA-MM-DD'. */
export const finDeMes = (month) => `${month}-${String(daysIn(month)).padStart(2, '0')}`;
/** Mes anterior de 'AAAA-MM'. */
export function mesAnterior(month) {
  const [y, m] = month.split('-').map(Number);
  return m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, '0')}`;
}

/**
 * Meta de un mes: hasta diciembre 2026, 10.000; desde enero 2027, las sesiones reales del mes anterior + 20 %.
 * Sin el dato del mes anterior, sessions = null (el reporte lo muestra sin meta en vez de inventarla).
 */
export function metaDelMes(month, sesionesMesAnterior = null) {
  if (month <= META_DICIEMBRE.month) return { month, sessions: META_DICIEMBRE.sessions, base: null, regla: '10.000 en diciembre' };
  const base = Number.isFinite(sesionesMesAnterior) ? sesionesMesAnterior : null;
  return {
    month,
    sessions: base === null ? null : Math.round(base * (1 + CRECIMIENTO_MENSUAL)),
    base,
    regla: `${mesAnterior(month)} + ${Math.round(CRECIMIENTO_MENSUAL * 100)} %`,
  };
}

/** Igual que metaDelMes, pero pide a GA4 las sesiones del mes anterior cuando hacen falta: sesionesEntre(desde, hasta). */
export async function metaConGa(month, sesionesEntre) {
  if (month <= META_DICIEMBRE.month) return metaDelMes(month);
  const previo = mesAnterior(month);
  return metaDelMes(month, await sesionesEntre(`${previo}-01`, finDeMes(previo)));
}

/** content/analytics/latest.json (o null si no está). */
export function leerLatest(file = 'content/analytics/latest.json') {
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch {
    return null;
  }
}

/** Objetivo del mes para los reportes: el que dejó ga-report.mjs en latest.json si es de ese mes; si no, la regla. */
export function objetivoDelMes(month, latest) {
  const g = latest?.goal;
  if (g?.month === month && Number.isFinite(g.target)) return g.target;
  return metaDelMes(month).sessions;
}

/**
 * @param rows filas de GA4 del mes: { date: 'AAAAMMDD', sessionDefaultChannelGroup, sessions }
 * @param today fecha de Buenos Aires 'AAAA-MM-DD' (los datos llegan hasta ayer)
 * @param goal { month, sessions } (metaDelMes / metaConGa); sessions null = mes sin meta calculable
 */
export function pacing(rows, today, goal = metaDelMes(today.slice(0, 7))) {
  const total = rows.reduce((s, r) => s + r.sessions, 0);
  const engaged = rows.reduce((s, r) => s + (r.engagedSessions ?? 0), 0);
  const byChannel = {};
  const byDay = {};
  for (const r of rows) {
    byChannel[r.sessionDefaultChannelGroup] = (byChannel[r.sessionDefaultChannelGroup] ?? 0) + r.sessions;
    byDay[r.date] = (byDay[r.date] ?? 0) + r.sessions;
  }
  const days = daysIn(goal.month);
  const elapsed = today.startsWith(goal.month) ? Number(today.slice(8, 10)) - 1 : today > goal.month ? days : 0;
  const left = days - elapsed;
  const daily = Object.entries(byDay)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, sessions]) => ({ date, sessions }));
  const last7 = daily.slice(-7);
  const pace7 = last7.length ? Math.round(last7.reduce((s, d) => s + d.sessions, 0) / last7.length) : 0;
  const target = Number.isFinite(goal.sessions) ? goal.sessions : null;
  return {
    month: goal.month,
    target,
    // Base y regla de la meta (desde enero 2027: sesiones del mes anterior + 20 %).
    base: goal.base ?? null,
    regla: goal.regla ?? null,
    sessions: total,
    engagedSessions: engaged,
    pct: target ? Math.round((total / target) * 1000) / 10 : null,
    daysElapsed: elapsed,
    daysLeft: left,
    neededPerDay: target && left > 0 ? Math.ceil(Math.max(0, target - total) / left) : null,
    pace7,
    projection: total + pace7 * left,
    onTrack: target ? total + pace7 * left >= target : null,
    byChannel: Object.fromEntries(Object.entries(byChannel).sort(([, a], [, b]) => b - a)),
    daily,
  };
}
