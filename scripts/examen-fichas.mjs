// Examen semanal de exactitud (auditoría del 26/12/2026: de 30 fichas, 16 bien, 9 con error y 5 incompletas). Cada lunes
// toma 30 fichas al azar (22 de agenda, 5 lugares, 3 escapadas) y las compara contra su fuente. Solo da un veredicto
// cuando es seguro (datos estructurados schema.org de la propia fuente); ante la duda queda "a mano" y la completa el
// orquestador en la última columna. Sin dependencias: lo corre semanal.yml sin npm ci. El repo es público: nada de precios.
// Uso: node scripts/examen-fichas.mjs [--dry-run] [--fecha=AAAA-MM-DD] [--sin-red (no escribe)]
//   → content/producto/examen.md y examen.json. Otra corrida en la misma semana no sortea ni pide nada: suma lo anotado.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';
import { agendaConPagina, normalize, occursBetween } from '../src/events/importer.ts';
import { scheduleSegments, sinHora } from '../src/events/horario.ts';
import { findJsonLdEvents, localDate } from '../src/events/jsonld.ts';
import { leerRobots, robotsPermite } from '../src/events/robots.ts';
import { fechaBA, horaBA, sumarDiasBA } from '../src/lib/fechaBA.ts';

export const CUPOS = { agenda: 22, lugar: 5, escapada: 3 };
export const TOPE_POR_FUENTE = 6;
/** De las 22 de agenda, cuántas se sortean primero entre las que tienen función en los próximos 14 días. */
export const CUPO_PROXIMAS = 15;
export const META = 90;
const RESULTADOS = ['bien', 'error', 'incompleta', 'a mano'];
const USER_AGENT = 'HAGAMOS-bot/1.0 (+https://www.chehagamos.com; examen semanal de fichas)';
const SITIO = 'https://www.chehagamos.com';

// ---------- Sorteo ----------

/** Generador con semilla (mulberry32): misma fecha, mismo sorteo. */
export function azar(semilla) {
  let a = 2166136261;
  for (const c of String(semilla)) a = Math.imul(a ^ c.charCodeAt(0), 16777619);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Orden al azar que no depende del orden en que vienen los datos. */
export function mezclar(lista, rnd) {
  const out = [...lista].sort((a, b) => String(a.id).localeCompare(String(b.id)));
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rnd() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** 30 fichas: ninguna fuente de agenda pasa de 6 y primero se asegura lo de los próximos 14 días. */
export function elegir({ agenda, lugares = [], escapadas = [] }, fecha) {
  const rnd = azar(fecha);
  const hasta = sumarDiasBA(fecha, 13);
  const porFuente = new Map();
  const elegidas = [];
  const tomar = (lista, max) => {
    for (const e of lista) {
      if (elegidas.length >= max) return;
      const n = porFuente.get(e.sourceName) ?? 0;
      if (n >= TOPE_POR_FUENTE || elegidas.includes(e)) continue;
      porFuente.set(e.sourceName, n + 1);
      elegidas.push(e);
    }
  };
  const mezcla = mezclar(agenda, rnd);
  tomar(mezcla.filter((e) => occursBetween(e, fecha, hasta)), CUPO_PROXIMAS);
  tomar(mezcla, CUPOS.agenda);
  return [
    ...elegidas.map((e) => ({ tipo: 'agenda', id: e.id, fuente: e.sourceName, url: e.sourceUrl, ficha: e })),
    ...mezclar(lugares, rnd).slice(0, CUPOS.lugar).map((p) => ({ tipo: 'lugar', id: p.id, fuente: 'Lugares', url: p.url })),
    ...mezclar(escapadas, rnd).slice(0, CUPOS.escapada).map((p) => ({ tipo: 'escapada', id: p.id, fuente: 'Escapadas', url: p.url })),
  ];
}

// ---------- Comparación ----------

const VACIAS = new Set(['the', 'los', 'las', 'del', 'con', 'por', 'para', 'una', 'and', 'buenos', 'aires']);
const palabras = (t) => new Set(normalize(String(t ?? '')).split(/[^a-z0-9]+/).filter((p) => p.length > 2 && !VACIAS.has(p)));

/** Cuánto se parecen dos títulos (0 a 1), sin contar el nombre de la sala (lo comparten todas sus funciones). */
export function parecido(titulo, nombre, sala = '') {
  const deSala = palabras(sala);
  const limpiar = (t) => {
    const todas = palabras(t);
    const sinSala = [...todas].filter((p) => !deSala.has(p));
    return sinSala.length ? sinSala : [...todas];
  };
  const a = limpiar(titulo);
  const b = new Set(limpiar(nombre));
  return a.length && b.size ? a.filter((p) => b.has(p)).length / Math.min(a.length, b.size) : 0;
}

/** Fecha y hora de un startDate. Con zona rara se aceptan las dos lecturas (la escrita y la de Buenos Aires). */
function leerInicio(valor) {
  const s = String(valor ?? '').trim();
  const fecha = localDate(s);
  if (!fecha) return null;
  const m = /^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2})(.*)$/.exec(s);
  if (!m) return { fecha, fechas: [fecha], horas: [] };
  const horas = /[zZ]|[+-]\d{2}:?\d{2}$/.test(m[3]) ? [horaBA(new Date(s)), m[2]] : [m[2]];
  // Las 00:00 suelen ser "sin hora" en la fuente.
  return { fecha, fechas: [fecha, m[1]], horas: m[2] === '00:00' ? [] : [...new Set(horas)] };
}

