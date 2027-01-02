// Parte del orquestador (COO de Che, hagamos; dueño, 08/12/2026: "que todo sea un relojito y si falta algo me
// dice a mí"). Junta en una sola página si cada robot y agente cumplió, si las publicaciones de hoy salieron en las
// 5 redes, la puntualidad de la semana, si la cola de las próximas 24 h está lista, la salud de producción y los
// números (rebote, permanencia, Google, Bing, IAs, redes). Escribe content/orquestador/parte.md y parte.json. No
// arregla nada: eso lo hace el agente orquestador (.claude/agents/orquestador.md) despachando a cada responsable.
//
//   node scripts/orquestador.mjs [--sin-red] [--estricto]   → --estricto sale con error si algo está en rojo
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import {
  AMARILLO, ROJO, SENALES, VERDE, armarParte, evaluarAgenda, evaluarDatosAgenda, evaluarColaManana, evaluarEstadoMd, evaluarMediciones, evaluarVencimientos, cerrarMedicion, evaluarFuentesAgenda, evaluarPisoPlanes, estadoSaldoFirecrawl, peor, evaluarGuardian, evaluarPuntualidad, evaluarSenal, evaluarTikTok, evaluarTurnos, fechaBitacora, kpis, pedidosAlDueno,
} from './lib/orquestador.mjs';
import { ERRORES, evaluarPinterest } from './lib/pinterest-semaforo.mjs';
import { lineaIndexacion } from './lib/indexacion.mjs';
import { ARCHIVO as BARRIDO, estadoBarrido } from './lib/barrido.mjs';
import { lineaSeguidores } from './lib/seguidores.mjs';
import { archivosEnv, loadKey } from './firecrawl-scrape.mjs';
import { gastoPorQuien, lecturasDe, leerLibro } from './lib/firecrawl-gasto.mjs';
import { decidir, leerConfig, saldoFirecrawl } from './lib/firecrawl-presupuesto.mjs';
import { costoDe } from '../src/events/costo.ts';
import { sinHora } from '../src/events/horario.ts';
import { revisar } from './compromisos.mjs';
import { ROBOTS_RELOJ, corridaAMedir, evaluarAgendaPc, evaluarReloj, horarioDe, ultimaProgramada } from './lib/horarios.mjs';
import { faltantes, reservasFeriados, MIN_RESERVAS_FERIADO } from './social/cobertura.mjs';
import { DESDE_GRILLA_6, medir, resumir, sumarDias } from './social/puntualidad.mjs';
import { lineaFallos } from './social/turnos.mjs';
import { SLOT_STEM, slotsFor } from './social/validate.mjs';
import { evaluarRepo } from './experimentos.mjs';
import { fechaBA, horaBA } from '../src/lib/fechaBA.ts';

// Cerrar una medición: node scripts/orquestador.mjs --cerrar <id> "<resultado>"  (con cadaDias, la fecha avanza)
{
  const i = process.argv.indexOf('--cerrar');
  if (i > 0) {
    const f = 'content/orquestador/mediciones.json';
    const j = JSON.parse(readFileSync(f, 'utf8'));
    const k = j.mediciones.findIndex((m) => m.id === process.argv[i + 1]);
    if (k < 0) throw new Error(`No hay una medición con id ${process.argv[i + 1]}`);
    j.mediciones[k] = cerrarMedicion(j.mediciones[k], process.argv[i + 2] ?? '');
    writeFileSync(f, `${JSON.stringify(j, null, 2)}\n`);
    console.log(`Medición ${j.mediciones[k].id} cerrada${j.mediciones[k].cadaDias ? `; próxima ${j.mediciones[k].fecha}` : ''}.`);
    process.exit(0);
  }
}

const SITE = 'https://www.chehagamos.com';
const SIN_RED = process.argv.includes('--sin-red');
const now = Date.now();
const hoy = fechaBA(now);
const hora = horaBA(now);
const avisos = [];

