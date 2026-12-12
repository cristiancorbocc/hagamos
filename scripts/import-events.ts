// Importación diaria de la agenda + Quality Gate de la curaduría (dueño, 06/12/2026: autonomía total de publicación).
// 1. Recorre SOLO las fuentes habilitadas en src/events/sources.ts (licencia abierta o permiso escrito) → content/events.json.
// 2. Pasa la agenda curada (content/curated-events.json) y las Escapadas (src/escapadas/escapadas.ts) por las 6
//    validaciones de src/events/qualityGate.ts y src/escapadas/qualityGate.ts. Solo se descarta lo grave (terminado, fuente caída, fechas rotas o a más de 4 h)
//    y queda en content/curaduria/descartes.md; lo demás se publica con aviso. Nada espera aprobación humana.
// 3. Lo repetido no se borra (dueño, 09/12/2026): el sitio muestra una sola copia, la que dura más, y la lista de qué
//    copia se ve y cuál queda oculta va a la bitácora del curador (content/agenda/bitacora.md).
// 4. Ids viejos (dueño, 09/12/2026: "que redirijan en vez de dar 404"): compara la foto de la corrida anterior
//    (content/curaduria/fichas-agenda.json) con la agenda de hoy y, si un plan sigue con otro id, suma el alias a
//    content/curaduria/alias-agenda.json (aliasDelDia en src/events/qualityGate.ts). El sitio los redirige con 301.
// Uso:
//   npm run import:agenda                       todo, escribe los archivos (lo corre agenda-diaria.yml a las 03:30)
//   node scripts/import-events.ts --dry-run     igual, pero no escribe nada: muestra qué publicaría y qué descartaría
//   node scripts/import-events.ts --solo-curaduria   solo el gate (lo corren los curadores antes de pushear)
//   --sin-red                                   sin internet: salta fuentes, chequeo de URLs y rutas (solo pruebas)
// Un pedido por fuente, identificado, con 10 s entre fuentes. Si una fuente falla, las demás siguen.
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { importComplejoTeatral } from '../src/events/complejoTeatral.ts';
// @ts-expect-error módulo JS de scripts sin tipos
import { archivosEnv, fetchRawHtml, loadKey } from './firecrawl-scrape.mjs';
import {
  agendaConPagina,
  armarAgenda,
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
import {
  aliasDeArchivo,
  aliasDelDia,
  aplicaGate,
  bitacoraConRepetidos,
  esGrave,
  fichasDe,
  fichasDeArchivo,
  GATE_DESDE,
  estadoDeRespuesta,
  fallaDeFuente,
  filtrarCurados,
  textoAlias,
  textoFichas,
  type Falla,
  type ResultadoGate,
} from '../src/events/qualityGate.ts';
import { archivoDeTerminadas } from '../src/events/terminadas.ts';
import { ESCAPADAS, type Escapada } from '../src/escapadas/escapadas.ts';
import { esFallaGraveRuta, OBELISCO, quitarEscapada, revisarRuta } from '../src/escapadas/qualityGate.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const eventsFile = join(root, 'content', 'events.json');
const reportFile = join(root, 'importer-report.json');
const curatedFile = join(root, 'content', 'curated-events.json');
const escapadasFile = join(root, 'src', 'escapadas', 'escapadas.ts');
const placesFile = join(root, 'src', 'places', 'places.ts');
const descartesFile = join(root, 'content', 'curaduria', 'descartes.md');
const bitacoraFile = join(root, 'content', 'agenda', 'bitacora.md');
// En content/curaduria/, que el workflow de la agenda ya publica (agenda-diaria.yml).
const aliasFile = join(root, 'content', 'curaduria', 'alias-agenda.json');
const fichasFile = join(root, 'content', 'curaduria', 'fichas-agenda.json');
// Fichas de lo que terminó hace poco (propuesta #14, 11/12/2026): siguen abiertas con aviso (src/events/terminadas.ts).
const terminadasFile = join(root, 'content', 'curaduria', 'terminadas.json');

/** Un JSON del repo: undefined si no existe; null si está roto (avisa y el robot sigue). */
function leerJson(file: string): unknown {
  if (!existsSync(file)) return undefined;
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch (error) {
    console.log(`::warning::${file} no es un JSON válido (${error instanceof Error ? error.message : String(error)}): hoy no se suman alias.`);
    return null;
  }
}

const args = new Set(process.argv.slice(2));
const DRY_RUN = args.has('--dry-run');
const SIN_RED = args.has('--sin-red');
const SOLO_CURADURIA = args.has('--solo-curaduria');
const USER_AGENT = 'HAGAMOS-bot/1.0 (+https://www.chehagamos.com; agenda diaria, 1 pedido por fuente por día)';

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
  if (response.ok) return response.text();
  // Plan B (dueño, 12/12/2026): si la fuente bloquea al robot (403), se lee por Firecrawl, solo con clave cargada.
  const key = response.status === 403 ? loadKey(process.env, archivosEnv()) : '';
  if (!key) throw new Error(`respondió ${response.status}`);
  const html = await fetchRawHtml(url, key);
  console.log(`plan B: ${url} respondió 403 y se leyó por Firecrawl`);
  return html;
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

// ---------- Quality Gate: red ----------

const GATE_CONCURRENCIA = 6;

/** Estado real de una URL: HEAD y, si el sitio no lo acepta, GET. */
async function estadoUrl(url: string): Promise<ReturnType<typeof estadoDeRespuesta>> {
  const pedir = (method: 'HEAD' | 'GET') =>
    fetch(url, { method, redirect: 'follow', headers: { 'User-Agent': USER_AGENT }, signal: AbortSignal.timeout(20_000) });
  try {
    let r = await pedir('HEAD');
    if ([403, 405, 501].includes(r.status)) r = await pedir('GET');
    return estadoDeRespuesta(r.status);
  } catch (error) {
    const code = (error as { cause?: { code?: string } }).cause?.code;
    return estadoDeRespuesta(code === 'ENOTFOUND' || code === 'EAI_NONAME' ? 'sin-dominio' : 'error');
  }
}

/** Chequea muchas URLs (sin repetir) con pocas conexiones a la vez. */
async function estadosUrls(urls: string[]): Promise<Map<string, ReturnType<typeof estadoDeRespuesta>>> {
  const unicas = [...new Set(urls)];
  const out = new Map<string, ReturnType<typeof estadoDeRespuesta>>();
  let i = 0;
  await Promise.all(
    Array.from({ length: Math.min(GATE_CONCURRENCIA, unicas.length) }, async () => {
      while (i < unicas.length) {
        const url = unicas[i++]!;
        out.set(url, await estadoUrl(url));
      }
    }),
  );
  return out;
}

async function geocodificar(q: string): Promise<[number, number] | null> {
  const url = `https://nominatim.openstreetmap.org/search?${new URLSearchParams({ q, format: 'json', limit: '1', countrycodes: 'ar' })}`;
  const r = await fetch(url, { headers: { 'User-Agent': USER_AGENT }, signal: AbortSignal.timeout(20_000) });
  if (!r.ok) throw new Error(`Nominatim respondió ${r.status}`);
  const [hit] = (await r.json()) as Array<{ lat: string; lon: string }>;
  return hit ? [Number(hit.lat), Number(hit.lon)] : null;
}

async function rutaOsrm(destino: readonly [number, number]): Promise<{ km: number; minutos: number }> {
  const url = `https://router.project-osrm.org/route/v1/driving/${OBELISCO[1]},${OBELISCO[0]};${destino[1]},${destino[0]}?overview=false`;
  const r = await fetch(url, { headers: { 'User-Agent': USER_AGENT }, signal: AbortSignal.timeout(20_000) });
  if (!r.ok) throw new Error(`OSRM respondió ${r.status}`);
  const route = ((await r.json()) as { routes?: Array<{ distance: number; duration: number }> }).routes?.[0];
  if (!route) throw new Error('OSRM no encontró ruta');
  return { km: Math.round(route.distance / 1000), minutos: Math.round(route.duration / 60) };
}

/** Nombres de los lugares del sitio, leídos del archivo (places.ts importa módulos que Node no resuelve solo). */
function nombresDeLugares(): string[] {
  return [...readFileSync(placesFile, 'utf8').matchAll(/\bname: '((?:[^'\\]|\\.)+)'/g)].map((m) => m[1]!.replace(/\\'/g, "'"));
}