const diaSemana = (d) => new Date(`${d}T12:00:00Z`).getUTCDay();

/** ¿La ficha tiene función algún día entre esas dos fechas? */
function fichaCubre(e, desde, hasta) {
  if (e.days) return e.days.some((d) => d >= desde && d <= hasta && !e.cierra?.includes(d));
  const fin = e.end < hasta ? e.end : hasta;
  for (let d = e.start > desde ? e.start : desde; d <= fin; d = sumarDiasBA(d, 1)) {
    if ((!e.weekdays || e.weekdays.includes(diaSemana(d))) && !e.cierra?.includes(d)) return true;
  }
  return false;
}

const corto = (d) => `${d.slice(8, 10)}/${d.slice(5, 7)}`;
const siNo = (v) => (v === true || /^true$/i.test(String(v)) ? true : v === false || /^false$/i.test(String(v)) ? false : null);
const fallo = (resultado, motivo) => ({ resultado, motivo });

/** Veredicto de una ficha de agenda contra el HTML de su fuente. */
export function comparar(e, html, hoy) {
  const nodos = findJsonLdEvents(html);
  if (!nodos.length) return fallo('a mano', 'la fuente responde pero no publica datos estructurados');
  const puntuados = nodos.map((n) => ({ n, p: parecido(e.title, n.name, e.venue) }));
  const mejor = Math.max(...puntuados.map((x) => x.p));
  if (mejor < 0.6) return fallo('a mano', 'los datos estructurados no nombran este plan');
  const funciones = puntuados
    .filter((x) => x.p === mejor)
    .map(({ n }) => {
      const inicio = leerInicio(n.startDate);
      return inicio && { ...inicio, hasta: localDate(n.endDate) ?? inicio.fecha, n };
    })
    .filter(Boolean);
  if (!funciones.length) return fallo('a mano', 'la fuente no da la fecha en sus datos estructurados');

  const coinciden = funciones.filter((f) => f.fechas.some((d) => fichaCubre(e, d, f.hasta > d ? f.hasta : d)));
  if (!coinciden.length) {
    const futuras = funciones.filter((f) => f.hasta >= hoy);
    if (!futuras.length) return fallo('a mano', 'la fuente solo trae fechas pasadas en sus datos estructurados');
    const dice = [...new Set(futuras.map((f) => corto(f.fecha)))].slice(0, 3).join(', ');
    return fallo('error', `fecha: la fuente dice ${dice} y la ficha ${corto(e.start)}${e.end === e.start ? '' : ` al ${corto(e.end)}`}`);
  }
  if (coinciden.every((f) => /cancelled/i.test(String(f.n.eventStatus ?? '')))) return fallo('error', 'la fuente lo da cancelado');
  const gratis = coinciden.map((f) => siNo(f.n.isAccessibleForFree));
  if (e.free === true && gratis.every((g) => g === false)) return fallo('error', 'la ficha dice gratis y la fuente dice que no');
  if (e.pago === true && gratis.every((g) => g === true)) return fallo('error', 'la ficha dice con entrada y la fuente dice gratis');

  // La hora solo se compara en funciones de un día: en una temporada, la del inicio no dice nada.
  const conHora = coinciden.filter((f) => f.horas.length && f.hasta <= sumarDiasBA(f.fecha, 1));
  if (!conHora.length) return fallo('bien', 'coincide la fecha (la fuente no da la hora)');
  if (sinHora(e)) return fallo('incompleta', `la fuente publica la hora (${conHora[0].horas[0]}) y la ficha no la tiene`);
  const tramos = scheduleSegments(e.schedule);
  let apertura = false;
  for (const f of conHora) {
    const delDia = tramos.filter((t) => !t.weekdays || f.fechas.some((d) => t.weekdays.includes(diaSemana(d))));
    for (const { info } of delDia) {
      const horas = info.kind === 'times' ? info.times : [info.from];
      if (f.horas.some((h) => horas.includes(h))) return fallo('bien', 'coinciden fecha y hora');
      if (info.kind === 'range') apertura = true;
    }
    if (!delDia.length) apertura = true;
  }
  if (apertura) return fallo('a mano', 'la ficha da un horario de apertura o de otros días: no se puede comparar solo');
  const deFicha = [...new Set(tramos.flatMap((t) => t.info.times ?? []))].slice(0, 4).join(', ');
  return fallo('error', `hora: la fuente dice ${conHora[0].horas[0]} (${corto(conHora[0].fecha)}) y la ficha ${deFicha}`);
}