const leerJson = (f) => {
  try {
    return JSON.parse(readFileSync(f, 'utf8'));
  } catch {
    return null;
  }
};
const leerTexto = (f) => (existsSync(f) ? readFileSync(f, 'utf8') : '');
const git = (...args) => execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();

try {
  if (git('rev-parse', '--is-shallow-repository') === 'true')
    avisos.push(`${AMARILLO} El repo es una copia corta (shallow): las edades pueden salir falsas. Corré \`git fetch --unshallow\` y repetí.`);
} catch {
  avisos.push(`${AMARILLO} Sin git: no se pudo medir cuándo corrió cada agente.`);
}

/** Horas desde el último commit que tocó alguna de las rutas (null si nunca). */
function edadHoras(rutas) {
  if (!rutas.length) return null;
  try {
    const ts = Number(git('log', '-1', '--format=%ct', '--', ...rutas));
    return ts ? (now - ts * 1000) / 3600e3 : null;
  } catch {
    return null;
  }
}

// 1) Robots y agentes
const edadDe = (s) => {
  if (!s.todas) return edadHoras(s.rutas);
  const edades = s.rutas.map((r) => edadHoras([r]));
  return edades.some((e) => e == null) ? null : Math.max(...edades);
};
const manana = fechaBA(now + 864e5);
const archivosManana = (() => {
  try {
    return readdirSync('content/social/cola').filter((f) => f.startsWith(manana)).length;
  } catch {
    return 0;
  }
})();
const senales = SENALES.map((s) =>
  evaluarColaManana(
    evaluarSenal(s, { edadHoras: edadDe(s), fechaBit: s.bitacora ? fechaBitacora(leerTexto(s.bitacora)) : null, hoy }),
    { archivosManana, hora: Number(hora.slice(0, 2)), manana },
  ),
);

// 1b) Puntualidad de los robots de Actions: el cron (del propio flujo) contra la hora de su último commit en main.
const relojes = ROBOTS_RELOJ.map((r) => {
  try {
    const prog = ultimaProgramada(now, horarioDe(r, (f) => leerTexto(`.github/workflows/${f}`)));
    const ts = git('log', '-20', `--author=${r.autor}`, '--format=%ct').split(/\s+/).map((t) => Number(t) * 1000);
    // Cuándo se tocó por última vez una línea `cron:` del flujo (para no medir una corrida vieja contra el cron nuevo).
    const cambio = git('log', '-1', '-G', 'cron:', '--format=%ct', '--', `.github/workflows/${r.flujo}`).trim();
    return evaluarReloj(r, { ahoraMs: now, programadaMs: prog, corridaMs: corridaAMedir(ts, prog), cronCambioMs: cambio ? Number(cambio) * 1000 : null });
  } catch (e) {
    return { id: r.id, nombre: r.nombre, estado: AMARILLO, atrasoMin: null, nota: `no se pudo medir (${e.message.slice(0, 80)})` };
  }
});

// 1b bis) Pistas de redes: que haya leído cuentas, no solo que haya corrido (28/12/2026: falló cuatro noches en silencio).
const meta = leerJson('content/curaduria/pistas-estado.json')?.meta;
if (meta?.ultimo) {
  const leyo = meta.leidas ?? (meta.resultado === 'ok' ? 1 : 0);
  const poco = meta.de && leyo < meta.de / 2;
  relojes.push({
    id: 'pistas-lectura', nombre: 'Pistas de Instagram: lectura real', estado: !leyo ? ROJO : poco ? AMARILLO : VERDE, atrasoMin: null,
    nota: leyo ? `${meta.de ? `leyó ${leyo} de ${meta.de} cuentas` : 'leyó'} (${meta.ultimo})` : `no leyó ninguna (${meta.ultimo}): ${String(meta.resultado).slice(0, 110)}`,
  });
}

