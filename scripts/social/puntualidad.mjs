// Puntualidad de las redes por red, turno y día, y registros perdidos (auditoría total 12/2026: RED-01, RED-02 y el
// anexo 7a-B; 10/12/2026). Solo lee: no publica ni cambia nada.
//
// Cada pieza de content/social/cola (date + publishAt, hora de Buenos Aires) contra lo que anotó el robot en
// content/social/publicado/<pieza>.json, la hora en que respondió cada red:
//   en hora    entre −10 y +10 min del turno (el robot sale desde 10 min antes)
//   tarde      más de 10 min después
//   omitida    el robot decidió no publicarla en esa red y lo dejó anotado (regla de 4 h, Short repetido)
//   nunca      sin registro o con error, pasadas las 6 h en que el robot la reintenta
//   pendiente  todavía dentro de esas 6 h
//   n/c        la pieza no iba a esa red
// TikTok mide la llegada a la bandeja: la hora pública la pone el dueño. Pinterest tiene estrategia propia y no entra.
// Las piezas reemplazadas quedan en content/social/reemplazadas/: el turno lo cuenta su reemplazo.
// Registros perdidos (RED-01): Shorts públicos con el mismo título, la misma pieza dos veces a la vista en Instagram, y
// publicaciones de YouTube o Instagram que están en la red (content/social/datos/, lo que baja el robot) pero en ningún
// registro de publicado/. El parte del orquestador muestra la semana desde DESDE_GRILLA_6 (scripts/orquestador.mjs).
//
//   node scripts/social/puntualidad.mjs                          → los últimos 7 días completos (sin hoy)
//   node scripts/social/puntualidad.mjs 2026-12-10 2026-12-16    → ese rango (si incluye hoy, lo que falta se ve ⏳)
//   node scripts/social/puntualidad.mjs … --md <archivo>         → además deja el informe en Markdown
//   node scripts/social/puntualidad.mjs … --json                 → el resumen en JSON
//   node scripts/social/puntualidad.mjs … --root <carpeta>       → mide otra copia del repo (p. ej. origin/main)
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { goesToFacebook, goesToYoutube } from './publish.mjs';
import { salio } from './registro.mjs';
import { goesToThreads } from './threads.mjs';
import { hoyBA } from '../../src/lib/fechaBA.ts';

export const REDES = ['instagram', 'facebook', 'tiktok', 'youtube', 'threads'];
const NOMBRE = { instagram: 'Instagram', facebook: 'Facebook', tiktok: 'TikTok*', youtube: 'YouTube', threads: 'Threads' };
/** Minutos alrededor del turno que cuentan "en hora" (anexo 7a-B). */
export const EN_HORA_MIN = 10;
/** publish.mjs reintenta una pieza hasta 6 h después de su turno (isDue). */
export const VENTANA_MIN = 360;
/** Desde acá rige la grilla de 6 turnos con el registro por red y YouTube en el mismo turno: lo anterior es otra
 * máquina (anexo 7a-B, 02–08/12) y no cuenta para cerrar RED-01 y RED-02. */
export const DESDE_GRILLA_6 = '2026-12-10';
const COLA = 'content/social/cola';
const PUBLICADO = 'content/social/publicado';
const DATOS = 'content/social/datos';

export const epochTurno = (post) => Date.parse(`${post.date}T${post.publishAt}:00-03:00`);

/** ¿La pieza iba a esa red? Mismo criterio que el robot (publish.mjs y threads.mjs). */
export function vaA(post, red) {
  try {
    if (red === 'facebook') return goesToFacebook(post);
    if (red === 'youtube') return goesToYoutube(post);
    if (red === 'threads') return goesToThreads(post);
    return Boolean(post[red]) && !post[red].skip;
  } catch {
    return false; // pieza mal armada: no se le puede pedir esa red
  }
}

