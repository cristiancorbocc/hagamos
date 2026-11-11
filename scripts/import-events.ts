// Importación semanal de la agenda oficial (Turismo BA) → content/events.json.
// Uso: `npm run import:agenda` (Node ejecuta TypeScript directamente). Lo corre GitHub Actions cada lunes.
// Un solo pedido por ejecución, identificado, respetando el Crawl-delay de la fuente.

import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SOURCE_URL, importFromHtml, validateEvent, type AgendaEvent } from '../src/events/importer.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const eventsFile = join(root, 'content', 'events.json');
const reportFile = join(root, 'importer-report.json');
const USER_AGENT = 'HAGAMOS-bot/1.0 (+https://hagamos.pages.dev; agenda semanal, 1 pedido por semana)';

async function main(): Promise<void> {
  const response = await fetch(SOURCE_URL, {
    headers: { 'User-Agent': USER_AGENT, Accept: 'text/html' },
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) throw new Error(`La fuente respondió ${response.status}`);
  const html = await response.text();

  const existing: AgendaEvent[] = existsSync(eventsFile) ? JSON.parse(readFileSync(eventsFile, 'utf8')) : [];
  const { events, report } = importFromHtml(html, existing);

  const invalid = events.flatMap((e) => validateEvent(e).map((err) => `${e.id}: ${err}`));
  if (invalid.length > 0) throw new Error(`Eventos inválidos, no se publica nada:\n${invalid.join('\n')}`);

  writeFileSync(eventsFile, `${JSON.stringify(events, null, 2)}\n`);
  writeFileSync(reportFile, `${JSON.stringify(report, null, 2)}\n`);

  const lines = [
    `## Agenda semanal (${report.fetchedAt})`,
    `- Semana publicada por la fuente: ${report.sourceWeek ? `${report.sourceWeek.start} a ${report.sourceWeek.end}` : 'no se pudo leer'}`,
    `- Fuente desactualizada: ${report.stale ? '**sí**' : 'no'}`,
    `- Actividades en la fuente: ${report.totalInSource} · con fecha confiable: ${report.accepted} · dentro de 90 días: ${report.inWindow}`,
    `- Publicadas en total (incluye semanas anteriores aún vigentes): ${events.length}`,
    `- Descartadas por fecha ambigua u otros motivos: ${report.rejected.length}`,
  ];
  console.log(lines.join('\n'));
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${lines.join('\n')}\n`);
}

main().catch((error: unknown) => {
  console.error(`Importación fallida: ${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
});
