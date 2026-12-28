// Loop de aprendizaje estadístico de redes (dueño, 06/12/2026). Junta cada publicación de la cola con sus números
// (content/social/datos/*.json, los baja redes.yml) y con las visitas del sitio (content/analytics/latest.json), calcula un
// índice de impacto real y deja content/social/datos/LEARNINGS.md (máximo 80 líneas): qué formatos, ganchos, barrios,
// duraciones y horarios funcionan mejor y peor. El guionista (rutina de las 06:00, skill chehagamos-creative-director)
// lo lee ANTES de escribir cada pieza; también lo corre el resumen semanal (scripts/semanal.mjs).
//
// Índice de impacto = Guardados ×3 + Compartidos ×4 + Comentarios ×2 + Retención ×10
//   (retención = tiempo medio visto / duración del video, de 0 a 1, cuando la red lo da; si no, 0 y se avisa).
// Los likes y las vistas no suman al índice: se muestran aparte (índice cada 1.000 vistas) para comparar piezas.
//
//   node scripts/social/analyze-learnings.mjs [--hoy AAAA-MM-DD]
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { REGISTRO, guardarRegistro, leerRegistro } from './formatos-editoriales.mjs';
import { MIN_PIEZAS_CON_DATOS, REGISTRO_VOZ, actualizarRegistroVoz, conDatosReales, guardarRegistroVoz, leerRegistroVoz } from './voz-evolutiva.mjs';
import { matchTikTok } from './tablero.mjs';
import { matchByTime } from './postmortem.mjs';
import { actualizarHistorial, publicaciones } from './historial.mjs';
import { buscarInstagram } from './instagram-manual.mjs';
import { medirPorPieza, renglones } from './por-pieza.mjs';
import { fechaBA } from '../../src/lib/fechaBA.ts';
import { aprenderSeguidores } from './aprender-seguidores.mjs';
import { topPorIndice } from '../lib/pesos-por-red.mjs';
import { actualizarPlan } from './plan-dia.mjs';
import { franjaDe } from '../lib/pesos-seguidores.mjs';

export const SALIDA = 'content/social/datos/LEARNINGS.md';
export const PESOS = { guardados: 3, compartidos: 4, comentarios: 2, retencion: 10 };
export const MAX_LINEAS = 80;
// Los pesos aprenden a las 24 h (21/12/2026): medido en el historial, a esa altura una pieza ya tiene el 99 % del alcance de
// Instagram que va a tener a las 48 h (114 reels), el 97 % de las vistas de TikTok (107) y el 95 % de las de YouTube (110).
export const HORAS_LECTURA = 24;
const COLA = 'content/social/cola';
const PUB = 'content/social/publicado';
const DATOS = 'content/social/datos';
const QUEUE = /^(\d{4}-\d{2}-\d{2})(-[2-9])?\.json$/;

const leer = (f, d) => (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : d);
const n = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);

/** Tipo de gancho según la primera línea: la palanca psicológica que usó. */
export function tipoDeGancho(t = '') {
  const s = t.trim().toLowerCase();
  if (!s) return 'sin gancho';
  if (/^pov\b/.test(s)) return 'pov';
  if (/\bsi (vas|llegás|salís)\b|\bevit|\bno vayas|\bperdiste|\bantes de que|\bfila\b|\blleno\b|\bsaturad/.test(s)) return 'aversión a la pérdida';
  if (/\bvs\.?\b|\bo\b.*\?|\bmismo\b.*\bdos\b|\bcontra\b/.test(s)) return 'contraste';
  if (/\bno es\b|\bnadie\b|\bcasi nadie\b|\bque no\b|\bel secreto\b|\bpor qué\b|\?$/.test(s)) return 'brecha de curiosidad';
  if (/^\d/.test(s)) return 'número / lista';
  return 'afirmación';
}

export function franjaDuracion(seg) {
  if (!seg) return 'sin dato';
  if (seg < 15) return 'menos de 15 s';
  if (seg < 25) return '15 a 25 s';
  if (seg < 40) return '25 a 40 s';
  return '40 s o más';
}