/** Estado de una red de una pieza: { estado, min?, motivo? }. `reg` = content/social/publicado/<pieza>.json. */
export function clasificar(post, reg, red, ahora = Date.now()) {
  if (!vaA(post, red)) return { estado: 'nc' };
  const turno = epochTurno(post);
  const r = reg?.[red];
  if (salio(r)) {
    const at = Date.parse(r.at ?? '');
    if (!Number.isFinite(at)) return { estado: 'tarde', min: null, motivo: 'salió sin hora anotada' };
    const min = Math.round((at - turno) / 60e3);
    return { estado: Math.abs(min) <= EN_HORA_MIN ? 'en_hora' : min > 0 ? 'tarde' : 'antes', min };
  }
  // Una red en pausa por decisión del dueño (Instagram, 24/12/2026) no iba a esa red: no cuenta como esperada ni baja
  // la puntualidad (26/12: Instagram marcaba 70 % por 11 piezas frenadas por la pausa e iba a dar rojo solo).
  if (r?.omitido && /en pausa/i.test(String(r.omitido))) return { estado: 'nc', motivo: String(r.omitido) };
  if (r?.omitido) return { estado: 'omitida', motivo: String(r.omitido) };
  if (ahora < turno - EN_HORA_MIN * 60e3) return { estado: 'futura' };
  if (ahora < turno + VENTANA_MIN * 60e3) return { estado: 'pendiente' };
  return { estado: 'nunca', motivo: r?.error ? String(r.error) : 'sin registro' };
}

const mediana = (xs) => {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2);
};
const pct = (a, b) => (b ? `${Math.round((a / b) * 100)} %` : '—');

/** filas: [{ stem, date, publishAt, redes: { <red>: clasificar(...) } }] → resúmenes por red, turno y día. */
export function resumir(filas) {
  const nuevo = () => ({ esperadas: 0, en_hora: 0, tarde: [], antes: 0, omitida: 0, nunca: 0, pendiente: 0 });
  const porRed = Object.fromEntries(REDES.map((r) => [r, nuevo()]));
  const porTurno = {};
  const porDia = {};
  for (const f of filas) {
    const dia = (porDia[f.date] ??= { ...nuevo(), turnos: 0, completos: 0, conPendientes: 0 });
    const turno = (porTurno[f.publishAt] ??= Object.fromEntries(REDES.map((r) => [r, { en_hora: 0, esperadas: 0 }])));
    let completo = true;
    let cuenta = false;
    let pendiente = false;
    for (const red of REDES) {
      const c = f.redes[red];
      if (!c || c.estado === 'nc' || c.estado === 'futura') continue;
      if (c.estado === 'pendiente') {
        porRed[red].pendiente++;
        dia.pendiente++;
        pendiente = true;
        continue;
      }
      cuenta = true;
      for (const g of [porRed[red], dia]) {
        g.esperadas++;
        if (c.estado === 'tarde') g.tarde.push(c.min ?? 0);
        else g[c.estado]++;
      }
      turno[red].esperadas++;
      if (c.estado === 'en_hora') turno[red].en_hora++;
      else completo = false;
    }
    if (pendiente) dia.conPendientes++;
    else if (cuenta) {
      dia.turnos++;
      if (completo) dia.completos++;
    }
  }
  return { porRed, porTurno, porDia };
}

const normalizarHora = (s) => String(s ?? '').replace(/([+-]\d\d)(\d\d)$/, '$1:$2');

/**
 * Registros perdidos (RED-01). `datos` = { youtube, instagram } de content/social/datos; `publicados` = { stem: registro }
 * (todos, no solo los del rango); `desde` = 'AAAA-MM-DD'; `aPedido` = ids de Instagram de reposts que pidió el dueño
 * ("piezaDelDueno": { "repite": true } en la cola): no cuentan como la misma pieza dos veces (orquestador, 13/12/2026).
 */