const igApi = leerJson('content/social/datos/instagram-manual.json');
const igVieja = !igApi?.apiAt || now - Date.parse(igApi.apiAt) > 8 * 864e5;
relojes.push({
  id: 'instagram-metricas', nombre: 'Métricas de @chehagamos.ba', estado: igApi?.apiError ? ROJO : igVieja ? AMARILLO : VERDE, atrasoMin: null,
  nota: igApi?.apiError ?? (igVieja ? 'sin lectura por la API en más de 8 días (¿están IG_TOKEN e IG_USER_ID de la cuenta nueva?)' : `${Object.keys(igApi.piezas ?? {}).length} piezas; ${igApi.sinPieza?.length ?? 0} reels sin reconocer`),
});

// 1c) Agenda desde la PC del dueño (tarea de Windows, sin cron de Actions): por su último commit.
try {
  const ultima = git('log', '-1', '-E', '--grep=^Agenda desde la PC: [0-9]+ de fuentes', '--format=%ct').trim();
  const copiaCorta = git('rev-parse', '--is-shallow-repository').trim() === 'true';
  relojes.push(evaluarAgendaPc({ ahoraMs: now, ultimaMs: ultima ? Number(ultima) * 1000 : null, copiaCorta }));
} catch (e) {
  relojes.push({ id: 'agenda-pc', nombre: 'Agenda desde la PC (Teatrina)', estado: AMARILLO, atrasoMin: null, nota: `no se pudo medir (${e.message.slice(0, 80)})` });
}

// 1d) Lo prometido al dueño (28/12/2026): que el reporte diario y los de los lunes hayan salido de verdad, no solo el robot.
if (hora >= '09:00') {
  for (const c of await revisar(hoy)) {
    relojes.push({ id: `prometido-${c.nombre}`, nombre: `Prometido: ${c.nombre}`, estado: { salió: VERDE, falta: ROJO }[c.estado] ?? AMARILLO, atrasoMin: null, nota: c.detalle });
  }
}