/** Veredicto de una ficha según lo que contestó su fuente ({ status, html } o { falla }). */
export function veredicto(item, respuesta, hoy) {
  const { falla, status, html } = respuesta;
  if (item.tipo !== 'agenda') {
    const responde = !falla && status < 400;
    return fallo('a mano', responde ? 'la fuente responde: falta comparar los datos' : `la fuente no responde (${falla ?? status})`);
  }
  if (falla) return fallo('a mano', `no se pudo leer: ${falla}`);
  if (status === 404 || status === 410) return fallo('error', `la página de la fuente ya no existe (${status})`);
  if (status >= 400) return fallo('a mano', `la fuente respondió ${status} al robot`);
  return comparar(item.ficha, html, hoy);
}

// ---------- Red ----------

/** Un pedido por sitio cada 2 s (contando robots.txt); los sitios van en paralelo. */
export async function bajar(urls, { pedir = fetch, esperar = sleep } = {}) {
  const sitios = new Map();
  for (const url of new Set(urls)) {
    const origen = URL.canParse(url) ? new URL(url).origin : '';
    sitios.set(origen, [...(sitios.get(origen) ?? []), url]);
  }
  const out = new Map();
  const opciones = () => ({ headers: { 'User-Agent': USER_AGENT }, signal: AbortSignal.timeout(20_000) });
  await Promise.all(
    [...sitios].map(async ([origen, lista]) => {
      if (!/^https?:/.test(origen)) return lista.forEach((u) => out.set(u, { falla: 'link inválido' }));
      const robots = await leerRobots(() => pedir(`${origen}/robots.txt`, opciones()), () => esperar(2000));
      for (const url of lista) {
        const u = new URL(url);
        if ('falla' in robots) out.set(url, { falla: 'no se pudo leer el robots.txt' });
        else if (!robotsPermite(robots.txt, `${u.pathname}${u.search}`)) out.set(url, { falla: 'robots.txt no deja leerla' });
        else {
          await esperar(2000);
          try {
            const r = await pedir(url, opciones());
            out.set(url, { status: r.status, html: r.ok ? await r.text() : '' });
          } catch (error) {
            out.set(url, { falla: error?.name === 'TimeoutError' ? 'no contestó en 20 s' : 'sin respuesta' });
          }
        }
      }
    }),
  );
  return out;
}