export function perdidos(datos, publicados, desde, aPedido = new Set()) {
  const desdeMs = Date.parse(`${desde}T00:00:00-03:00`);
  const yt = new Set();
  const ig = new Set();
  for (const reg of Object.values(publicados)) {
    if (reg?.youtube?.id) yt.add(reg.youtube.id);
    if (reg?.instagram?.id) ig.add(reg.instagram.id);
  }
  const videos = datos.youtube?.videos ?? [];
  const media = datos.instagram?.media ?? [];
  const porTitulo = new Map();
  for (const v of videos) {
    if (v.privacy && v.privacy !== 'public') continue;
    const t = String(v.title ?? '').trim().toLowerCase();
    if (t) porTitulo.set(t, [...(porTitulo.get(t) ?? []), v]);
  }
  // En Instagram, dos publicaciones a la vista con la misma primera línea = la misma pieza dos veces.
  const porLinea = new Map();
  for (const m of media) {
    const t = String(m.caption ?? '').split('\n')[0].trim().toLowerCase().replace(/\s+/g, ' ').slice(0, 80);
    if (t) porLinea.set(t, [...(porLinea.get(t) ?? []), m]);
  }
  return {
    repetidos: [...porTitulo.values()].filter((vs) => vs.length > 1).map((vs) => ({ titulo: vs[0].title, ids: vs.map((v) => v.id) })),
    instagramRepetidos: [...porLinea.values()].filter((ms) => ms.filter((m) => !aPedido.has(m.id)).length > 1).map((ms) => ({ linea: String(ms[0].caption).split('\n')[0].slice(0, 80), ids: ms.map((m) => m.id) })),
    youtubeSinRegistro: videos.filter((v) => Date.parse(normalizarHora(v.publishedAt)) >= desdeMs && !yt.has(v.id)).map((v) => ({ id: v.id, at: v.publishedAt, titulo: v.title, privacy: v.privacy ?? null })),
    instagramSinRegistro: media.filter((m) => Date.parse(normalizarHora(m.timestamp)) >= desdeMs && !ig.has(m.id)).map((m) => ({ id: m.id, at: m.timestamp, permalink: m.permalink ?? null })),
    cobertura: {
      youtube: videos.length ? { videos: videos.length, desde: videos.map((v) => v.publishedAt).sort()[0], bajado: datos.youtube?.fetchedAt ?? null } : null,
      instagram: media.length ? { publicaciones: media.length, desde: media.map((m) => normalizarHora(m.timestamp)).sort()[0], bajado: datos.instagram?.fetchedAt ?? null } : null,
    },
  };
}

const motivoCorto = (m) => (/^4 h/.test(m) ? '4 h' : /mismo título/.test(m) ? 'repetido' : m.slice(0, 24)).replace(/\|/g, '/');
const conSigno = (n) => (n > 0 ? `+${n}` : n < 0 ? `−${Math.abs(n)}` : '0');
export function celda(c) {
  if (!c) return '—';
  return {
    en_hora: () => `✅ ${conSigno(c.min)}`,
    tarde: () => (c.min == null ? '🟠 sin hora' : `🟠 ${conSigno(c.min)}`),
    antes: () => `◀ ${conSigno(c.min)}`,
    omitida: () => `⊘ ${motivoCorto(c.motivo ?? '')}`,
    nunca: () => '❌',
    pendiente: () => '⏳',
    futura: () => '·',
    nc: () => 'n/c',
  }[c.estado]();
}

const fechaCorta = (d) => `${d.slice(8, 10)}/${d.slice(5, 7)}`;