interface GateEscapadas {
  revisadas: number;
  descartadas: Array<{ escapada: Escapada; fallas: string[] }>;
  /** Siguen publicadas: datos a corregir por el curador (dueño 06/12: no descartar nada disponible). */
  avisos: Array<{ escapada: Escapada; fallas: string[] }>;
  sinValidar: Array<{ slug: string; motivo: string }>;
}

async function gateEscapadas(today: string, revisarTodo: boolean): Promise<GateEscapadas> {
  const res: GateEscapadas = { revisadas: 0, descartadas: [], avisos: [], sinValidar: [] };
  const alcance = ESCAPADAS.filter((e) => revisarTodo || e.verified >= GATE_DESDE);
  if (SIN_RED || alcance.length === 0) return res;
  const fuentes = await estadosUrls(alcance.flatMap((e) => [...e.fuentes]));
  for (const e of alcance) {
    res.revisadas += 1;
    const fallas: string[] = [];
    const estados = e.fuentes.map((u) => fuentes.get(u) ?? 'bloqueada');
    if (!estados.includes('activa')) {
      const f = fallaDeFuente(estados.includes('bloqueada') ? 'bloqueada' : 'caida', e.verified, today);
      if (f) fallas.push(f.motivo);
    }
    try {
      await sleep(1100); // Nominatim: una consulta por segundo.
      // "Victoria, Entre Ríos" ya trae su provincia: solo se agrega Buenos Aires cuando el partido no dice otra.
      const lugar = e.partido.includes(',') ? e.partido : `${e.partido}, Buenos Aires`;
      const geo = (await geocodificar(`${e.nombre}, ${lugar}`)) ?? (await sleep(1100), await geocodificar(lugar));
      const ruta = await rutaOsrm(e.coords);
      fallas.push(...revisarRuta(e, ruta, geo));
    } catch (error) {
      // Si el servicio de mapas está caído no se puede probar nada en contra: se reintenta mañana.
      res.sinValidar.push({ slug: e.slug, motivo: error instanceof Error ? error.message : String(error) });
    }
    // Solo pasar las 4 h saca una escapada; fuente o datos mal declarados quedan como aviso (el lugar sigue ahí).
    const graves = fallas.filter(esFallaGraveRuta);
    if (graves.length > 0) res.descartadas.push({ escapada: e, fallas: graves });
    else if (fallas.length > 0) res.avisos.push({ escapada: e, fallas });
  }
  return res;
}

