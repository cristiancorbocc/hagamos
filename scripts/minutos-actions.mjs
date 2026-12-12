// Medidor de minutos de GitHub Actions del mes (auditoría AUT-09): suma la duración de las corridas por workflow y
// escribe content/orquestador/minutos.json, que lee el parte del orquestador. Corre DENTRO de Actions con el
// GITHUB_TOKEN (permiso actions: read), no en la PC. El repo es público, así que los minutos son gratis: sirve como
// medidor de salud (detecta un robot que se desboca) y para el cupo de runners propios.
//   GITHUB_TOKEN=... GITHUB_REPOSITORY=dueño/repo node scripts/minutos-actions.mjs [--salida ruta]
import { mkdirSync, writeFileSync } from 'node:fs';
import { inicioDeMes, sumarMinutos } from './lib/minutos-actions.mjs';

const token = process.env.GITHUB_TOKEN;
const repo = process.env.GITHUB_REPOSITORY;
if (!token || !repo) {
  console.log('minutos-actions: sin GITHUB_TOKEN o GITHUB_REPOSITORY (solo corre dentro de Actions); no hace nada.');
  process.exit(0);
}
const i = process.argv.indexOf('--salida');
const salida = i >= 0 ? process.argv[i + 1] : 'content/orquestador/minutos.json';
const ahora = new Date();
const desde = inicioDeMes(ahora.toISOString());
const MAX_PAGINAS = 150; // 15.000 corridas: de sobra para un mes

// Sin filtros la API no tiene tope de 1000 resultados: se pagina de la más nueva a la más vieja y se corta al pasar el mes.
const runs = [];
for (let pagina = 1; pagina <= MAX_PAGINAS; pagina++) {
  const res = await fetch(`https://api.github.com/repos/${repo}/actions/runs?per_page=100&page=${pagina}`, {
    headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' },
    signal: AbortSignal.timeout(30000),
  });
  if (!res.ok) throw new Error(`actions/runs página ${pagina}: ${res.status}`);
  const { workflow_runs: lote = [] } = await res.json();
  runs.push(...lote);
  if (lote.length < 100 || Date.parse(lote.at(-1).created_at) < Date.parse(desde)) break;
}
const r = sumarMinutos(runs, desde);
const mes = desde.slice(0, 7);
const dia = ahora.getUTCDate();
const salidaJson = {
  generadoEn: ahora.toISOString(),
  mes,
  total: r.total,
  corridas: r.corridas,
  proyeccionMes: dia > 0 ? Math.round((r.total / dia) * new Date(Date.UTC(ahora.getUTCFullYear(), ahora.getUTCMonth() + 1, 0)).getUTCDate()) : r.total,
  nota: 'Duración de cada corrida (run_started_at a updated_at) redondeada hacia arriba; aproximación, no la factura.',
  porWorkflow: r.porWorkflow,
};
mkdirSync(salida.replace(/\/[^/]+$/, '') || '.', { recursive: true });
writeFileSync(salida, `${JSON.stringify(salidaJson, null, 2)}\n`);
console.log(`minutos-actions: ${r.total} min en ${r.corridas} corridas de ${mes} → ${salida}`);