const formatoDe = (p) => p.formatoEditorial ?? p.formatoCreativo ?? `render: ${p.remotion ? `remotion-${p.remotion.plantilla ?? 'lista'}` : (p.formato ?? 'placas')}`;
const barrioDe = (p) => p.barrio ?? p.remotion?.paradas?.[0]?.barrio ?? '(sin barrio)';
export const ganchoDe = (p) => p.slides?.find((s) => s.kind === 'cover')?.title ?? (p.remotion?.gancho?.lineas ?? []).join(' ') ?? '';
/** Retención (0 a 1) de una red, si da el tiempo medio visto. */
function retencionDe(fuentes, seg) {
  for (const f of fuentes) {
    if (!f) continue;
    const pct = f.averageViewPercentage ?? f.average_view_percentage;
    if (pct != null) return Math.min(1, n(pct) / 100);
    const medio = f.ig_reels_avg_watch_time ?? f.avg_watch_time ?? f.average_time_watched ?? f.averageViewDuration;
    if (medio != null && seg) return Math.min(1, (n(medio) > 1000 ? n(medio) / 1000 : n(medio)) / seg);
  }
  return null;
}

/**
 * El TikTok de una pieza. Con toda la historia hay títulos repetidos («3 planes gratis…»): se busca solo entre los videos
 * de los 4 días siguientes al turno (el dueño los publica desde la bandeja, a veces horas después) y gana el más cercano.
 */
export function buscarTikTok(post, videos) {
  const at = Date.parse(`${post.date}T${post.publishAt ?? '12:00'}:00-03:00`) / 1000;
  const lejos = (v) => Math.abs(n(v.create_time) - at);
  const cerca = videos.filter((v) => !v.create_time || (n(v.create_time) >= at - 3 * 3600 && n(v.create_time) <= at + 96 * 3600)).sort((a, b) => lejos(a) - lejos(b));
  return matchTikTok(post, cerca) ?? matchByTime(post, cerca);
}

/** Una observación por publicación con 48 h o más: números sumados de las cuatro redes. */
export function observaciones({ hoy = new Date(), cola = COLA, pub = PUB, datos = DATOS, memoria = true } = {}) {
  const de = (red, lista) => (memoria ? publicaciones(red, datos) : (leer(`${datos}/${red}.json`, {})[lista] ?? []));
  const ig = de('instagram', 'media');
  const tt = de('tiktok', 'videos');
  const yt = de('youtube', 'videos');
  const fb = de('facebook', 'posts');
  const corte = hoy.getTime() - 48 * 3600e3;
  if (!existsSync(cola)) return [];
  return readdirSync(cola)
    .filter((f) => QUEUE.test(f))
    .map((f) => ({ stem: f.slice(0, -5), post: leer(`${cola}/${f}`, {}) }))
    .filter(({ post }) => !post.borrado && Date.parse(`${post.date}T${post.publishAt ?? '12:00'}:00-03:00`) <= corte)
    .map(({ stem, post }) => {
      const p = leer(`${pub}/${stem}.json`, {});
      const i = buscarInstagram(stem, p, ig);
      const t = post.tiktok ? buscarTikTok(post, tt) : null;
      const y = yt.find((v) => v.id === p.youtube?.id);
      const fbId = p.facebook?.id;
      const b = fbId ? fb.find((x) => String(x.id).endsWith(fbId) || (x.url ?? '').includes(fbId)) : null;
      if (!i && !t && !y && !b) return null;
      const cal = leer(`public/redes/v/${stem}.calidad.json`, {});
      const seg = cal.seconds ?? null;
      // Voz evolutiva (06/12/2026): qué cierre y qué perfil de voz llevó (la pieza o el sello del video).
      const conVoz = Boolean(post.voz || cal.voz);
      const guardados = n(i?.insights?.saved);
      const compartidos = n(i?.insights?.shares) + n(t?.share_count) + n(b?.shares);
      const comentarios = n(i?.comments_count) + n(t?.comment_count) + n(y?.commentCount) + n(b?.comments);
      const vistas = n(i?.insights?.views) + n(t?.view_count) + n(y?.viewCount);
      const retencion = retencionDe([y, i?.insights, t], seg);
      const indice = guardados * PESOS.guardados + compartidos * PESOS.compartidos + comentarios * PESOS.comentarios + (retencion ?? 0) * PESOS.retencion;
      return {
        stem,
        gancho: ganchoDe(post),
        fecha: stem.slice(0, 10),
        alcance: n(i?.insights?.reach),
        dims: { molde: post.molde ?? '(sin molde)', formato: formatoDe(post), gancho: tipoDeGancho(ganchoDe(post)), barrio: barrioDe(post), duracion: franjaDuracion(seg), horario: post.publishAt ?? '?', cierre: conVoz ? (post.voz?.cierre ?? cal.vozCierre ?? '(sin dato)') : '(sin voz)', perfil: conVoz ? (post.voz?.perfil ?? cal.vozPerfil ?? '(sin dato)') : '(sin voz)', locutor: conVoz ? (cal.vozLocutor ?? post.voz?.locutor ?? '(sin dato)') : '(sin voz)' },
        guardados,
        compartidos,
        comentarios,
        vistas,
        retencion,
        indice: Math.round(indice * 10) / 10,
      };
    })
    .filter(Boolean);
}

