// Medidor de minutos de GitHub Actions (auditoría AUT-09). Cálculo puro, sin red: lo usa scripts/minutos-actions.mjs
// (que baja las corridas con el GITHUB_TOKEN dentro de Actions) y el parte del orquestador (que solo lee el JSON).
// Los minutos son la duración de la corrida (run_started_at → updated_at), redondeada hacia arriba por corrida como
// factura GitHub. Es una aproximación: no suma jobs en paralelo ni descuenta esperas en cola.

/** Primer día del mes (UTC) de una fecha ISO. */
export const inicioDeMes = (iso) => `${String(iso).slice(0, 7)}-01T00:00:00Z`;

/** Minutos de una corrida (0 si no terminó o faltan fechas). */
export function minutosDeCorrida(run) {
  const a = Date.parse(run?.run_started_at ?? '');
  const b = Date.parse(run?.updated_at ?? '');
  if (!Number.isFinite(a) || !Number.isFinite(b) || b <= a) return 0;
  if (run.status && run.status !== 'completed') return 0;
  return Math.ceil((b - a) / 60000);
}

/** Suma por workflow las corridas creadas desde `desde` (ISO). Devuelve { total, corridas, porWorkflow[] ordenado }. */
export function sumarMinutos(runs, desde) {
  const t0 = Date.parse(desde);
  const mapa = new Map();
  let total = 0;
  let corridas = 0;
  for (const r of runs ?? []) {
    if (Date.parse(r.created_at ?? r.run_started_at ?? '') < t0) continue;
    const min = minutosDeCorrida(r);
    const nombre = r.name || r.path || 'sin nombre';
    const w = mapa.get(nombre) ?? { nombre, minutos: 0, corridas: 0 };
    w.minutos += min;
    w.corridas += 1;
    mapa.set(nombre, w);
    total += min;
    corridas += 1;
  }
  const porWorkflow = [...mapa.values()].sort((a, b) => b.minutos - a.minutos || a.nombre.localeCompare(b.nombre));
  return { total, corridas, porWorkflow };
}

/** Línea del parte: "Actions: N min este mes (top 3 workflows)". null si no hay datos. */
export function lineaMinutos(m) {
  if (!m || typeof m.total !== 'number') return null;
  const top = (m.porWorkflow ?? []).slice(0, 3).map((w) => `${w.nombre} ${w.minutos} min`).join(', ');
  const mes = m.mes ? ` en ${m.mes}` : ' este mes';
  return `Actions: ${m.total} min${mes} en ${m.corridas ?? '?'} corridas${top ? ` (top 3: ${top})` : ''}`;
}
