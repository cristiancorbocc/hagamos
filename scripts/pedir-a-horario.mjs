// Lo prometido al dueño sale a horario (28/12/2026). GitHub larga sus programados de 3 a 9 horas tarde: el reporte de
// las 08:00 salía a las 14 y el lunes 28/12 a las 11:45 no había corrido ninguno de los semanales. El robot de redes sí es
// puntual (lo pide el reloj de Cloudflare a las 07:57 y 08:12), así que un trabajo suyo pide los que falten. Mira en cada
// turno del día: si uno falló, lo vuelve a pedir (hasta MAX_INTENTOS). Los programados de cada flujo quedan de respaldo.
//   GITHUB_TOKEN=… node scripts/pedir-a-horario.mjs
export const MAX_INTENTOS = 3;
/** Hora UTC desde la que se pide (Buenos Aires + 3) y días (0 = domingo; sin `dias`, todos). */
/** El diario no está: desde el 01/01/2027 lo manda el servidor propio. */
export const A_HORARIO = [
  { workflow: 'reporte-semanal.yml', desde: '10:50', dias: [1] },
  // Después de que el turno de las 08:00 guardó las métricas de redes.
  { workflow: 'semanal.yml', desde: '11:08', dias: [1] },
];

/** Los que ya tocan en este momento, con el instante desde el que cuenta una corrida (puro). */
export function tocan(ahora, lista = A_HORARIO) {
  const d = new Date(ahora), dia = d.toISOString().slice(0, 10), hora = d.toISOString().slice(11, 16);
  return lista.filter((x) => (!x.dias || x.dias.includes(d.getUTCDay())) && hora >= x.desde).map((x) => ({ workflow: x.workflow, desde: `${dia}T09:00:00Z` }));
}

/** ¿Hay que pedirlo? No si ya salió bien o está corriendo, ni después de MAX_INTENTOS fallas (avisa la alarma). */
export function hayQuePedir(runs) {
  const r = runs.filter((x) => !['cancelled', 'skipped'].includes(x.conclusion));
  return r.every((x) => x.status === 'completed' && x.conclusion !== 'success') && r.length < MAX_INTENTOS;
}

export async function pedir({ ahora = Date.now(), repo, token, lista = A_HORARIO, fetchImpl = globalThis.fetch }) {
  const base = `https://api.github.com/repos/${repo}/actions/workflows`;
  const headers = { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' };
  const hechos = [];
  for (const { workflow, desde } of tocan(ahora, lista)) {
    try {
      const r = await fetchImpl(`${base}/${workflow}/runs?branch=main&per_page=20&created=${encodeURIComponent(`>=${desde}`)}`, { headers });
      if (!r.ok) throw new Error(`GitHub respondió ${r.status}`);
      if (!hayQuePedir((await r.json()).workflow_runs ?? [])) { hechos.push(`${workflow}: ya salió`); continue; }
      const p = await fetchImpl(`${base}/${workflow}/dispatches`, { method: 'POST', headers, body: JSON.stringify({ ref: 'main' }) });
      if (p.status !== 204 && p.status !== 200) throw new Error(`GitHub respondió ${p.status}`);
      hechos.push(`${workflow}: pedido`);
    } catch (e) {
      hechos.push(`${workflow}: no se pudo pedir (${e.message})`);
    }
  }
  return hechos;
}

if (process.argv[1]?.endsWith('pedir-a-horario.mjs')) {
  const hechos = await pedir({ repo: process.env.GITHUB_REPOSITORY, token: process.env.GITHUB_TOKEN });
  console.log(hechos.join('\n') || 'Nada para pedir a esta hora.');
  if (hechos.some((h) => h.includes('no se pudo'))) process.exitCode = 1;
}