/**
 * Una fila por pieza y red (TikTok y YouTube) con el corte que salió ('tiktok' | 'youtube' | 'principal') y sus vistas.
 * Dueño, 19/12/2026: un corte de video por red, medidos por separado. Un registro sin "corte" salió con el principal.
 */
export function observacionesPorRed({ hoy = new Date(), cola = COLA, pub = PUB, datos = DATOS } = {}) {
  const tt = publicaciones('tiktok', datos);
  const yt = publicaciones('youtube', datos);
  const ig = publicaciones('instagram', datos);
  const fb = publicaciones('facebook', datos);
  const corte = hoy.getTime() - HORAS_LECTURA * 3600e3;
  if (!existsSync(cola)) return [];
  const filas = [];
  for (const f of readdirSync(cola).filter((x) => QUEUE.test(x))) {
    const stem = f.slice(0, -5);
    const post = leer(`${cola}/${f}`, {});
    if (post.borrado || Date.parse(`${post.date}T${post.publishAt ?? '12:00'}:00-03:00`) > corte) continue;
    const p = leer(`${pub}/${stem}.json`, {});
    const t = p.tiktok && post.tiktok ? buscarTikTok(post, tt) : null;
    const y = p.youtube?.id ? yt.find((v) => v.id === p.youtube.id) : null;
    const i = buscarInstagram(stem, p, ig);
    const b = p.facebook?.id ? fb.find((x) => String(x.id) === String(p.facebook.id) || String(x.id).endsWith(`_${p.facebook.id}`)) : null;
    // Dimensiones para aprender por red (dueño 20/12/2026): molde, tema, turno y tipo de gancho de la pieza.
    const dims = { molde: post.molde ?? 'sin-molde', tema: post.barrio ?? post.tema ?? post.pillar ?? '(sin tema)', turno: franjaDe(post.publishAt), gancho: tipoDeGancho(ganchoDe(post)), prueba: post.prueba ?? null, mundo: post.mundo ?? 'libre', edad: Math.floor((hoy.getTime() - Date.parse(`${post.date}T${post.publishAt ?? '12:00'}:00-03:00`)) / 3600e3) };
    if (t) filas.push({ stem, red: 'tiktok', corte: p.tiktok.corte ?? 'principal', vistas: n(t.view_count), retencion: retencionDe([t]), ...dims });
    if (y) filas.push({ stem, red: 'youtube', corte: p.youtube.corte ?? 'principal', vistas: n(y.viewCount), retencion: retencionDe([y]), ...dims });
    if (i) filas.push({ stem, red: 'instagram', corte: 'principal', vistas: n(i.insights?.views ?? i.insights?.reach), retencion: retencionDe([i.insights]), alcance: n(i.insights?.reach), envios: n(i.insights?.shares), guardados: n(i.insights?.saved), ...dims });
    if (b) filas.push({ stem, red: 'facebook', corte: 'principal', vistas: n(b.reactions) + n(b.comments) + n(b.shares), unidad: 'interacciones', ...dims });
  }
  // Reels subidos a mano que no son de la cola (los verticales de «barrio por barrio»): cuentan solo para Instagram.
  for (const m of ig.filter((x) => x.stem && x.molde && !filas.some((f) => f.red === 'instagram' && f.stem === x.stem))) {
    const hora = new Date(m.timestamp).toLocaleTimeString('es-AR', { timeZone: 'America/Argentina/Buenos_Aires', hour: '2-digit', minute: '2-digit', hour12: false });
    filas.push({ stem: m.stem, red: 'instagram', corte: 'principal', vistas: n(m.insights.views ?? m.insights.reach), retencion: retencionDe([m.insights]), alcance: n(m.insights.reach), envios: n(m.insights.shares), guardados: n(m.insights.saved), molde: m.molde, tema: m.tema, turno: franjaDe(hora), gancho: '(video aparte)', prueba: null, edad: Math.floor((hoy.getTime() - Date.parse(m.timestamp)) / 3600e3) });
  }
  return filas;
}