async function gateCuraduria(today: string, publicados: AgendaEvent[], revisarTodo: boolean): Promise<ResultadoGate> {
  const curados: AgendaEvent[] = existsSync(curatedFile) ? JSON.parse(readFileSync(curatedFile, 'utf8')) : [];
  const ctx = { today, publicados, lugares: nombresDeLugares() };
  // --revisar-todo (solo para probar): aplica el gate completo también a lo verificado antes de GATE_DESDE.
  const res = filtrarCurados(curados, ctx, revisarTodo);
  if (SIN_RED) return res;

  // Validación 1: la fuente de cada plan sigue en pie.
  const enAlcance = res.aprobados.filter((e) => revisarTodo || aplicaGate(e));
  const estados = await estadosUrls(enAlcance.map((e) => e.sourceUrl));
  const caidos = new Map<string, Falla>();
  const avisos = [...res.avisos];
  for (const e of enAlcance) {
    const f = fallaDeFuente(estados.get(e.sourceUrl) ?? 'bloqueada', e.fetchedAt, today);
    if (f && esGrave(f)) caidos.set(e.id, f);
    else if (f) avisos.push({ event: e, fallas: [f] });
  }
  return {
    aprobados: res.aprobados.filter((e) => !caidos.has(e.id)),
    descartados: [...res.descartados, ...res.aprobados.filter((e) => caidos.has(e.id)).map((e) => ({ event: e, fallas: [caidos.get(e.id)!] }))],
    avisos: avisos.filter((a) => !caidos.has(a.event.id)),
  };
}

function bitacoraDescartes(today: string, cur: ResultadoGate, esc: GateEscapadas): string {
  const lineas = [`## ${today}`, ''];
  for (const d of cur.descartados)
    lineas.push(`- Agenda \`${d.event.id}\` (${d.event.title}): ${d.fallas.map((f) => `[${f.criterio}] ${f.motivo}`).join('; ')}`);
  for (const d of esc.descartadas) lineas.push(`- Escapada \`${d.escapada.slug}\`: [distancia] ${d.fallas.join('; ')}`);
  return `${lineas.join('\n')}\n\n`;
}

// ---------- Corrida ----------