/** Informe en Markdown, con la misma forma que el anexo 7a-B. */
export function informe({ desde, hasta, filas, perdidos: p, generado = new Date().toISOString() }) {
  const { porRed, porTurno, porDia } = resumir(filas);
  const L = [];
  L.push(`# Puntualidad de redes · ${fechaCorta(desde)} al ${fechaCorta(hasta)}`, '');
  L.push(`Generado ${generado} con \`scripts/social/puntualidad.mjs\` (auditoría RED-01 y RED-02, anexo 7a-B). ✅ entre −${EN_HORA_MIN} y +${EN_HORA_MIN} min del turno · 🟠 +N = N min tarde · ⊘ el robot la omitió y lo anotó · ❌ nunca salió (pasadas ${VENTANA_MIN / 60} h) · ⏳ todavía puede salir · n/c = no iba a esa red. **TikTok\\* = llegada a la bandeja**, no la hora pública.`, '');
  L.push('## Por red', '', '| Red | Esperadas | En hora | Tarde (mediana · máx.) | Omitidas | Nunca | Pendientes |', '|---|---|---|---|---|---|---|');
  const tot = { esperadas: 0, en_hora: 0, tarde: [], antes: 0, omitida: 0, nunca: 0, pendiente: 0 };
  const tardeTxt = (g) => (g.tarde.length ? `${g.tarde.length} (${conSigno(mediana(g.tarde))} · ${conSigno(Math.max(...g.tarde))})` : '0') + (g.antes ? ` · ${g.antes} antes de hora` : '');
  for (const red of REDES) {
    const g = porRed[red];
    if (!g.esperadas && !g.pendiente) continue;
    for (const k of ['esperadas', 'en_hora', 'antes', 'omitida', 'nunca', 'pendiente']) tot[k] += g[k];
    tot.tarde.push(...g.tarde);
    L.push(`| ${NOMBRE[red]} | ${g.esperadas} | ${g.en_hora} (${pct(g.en_hora, g.esperadas)}) | ${tardeTxt(g)} | ${g.omitida} | ${g.nunca} | ${g.pendiente} |`);
  }
  L.push(`| **Total** | **${tot.esperadas}** | **${tot.en_hora} (${pct(tot.en_hora, tot.esperadas)})** | **${tardeTxt(tot)}** | **${tot.omitida}** | **${tot.nunca}** | **${tot.pendiente}** |`, '');
  L.push('## Por turno (en hora / esperadas)', '', `| Turno | ${REDES.map((r) => NOMBRE[r]).join(' | ')} | Total |`, `|---|${REDES.map(() => '---').join('|')}|---|`);
  for (const hora of Object.keys(porTurno).sort()) {
    const t = porTurno[hora];
    const e = REDES.reduce((s, r) => s + t[r].esperadas, 0);
    const h = REDES.reduce((s, r) => s + t[r].en_hora, 0);
    L.push(`| ${hora} | ${REDES.map((r) => (t[r].esperadas ? `${t[r].en_hora}/${t[r].esperadas}` : '—')).join(' | ')} | ${h}/${e} (${pct(h, e)}) |`);
  }
  L.push('', '## Por día', '', '| Día | Esperadas | En hora | Tarde | Omitidas | Nunca | Turnos completos en hora |', '|---|---|---|---|---|---|---|');
  for (const dia of Object.keys(porDia).sort()) {
    const d = porDia[dia];
    const pend = d.conPendientes ? ` (+${d.conPendientes} en curso)` : '';
    L.push(`| ${fechaCorta(dia)} | ${d.esperadas} | ${d.en_hora} (${pct(d.en_hora, d.esperadas)}) | ${d.tarde.length + d.antes} | ${d.omitida} | ${d.nunca} | ${d.completos} de ${d.turnos}${pend} |`);
  }
  L.push('', '## Registros perdidos (RED-01)', '');
  L.push(`- Shorts públicos con el mismo título: ${p.repetidos.length ? p.repetidos.map((r) => `"${r.titulo}" (${r.ids.join(', ')})`).join('; ') : 'ninguno'}.`);
  L.push(`- Instagram, la misma pieza dos veces a la vista: ${p.instagramRepetidos.length ? p.instagramRepetidos.map((r) => `"${r.linea}" (${r.ids.join(', ')})`).join('; ') : 'ninguna'}.`);
  L.push(`- YouTube en el canal sin registro desde el ${fechaCorta(desde)}: ${p.youtubeSinRegistro.length ? p.youtubeSinRegistro.map((v) => `${v.id} (${v.privacy ?? 's/d'})`).join(', ') : 'ninguno'}.`);
  L.push(`- Instagram en la cuenta sin registro desde el ${fechaCorta(desde)}: ${p.instagramSinRegistro.length ? p.instagramSinRegistro.map((m) => m.id).join(', ') : 'ninguna'}.`);
  const cob = [];
  if (p.cobertura.youtube) cob.push(`YouTube ${p.cobertura.youtube.videos} videos desde ${p.cobertura.youtube.desde}`);
  if (p.cobertura.instagram) cob.push(`Instagram las últimas ${p.cobertura.instagram.publicaciones} desde ${p.cobertura.instagram.desde}`);
  L.push(`- Cubre lo que bajó el robot a content/social/datos/: ${cob.join(' · ') || 'sin datos'}.`, '');
  L.push('## Detalle', '', `| Día | Turno | Pieza | ${REDES.map((r) => NOMBRE[r]).join(' | ')} |`, `|---|---|---|${REDES.map(() => '---').join('|')}|`);
  for (const f of filas) L.push(`| ${fechaCorta(f.date)} | ${f.publishAt} | ${f.stem} | ${REDES.map((r) => celda(f.redes[r])).join(' | ')} |`);
  return `${L.join('\n')}\n`;
}

