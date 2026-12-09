// Meta de visitas del mes (dueño, 09/12/2026: "Podemos bajar la meta a 10.000"; antes 100.000, decisión del 02/12/2026).
// "Visita" = sesión de GA4 de una persona (desde el 08/12/2026, sin pruebas ni robots: ver ga-report.mjs). Además se
// lleva engagedSessions (sesiones con interacción), el número que el dueño mira como "de verdad". El reporte diario (scripts/ga-report.mjs) calcula el ritmo y lo deja en
// content/analytics/latest.json → goal, para que las rutinas de Claude prioricen con datos.

export const GOAL = { month: '2026-12', sessions: 10_000 };

const daysIn = (month) => new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0)).getUTCDate();

/**
 * @param rows filas de GA4 del mes: { date: 'AAAAMMDD', sessionDefaultChannelGroup, sessions }
 * @param today fecha de Buenos Aires 'AAAA-MM-DD' (los datos llegan hasta ayer)
 */
export function pacing(rows, today, goal = GOAL) {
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
  return {
    month: goal.month,
    target: goal.sessions,
    sessions: total,
    engagedSessions: engaged,
    pct: Math.round((total / goal.sessions) * 1000) / 10,
    daysElapsed: elapsed,
    daysLeft: left,
    neededPerDay: left > 0 ? Math.ceil(Math.max(0, goal.sessions - total) / left) : null,
    pace7,
    projection: total + pace7 * left,
    onTrack: total + pace7 * left >= goal.sessions,
    byChannel: Object.fromEntries(Object.entries(byChannel).sort(([, a], [, b]) => b - a)),
    daily,
  };
}