/**
 * Sección «Cortes por red»: por red, las piezas con corte propio contra las del principal (vistas medias). Con "sin
 * datos" donde todavía no hay piezas medidas. @param {{ stem: string, red: string, corte: string, vistas: number }[]} filas
 */
export function cortesPorRed(filas = []) {
  const L = ['## Cortes por red (corte propio contra principal; vistas medias, piezas con 24 h o más)', '| Red | Corte | n | Vistas medias |', '|---|---|---|---|'];
  for (const red of ['tiktok', 'youtube']) {
    for (const corte of [red, 'principal']) {
      const g = filas.filter((x) => x.red === red && x.corte === corte);
      L.push(`| ${red} | ${corte === 'principal' ? 'principal' : `propio (${corte})`} | ${g.length} | ${g.length ? Math.round(g.reduce((a, x) => a + x.vistas, 0) / g.length) : 'sin datos'} |`);
    }
  }
  return L;
}

const NOMBRE_RED = { instagram: 'Instagram', facebook: 'Facebook', tiktok: 'TikTok', youtube: 'YouTube', threads: 'Threads' };
const promedio = (xs) => (xs.length ? Math.round(xs.reduce((a, x) => a + x, 0) / xs.length) : null);

/**
 * Qué rinde en cada red (dueño, 20/12/2026: aprender e iterar POR RED): por red, qué molde/tema/turno/gancho rinde mejor,
 * qué repetir y qué cambiar, y los «Ajustes de la semana por red» que lee la rutina de los lunes. Sin datos: «explorar».
 * @param {any} porRed salida de pesosPorRed (content/social/datos/pesos-por-red.json) @param {any[]} filas observacionesPorRed
 */