// 2) Redes: lo que ya tenía que salir hoy y la cola de las próximas 24 h
const turnosHoy = slotsFor(hoy).map((h) => ({ fecha: hoy, hora: h, stem: `${hoy}${SLOT_STEM[h] ?? ''}` }));
const leerPublicado = (stem) => leerJson(`content/social/publicado/${stem}.json`);
const turnos = evaluarTurnos(turnosHoy, leerPublicado, hora);
// Cierre del día anterior (auditoría RED-21): hasta las 08:00 también se evalúan los turnos de ayer, que después de
// medianoche quedaban sin revisar.
if (hora < '08:00') {
  const ayer = sumarDias(hoy, -1);
  const turnosAyer = slotsFor(ayer).map((h) => ({ fecha: ayer, hora: h, stem: `${ayer}${SLOT_STEM[h] ?? ''}` }));
  const cierre = evaluarTurnos(turnosAyer, leerPublicado, '23:59');
  turnos.vencidos += cierre.vencidos;
  turnos.problemas.push(...cierre.problemas.map((x) => ({ ...x, falta: `${x.falta} (ayer ${x.fecha.slice(8, 10)}/${x.fecha.slice(5, 7)})` })));
  if (cierre.estado === ROJO || (cierre.estado === AMARILLO && turnos.estado === VERDE)) turnos.estado = cierre.estado;
}
// La semana completa anterior (sin hoy), desde que rige la grilla de 6 turnos: en hora por red y la misma pieza dos
// veces a la vista (auditoría RED-01 y RED-02, 10/12/2026). El detalle, con node scripts/social/puntualidad.mjs.
let puntualidad = null;
{
  const desde = [sumarDias(hoy, -7), DESDE_GRILLA_6].sort().at(-1);
  const hasta = sumarDias(hoy, -1);
  if (desde <= hasta) {
    try {
      const m = medir(desde, hasta, { ahora: now });
      puntualidad = evaluarPuntualidad(resumir(m.filas).porRed, m.perdidos, { desde, hasta });
    } catch (e) {
      puntualidad = { estado: AMARILLO, nota: `no se pudo medir (${e.message.slice(0, 120)})` };
    }
  }
}
// TikTok contado de verdad (dueño, 13/12/2026, CTR-02): lo que el robot dejó en la bandeja contra los videos que la
// cuenta muestra publicados (content/social/datos/tiktok.json). Los últimos 4 días de envíos.
let tiktok = null;
try {
  const enviados = [];
  for (let d = -4; d <= 0; d++) {
    const dia = sumarDias(hoy, d);
    for (const h of slotsFor(dia)) {
      const stem = `${dia}${SLOT_STEM[h] ?? ''}`;
      const t = leerPublicado(stem)?.tiktok;
      const atMs = Date.parse(t?.at ?? '');
      if (t && !t.error && t.mode === 'bandeja' && Number.isFinite(atMs)) enviados.push({ stem, atMs });
    }
  }
  tiktok = evaluarTikTok(enviados, leerJson('content/social/datos/tiktok.json'));
} catch (e) {
  tiktok = { estado: AMARILLO, nota: `no se pudo medir (${e.message.slice(0, 120)})` };
}
const leerCola = (stem) => leerJson(`content/social/cola/${stem}.json`);
let cobertura;
let feriados = [];
try {
  const falta = faltantes(now, { leer: leerCola });
  cobertura = falta.length
    ? { estado: falta.some((f) => Date.parse(`${f.fecha}T${f.hora}:00-03:00`) - now < 6 * 3600e3) ? ROJO : AMARILLO, nota: `faltan ${falta.length}: ${falta.map((f) => `${f.fecha} ${f.hora} (${f.problema})`).join('; ')}` }
    : { estado: VERDE, nota: 'todos los turnos tienen pieza y validan.' };
  feriados = reservasFeriados(now)
    .filter((x) => x.fecha > hoy && x.sirven.length < MIN_RESERVAS_FERIADO)
    .map((x) => `${AMARILLO} feriado ${x.fecha} (${x.nombre}): ${x.sirven.length} reservas validan, hacen falta ${MIN_RESERVAS_FERIADO}`);
  if (feriados.length) cobertura.estado = cobertura.estado === VERDE ? AMARILLO : cobertura.estado;
} catch (e) {
  cobertura = { estado: ROJO, nota: `no se pudo revisar la cola (${e.message.slice(0, 120)})` };
}
// Piezas que todavía no salieron y apuntan a una actividad que ya no está en la agenda (el Quality Gate saca lo
// terminado a diario): llevarían a una página que no existe. Desde el 09/12/2026 (auditoría RED-17) ya no frenan el
// check del repo: validate.mjs las frena y reemplazo.mjs las cambia por una reserva en su turno. Igual conviene
// reescribirlas antes: la reserva es genérica.
{
  const ids = new Set(
    ['content/events.json', 'content/curated-events.json'].flatMap((f) => {
      const j = leerJson(f);
      return (Array.isArray(j) ? j : (j?.events ?? [])).map((e) => e.id);
    }),
  );
  const huerfanas = [];
  for (const f of existsSync('content/social/cola') ? readdirSync('content/social/cola') : []) {
    if (!f.endsWith('.json') || f.slice(0, 10) < hoy || existsSync(`content/social/publicado/${f}`)) continue;
    const p = leerJson(`content/social/cola/${f}`);
    const malas = (p?.sources ?? []).filter((s) => /^content\/(curated-)?events\.json#/.test(s) && !ids.has(s.split('#')[1]));
    if (malas.length) huerfanas.push(`cola/${f} → ${malas.map((s) => s.split('#')[1]).join(', ')}`);
  }
  if (huerfanas.length) {
    cobertura.estado = ROJO;
    cobertura.nota += ` Piezas que apuntan a actividades que ya no están en la agenda (cambiarlas): ${huerfanas.join('; ')}.`;
  }
}

// 3) Producción
let produccion = { estado: VERDE, nota: 'sin revisar (--sin-red)' };
let piso = null;
if (!SIN_RED) {
  const rutas = ['/', '/agenda', '/escapadas', '/blog', '/sitemap.xml', '/llms.txt'];
  const malas = [];
  let lenta = 0;
  for (const r of rutas) {
    const t0 = Date.now();
    try {
      const res = await fetch(`${SITE}${r}`, { redirect: 'follow', signal: AbortSignal.timeout(15000), headers: { 'user-agent': 'chehagamos-orquestador' } });
      if (!res.ok) malas.push(`${r} → ${res.status}`);
      else if (r === '/') piso = evaluarPisoPlanes(await res.text());
      lenta = Math.max(lenta, Date.now() - t0);
    } catch (e) {
      malas.push(`${r} → ${e.name === 'TimeoutError' ? 'no respondió en 15 s' : e.message}`);
    }
  }
  produccion = malas.length
    ? { estado: ROJO, nota: `www.chehagamos.com con problemas: ${malas.join(', ')}` }
    : { estado: lenta > 3000 ? AMARILLO : VERDE, nota: `www.chehagamos.com responde (${rutas.length} páginas clave, la más lenta ${lenta} ms)` };
  // Piso de 1000 planes (dueño, 14/12/2026): el contador de la portada publicada.
  if (piso) {
    produccion.estado = peor(produccion.estado, piso.estado);
    produccion.nota += ` · ${piso.nota}`;
  }
}
const guardian = evaluarGuardian(leerJson('content/guardian/latest.json'));
const agenda = evaluarAgenda(
  ['content/events.json', 'content/curated-events.json'].flatMap((f) => {
    const j = leerJson(f);
    return Array.isArray(j) ? j : (j?.events ?? []);
  }),
  hoy,
  existsSync('content/agenda/bitacora.md') ? leerTexto('content/agenda/bitacora.md') : '',
);
{
  const datos = evaluarDatosAgenda(
    ['content/events.json', 'content/curated-events.json'].flatMap((f) => {
      const j = leerJson(f);
      return Array.isArray(j) ? j : [];
    }),
    hoy,
    { sinHora, costoDe },
  );
  if (datos.nota) {
    agenda.estado = peor(agenda.estado, datos.estado);
    agenda.nota += ` · ${datos.nota}`;
  }
}
{
  const ev = leerJson('content/events.json');
  const fuentes = evaluarFuentesAgenda(Array.isArray(ev) ? ev : [], hoy, leerJson('content/curaduria/lectura-fuentes.json') ?? {}, (leerJson('content/fuentes-curaduria.json')?.fuentes ?? []).filter((f) => f.estado === 'bloquea').map((f) => f.nombre));
  if (fuentes.nota) {
    agenda.estado = peor(agenda.estado, fuentes.estado);
    agenda.nota += ` · ${fuentes.nota}`;
  }
}
// Barrido de ticketeras y salas del curador (29/12/2026): si hoy no lo hizo, el orquestador lo despacha.
{
  const b = estadoBarrido(leerJson(BARRIDO), hoy);
  if (b.nota) {
    agenda.estado = peor(agenda.estado, b.estado);
    agenda.nota += ` · ${b.nota}`;
  }
}

// Créditos de Firecrawl (dueño, 14/12/2026): saldo contra el ritmo parejo del período (la consulta no gasta).
if (!SIN_RED) {
  const key = loadKey(process.env, archivosEnv());
  const saldo = key ? await saldoFirecrawl(key) : null;
  if (saldo) {
    const p = decidir(saldo, leerConfig());
    agenda.nota += ` · Firecrawl: quedan ${saldo.restante} de ${saldo.plan} hasta el ${saldo.fin.slice(8, 10)}/${saldo.fin.slice(5, 7)} (${p.porDia} por día)${p.ok ? '' : ', curadores en pausa por ritmo'}`;
    const porQuien = gastoPorQuien(leerLibro(), saldo.inicio);
    agenda.nota += ` · gasto del período por quién: ${porQuien.length ? porQuien.map((g) => `${g.quien} ${g.creditos}`).join(', ') : 'sin registros todavía'} · lecturas gratis por el navegador propio: ${lecturasDe(leerLibro(), 'navegador', saldo.inicio)}`;
    agenda.estado = peor(agenda.estado, estadoSaldoFirecrawl(saldo.restante, p.ok, lecturasDe(leerLibro(), 'navegador', saldo.inicio)));
  }
}

// 4) Números: latest.json contra el de hace 7 días (o el más cercano anterior)
const latest = leerJson('content/analytics/latest.json');
let antes = null;
if (existsSync('content/analytics/history')) {
  const objetivo = new Date(Date.parse(`${hoy}T12:00:00Z`) - 7 * 864e5).toISOString().slice(0, 10);
  const previo = readdirSync('content/analytics/history').filter((f) => f.endsWith('.json') && f.slice(0, 10) <= objetivo).sort().at(-1);
  if (previo) antes = leerJson(`content/analytics/history/${previo}`);
}
const kpi = kpis(latest, antes);

// 5) Lo que los agentes dejaron para el dueño
const pedidos = pedidosAlDueno(
  Object.fromEntries(
    [...SENALES.map((s) => s.bitacora).filter(Boolean), 'content/social/equipo/pizarron.md', 'content/social/datos/informe.md']
      .filter(existsSync)
      .map((f) => [f, leerTexto(f)]),
  ),
);

// 6) Experimentos: cuántos hay para leer esta semana y cuántos no tienen dato (content/experimentos.json, LOOP-05)
let experimentos = null;
try {
  experimentos = evaluarRepo({ hoy }).linea;
} catch (e) {
  experimentos = `no se pudo evaluar el registro (${e.message.slice(0, 100)})`;
}

let fallosRedes = null;
try {
  fallosRedes = lineaFallos({ hoy, ayer: sumarDias(hoy, -1) });
} catch (e) {
  fallosRedes = { estado: AMARILLO, nota: `no se pudo leer (${e.message.slice(0, 100)})` };
}
let pinterest = null;
try {
  const leerLista = (f) => (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : []);
  pinterest = evaluarPinterest({ historial: leerLista('content/social/pinterest-historial.json'), errores: leerLista(ERRORES), nowMs: now });
} catch (e) {
  pinterest = { estado: AMARILLO, nota: `no se pudo medir (${e.message.slice(0, 100)})` };
}
let seguidores = null;
try {
  seguidores = lineaSeguidores(leerJson('content/social/datos/seguidores.json'), hoy);
} catch {
  seguidores = null;
}
const mediciones = evaluarMediciones(leerJson('content/orquestador/mediciones.json'), hoy);
const vencimientos = evaluarVencimientos(leerJson('content/orquestador/vencimientos.json'), hoy);
const estadoMd = evaluarEstadoMd(leerTexto('ESTADO.md'));
// Páginas clave que dejaron de aparecer en Google (SA-02, 22/12/2026)
const indexacion = lineaIndexacion(leerJson('content/analytics/indexacion.json'), hoy);
const { general, md } = armarParte({ indexacion, mediciones, vencimientos, estadoMd, pinterest, seguidores, fallosRedes, minutos: leerJson('content/orquestador/minutos.json'), experimentos, fecha: hoy, hora, senales, turnos, cobertura, feriados, guardian, kpi, produccion, pedidos, avisos, agenda, puntualidad, tiktok, relojes });
mkdirSync('content/orquestador', { recursive: true });
writeFileSync('content/orquestador/parte.md', md);
writeFileSync(
  'content/orquestador/parte.json',
  `${JSON.stringify({ generadoEn: new Date(now).toISOString(), fecha: hoy, hora, general, senales, turnos, puntualidad, cobertura, feriados, guardian, produccion, kpi, agenda, pedidos, avisos, relojes, fallosRedes, pinterest, mediciones, vencimientos, estadoMd, indexacion }, null, 2)}\n`,
);
const rojos = senales.filter((s) => s.estado === ROJO).length + [turnos, puntualidad, cobertura, guardian, kpi, produccion, agenda, pinterest, mediciones, vencimientos, indexacion].filter((x) => x?.estado === ROJO).length + relojes.filter((r) => r.estado === ROJO).length;
console.log(`Parte ${hoy} ${hora}: ${general} (${rojos} en rojo) → content/orquestador/parte.md`);
if (rojos && process.argv.includes('--estricto')) process.exit(1);
