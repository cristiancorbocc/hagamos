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
// Sitios privados leídos solo para hechos (dueño, 12/12/2026): Teatrina (5 páginas) y las boleterías Livepass y AllAccess
// (listados + hasta 40 fichas cada una, 1 pedido cada 2 s). Antes de cada pedido se mira su robots.txt; si no deja, no se
// pide. Nunca pasan por el plan B de Firecrawl (gastaría créditos todos los días). Lo leído de cada boletería queda
// anotado en content/curaduria/boleterias-leidas.json para no volver a pedir lo mismo.
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';
import { importComplejoTeatral } from '../src/events/complejoTeatral.ts';
// @ts-expect-error módulo JS de scripts sin tipos
import { archivosEnv, fetchRawHtml, loadKey } from './firecrawl-scrape.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { gastoHoy, leerLibro, registrarGasto, yaLeidaHoy } from './lib/firecrawl-gasto.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { decidir, leerConfig, saldoFirecrawl } from './lib/firecrawl-presupuesto.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { QUIEN_LIBRO, decidirNavegador, leerConNavegador } from './lib/navegador-lector.mjs';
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
import {
  BOLETERIAS,
  elegirFichas,
  eventosDeFicha,
  linksAFichas,
  FICHA_LEJANA,
  linksDeSitemap,
  PAUSA_FICHAS_MS,
  podarLeidas,
  type FichasLeidas,
} from '../src/events/boleterias.ts';
import { ESPERA_ROBOTS_MS, leerRobots, robotsPermite, type LecturaRobots } from '../src/events/robots.ts';
import {
  ENTRADAS_BA_SITEMAP, fichasEntradasBa, HOY_MILONGA_URL, importBibliotecaNacional, importEntradasBa, importHoyMilonga, importKonex,
  paginasBn, paginasKonex, sinBajas, type LecturaAgenda,
} from '../src/events/agendasPropias.ts';
import { averiguarBarrios, completarBarrios, type Direcciones } from '../src/events/barrioPorDireccion.ts';
import { importLinda, LINDA_API, soloLoQueFalta } from '../src/events/linda.ts';
import { conIdsLegibles } from '../src/events/idsLegibles.ts';
import { conCostos, costosAPedir, leerCosto, podarCostos, type Costos } from '../src/events/costoFuente.ts';
import { sinHora } from '../src/events/horario.ts';
import { conFunciones, funcionesDeObra, importTeatrina, obrasAPedir, reusarFunciones, SIN_HORA_PUBLICADA, TEATRINA_INDICES, TEATRINA_SALAS, TOPE_OBRAS } from '../src/events/teatrina.ts';
import { importPalacioLibertad } from '../src/events/palacioLibertad.ts';
import { conHoraDeFicha, importCartelera, importIcs, importTribe, importVenti, SALAS_ABIERTAS, urlTribe, VENTI_API, type InformeSala } from '../src/events/salas.ts';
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
  esDominioEstacionado,
  estadoDeRespuesta,
  fallaDeFuente,
  fueraDeLineaDeArchivo,
  registrarFuentes,
  registroDeArchivo,
  volverDeFueraDeLinea,
  type PlanFueraDeLinea,
  type RegistroFuentes,
  filtrarCurados,
  textoAlias,
  textoFichas,
  type Falla,
  type ResultadoGate,
} from '../src/events/qualityGate.ts';
import { archivoDeTerminadas, idsRetirados, traficoPorFicha } from '../src/events/terminadas.ts';
import { ESCAPADAS, type Escapada } from '../src/escapadas/escapadas.ts';
import { esFallaGraveRuta, OBELISCO, quitarEscapada, revisarRuta } from '../src/escapadas/qualityGate.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const eventsFile = join(root, 'content', 'events.json');
const reportFile = join(root, 'importer-report.json');
const curatedFile = join(root, 'content', 'curated-events.json');
const escapadasFile = join(root, 'src', 'escapadas', 'escapadas.ts');
const placesFile = join(root, 'src', 'places', 'places.ts');
const fuentesDudosasFile = join(root, 'content', 'curaduria', 'fuentes-dudosas.json');
const fueraDeLineaFile = join(root, 'content', 'curaduria', 'fuera-de-linea.json');
const descartesFile = join(root, 'content', 'curaduria', 'descartes.md');
const bitacoraFile = join(root, 'content', 'agenda', 'bitacora.md');
// En content/curaduria/, que el workflow de la agenda ya publica (agenda-diaria.yml).
const aliasFile = join(root, 'content', 'curaduria', 'alias-agenda.json');
// Barrio y punto de cada calle con altura, según el servicio oficial de la Ciudad (UX-15, src/events/barrioPorDireccion.ts).
const direccionesFile = join(root, 'content', 'curaduria', 'barrios-direcciones.json');
const fichasFile = join(root, 'content', 'curaduria', 'fichas-agenda.json');
// Fichas de lo que terminó hace poco (propuesta #14, 11/12/2026): siguen abiertas con aviso (src/events/terminadas.ts).
const terminadasFile = join(root, 'content', 'curaduria', 'terminadas.json');
// Ids que tuvieron ficha y ya no: el build los redirige en lugar de dar 404 (23/12/2026).
const retiradasFile = join(root, 'content', 'curaduria', 'retiradas.json');
// Fichas de boleterías ya leídas (12/12/2026): cuándo y qué dio cada una, para leer primero lo nuevo (src/events/boleterias.ts).
const leidasFile = join(root, 'content', 'curaduria', 'boleterias-leidas.json');
// Qué dice la página de cada plan sobre el costo y cuándo se leyó (26/12/2026, src/events/costoFuente.ts).
const costosFile = join(root, 'content', 'curaduria', 'costos.json');
// Último día en que cada fuente abierta se leyó bien (17/12/2026): lo usa el parte del orquestador (evaluarFuentesAgenda).
const lecturaFuentesFile = join(root, 'content', 'curaduria', 'lectura-fuentes.json');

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
/** --fuentes=konex,bn: lee solo esas (al sumar una fuente, sin volver a pedirle a las demás); lo guardado de las otras queda igual. */
const SOLO_FUENTES = [...args].find((a) => a.startsWith('--fuentes='))?.slice(10).split(',') ?? null;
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