const leerJson = (f) => {
  try {
    return JSON.parse(readFileSync(f, 'utf8'));
  } catch {
    return null;
  }
};

/** Lee la cola y los registros del repo y arma las filas del rango [desde, hasta]. */
export function medir(desde, hasta, { root = '.', ahora = Date.now() } = {}) {
  const cola = path.join(root, COLA);
  const pub = path.join(root, PUBLICADO);
  const publicados = {};
  if (existsSync(pub)) for (const f of readdirSync(pub)) if (f.endsWith('.json')) publicados[f.slice(0, -5)] = leerJson(path.join(pub, f));
  const filas = [];
  const aPedido = new Set();
  for (const f of existsSync(cola) ? readdirSync(cola) : []) {
    if (!/^\d{4}-\d{2}-\d{2}(-\d+)?\.json$/.test(f)) continue;
    const post = leerJson(path.join(cola, f));
    const idIg = publicados[f.slice(0, -5)]?.instagram?.id;
    if (post?.piezaDelDueno?.repite === true && idIg) aPedido.add(idIg);
    if (!post?.date || !/^\d{2}:\d{2}$/.test(post.publishAt ?? '') || post.date < desde || post.date > hasta) continue;
    const stem = f.slice(0, -5);
    const reg = publicados[stem] ?? null;
    filas.push({ stem, date: post.date, publishAt: post.publishAt, redes: Object.fromEntries(REDES.map((r) => [r, clasificar(post, reg, r, ahora)])) });
  }
  filas.sort((a, b) => `${a.date} ${a.publishAt} ${a.stem}`.localeCompare(`${b.date} ${b.publishAt} ${b.stem}`));
  const datos = { youtube: leerJson(path.join(root, DATOS, 'youtube.json')), instagram: leerJson(path.join(root, DATOS, 'instagram.json')) };
  return { desde, hasta, filas, perdidos: perdidos(datos, publicados, desde, aPedido) };
}

export { hoyBA };
export const sumarDias = (fecha, n) => new Date(Date.parse(`${fecha}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);

if (process.argv[1]?.endsWith('puntualidad.mjs')) {
  const args = process.argv.slice(2);
  const fechas = args.filter((a) => /^\d{4}-\d{2}-\d{2}$/.test(a));
  const hoy = hoyBA();
  const [desde, hasta] = fechas.length ? [fechas[0], fechas[1] ?? fechas[0]] : [sumarDias(hoy, -7), sumarDias(hoy, -1)];
  const r = args.indexOf('--root'); // otra copia del repo (p. ej. git archive de origin/main)
  const m = medir(desde, hasta, { root: r >= 0 && args[r + 1] ? args[r + 1] : '.' });
  if (args.includes('--json')) {
    const { porRed, porDia } = resumir(m.filas);
    console.log(JSON.stringify({ desde, hasta, porRed, porDia, perdidos: m.perdidos }, null, 2));
  } else {
    const md = informe(m);
    const i = args.indexOf('--md');
    if (i >= 0 && args[i + 1]) writeFileSync(args[i + 1], md);
    console.log(md);
  }
}
