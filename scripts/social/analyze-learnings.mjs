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
import { matchTikTok } from './tablero.mjs';
import { matchByTime } from './postmortem.mjs';

export const SALIDA = 'content/social/datos/LEARNINGS.md';
export const PESOS = { guardados: 3, compartidos: 4, comentarios: 2, retencion: 10 };
export const MAX_LINEAS = 80;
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
const ganchoDe = (p) => p.slides?.find((s) => s.kind === 'cover')?.title ?? (p.remotion?.gancho?.lineas ?? []).join(' ') ?? '';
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

/** Una observación por publicación con 48 h o más: números sumados de las cuatro redes. */
export function observaciones({ hoy = new Date(), cola = COLA, pub = PUB, datos = DATOS } = {}) {
  const ig = leer(`${datos}/instagram.json`, {}).media ?? [];
  const tt = leer(`${datos}/tiktok.json`, {}).videos ?? [];
  const yt = leer(`${datos}/youtube.json`, {}).videos ?? [];
  const fb = leer(`${datos}/facebook.json`, {}).posts ?? [];
  const corte = hoy.getTime() - 48 * 3600e3;
  if (!existsSync(cola)) return [];
  return readdirSync(cola)
    .filter((f) => QUEUE.test(f))
    .map((f) => ({ stem: f.slice(0, -5), post: leer(`${cola}/${f}`, {}) }))
    .filter(({ post }) => !post.borrado && Date.parse(`${post.date}T${post.publishAt ?? '12:00'}:00-03:00`) <= corte)
    .map(({ stem, post }) => {
      const p = leer(`${pub}/${stem}.json`, {});
      const i = ig.find((m) => m.id === p.instagram?.id);
      const t = post.tiktok ? (matchTikTok(post, tt) ?? matchByTime(post, tt)) : null;
      const y = yt.find((v) => v.id === p.youtube?.id);
      const fbId = p.facebook?.id;
      const b = fbId ? fb.find((x) => String(x.id).endsWith(fbId) || (x.url ?? '').includes(fbId)) : null;
      if (!i && !t && !y && !b) return null;
      const seg = leer(`public/redes/v/${stem}.calidad.json`, {}).seconds ?? null;
      const guardados = n(i?.insights?.saved);
      const compartidos = n(i?.insights?.shares) + n(t?.share_count) + n(b?.shares);
      const comentarios = n(i?.comments_count) + n(t?.comment_count) + n(y?.commentCount) + n(b?.comments);
      const vistas = n(i?.insights?.views) + n(t?.view_count) + n(y?.viewCount);
      const retencion = retencionDe([y, i?.insights, t], seg);
      const indice = guardados * PESOS.guardados + compartidos * PESOS.compartidos + comentarios * PESOS.comentarios + (retencion ?? 0) * PESOS.retencion;
      return {
        stem,
        gancho: ganchoDe(post),
        dims: { formato: formatoDe(post), gancho: tipoDeGancho(ganchoDe(post)), barrio: barrioDe(post), duracion: franjaDuracion(seg), horario: post.publishAt ?? '?' },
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

const DIMS = { formato: 'Formato', gancho: 'Tipo de gancho', barrio: 'Barrio', duracion: 'Duración', horario: 'Horario' };

/** LEARNINGS.md (máximo 80 líneas). */
export function learningsMd(obs, hoy = new Date().toISOString().slice(0, 10)) {
  const L = [
    `# LEARNINGS — redes de Che, hagamos (${hoy})`,
    '',
    '> Lo genera `node scripts/social/analyze-learnings.mjs` (no editar a mano). Leelo ANTES de escribir cada pieza.',
    `> Índice = guardados ×${PESOS.guardados} + compartidos ×${PESOS.compartidos} + comentarios ×${PESOS.comentarios} + retención ×${PESOS.retencion}. Publicaciones con 48 h o más.`,
    '',
  ];
  if (!obs.length) {
    L.push('- Todavía no hay publicaciones con números de 48 h o más. Seguí la grilla editorial y el manual de voz.');
    return `${L.join('\n')}\n`;
  }
  const conRet = obs.filter((o) => o.retencion != null).length;
  const chica = obs.length < 20;
  L.push(`- Muestra: ${obs.length} publicaciones; ${conRet} con dato de retención${conRet ? '' : ' (las redes todavía no lo dan por API: cuenta 0)'}.${chica ? ' **Muestra chica: tomalo como pista, no como ley.**' : ''}`);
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
  for (const [dim, nombre] of Object.entries(DIMS)) {
    const g = agrupar(obs, dim).slice(0, 6);
    if (L.length + g.length + 4 > MAX_LINEAS) break;
    L.push('', `## ${nombre}`, '| Valor | n | Índice medio | Índice c/1.000 vistas |', '|---|---|---|---|');
    for (const x of g) L.push(`| ${x.valor} | ${x.n} | ${x.indice} | ${x.cada1000} |`);
  }
  return `${L.slice(0, MAX_LINEAS).join('\n')}\n`;
}

/** Escribe LEARNINGS.md y devuelve las observaciones (lo usa semanal.mjs). */
export function escribirLearnings({ hoy = new Date(), salida = SALIDA } = {}) {
  const obs = observaciones({ hoy });
  writeFileSync(salida, learningsMd(obs, hoy.toISOString().slice(0, 10)));
  return obs;
}

if (process.argv[1]?.endsWith('analyze-learnings.mjs')) {
  const i = process.argv.indexOf('--hoy');
  const hoy = i > 0 ? new Date(`${process.argv[i + 1]}T12:00:00-03:00`) : new Date();
  const obs = escribirLearnings({ hoy });
  console.log(`${SALIDA}: ${obs.length} publicaciones analizadas`);
}