async function fetchHtml(url: string, { planB = true }: { planB?: boolean } = {}): Promise<string> {
  const response = await fetch(url, {
    headers: { 'User-Agent': USER_AGENT, Accept: 'text/html' },
    signal: AbortSignal.timeout(30_000),
  });
  if (response.ok) return response.text();
  // Plan B (dueño, 12/12/2026): si la fuente bloquea al robot (403), se lee por Firecrawl, solo con clave cargada.
  // Los sitios privados de solo hechos no lo usan: si bloquean, no se insiste.
  if (!planB || response.status !== 403) throw new Error(`respondió ${response.status}`);
  const key = loadKey(process.env, archivosEnv());
  const libro = leerLibro();
  // Navegador propio gratis (dueño, 18/12/2026): cuando Firecrawl no tiene clave, saldo ni tope, o falla, o con
  // FIRECRAWL_SOLO_NAVEGADOR=1. Anota la lectura con c:0 y quien='navegador'. Sin Chromium sigue como antes.
  let navegadorProbado = false;
  const conNavegador = async (motivo: string): Promise<string> => {
    if (navegadorProbado) throw new Error('respondió 403 y el navegador propio ya no pudo leerla');
    navegadorProbado = true;
    try {
      const { html } = await leerConNavegador(url);
      registrarGasto({ quien: QUIEN_LIBRO, url, creditos: 0 });
      console.log(`plan B: ${url} respondió 403 y se leyó por el navegador propio (${motivo})`);
      return html as string;
    } catch (e) {
      throw new Error(`respondió 403 y el navegador propio tampoco pudo (${e instanceof Error ? e.message : e})`);
    }
  };
  // Navegador primero (dueño, 19/12/2026): gratis; Firecrawl solo si el navegador no puede. FIRECRAWL_PRIMERO=1 = orden viejo.
  if (process.env.FIRECRAWL_PRIMERO !== '1') {
    try {
      return await conNavegador('navegador primero, gratis');
    } catch {
      /* muro anti-robot: sigue a Firecrawl si hay clave y saldo */
    }
  }
  if (decidirNavegador({ hayClave: !!key }).usar) return conNavegador(key ? 'FIRECRAWL_SOLO_NAVEGADOR=1' : 'sin clave de Firecrawl');
  // Prioridad alta (dueño, 14/12/2026): no mira el ritmo de los curadores, pero desde el 18/12 tiene tope diario propio
  // (40 % del ritmo por día, ver firecrawl-presupuesto.mjs) y no relee la misma fuente dos veces en el día.
  if (yaLeidaHoy(libro, 'import-events', url)) throw new Error(`respondió ${response.status} y esa fuente ya se leyó hoy por Firecrawl`);
  const permiso = decidir(await saldoFirecrawl(key), leerConfig(), { prioridad: 'alta', gasto: { alta: gastoHoy(libro, { quien: 'import-events' }), total: gastoHoy(libro) } });
  if (decidirNavegador({ hayClave: true, permiso }).usar) return conNavegador(`Firecrawl en pausa: ${permiso.motivo}`);
  let html: string;
  try {
    html = await fetchRawHtml(url, key);
  } catch (e) {
    return conNavegador(`Firecrawl falló: ${e instanceof Error ? e.message.slice(0, 80) : e}`);
  }
  registrarGasto({ quien: 'import-events', url, creditos: 1 });
  console.log(`plan B: ${url} respondió 403 y se leyó por Firecrawl`);
  return html;
}

/** robots.txt de un sitio, una vez por corrida (leerRobots en src/events/robots.ts). */
const robotsCache = new Map<string, LecturaRobots>();
async function exigirRobots(url: string): Promise<void> {
  const u = new URL(url);
  let lectura = robotsCache.get(u.origin);
  if (!lectura) {
    lectura = await leerRobots(
      () => fetch(`${u.origin}/robots.txt`, { headers: { 'User-Agent': USER_AGENT }, signal: AbortSignal.timeout(20_000) }),
      () => sleep(ESPERA_ROBOTS_MS),
    );
    robotsCache.set(u.origin, lectura);
  }
  if ('falla' in lectura) throw new Error(`robots.txt no se pudo leer (${lectura.falla})`);
  if (!robotsPermite(lectura.txt, `${u.pathname}${u.search}`)) throw new Error('robots.txt no deja leerla');
}

