// Qué funciona en YouTube Shorts (dueño, 07/12/2026: "mejorar la edición de video para YouTube según lo que funciona
// bien para YouTube y lo que vas viendo en las métricas"). YouTube tiene su propio público (busca, no sigue), así que
// se mide aparte de LEARNINGS.md: cruza content/social/datos/youtube.json (lo baja redes.yml en cada turno) con la pieza
// de la cola y su video, y deja content/social/datos/YOUTUBE.md con vistas promedio por render, duración, tipo de
// título y voz, más las reglas para el próximo guion. La rutina de redes lo lee antes de escribir el día.
//
//   node scripts/social/youtube-learnings.mjs
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fechaBA } from '../../src/lib/fechaBA.ts';

export const SALIDA_YT = 'content/social/datos/YOUTUBE.md';
/** Un Short recién subido todavía no se distribuyó: cuenta desde las 24 h. */
export const MIN_HORAS = 24;
/** Con menos piezas que esto un grupo no manda (se muestra igual, marcado). */
export const MIN_N = 3;

const leer = (f, d) => (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : d);

/** Render del video: placas (fotos con texto), Remotion (lista, versus, ruta…) u otro formato viejo. */
export const renderDe = (p = {}) => (p.remotion ? `remotion-${p.remotion.plantilla ?? 'lista'}` : ['noche', 'naranja', 'foto', 'sol', 'crema'].includes(p.estilo) && !p.formato ? 'placas' : (p.formato ?? 'placas'));

export function franjaYt(seg) {
  if (!seg) return 'sin dato';
  if (seg < 15) return 'menos de 15 s';
  if (seg <= 25) return '15 a 25 s';
  if (seg <= 40) return '26 a 40 s';
  return 'más de 40 s';
}

/** Cómo arranca el título: lo que ve la gente en la búsqueda y en el feed de Shorts. */
export function tipoDeTitulo(t = '') {
  const s = t.toLowerCase();
  if (/^\d/.test(s)) return 'número + categoría ("3 mercados…")';
  if (/^qu[eé] hacer/.test(s)) return '"Qué hacer…"';
  if (/^¿/.test(s)) return 'pregunta';
  return 'otro';
}

/** ¿El título nombra un momento (hoy, sábado, finde, noche, mañana)? */
export const conMomento = (t = '') => (/\b(hoy|ma[ñn]ana|noche|tarde|finde|fin de semana|lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo|feriado)\b/i.test(t) ? 'con momento' : 'sin momento');

/** Una fila por Short con 24 h o más: vistas, likes y rasgos de la pieza. */
export function observacionesYt({ videos = [], fetchedAt, porId = {}, piezas = {}, segundos = {} }) {
  const ahora = Date.parse(fetchedAt ?? new Date().toISOString());
  return videos
    .filter((v) => (ahora - Date.parse(v.publishedAt)) / 36e5 >= MIN_HORAS)
    .map((v) => {
      const stem = porId[v.id] ?? null;
      const p = (stem && piezas[stem]) || {};
      return {
        id: v.id,
        stem,
        titulo: v.title,
        vistas: Number(v.viewCount) || 0,
        likes: Number(v.likeCount) || 0,
        render: renderDe(p),
        duracion: franjaYt(stem ? segundos[stem] : null),
        titular: tipoDeTitulo(v.title),
        momento: conMomento(v.title),
        voz: p.voz ? 'con voz' : 'sin voz',
      };
    });
}

export function agruparYt(obs, dim) {
  const g = {};
  for (const o of obs) (g[o[dim]] ??= []).push(o);
  return Object.entries(g)
    .map(([valor, xs]) => ({ valor, n: xs.length, vistas: Math.round(xs.reduce((a, x) => a + x.vistas, 0) / xs.length), likes: +(xs.reduce((a, x) => a + x.likes, 0) / xs.length).toFixed(1) }))
    .sort((a, b) => b.vistas - a.vistas);
}

const DIMS = [
  ['render', 'Render del video'],
  ['duracion', 'Duración'],
  ['titular', 'Cómo arranca el título'],
  ['momento', 'Momento en el título'],
  ['voz', 'Voz en off'],
];

export function youtubeMd(obs, hoy = fechaBA()) {
  const L = [`# YOUTUBE — qué funciona en Shorts (${hoy})`, '', '> Lo genera `node scripts/social/youtube-learnings.mjs` (no editar a mano). Vistas promedio de Shorts con 24 h o más.', ''];
  if (!obs.length) return `${[...L, 'Todavía no hay Shorts con 24 h.'].join('\n')}\n`;
  const prom = Math.round(obs.reduce((a, x) => a + x.vistas, 0) / obs.length);
  L.push(`- Muestra: ${obs.length} Shorts; promedio de la cuenta **${prom} vistas**.${obs.length < 30 ? ' **Muestra chica: pista, no ley.**' : ''}`, '', '## Reglas para el próximo guion (lo que YouTube premia)');
  for (const [dim, nombre] of DIMS) {
    const g = agruparYt(obs, dim).filter((x) => x.n >= MIN_N && x.valor !== 'sin dato');
    if (g.length < 2) continue;
    const [mejor, peor] = [g[0], g.at(-1)];
    if (mejor.vistas > peor.vistas) L.push(`- ${nombre}: más **${mejor.valor}** (${mejor.vistas} vistas, n=${mejor.n}); menos **${peor.valor}** (${peor.vistas}, n=${peor.n}).`);
  }
  L.push('', '## Los 5 Shorts con más vistas', '| Vistas | Likes | Render | Duración | Título |', '|---|---|---|---|---|');
  for (const o of [...obs].sort((a, b) => b.vistas - a.vistas).slice(0, 5)) L.push(`| ${o.vistas} | ${o.likes} | ${o.render} | ${o.duracion} | ${o.titulo.replace(/\|/g, '/')} |`);
  for (const [dim, nombre] of DIMS) {
    L.push('', `## ${nombre}`, '| Valor | n | Vistas prom. | Likes prom. |', '|---|---|---|---|');
    for (const x of agruparYt(obs, dim)) L.push(`| ${x.valor} | ${x.n}${x.n < MIN_N ? ' (poco)' : ''} | ${x.vistas} | ${x.likes} |`);
  }
  return `${L.join('\n')}\n`;
}

export function escribirYoutube({ datos = 'content/social/datos/youtube.json', pub = 'content/social/publicado', cola = 'content/social/cola', salida = SALIDA_YT } = {}) {
  const y = leer(datos, { videos: [] });
  const porId = {};
  for (const f of existsSync(pub) ? readdirSync(pub).filter((x) => x.endsWith('.json')) : []) {
    const id = leer(`${pub}/${f}`, {}).youtube?.id;
    if (id) porId[id] = f.slice(0, -5);
  }
  const stems = Object.values(porId);
  const piezas = Object.fromEntries(stems.map((s) => [s, leer(`${cola}/${s}.json`, {})]));
  const segundos = Object.fromEntries(stems.map((s) => [s, leer(`public/redes/v/${s}.calidad.json`, {}).seconds ?? null]));
  const obs = observacionesYt({ videos: y.videos ?? [], fetchedAt: y.fetchedAt, porId, piezas, segundos });
  writeFileSync(salida, youtubeMd(obs, (y.fetchedAt ?? new Date().toISOString()).slice(0, 10)));
  return obs;
}

if (process.argv[1]?.endsWith('youtube-learnings.mjs')) {
  const obs = escribirYoutube();
  console.log(`${SALIDA_YT}: ${obs.length} Shorts analizados`);
}