export function seccionesPorRed(porRed, filas = []) {
  const L = ['## Aprendizaje por red (cada red contra su propio promedio; la métrica sale de lo que da cada red)'];
  const ajustes = [];
  for (const red of Object.keys(NOMBRE_RED)) {
    const r = porRed?.redes?.[red];
    const nombre = NOMBRE_RED[red];
    if (!r || !r.observaciones) {
      L.push(`- **${nombre}**: sin datos medidos (métrica ${r?.metrica ?? 'sin datos'}) → explorar: moldes y ganchos distintos, sin descartar nada.`);
      ajustes.push(`- ${nombre}: explorar (sin datos); ${red === 'tiktok' ? 'lo publica el dueño desde la bandeja, el corte se arma igual' : 'seguir con el corte de su ficha'}.`);
      continue;
    }
    const f = (xs) => xs.map(([c, v]) => `${c} (${v.indice}, n=${v.n})`).join(' · ') || 'nada claro todavía';
    const m = topPorIndice(r.moldeTema), mo = topPorIndice(Object.fromEntries(Object.entries(r.moldes).map(([k, v]) => [k, v]).filter(([, v]) => v.indice != null)));
    const t = topPorIndice(r.temas), u = topPorIndice(r.turnos);
    const rf = filas.filter((x) => x.red === red);
    const ganchos = {};
    for (const x of rf) (ganchos[x.gancho ?? '(sin dato)'] ??= []).push(x.vistas);
    const gTop = Object.entries(ganchos).filter(([, v]) => v.length >= 2).map(([k, v]) => [k, promedio(v)]).sort((a, b) => b[1] - a[1]);
    L.push(`- **${nombre}** · métrica ${r.metrica} · n=${r.observaciones}`);
    L.push(`  - Rinde: moldes ${f(mo.mejores)}; temas ${f(t.mejores)}; turnos ${f(u.mejores)}; gancho ${gTop.length ? `${gTop[0][0]} (~${gTop[0][1]})` : 'sin comparar'}.`);
    L.push(`  - Cambiar: moldes ${f(mo.peores)}; temas ${f(t.peores)}; molde × tema a evitar ${f(m.peores.slice(0, 1))}.`);
    const prop = rf.filter((x) => x.corte === red), prin = rf.filter((x) => x.corte === 'principal');
    let corte = 'sin corte propio medido';
    if (['tiktok', 'youtube'].includes(red) && prop.length >= 2 && prin.length >= 2) corte = promedio(prop.map((x) => x.vistas)) >= promedio(prin.map((x) => x.vistas)) ? 'el corte propio rinde igual o más: mantenerlo' : 'el corte propio rinde menos que el principal: revisar gancho, largo y cierre';
    ajustes.push(`- ${nombre}: repetir ${mo.mejores[0]?.[0] ?? 'lo que sale (sin ganador claro)'}; cambiar ${mo.peores[0]?.[0] ?? 'nada todavía'}; ${gTop.length ? `gancho ${gTop[0][0]}; ` : ''}${corte}.`);
  }
  L.push('', '## Ajustes de la semana por red (los lunes la rutina los aplica al guion de cada corte; máx. 1 por red)', ...ajustes);
  return L;
}

/**
 * Semana contra semana (dueño, 19/12/2026: «usemos eso para ir mejorando el contenido semanalmente con los
 * aprendizajes»). Semana = piezas de hace 2 a 8 días (ya con 48 h de números); anterior = de hace 9 a 15.
 * @param {any[]} obs @param {string} fecha AAAA-MM-DD
 */
export function semanaContraSemana(obs, fecha) {
  const dias = (/** @type {string} */ f) => Math.round((Date.parse(`${fecha}T12:00:00Z`) - Date.parse(`${f}T12:00:00Z`)) / 864e5);
  const resumen = (/** @type {any[]} */ xs) => {
    const ret = xs.filter((x) => x.retencion != null);
    const vistas = xs.reduce((s, x) => s + x.vistas, 0);
    const fuertes = xs.reduce((s, x) => s + x.guardados + x.compartidos + x.comentarios, 0);
    return {
      n: xs.length,
      vistas: xs.length ? Math.round(vistas / xs.length) : 0,
      alcance: xs.length ? Math.round(xs.reduce((s, x) => s + (x.alcance ?? 0), 0) / xs.length) : 0,
      retencion: ret.length ? Math.round((ret.reduce((s, x) => s + x.retencion, 0) / ret.length) * 100) : null,
      fuertes1000: vistas ? Math.round((fuertes / vistas) * 10000) / 10 : 0,
      indice: promedioGlobal(xs),
    };
  };
  const esta = resumen(obs.filter((o) => o.fecha && dias(o.fecha) >= 2 && dias(o.fecha) <= 8));
  const antes = resumen(obs.filter((o) => o.fecha && dias(o.fecha) >= 9 && dias(o.fecha) <= 15));
  const fl = (/** @type {number|null} */ a, /** @type {number|null} */ b) => (a == null || b == null || !antes.n ? '' : a > b ? ' ↑' : a < b ? ' ↓' : ' =');
  const L = ['## Semana contra semana (piezas de hace 2 a 8 días contra las de 9 a 15)'];
  if (!esta.n) return [...L, '- Todavía no hay piezas de esta semana con 48 h de números.'];
  const fila = (/** @type {string} */ nombre, /** @type {keyof typeof esta} */ k, suf = '') => `- ${nombre}: **${esta[k] ?? 's/d'}${esta[k] == null ? '' : suf}**${antes.n ? ` (antes ${antes[k] ?? 's/d'}${antes[k] == null ? '' : suf})` : ''}${fl(/** @type {any} */ (esta[k]), /** @type {any} */ (antes[k]))}`;
  L.push(`- Piezas: ${esta.n}${antes.n ? ` (antes ${antes.n})` : ''}.`, fila('Vistas por pieza', 'vistas'), fila('Alcance por pieza (cuentas únicas, Instagram)', 'alcance'), fila('Retención media', 'retencion', ' %'), fila('Guardados + compartidos + comentarios cada 1.000 vistas', 'fuertes1000'), fila('Índice medio', 'indice'));
  L.push('- La rutina de los lunes (06:00) convierte esto en hasta 3 «Ajustes de la semana» en `remotion/moldes/auto/BRIEF_AGENTE.md`.');
  return L;
}