async function main(): Promise<void> {
  const now = new Date();
  const today = todayInBuenosAires(now);
  const revisarTodo = args.has('--revisar-todo');
  const existing: AgendaEvent[] = existsSync(eventsFile) ? JSON.parse(readFileSync(eventsFile, 'utf8')) : [];
  const incoming: AgendaEvent[] = [];
  const reports: SourceReport[] = [];

  if (!SOLO_CURADURIA && !SIN_RED) {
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
  }

  const events = SOLO_CURADURIA ? existing : mergeEvents(existing, incoming, today);
  const invalid = events.flatMap((e) => validateEvent(e).map((err) => `${e.id}: ${err}`));
  if (invalid.length > 0) throw new Error(`Eventos inválidos, no se publica nada:\n${invalid.join('\n')}`);

  // Quality Gate de la curaduría (validaciones 1 a 6).
  const cur = await gateCuraduria(today, events, revisarTodo);
  const esc = await gateEscapadas(today, revisarTodo);
  const invalidCur = cur.aprobados.flatMap((e) => validateEvent(e).map((err) => `${e.id}: ${err}`));
  if (invalidCur.length > 0) throw new Error(`Agenda curada con fichas mal formadas:\n${invalidCur.join('\n')}`);
  // Repetidos (dueño, 09/12/2026): no se borran. El sitio muestra la copia que dura más con este mismo cálculo
  // (armarAgenda) y la bitácora del curador anota cuál se ve y cuál queda oculta.
  const { ocultas } = armarAgenda(events, cur.aprobados, today);
  // Ids viejos (dueño, 09/12/2026): un plan que sigue con otro id no pierde sus links. Se compara la foto de la corrida
  // anterior con lo que tiene página hoy (sin alias: sus redirecciones son las copias ocultas de hoy).
  const conPagina = agendaConPagina(events, cur.aprobados, today);
  const aliasLeido = leerJson(aliasFile);
  const fichasLeidas = leerJson(fichasFile);
  const { alias, nuevos: aliasNuevos } = aliasDelDia(aliasDeArchivo(aliasLeido), fichasDeArchivo(fichasLeidas), conPagina, today);
  // Lo que terminó hoy y salió de los datos (fuentes abiertas y curaduría) pasa al archivo de fichas terminadas, que
  // suma lo de ayer, suelta lo que pasó los 45 días y tiene tope de 40. Lo que sigue vigente con el mismo id no entra.
  const terminadasLeidas = leerJson(terminadasFile);
  const terminadasNuevas = Array.isArray(terminadasLeidas) || terminadasLeidas === undefined
    ? archivoDeTerminadas(terminadasLeidas ?? [], [...existing, ...cur.descartados.map((d) => d.event)], today, [...events, ...cur.aprobados])
    : null;
  // Con un archivo roto no se escribe nada de esto: ni se pisa la lista ni se pierde la foto con la que se compara.
  const aliasSano = aliasLeido !== null && fichasLeidas !== null;

  if (!DRY_RUN) {
    if (aliasSano) {
      mkdirSync(dirname(aliasFile), { recursive: true });
      if (aliasNuevos.length > 0 || aliasLeido === undefined) writeFileSync(aliasFile, textoAlias(alias));
      // La foto la saca solo la corrida completa: --solo-curaduria (los curadores, antes de pushear) suma alias pero no
      // mueve la foto, así la corrida de las 03:30 compara igual contra la de ayer.
      if (!SOLO_CURADURIA) writeFileSync(fichasFile, textoFichas(today, fichasDe(conPagina.eventos)));
    }
    if (terminadasNuevas && JSON.stringify(terminadasNuevas) !== JSON.stringify(terminadasLeidas ?? [])) {
      writeFileSync(terminadasFile, `${JSON.stringify(terminadasNuevas, null, 2)}\n`);
    }
    const bitacora = existsSync(bitacoraFile) ? readFileSync(bitacoraFile, 'utf8') : '';
    const conRepetidos = bitacoraConRepetidos(bitacora, ocultas, today);
    if (conRepetidos !== bitacora) {
      mkdirSync(dirname(bitacoraFile), { recursive: true });
      writeFileSync(bitacoraFile, conRepetidos);
    }
    if (!SOLO_CURADURIA) {
      writeFileSync(eventsFile, `${JSON.stringify(events, null, 2)}\n`);
      writeFileSync(reportFile, `${JSON.stringify({ fetchedAt: today, total: events.length, sources: reports }, null, 2)}\n`);
    }
    if (cur.descartados.length > 0) writeFileSync(curatedFile, `${JSON.stringify(cur.aprobados, null, 2)}\n`);
    if (esc.descartadas.length > 0) {
      let fuente = readFileSync(escapadasFile, 'utf8');
      for (const d of esc.descartadas) fuente = quitarEscapada(fuente, d.escapada.slug) ?? fuente;
      writeFileSync(escapadasFile, fuente);
    }
    if (cur.descartados.length + esc.descartadas.length > 0) {
      mkdirSync(dirname(descartesFile), { recursive: true });
      if (!existsSync(descartesFile))
        writeFileSync(descartesFile, '# Descartes automáticos del Quality Gate\n\nLo que salió por una falla grave (terminado, fuente caída, fechas rotas o a más de 4 h; src/events/qualityGate.ts). Lo repetido no sale: se ve una sola copia (content/agenda/bitacora.md). Lo que solo tiene avisos se publica igual. Lo último arriba.\n\n');
      const [titulo, ...resto] = readFileSync(descartesFile, 'utf8').split('\n\n');
      writeFileSync(descartesFile, [titulo, resto.shift(), bitacoraDescartes(today, cur, esc).trimEnd(), ...resto].join('\n\n'));
    }
  }

  const lines = [
    `## Agenda diaria (${today})${DRY_RUN ? ' — prueba en seco, no se escribió nada' : ''}: ${events.length} actividades de fuentes abiertas`,
    '',
  ];
  if (reports.length > 0)
    lines.push(
      '| Fuente | Estado | En la fuente | Con fecha confiable | En los próximos 90 días | Descartadas |',
      '| --- | --- | --- | --- | --- | --- |',
      ...reports.map(
        (r) =>
          `| ${r.name} | ${r.ok ? (r.stale ? 'desactualizada' : 'ok') : `error: ${r.error}`} | ${r.total} | ${r.accepted} | ${r.inWindow} | ${r.rejected} |`,
      ),
      '',
    );
  lines.push(
    `### Quality Gate${revisarTodo ? ' (todo, como si fuera nuevo)' : ''}`,
    '',
    `- Agenda curada: ${cur.aprobados.length} publicadas, ${cur.descartados.length} descartadas.`,
    `- Escapadas: ${esc.revisadas} revisadas con Nominatim + OSRM, ${esc.descartadas.length} descartadas${esc.sinValidar.length ? `, ${esc.sinValidar.length} sin validar hoy (servicio de mapas caído)` : ''}.`,
    ...cur.descartados.map((d) => `  - \`${d.event.id}\`: ${d.fallas.map((f) => `[${f.criterio}] ${f.motivo}`).join('; ')}`),
    ...esc.descartadas.map((d) => `  - escapada \`${d.escapada.slug}\`: ${d.fallas.join('; ')}`),
    ...esc.sinValidar.map((s) => `  - escapada \`${s.slug}\` sin validar: ${s.motivo}`),
    '',
    `Publicadas igual, con datos a completar (${cur.avisos.length + esc.avisos.length}):`,
    ...cur.avisos.map((a) => `  - \`${a.event.id}\`: ${a.fallas.map((f) => `[${f.criterio}] ${f.motivo}`).join('; ')}`),
    ...esc.avisos.map((a) => `  - escapada \`${a.escapada.slug}\`: ${a.fallas.join('; ')}`),
    '',
    `Repetidos, sin borrar nada: se ve la copia que dura más (${ocultas.length}):`,
    ...ocultas.map(({ oculta, visible }) => `  - se ve \`${visible.id}\` (hasta ${visible.end}); queda oculta \`${oculta.id}\` (hasta ${oculta.end})`),
    '',
    `Ids viejos que ahora redirigen a su plan (${aliasNuevos.length}${aliasSano ? '' : '; no se guardaron: alias-agenda.json o fichas-agenda.json está roto'}):`,
    ...aliasNuevos.map((a) => `  - \`${a.viejo}\` → \`${a.destino}\` (${a.motivo})`),
  );
  console.log(lines.join('\n'));
  if (esc.sinValidar.length > 0) console.log(`::warning::${esc.sinValidar.length} escapada(s) no se pudieron validar (Nominatim/OSRM); se reintenta mañana.`);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${lines.join('\n')}\n`);
}

main().catch((error: unknown) => {
  console.error(`Importación fallida: ${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
});