/** Pide una página de un sitio privado solo si su robots.txt lo deja, sin plan B. */
async function fetchPermitido(url: string): Promise<string> {
  await exigirRobots(url);
  return fetchHtml(url, { planB: false });
}

/** Pide una URL de un sitio privado solo si su robots.txt lo deja y devuelve el cuerpo en bytes (JSON, XML o .gz), sin plan B. */
async function pedirBytes(url: string, accept: string): Promise<Buffer> {
  await exigirRobots(url);
  const r = await fetch(url, { headers: { 'User-Agent': USER_AGENT, Accept: accept }, signal: AbortSignal.timeout(30_000) });
  if (!r.ok) throw new Error(`respondió ${r.status}`);
  return Buffer.from(await r.arrayBuffer());
}

/** Sitemap XML (o .xml.gz) de una boletería; con robots.txt. */
async function fetchSitemap(url: string): Promise<string> {
  const bytes = await pedirBytes(url, 'application/xml,text/xml');
  return (bytes[0] === 0x1f && bytes[1] === 0x8b ? gunzipSync(bytes) : bytes).toString('utf8');
}

/** Salas con datos propios (SALAS_ABIERTAS): The Events Calendar, .ics o JSON-LD de la cartelera; 3 s entre pedidos. */
async function readSalas(source: SourceEntry, now: Date): Promise<{ events: AgendaEvent[]; report: SourceReport }> {
  const today = todayInBuenosAires(now);
  const events: AgendaEvent[] = [];
  const informe: InformeSala = { totalInSource: 0, accepted: 0, rejected: [] };
  let falla: unknown = null;
  let leidas = 0;
  for (const sala of SALAS_ABIERTAS) {
    try {
      if (leidas++ > 0) await sleep(3000);
      const partes: Array<{ events: AgendaEvent[]; report: InformeSala }> = [];
      if (sala.formato === 'tribe') {
        let url = urlTribe(sala, today);
        for (let pagina = 0; pagina < 4 && url; pagina++) {
          if (pagina > 0) await sleep(3000);
          const r = importTribe(JSON.parse((await pedirBytes(url, 'application/json')).toString('utf8')), sala, today);
          partes.push(r);
          url = r.siguiente;
        }
      } else if (sala.formato === 'ics') {
        partes.push(importIcs((await pedirBytes(sala.url, 'text/calendar')).toString('utf8'), sala, today));
      } else {
        partes.push(importCartelera(await fetchPermitido(sala.url), sala, today));
      }
      // La hora de cada función, cuando solo está en el texto de su ficha (Bebop Club, 28/12/2026).
      if (sala.horaEnFicha) {
        for (const p of partes) {
          for (const [i, e] of p.events.entries()) {
            if (!sinHora(e) || !inWindow(e, today) || e.sourceUrl === sala.url) continue;
            await sleep(2000);
            try {
              p.events[i] = conHoraDeFicha(e, await fetchPermitido(e.sourceUrl), sala.nombre);
            } catch (error) {
              console.log(`::warning::${sala.nombre}: ${e.sourceUrl}: ${error instanceof Error ? error.message : String(error)}`);
            }
          }
        }
        const vistas = partes.flatMap((p) => p.events).filter((e) => inWindow(e, today));
        console.log(`${sala.nombre}: ${vistas.filter((e) => !sinHora(e)).length} de ${vistas.length} funciones con hora`);
      }
      for (const p of partes) {
        events.push(...p.events);
        informe.totalInSource += p.report.totalInSource;
        informe.accepted += p.report.accepted;
        informe.rejected.push(...p.report.rejected);
      }
    } catch (error) {
      falla ??= error;
      console.log(`::warning::${sala.nombre}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  if (informe.totalInSource === 0 && falla) throw falla;
  const vigentes = events.filter((e) => inWindow(e, today));
  return { events: vigentes, report: { id: source.id, name: source.name, ok: true, stale: false, total: informe.totalInSource, accepted: informe.accepted, inWindow: vigentes.length, rejected: informe.rejected.length } };
}

/** Venti: la API pública de la portada, página por página (10 s entre pedidos, su Crawl-delay). */
async function readVenti(source: SourceEntry, now: Date): Promise<{ events: AgendaEvent[]; report: SourceReport }> {
  const today = todayInBuenosAires(now);
  const events: AgendaEvent[] = [];
  let total = 0;
  let rejected = 0;
  let paginas = 1;
  for (let pagina = 1; pagina <= paginas; pagina++) {
    if (pagina > 1) await sleep(10_000);
    try {
      const r = importVenti(JSON.parse((await pedirBytes(`${VENTI_API}?page=${pagina}`, 'application/json')).toString('utf8')), today);
      if (pagina === 1) paginas = r.paginas;
      events.push(...r.events);
      total += r.report.totalInSource;
      rejected += r.report.rejected.length;
    } catch (error) {
      if (pagina === 1) throw error;
      console.log(`::warning::Venti página ${pagina}: ${error instanceof Error ? error.message : String(error)}`);
      break;
    }
  }
  const vigentes = events.filter((e) => inWindow(e, today));
  return { events: vigentes, report: { id: source.id, name: source.name, ok: true, stale: false, total, accepted: events.length, inWindow: vigentes.length, rejected } };
}

/**
 * Teatrina: salas (barrio y dirección), los cuatro índices de obras y la ficha de cada obra que hace falta (la hora de
 * cada función solo está ahí). 3 s entre índices y 2 s entre fichas; `--obras=N` cambia el tope de fichas.
 */
async function readTeatrina(source: SourceEntry, now: Date, leidas: FichasLeidas, existing: readonly AgendaEvent[]): Promise<{ events: AgendaEvent[]; report: SourceReport }> {
  const today = todayInBuenosAires(now);
  const salas = await fetchPermitido(TEATRINA_SALAS);
  const indices: Array<{ categoria: string; html: string }> = [];
  const fallas: string[] = [];
  for (const { url, categoria } of TEATRINA_INDICES) {
    await sleep(3000);
    try {
      indices.push({ categoria, html: await fetchPermitido(url) });
    } catch (error) {
      fallas.push(`${url}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  if (indices.length === 0) throw new Error(fallas[0]?.replace(/^.*: /, '') ?? 'sin índices');
  const { events, report } = importTeatrina(indices, salas, now);
  if (report.totalInSource === 0) throw new Error('cambió el formato de la página: no se encontró ninguna obra');
  for (const f of fallas) console.log(`::warning::Teatrina: ${f}`);
  const guardados = new Map(existing.map((e) => [e.id, e]));
  const listos = new Map<string, AgendaEvent>();
  for (const e of events) {
    const r = reusarFunciones(e, guardados.get(e.id), leidas, today);
    if (r) listos.set(e.id, r);
  }
  const tope = Number([...args].find((a) => a.startsWith('--obras='))?.slice(8)) || TOPE_OBRAS;
  const pedir = obrasAPedir(events.filter((e) => !listos.has(e.id) && inWindow(e, today)), leidas, today, tope);
  let seguidas = 0;
  for (const e of pedir) {
    await sleep(2000);
    try {
      const salaDeLaObra = report.salaDe.get(e.id)!;
      const html = await fetchPermitido(e.sourceUrl);
      const con = conCostos([conFunciones(e, funcionesDeObra(html, salaDeLaObra, today))], { [e.sourceUrl]: { costo: leerCosto(html, e.sourceUrl), leida: today } })[0]!;
      listos.set(e.id, con);
      leidas[e.sourceUrl] = { leida: today, resultado: sinHora(con) ? SIN_HORA_PUBLICADA : 'ok' };
      seguidas = 0;
    } catch (error) {
      console.log(`::warning::Teatrina: ${e.sourceUrl}: ${error instanceof Error ? error.message : String(error)}`);
      // Si el sitio deja de contestar no se insiste: lo que falta se lee mañana.
      if (++seguidas >= 5) break;
    }
  }
  // Una ficha que hoy no se pudo leer conserva la hora que ya tenía si sigue siendo la misma función.
  const todos = events.map((e) => listos.get(e.id) ?? (guardados.get(e.id)?.start === e.start ? guardados.get(e.id)! : e));
  console.log(`Teatrina: ${pedir.length} fichas pedidas, ${todos.filter((e) => !sinHora(e)).length} de ${todos.length} con hora`);
  const current = todos.filter((e) => inWindow(e, today));
  return {
    events: current,
    report: { id: source.id, name: source.name, ok: true, stale: false, total: report.totalInSource, accepted: report.accepted, inWindow: current.length, rejected: report.rejected.length },
  };
}

/** Agendas que se leen enteras (agendasPropias.ts): Hoy Milonga, Konex, Biblioteca Nacional y Entradas BA. */
async function readAgendaPropia(source: SourceEntry, now: Date): Promise<{ events: AgendaEvent[]; report: SourceReport }> {
  const today = todayInBuenosAires(now);
  const variasPaginas = async (urls: string[]): Promise<string[]> => {
    const paginas: string[] = [];
    for (const [i, url] of urls.entries()) {
      if (i > 0) await sleep(3000);
      paginas.push(await fetchPermitido(url));
    }
    return paginas;
  };
  let lectura: LecturaAgenda;
  if (source.id === 'hoy-milonga') lectura = importHoyMilonga(await fetchPermitido(HOY_MILONGA_URL), today);
  else if (source.id === 'konex') lectura = importKonex(await variasPaginas(paginasKonex(today)), today);
  else if (source.id === 'bn') {
    // Los días y horas de una muestra solo están en el texto de su ficha: se pide la de cada una que dura más de un día.
    const listas = await variasPaginas(paginasBn(today));
    const notas = new Map<string, string>();
    for (const e of importBibliotecaNacional(listas, today).events.filter((x) => x.start !== x.end)) {
      await sleep(2000);
      try {
        notas.set(e.sourceUrl, await fetchPermitido(e.sourceUrl));
      } catch (error) {
        console.log(`::warning::${source.name}: ${e.sourceUrl}: ${error instanceof Error ? error.message : String(error)}`);
      }
    }
    lectura = importBibliotecaNacional(listas, today, notas);
  }
  else if (source.id === 'linda') lectura = importLinda((await pedirBytes(LINDA_API, 'application/json')).toString('utf8'), today);
  else if (source.id === 'entradas-ba') {
    lectura = { events: [], report: { totalInSource: 0, accepted: 0, rejected: [] } };
    for (const url of fichasEntradasBa(await fetchSitemap(ENTRADAS_BA_SITEMAP)).slice(0, 80)) {
      await sleep(2000);
      try {
        const r = importEntradasBa(await fetchPermitido(url), url, today);
        lectura.events.push(...r.events);
        lectura.report.accepted += r.report.accepted;
        lectura.report.rejected.push(...r.report.rejected);
      } catch (error) {
        lectura.report.rejected.push({ title: url, reason: error instanceof Error ? error.message : String(error) });
      }
      lectura.report.totalInSource += 1;
    }
  } else throw new Error(`sin lector de agenda para ${source.id}`);
  if (lectura.report.totalInSource === 0) throw new Error('cambió el formato de la página: no se encontró ninguna actividad');
  const current = lectura.events.filter((e) => inWindow(e, today));
  return {
    events: current,
    report: { id: source.id, name: source.name, ok: true, stale: false, total: lectura.report.totalInSource, accepted: lectura.report.accepted, inWindow: current.length, rejected: lectura.report.rejected.length },
  };
}

/** Boletería: listados → fichas elegidas (tope por día) → solo hechos de lo que es en CABA. */
async function readBoleteria(source: SourceEntry, now: Date, leidas: FichasLeidas): Promise<{ events: AgendaEvent[]; report: SourceReport }> {
  const today = todayInBuenosAires(now);
  const b = BOLETERIAS[source.id as keyof typeof BOLETERIAS];
  if (!b) throw new Error(`sin configuración de boletería para ${source.id}`);
  const categoriaDe = new Map<string, string>();
  const caminos: string[] = [];
  let primeraFalla: unknown = null;
  for (const sitemap of b.sitemaps ?? []) {
    try {
      for (const c of linksDeSitemap(await fetchSitemap(sitemap), b)) if (!caminos.includes(c)) caminos.push(c);
    } catch (error) {
      primeraFalla ??= error;
      console.log(`::warning::${b.nombre}: ${sitemap}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  for (const [i, listado] of b.listados.entries()) {
    if (i > 0) await sleep(PAUSA_FICHAS_MS);
    try {
      for (const c of linksAFichas(await fetchPermitido(listado.url), b)) {
        if (!categoriaDe.has(c)) categoriaDe.set(c, listado.categoria);
        if (!caminos.includes(c)) caminos.push(c);
      }
    } catch (error) {
      primeraFalla ??= error;
      console.log(`::warning::${b.nombre}: ${listado.url}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  if (caminos.length === 0) throw primeraFalla ?? new Error('cambió el formato de la página: los listados no traen fichas');
  if (b.sitemaps) console.log(`${b.nombre}: ${caminos.length} fichas en el sitemap`);
  const events: AgendaEvent[] = [];
  let rejected = 0;
  for (const url of elegirFichas(caminos, b, leidas, today)) {
    await sleep(PAUSA_FICHAS_MS);
    try {
      const r = eventosDeFicha(await fetchPermitido(url), url, b, categoriaDe.get(new URL(url).pathname) ?? source.defaultCategory, today);
      const vigentes = r.events.filter((e) => inWindow(e, today));
      events.push(...vigentes);
      rejected += r.motivos.length;
      leidas[url] = { leida: today, resultado: vigentes.length > 0 ? 'ok' : (r.motivos[0] ?? FICHA_LEJANA) };
    } catch (error) {
      rejected += 1;
      leidas[url] = { leida: today, resultado: error instanceof Error ? error.message : String(error) };
    }
  }
  return {
    events,
    report: { id: source.id, name: source.name, ok: true, stale: false, total: caminos.length, accepted: events.length, inWindow: events.length, rejected },
  };
}

async function readSource(source: SourceEntry, now: Date, leidas: FichasLeidas, existing: readonly AgendaEvent[]): Promise<{ events: AgendaEvent[]; report: SourceReport }> {
  if (source.reader === 'teatrina') return readTeatrina(source, now, leidas, existing);
  if (source.reader === 'boleteria') return readBoleteria(source, now, leidas);
  if (source.reader === 'salas') return readSalas(source, now);
  if (source.reader === 'venti') return readVenti(source, now);
  if (source.reader === 'agenda-propia') return readAgendaPropia(source, now);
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

/**
 * Estado real de una URL. GET (con el cuerpo) para poder detectar dominios estacionados o a la venta (CUR-09).
 * Un dominio que no resuelve se reintenta una vez en la misma corrida: una falla de DNS puntual no cuenta.
 */
async function estadoUrl(url: string): Promise<ReturnType<typeof estadoDeRespuesta>> {
  const pedir = () => fetch(url, { method: 'GET', redirect: 'follow', headers: { 'User-Agent': USER_AGENT }, signal: AbortSignal.timeout(20_000) });
  for (let intento = 0; intento < 2; intento++) {
    try {
      const r = await pedir();
      if (r.status >= 200 && r.status < 400) {
        const cuerpo = (await r.text().catch(() => '')).slice(0, 30_000);
        return estadoDeRespuesta(esDominioEstacionado(cuerpo, r.url || url, url) ? 'estacionada' : r.status);
      }
      return estadoDeRespuesta(r.status);
    } catch (error) {
      const code = (error as { cause?: { code?: string } }).cause?.code;
      if (code === 'ENOTFOUND' || code === 'EAI_NONAME') {
        if (intento === 0) {
          await sleep(3000);
          continue;
        }
        return estadoDeRespuesta('sin-dominio');
      }
      return estadoDeRespuesta('error');
    }
  }
  return estadoDeRespuesta('error');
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
      const f = fallaDeFuente(estados.includes('caida') ? 'caida' : 'bloqueada', e.verified, today);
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

interface ResultadoCuraduria extends ResultadoGate {
  /** Planes sacados por fuente caída, guardados enteros para volver si la fuente revive (no se borra el dato). */
  fueraDeLinea: PlanFueraDeLinea[];
  /** Volvieron esta corrida: la fuente estaba activa otra vez. */
  volvieron: AgendaEvent[];
  /** Registro de fuentes con falla no definitiva, a guardar. */
  registro: RegistroFuentes;
  registroLeido: RegistroFuentes;
  /** Fuentes con falla no definitiva hoy: todavía no sacan nada. */
  enObservacion: Array<{ id: string; motivo: string }>;
}

async function gateCuraduria(today: string, publicados: AgendaEvent[], revisarTodo: boolean): Promise<ResultadoCuraduria> {
  const curadosArchivo: AgendaEvent[] = existsSync(curatedFile) ? JSON.parse(readFileSync(curatedFile, 'utf8')) : [];
  const registroLeido = registroDeArchivo(leerJson(fuentesDudosasFile));
  const fuera = fueraDeLineaDeArchivo(leerJson(fueraDeLineaFile));
  const ctx = { today, publicados, lugares: nombresDeLugares() };
  if (SIN_RED) {
    return { ...filtrarCurados(curadosArchivo, ctx, revisarTodo), fueraDeLinea: fuera, volvieron: [], registro: registroLeido, registroLeido, enObservacion: [] };
  }

  // Una sola pasada de red: las fuentes de la agenda en alcance y las de los planes que están fuera de línea (para que vuelvan si reviven).
  const enAlcanceUrls = curadosArchivo.filter((e) => revisarTodo || aplicaGate(e)).map((e) => e.sourceUrl);
  const estados = await estadosUrls([...enAlcanceUrls, ...fuera.map((p) => p.event.sourceUrl)]);
  const { registro, corridas } = registrarFuentes(registroLeido, estados, today);
  const { vuelven, siguenFuera } = volverDeFueraDeLinea(fuera, estados, today);
  const idsActuales = new Set(curadosArchivo.map((e) => e.id));
  const volvieron = vuelven.filter((e) => !idsActuales.has(e.id));
  const res = filtrarCurados([...curadosArchivo, ...volvieron], ctx, revisarTodo);

  // Validación 1: la fuente de cada plan sigue en pie.
  const caidos = new Map<string, Falla>();
  const avisos = [...res.avisos];
  const enObservacion: ResultadoCuraduria['enObservacion'] = [];
  for (const e of res.aprobados.filter((x) => revisarTodo || aplicaGate(x) || volvieron.includes(x))) {
    const f = fallaDeFuente(estados.get(e.sourceUrl) ?? 'bloqueada', e.fetchedAt, today, corridas.get(e.sourceUrl) ?? 1);
    if (f && esGrave(f)) caidos.set(e.id, f);
    else if (f) {
      avisos.push({ event: e, fallas: [f] });
      if (corridas.has(e.sourceUrl)) enObservacion.push({ id: e.id, motivo: f.motivo });
    }
  }
  const sacados = res.aprobados.filter((e) => caidos.has(e.id));
  return {
    aprobados: res.aprobados.filter((e) => !caidos.has(e.id)),
    descartados: [...res.descartados, ...sacados.map((e) => ({ event: e, fallas: [caidos.get(e.id)!] }))],
    avisos: avisos.filter((a) => !caidos.has(a.event.id)),
    fueraDeLinea: [...siguenFuera, ...sacados.map((e) => ({ event: e, motivo: caidos.get(e.id)!.motivo, desde: today }))],
    volvieron,
    registro,
    registroLeido,
    enObservacion,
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

/**
 * Lee el costo de los planes que no lo tienen (26/12/2026). Cada sitio a su ritmo (1,5 s entre páginas) y varios sitios a la
 * vez; uno que falla 5 veces seguidas se deja para mañana. `--costos=N` cambia el tope de páginas.
 */
async function leerCostos(events: readonly AgendaEvent[], costos: Costos, today: string): Promise<void> {
  const tope = Number([...args].find((a) => a.startsWith('--costos='))?.slice(9)) || 120;
  const porSitio = new Map<string, string[]>();
  for (const u of costosAPedir(events, costos, today, tope)) porSitio.set(new URL(u).hostname, [...(porSitio.get(new URL(u).hostname) ?? []), u]);
  let leidas = 0;
  let conDato = 0;
  const fallas: string[] = [];
  await Promise.all([...porSitio.values()].map(async (urls) => {
    let seguidas = 0;
    for (const url of urls) {
      try {
        const costo = leerCosto(await fetchPermitido(url), url);
        costos[url] = { costo, leida: today };
        leidas += 1;
        if (costo) conDato += 1;
        seguidas = 0;
      } catch (error) {
        fallas.push(`${new URL(url).hostname} (${error instanceof Error ? error.message : String(error)})`);
        if (++seguidas >= 5) return;
      }
      await sleep(1500);
    }
  }));
  console.log(`Costos: ${leidas} páginas leídas en ${porSitio.size} sitios, ${conDato} lo dicen${fallas.length ? `; no se pudo: ${[...new Set(fallas)].slice(0, 12).join(', ')}` : ''}`);
}

async function main(): Promise<void> {
  const now = new Date();
  const today = todayInBuenosAires(now);
  const revisarTodo = args.has('--revisar-todo');
  let existing: AgendaEvent[] = existsSync(eventsFile) ? JSON.parse(readFileSync(eventsFile, 'utf8')) : [];
  const incoming: AgendaEvent[] = [];
  const reports: SourceReport[] = [];
  const leidasArchivo = leerJson(leidasFile);
  const leidas: FichasLeidas =
    leidasArchivo && typeof leidasArchivo === 'object' && !Array.isArray(leidasArchivo) ? { ...(leidasArchivo as FichasLeidas) } : {};

  const idsLeidos = leerJson(retiradasFile);
  const idsConocidos: readonly unknown[] = Array.isArray(idsLeidos) ? idsLeidos : [];
  if (!SOLO_CURADURIA && !SIN_RED) {
    for (const [i, source] of ENABLED_SOURCES.filter((s) => !SOLO_FUENTES || SOLO_FUENTES.includes(s.id)).entries()) {
      if (i > 0) await sleep(10_000);
      try {
        const { events: enteros, report } = await readSource(source, now, leidas, existing);
        // LINDA repite mucho de lo que ya traen las otras fuentes y la curaduría: entra solo lo que falta.
        const curados = leerJson(curatedFile);
        const leidos = source.id === 'linda' ? soloLoQueFalta(enteros, existing, [...existing, ...incoming, ...(Array.isArray(curados) ? curados : [])]) : enteros;
        if (source.id === 'linda') console.log(`LINDA: ${enteros.length} vigentes, ${leidos.length} que no tenía otra fuente`);
        // Lo nuevo sale con dirección legible; lo guardado y lo que vuelve después de faltar conservan la suya (SA-06).
        const events = conIdsLegibles(leidos, existing, idsConocidos);
        incoming.push(...events);
        existing = sinBajas(existing, events, source.id, today);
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

  let events = SOLO_CURADURIA ? existing : mergeEvents(existing, incoming, today);
  // Fichas sin barrio (UX-15, 22/12/2026): se completa con la dirección oficial. Si el servicio no contesta, sigue sin barrio.
  const direccionesLeidas = leerJson(direccionesFile);
  let direcciones = (direccionesLeidas && typeof direccionesLeidas === 'object' ? direccionesLeidas : {}) as Direcciones;
  if (!SOLO_CURADURIA) {
    if (!SIN_RED) {
      direcciones = await averiguarBarrios(events, direcciones, async (url) => {
        const r = await fetch(url, { headers: { 'User-Agent': USER_AGENT }, signal: AbortSignal.timeout(20_000) });
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        await sleep(300);
        return r.json();
      });
    }
    events = completarBarrios(events, direcciones);
  }
  // Costo (26/12/2026): se lee en la página de cada plan que no lo trae y se completa en la agenda y en la curaduría.
  const costosLeidos = leerJson(costosFile);
  const costos: Costos = costosLeidos && typeof costosLeidos === 'object' ? { ...(costosLeidos as Costos) } : {};
  const curadosHoy = leerJson(curatedFile);
  const paraCosto = [...events, ...(Array.isArray(curadosHoy) ? (curadosHoy as AgendaEvent[]) : [])];
  if (!SOLO_CURADURIA && !SIN_RED) await leerCostos(paraCosto, costos, today);
  events = conCostos(events, costos);
  const invalid = events.flatMap((e) => validateEvent(e).map((err) => `${e.id}: ${err}`));
  if (invalid.length > 0) throw new Error(`Eventos inválidos, no se publica nada:\n${invalid.join('\n')}`);

  // Quality Gate de la curaduría (validaciones 1 a 6).
  const cur = await gateCuraduria(today, events, revisarTodo);
  const sinCosto = cur.aprobados;
  cur.aprobados = conCostos(sinCosto, costos);
  const costoNuevo = cur.aprobados.some((e, i) => e !== sinCosto[i]);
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
  // suma lo de ayer, suelta lo que pasó los 45 días y tiene tope de 40 (primero lo que trae gente). Lo que sigue vigente con el mismo id no entra.
  const terminadasLeidas = leerJson(terminadasFile);
  const terminadasNuevas = Array.isArray(terminadasLeidas) || terminadasLeidas === undefined
    ? archivoDeTerminadas(terminadasLeidas ?? [], [...existing, ...cur.descartados.map((d) => d.event)], today, [...events, ...cur.aprobados],
      traficoPorFicha(leerJson(join(root, 'content', 'analytics', 'latest.json')) ?? null))
    : null;
  // Todo lo que tuvo ficha (archivo de ayer, lo que salió hoy y la foto de ayer, que ve también lo borrado a mano).
  const retiradasLeidas = leerJson(retiradasFile);
  const retiradas = terminadasNuevas && (Array.isArray(retiradasLeidas) || retiradasLeidas === undefined)
    ? idsRetirados(
      retiradasLeidas ?? [],
      [
        ...((terminadasLeidas ?? []) as { id: string }[]).map((e) => e.id),
        ...[...existing, ...cur.descartados.map((d) => d.event)].map((e) => e.id),
        ...Object.keys(fichasDeArchivo(fichasLeidas)?.fichas ?? {}),
      ],
      [...events, ...cur.aprobados, ...terminadasNuevas],
    )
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
    if (retiradas && JSON.stringify(retiradas) !== JSON.stringify(retiradasLeidas ?? [])) {
      writeFileSync(retiradasFile, `${JSON.stringify(retiradas)}\n`);
    }
    const bitacora = existsSync(bitacoraFile) ? readFileSync(bitacoraFile, 'utf8') : '';
    const conRepetidos = bitacoraConRepetidos(bitacora, ocultas, today);
    if (conRepetidos !== bitacora) {
      mkdirSync(dirname(bitacoraFile), { recursive: true });
      writeFileSync(bitacoraFile, conRepetidos);
    }
    if (!SOLO_CURADURIA) {
      writeFileSync(eventsFile, `${JSON.stringify(events, null, 2)}\n`);
      // Con el archivo roto (null) no se pisa.
      if (direccionesLeidas !== null) writeFileSync(direccionesFile, `${JSON.stringify(Object.fromEntries(Object.entries(direcciones).sort(([a], [b]) => a.localeCompare(b))), null, 1)}\n`);
      // Con el anotador roto no se pisa: mañana se vuelve a intentar leerlo (leerJson ya avisó).
      if (leidasArchivo !== null && !SIN_RED) writeFileSync(leidasFile, `${JSON.stringify(podarLeidas(leidas, today), null, 2)}\n`);
      if (!SIN_RED) {
        const previas = leerJson(lecturaFuentesFile);
        const lecturas: Record<string, string> = previas && typeof previas === 'object' && !Array.isArray(previas) ? { ...(previas as Record<string, string>) } : {};
        for (const r of reports) if (r.ok) lecturas[r.name] = today;
        writeFileSync(lecturaFuentesFile, `${JSON.stringify(lecturas, null, 2)}\n`);
      }
      writeFileSync(reportFile, `${JSON.stringify({ fetchedAt: today, total: events.length, sources: reports }, null, 2)}\n`);
    }
    if (costosLeidos !== null && !SOLO_CURADURIA) writeFileSync(costosFile, `${JSON.stringify(podarCostos(costos, [...events, ...cur.aprobados]), null, 1)}\n`);
    if (cur.descartados.length > 0 || cur.volvieron.length > 0 || costoNuevo) writeFileSync(curatedFile, `${JSON.stringify(cur.aprobados, null, 2)}\n`);
    // Lo sacado por fuente caída no se borra: queda entero acá y vuelve solo si la fuente revive (CUR-09). Con el
    // archivo roto no se pisa (leerJson ya avisó): así no se pierde ningún plan.
    if (!SIN_RED && leerJson(fueraDeLineaFile) !== null && JSON.stringify(cur.fueraDeLinea) !== JSON.stringify(fueraDeLineaDeArchivo(leerJson(fueraDeLineaFile)))) {
      writeFileSync(fueraDeLineaFile, `${JSON.stringify(cur.fueraDeLinea, null, 2)}\n`);
    }
    if (!SIN_RED && leerJson(fuentesDudosasFile) !== null && JSON.stringify(cur.registro) !== JSON.stringify(cur.registroLeido)) {
      writeFileSync(fuentesDudosasFile, `${JSON.stringify(cur.registro, null, 2)}\n`);
    }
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
    `- Agenda curada: ${cur.aprobados.length} publicadas, ${cur.descartados.length} descartadas (${cur.fueraDeLinea.length} planes fuera de línea por fuente caída, guardados enteros; ${cur.volvieron.length} volvieron hoy).`,
    ...cur.enObservacion.map((o) => `  - en observación (todavía se ve): \`${o.id}\`: ${o.motivo}`),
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