// ---------- Salida ----------

/** Lo anotado en la última columna de la tabla: { id: 'error: decía 20 h' }. */
export function leerAMano(md) {
  const out = {};
  for (const linea of String(md ?? '').split(/\r?\n/)) {
    const celdas = linea.split('|').map((c) => c.trim());
    const id = /^\[`([^`]+)`\]/.exec(celdas[2] ?? '')?.[1];
    const nota = celdas[6];
    if (id && nota) out[id] = nota;
  }
  return out;
}

/** El resultado que vale: lo anotado a mano gana si empieza con bien, error o incompleta. */
export const final = (fila) => /^(bien|error|incompleta)\b/i.exec(fila.aMano ?? '')?.[1].toLowerCase() ?? fila.resultado;

export function contar(filas) {
  const total = Object.fromEntries(RESULTADOS.map((r) => [r, 0]));
  for (const f of filas) total[final(f)] += 1;
  return total;
}

/** Porcentaje bien sobre lo comprobado (lo "a mano" no cuenta); null si no hay nada comprobado. */
export function porcentaje(t) {
  const n = t.bien + t.error + t.incompleta;
  return n ? Math.round((t.bien / n) * 100) : null;
}

/** Lunes de esa fecha: identifica la semana. */
export const lunesDe = (fecha) => sumarDiasBA(fecha, -((diaSemana(fecha) + 6) % 7));

/** Suma la semana al historial (reemplaza la misma, máximo 26). */
export function sumarSemana(historial, examen) {
  const porFuente = {};
  for (const fuente of [...new Set(examen.filas.map((f) => f.fuente))].sort()) porFuente[fuente] = contar(examen.filas.filter((f) => f.fuente === fuente));
  const semana = { semana: lunesDe(examen.fecha), fecha: examen.fecha, total: contar(examen.filas), porFuente };
  return [semana, ...historial.filter((h) => h.semana !== semana.semana)].sort((a, b) => b.semana.localeCompare(a.semana)).slice(0, 26);
}

const resumen = (t) => {
  const n = t.bien + t.error + t.incompleta;
  const pct = porcentaje(t);
  return `${pct === null ? 'sin fichas comprobadas' : `${pct} % bien (${t.bien} de ${n} comprobadas)`} · ${t.error} con error · ${t.incompleta} incompletas · ${t['a mano']} a mano`;
};

const PAGINA = { agenda: 'agenda', lugar: 'lugares', escapada: 'escapadas' };
const celda = (s) => String(s ?? '').replace(/\|/g, '/').replace(/\s+/g, ' ');

export function examenMarkdown(examen, historial) {
  const repetidos = Object.entries(historial[0]?.porFuente ?? {})
    .filter(([fuente, t]) => fuente !== 'Lugares' && fuente !== 'Escapadas' && t.error + t.incompleta >= 2)
    .map(([fuente, t]) => `- **${celda(fuente)}**: ${t.error} con error y ${t.incompleta} incompletas. Si es la misma falla, se arregla el lector.`);
  return [
    '# Examen semanal de exactitud',
    '',
    `Lo arma \`scripts/examen-fichas.mjs\`. Meta: ${META} % bien.`,
    '',
    '## Historial',
    '',
    ...historial.slice(0, 12).map((h) => `- ${h.fecha}: ${resumen(h.total)}`),
    '',
    `## Examen del ${examen.fecha}`,
    '',
    resumen(contar(examen.filas)),
    '',
    ...(repetidos.length ? ['Fuentes con 2 o más fallas:', '', ...repetidos, ''] : []),
    'En «A mano» se empieza con `bien`, `error` o `incompleta` y, si hace falta, una nota. Se anota cómo estaba publicada la ficha, aunque ya esté corregida. Lo anotado gana sobre el robot; para actualizar los totales, correr el script de nuevo en la misma semana.',
    '',
    '| Tipo | Ficha | Fuente | Resultado | Motivo | A mano |',
    '|---|---|---|---|---|---|',
    ...examen.filas.map(
      (f) => `| ${f.tipo} | [\`${f.id}\`](${SITIO}/${PAGINA[f.tipo]}/${f.id}) | [${celda(f.fuente).replace(/[[\]]/g, '')}](${f.url.replace(/\|/g, '%7C').replace(/\)/g, '%29').replace(/ /g, '%20')}) | ${f.resultado} | ${celda(f.motivo)} | ${celda(f.aMano)} |`,
    ),
    '',
  ].join('\n');
}