/** Por dimensión: grupos con su índice medio, de mejor a peor. */
export function agrupar(obs, dim) {
  const m = new Map();
  for (const o of obs) {
    const k = o.dims[dim];
    if (!m.has(k)) m.set(k, []);
    m.get(k).push(o);
  }
  const media = (xs, f) => xs.reduce((s, x) => s + f(x), 0) / xs.length;
  return [...m.entries()]
    .map(([valor, xs]) => ({ valor, n: xs.length, indice: Math.round(media(xs, (x) => x.indice) * 10) / 10, cada1000: Math.round(media(xs, (x) => (x.vistas ? (x.indice / x.vistas) * 1000 : 0)) * 10) / 10 }))
    .sort((a, b) => b.indice - a.indice || b.cada1000 - a.cada1000);
}

/** Índice medio de toda la cuenta (la vara de evolve-formats.mjs: un formato en prueba se gradúa con +15 %). */
export function promedioGlobal(obs) {
  return obs.length ? Math.round((obs.reduce((a, o) => a + o.indice, 0) / obs.length) * 100) / 100 : 0;
}

/** Pruebas medidas, piezas con datos reales y score de cada formato del registro vivo (no cambia estados: eso es de
 * evolve-formats.mjs, que no decide nada hasta MIN_PIEZAS_CON_DATOS piezas con datos reales; auditoría LOOP-01). */
export function actualizarRegistro(reg, obs, hoy) {
  for (const f of reg.formatos) {
    const xs = obs.filter((o) => o.dims.formato === f.id);
    f.pruebas_realizadas = xs.length;
    f.piezas_con_datos = xs.filter(conDatosReales).length;
    if (xs.length) {
      f.score_promedio = Math.round((xs.reduce((a, o) => a + o.indice, 0) / xs.length) * 100) / 100;
      f.score_origen = `medido: ${xs.length} publicaciones con 48 h o más`;
    }
  }
  reg.actualizado = hoy;
  return reg;
}

const DIMS = { molde: 'Molde', formato: 'Formato', gancho: 'Tipo de gancho', barrio: 'Barrio', duracion: 'Duración', horario: 'Horario', cierre: 'Cierre de la voz', perfil: 'Perfil de voz', locutor: 'Voz (quién habla)' };

/**
 * LEARNINGS.md (máximo 80 líneas). `sitio`: los renglones de personas al sitio por pieza (por-pieza.mjs, auditoría
 * RED-30); van arriba para que el corte de 80 líneas no los saque.
 */
