// Importación semanal de la agenda → content/events.json.
// Recorre SOLO las fuentes habilitadas en src/events/sources.ts (licencia abierta o permiso escrito).
// Uso: `npm run import:agenda` (Node ejecuta TypeScript directamente). Lo corre GitHub Actions cada lunes.
// Un pedido por fuente, identificado, con 10 s entre fuentes. Si una fuente falla, las demás siguen.

import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { importComplejoTeatral } from '../src/events/complejoTeatral.ts';
import {
  importFromHtml,
  inWindow,
  mergeEvents,
  todayInBuenosAires,
  validateEvent,
  type AgendaEvent,
} from '../src/events/importer.ts';
import { findJsonLdEvents, normalizeJsonLdEvent } from '../src/events/jsonld.ts';
import { importPalacioLibertad } from '../src/events/palacioLibertad.ts';
import { ENABLED_SOURCES, type SourceEntry } from '../src/events/sources.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const eventsFile = join(root, 'content', 'events.json');
const reportFile = join(root, 'importer-report.json');
const USER_AGENT = 'HAGAMOS-bot/1.0 (+https://www.chehagamos.com; agenda semanal, 1 pedido por fuente por semana)';

interface SourceReport {
  id: string;
  name: string;
  ok: boolean;
  stale: boolean;
  total: number;
  accepted: number;
  inWindow: number;
  rejected: number;
  error?: string;
}

async function fetchHtml(url: string): Promise<string> {
  const response = await fetch(url, {
    headers: { 'User-Agent': USER_AGENT, Accept: 'text/html' },
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) throw new Error(`respondió ${response.status}`);
  return response.text();
}

async function readSource(source: SourceEntry, now: Date): Promise<{ events: AgendaEvent[]; report: SourceReport }> {
  const today = todayInBuenosAires(now);
  const html = await fetchHtml(source.url);
  const base = { id: source.id, name: source.name, ok: true };
  if (source.reader === 'turismo-ba') {
    const { events, report } = importFromHtml(html, [], now);
    return {
      events,
      report: { ...base, stale: report.stale, total: report.totalInSource, accepted: report.accepted, inWindow: events.length, rejected: report.rejected.length },
    };
  }
  if (source.reader === 'complejo-teatral') {
    const { events, report } = importComplejoTeatral(html, now);
    const current = events.filter((e) => inWindow(e, today));
    return {
      events: current,
      report: { ...base, stale: false, total: report.totalInSource, accepted: report.accepted, inWindow: current.length, rejected: report.rejected.length },
    };
  }
  if (source.reader === 'palacio-libertad') {
    const { events, report } = importPalacioLibertad(html, now);
    const current = events.filter((e) => inWindow(e, today));
    return {
      events: current,
      report: { ...base, stale: false, total: report.totalInSource, accepted: report.accepted, inWindow: current.length, rejected: report.rejected.length },
    };
  }
  const nodes = findJsonLdEvents(html);
  const events: AgendaEvent[] = [];
  let rejected = 0;
  for (const node of nodes) {
    const r = normalizeJsonLdEvent(
      node,
      { id: source.id, name: source.name, license: source.license, pageUrl: source.url, defaultCategory: source.defaultCategory },
      today,
    );
    if ('event' in r && inWindow(r.event, today)) events.push(r.event);
    else if ('rejected' in r) rejected += 1;
  }
  return {
    events,
    report: { ...base, stale: false, total: nodes.length, accepted: nodes.length - rejected, inWindow: events.length, rejected },
  };
}

async function main(): Promise<void> {
  const now = new Date();
  const today = todayInBuenosAires(now);
  const existing: AgendaEvent[] = existsSync(eventsFile) ? JSON.parse(readFileSync(eventsFile, 'utf8')) : [];
  const incoming: AgendaEvent[] = [];
  const reports: SourceReport[] = [];

  for (const [i, source] of ENABLED_SOURCES.entries()) {
    if (i > 0) await sleep(10_000);
    try {
      const { events, report } = await readSource(source, now);
      incoming.push(...events);
      reports.push(report);
    } catch (error) {
      reports.push({
        id: source.id,
        name: source.name,
        ok: false,
        stale: false,
        total: 0,
        accepted: 0,
        inWindow: 0,
        rejected: 0,
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  const events = mergeEvents(existing, incoming, today);
  const invalid = events.flatMap((e) => validateEvent(e).map((err) => `${e.id}: ${err}`));
  if (invalid.length > 0) throw new Error(`Eventos inválidos, no se publica nada:\n${invalid.join('\n')}`);

  writeFileSync(eventsFile, `${JSON.stringify(events, null, 2)}\n`);
  writeFileSync(reportFile, `${JSON.stringify({ fetchedAt: today, total: events.length, sources: reports }, null, 2)}\n`);

  const lines = [
    `## Agenda semanal (${today}): ${events.length} actividades vigentes`,
    '',
    '| Fuente | Estado | En la fuente | Con fecha confiable | En los próximos 90 días | Descartadas |',
    '| --- | --- | --- | --- | --- | --- |',
    ...reports.map(
      (r) =>
        `| ${r.name} | ${r.ok ? (r.stale ? 'desactualizada' : 'ok') : `error: ${r.error}`} | ${r.total} | ${r.accepted} | ${r.inWindow} | ${r.rejected} |`,
    ),
  ];
  console.log(lines.join('\n'));
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${lines.join('\n')}\n`);
}

main().catch((error: unknown) => {
  console.error(`Importación fallida: ${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
});