/** Lo anotado a mano sobre las filas guardadas, sin perder lo ya anotado. */
export const conAMano = (examen, notas) => ({ ...examen, filas: examen.filas.map((f) => ({ ...f, aMano: notas[f.id] ?? f.aMano ?? '' })) });

const leerJson = (ruta) => (existsSync(ruta) ? JSON.parse(readFileSync(ruta, 'utf8')) : null);

async function datos(fecha) {
  const agenda = agendaConPagina(leerJson('content/events.json') ?? [], leerJson('content/curated-events.json') ?? [], fecha).eventos;
  // places.ts no se puede importar con Node solo: los ids salen del texto y la fuente, de details.ts.
  const { PLACE_DETAILS } = await import('../src/places/details.ts');
  const { ESCAPADAS } = await import('../src/escapadas/escapadas.ts');
  const ids = new Set([...readFileSync('src/places/places.ts', 'utf8').matchAll(/\bid: '([a-z0-9-]+)', name:/g)].map((m) => m[1]));
  return {
    agenda,
    lugares: [...ids].filter((id) => PLACE_DETAILS[id]?.source).map((id) => ({ id, url: PLACE_DETAILS[id].source })),
    escapadas: ESCAPADAS.map((e) => ({ id: e.slug, url: e.fuentes[0] })),
  };
}

async function main(args) {
  const sinRed = args.includes('--sin-red');
  const dry = sinRed || args.includes('--dry-run');
  const fecha = args.find((a) => a.startsWith('--fecha='))?.slice(8) || fechaBA();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) throw new Error('--fecha=AAAA-MM-DD');
  const md = 'content/producto/examen.md';
  const json = 'content/producto/examen.json';
  const guardado = leerJson(json) ?? { historial: [], ultimo: null };
  let historial = guardado.historial;
  let previo = guardado.ultimo;
  // Primero lo anotado a mano: cierra los totales del examen anterior antes de sortear otro.
  if (previo && existsSync(md)) {
    previo = conAMano(previo, leerAMano(readFileSync(md, 'utf8')));
    historial = sumarSemana(historial, previo);
  }
  let examen = previo && lunesDe(previo.fecha) === lunesDe(fecha) ? previo : null;
  if (!examen) {
    const elegidas = elegir(await datos(fecha), fecha);
    const respuestas = sinRed ? new Map() : await bajar(elegidas.map((i) => i.url));
    examen = {
      fecha,
      filas: elegidas.map((i) => ({
        tipo: i.tipo,
        id: i.id,
        fuente: i.fuente,
        url: i.url,
        ...(sinRed ? fallo('a mano', 'sin red: no se comparó') : veredicto(i, respuestas.get(i.url), fecha)),
        aMano: '',
      })),
    };
    historial = sumarSemana(historial, examen);
  }
  const texto = examenMarkdown(examen, historial);
  if (dry) console.log(texto);
  else {
    mkdirSync('content/producto', { recursive: true });
    writeFileSync(md, texto);
    writeFileSync(json, `${JSON.stringify({ historial, ultimo: examen }, null, 1)}\n`);
  }
  console.log(`examen ${examen.fecha}: ${resumen(contar(examen.filas))}${dry ? ' (no se escribió nada)' : ` → ${md}`}`);
}

if (process.argv[1]?.endsWith('examen-fichas.mjs')) await main(process.argv.slice(2));