export function learningsMd(obs, hoy = fechaBA(), reg = existsSync(REGISTRO) ? leerRegistro() : { formatos: [] }, sitio = [], cortes = [], porRed = null) {
  const L = [
    `# LEARNINGS — redes de Che, hagamos (${hoy})`,
    '',
    '> Lo genera `node scripts/social/analyze-learnings.mjs` (no editar a mano). Leelo ANTES de escribir cada pieza.',
    `> Índice = guardados ×${PESOS.guardados} + compartidos ×${PESOS.compartidos} + comentarios ×${PESOS.comentarios} + retención ×${PESOS.retencion}. Publicaciones con 48 h o más.`,
    '',
  ];
  const motor = () => {
    const vivos = reg.formatos.filter((f) => f.estado !== 'ARCHIVED');
    const fuera = reg.formatos.filter((f) => f.estado === 'ARCHIVED');
    const M = ['', `## Motor de formatos (content/social/formatos_activos.json; decide con ${MIN_PIEZAS_CON_DATOS} piezas con datos reales, antes solo informa)`];
    for (const f of vivos) M.push(`- ${f.id} · ${f.estado} · pruebas ${f.pruebas_realizadas} · con datos reales ${f.piezas_con_datos ?? 0} · score ${f.score_promedio ?? 'sin dato'}`);
    if (fuera.length) {
      M.push('', '## Hipótesis descartadas (no repetir)');
      for (const f of fuera.slice(-6)) M.push(`- ${f.id}: ${f.motivo_archivo ?? 'archivado'}`);
    }
    // Voz evolutiva: cierres y perfiles vivos con su score (content/social/voz_registro.json).
    if (existsSync(REGISTRO_VOZ)) {
      const rv = leerRegistroVoz();
      M.push('', '## Voz: cierres y perfiles (content/social/voz_registro.json)');
      for (const x of [...rv.cierres, ...rv.perfiles, ...(rv.voces ?? [])].filter((y) => y.estado !== 'ARCHIVED')) M.push(`- ${rv.cierres.includes(x) ? 'cierre' : rv.perfiles.includes(x) ? 'perfil' : 'voz'} ${x.id} · ${x.estado} · pruebas ${x.pruebas_realizadas} · score ${x.score_promedio ?? 'sin dato'}`);
    }
    return M;
  };
  if (!obs.length) {
    L.push('- Todavía no hay publicaciones con números de 48 h o más. Seguí la grilla editorial y el manual de voz.');
    L.push('- Índice promedio de la cuenta: **0**');
    if (sitio.length) L.push('', ...sitio);
    if (porRed) L.push('', ...seccionesPorRed(porRed, cortes));
    L.push(...motor());
    return `${L.join('\n')}\n`;
  }
  const conRet = obs.filter((o) => o.retencion != null).length;
  const conDatos = obs.filter(conDatosReales).length;
  const chica = obs.length < 20;
  L.push(`- Muestra: ${obs.length} publicaciones; ${conRet} con dato de retención${conRet ? '' : ' (las redes todavía no lo dan por API: cuenta 0)'}; ${conDatos} con datos reales (retención o alguna interacción).${chica ? ' **Muestra chica: tomalo como pista, no como ley.**' : ''}`);
  L.push(`- Índice promedio de la cuenta: **${promedioGlobal(obs)}** (vara del lunes: un formato en prueba con ${MIN_PIEZAS_CON_DATOS} piezas con datos reales se gradúa si la supera en un 15 %).`);
  if (sitio.length) L.push('', ...sitio);
  L.push('', ...semanaContraSemana(obs, hoy));
  L.push('');
  L.push('## Reglas para el próximo guion');
  const reglas = [];
  for (const [dim, nombre] of Object.entries(DIMS)) {
    const g = agrupar(obs, dim).filter((x) => x.valor && !/^\(sin|sin dato/.test(x.valor));
    if (g.length < 2) continue;
    const [mejor, peor] = [g[0], g.at(-1)];
    if (mejor.indice === peor.indice) continue;
    reglas.push(`- ${nombre}: más **${mejor.valor}** (índice ${mejor.indice}, n=${mejor.n}); menos **${peor.valor}** (índice ${peor.indice}, n=${peor.n}).`);
  }
  L.push(...(reglas.length ? reglas : ['- Sin diferencias claras todavía: variá formato y gancho para que haya con qué comparar.']));
  L.push('');
  L.push('## Las 5 de mayor impacto');
  L.push('| Pieza | Formato | Gancho | Índice | Guard. | Comp. | Coment. | Vistas |', '|---|---|---|---|---|---|---|---|');
  for (const o of [...obs].sort((a, b) => b.indice - a.indice).slice(0, 5)) L.push(`| ${o.stem} | ${o.dims.formato} | ${o.gancho.slice(0, 48).replace(/\|/g, '/')} | ${o.indice} | ${o.guardados} | ${o.compartidos} | ${o.comentarios} | ${o.vistas} |`);
  L.push('');
  L.push('## Las 3 de menor impacto (no repetir el enfoque)');
  for (const o of [...obs].sort((a, b) => a.indice - b.indice || a.vistas - b.vistas).slice(0, 3)) L.push(`- ${o.stem} · ${o.dims.formato} · "${o.gancho.slice(0, 60)}" · índice ${o.indice}, ${o.vistas} vistas`);
  L.push(...motor());
  L.push('', ...cortesPorRed(cortes));
  for (const [dim, nombre] of Object.entries(DIMS)) {
    const g = agrupar(obs, dim).slice(0, 6);
    if (L.length + g.length + 4 > MAX_LINEAS) break;
    L.push('', `## ${nombre}`, '| Valor | n | Índice medio | Índice c/1.000 vistas |', '|---|---|---|---|');
    for (const x of g) L.push(`| ${x.valor} | ${x.n} | ${x.indice} | ${x.cada1000} |`);
  }
  // Las secciones por red van aparte del tope de 80 líneas de las tablas (dueño 20/12/2026): siempre salen completas.
  return `${[...L.slice(0, MAX_LINEAS), ...(porRed ? ['', ...seccionesPorRed(porRed, cortes)] : [])].join('\n')}\n`;
}

/** Escribe LEARNINGS.md y devuelve las observaciones (lo usa semanal.mjs). */
export function escribirLearnings({ hoy = new Date(), salida = SALIDA, registro = REGISTRO, dryRun = false } = {}) {
  if (!dryRun && existsSync(DATOS)) actualizarHistorial(DATOS);
  const obs = observaciones({ hoy });
  const fecha = hoy.toISOString().slice(0, 10);
  // Los registros que gradúan o archivan solos (formatos y voz) siguen con las últimas publicaciones: comparar piezas de
  // los primeros días, con la cuenta en cero, contra el promedio de hoy archivaría a ciegas (LOOP-01).
  const ultimas = observaciones({ hoy, memoria: false });
  const reg = existsSync(registro) ? actualizarRegistro(leerRegistro(registro), ultimas, fecha) : { formatos: [] };
  if (!dryRun) {
    if (existsSync(registro)) guardarRegistro(reg, registro);
    if (existsSync(REGISTRO_VOZ)) guardarRegistroVoz(actualizarRegistroVoz(leerRegistroVoz(), ultimas, fecha));
    const pp = medirPorPieza();
    // Seguidores (dueño 18/12/2026): foto diaria, pesos de moldes y su resumen al pie. Si falla, LEARNINGS sale igual.
    let seg = '', porRed = null;
    const filas = observacionesPorRed({ hoy });
    try {
      const a = aprenderSeguidores({ hoy: fecha, filas });
      seg = `\n${a.md}`;
      porRed = a.porRed;
    } catch (e) {
      console.warn(`seguidores: no se pudo aprender (${String(e.message).slice(0, 120)})`);
    }
    // Plan del día y pruebas (dueño 21/12/2026), con los pesos recién calculados. Si falla, LEARNINGS sale igual.
    try {
      actualizarPlan({ filas });
    } catch (e) {
      console.log(`::warning::plan de redes: no se pudo armar (${String(e.message).slice(0, 160)})`);
    }
    writeFileSync(salida, learningsMd(obs, fecha, reg, renglones(pp, { rango: pp.rango }), filas, porRed) + seg);
  }
  return obs;
}

if (process.argv[1]?.endsWith('analyze-learnings.mjs')) {
  const i = process.argv.indexOf('--hoy');
  const hoy = i > 0 ? new Date(`${process.argv[i + 1]}T12:00:00-03:00`) : new Date();
  const obs = escribirLearnings({ hoy });
  console.log(`${SALIDA}: ${obs.length} publicaciones analizadas`);
}
