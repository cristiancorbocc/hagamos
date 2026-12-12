// Música de los videos de redes (pedido del dueño, 04/12/2026: "no quiero que se repitan las canciones en la semana").
// - Catálogo: content/social/musica/catalogo.json, temas de Kevin MacLeod (incompetech.com) con licencia CC BY 4.0.
// - Regla: un tema no vuelve a sonar hasta pasados 7 días. Con 8 videos por día hacen falta 56 temas por semana; el
//   catálogo tiene más para que siempre haya de dónde elegir.
// - Elige solo el robot, al armar el video: el tema menos usado, de preferencia con el clima del turno (noche, juego).
//   Lo anota en el sello del video (public/redes/v/<stem>.calidad.json → "music") y de ahí sale el crédito que
//   publish.mjs y captions.mjs suman al texto (la licencia pide nombrar al autor).
// - La publicación puede pedir un tema con "music": "<id>" (se respeta si no sonó en la semana) o "ninguna".
// - El mp3 se baja con safeDownload (media-safety.mjs) a .cache/musica/; no va al repo. Si no baja, prueba otro tema y,
//   en última instancia, usa uno de los dos guardados en content/social/musica/.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { safeDownload } from '../lib/media-safety.mjs';

export const CATALOG_FILE = 'content/social/musica/catalogo.json';
export const NO_REPEAT_DAYS = 7;
/** Temas guardados en el repo: respaldo si incompetech no responde. */
export const LOCAL = { 'bossa-antigua': 'content/social/musica/bossa-antigua.mp3', 'tango-de-manzana': 'content/social/musica/tango-de-manzana.mp3' };

const TODOS = JSON.parse(readFileSync(CATALOG_FILE, 'utf8')).tracks;
/**
 * Dueño, 08/12/2026: "la música suena horrible, parece un videojuego de los años 90". Los temas "alegre" (Pixel Peeker
 * Polka, Happy Happy Game Show, Faster Does It, Spazzmatica Polka, Fluffing a Duck…) y "misterio" (Sneaky Snitch) son
 * chiptune o música de dibujito: no suenan nunca más. Los videos usan la música propia (musica-propia.mjs); esto es
 * solo el respaldo. El crédito de lo que ya sonó se sigue encontrando (BY_ID usa todo el catálogo).
 */
export const MOODS_FUERA = ['alegre', 'misterio'];
export const TEMAS_FUERA = ['maple-leaf-rag', 'hep-cats', 'kool-kats', 'stringed-disco', 'tiki-bar-mixer', 'electrodoodle'];
export const CATALOG = TODOS.filter((/** @type {any} */ t) => !MOODS_FUERA.includes(t.mood) && !TEMAS_FUERA.includes(t.id));
const BY_ID = new Map(TODOS.map((/** @type {any} */ t) => [t.id, t]));
/** ¿El tema quedó afuera (videojuego o dibujito)? Un video ya armado con uno así se rehace (video.mjs, needsVideo).
 * @param {any} id
 */
export const temaFuera = (id) => {
  const t = BY_ID.get(id);
  return Boolean(t && (MOODS_FUERA.includes(t.mood) || TEMAS_FUERA.includes(t.id)));
};

/**
 * @param {any} t
 */
export const trackUrl = (t) => `https://incompetech.com/music/royalty-free/mp3-royaltyfree/${encodeURIComponent(t.title)}.mp3`;
/**
 * @param {any} t
 */
export const creditOf = (t) => `Música: “${t.title}”, Kevin MacLeod (incompetech.com), CC BY 4.0`;
/**
 * @param {any} id
 */
export const trackById = (id) => BY_ID.get(id) ?? null;

/** Fecha (AAAA-MM-DD) de un stem de la cola: 2026-12-04-3 → 2026-12-04.
 * @param {any} stem
 */
const dayOf = (stem) => stem.slice(0, 10);
/**
 * @param {any} a
 * @param {any} b
 */
const daysBetween = (a, b) => Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 864e5);

/** Historial: [{ stem, music }] leído de los sellos de los videos ya hechos.
 * @param {any} [root]
 * @param {any} [queueDir]
 */
export function musicHistory(root = 'public/redes/v', queueDir = 'content/social/cola') {
  if (!existsSync(root)) return [];
  const out = [];
  for (const f of readdirSync(root)) {
    if (!/^\d{4}-\d{2}-\d{2}(-\d)?\.calidad\.json$/.test(f)) continue;
    try {
      const stem = f.replace('.calidad.json', '');
      let { music } = JSON.parse(readFileSync(`${root}/${f}`, 'utf8'));
      // Sellos de antes del 04/12/2026: sonaba lo que pedía la cola (bossa-antigua por defecto).
      if (music === undefined) {
        const queued = `${queueDir}/${stem}.json`;
        const asked = existsSync(queued) ? JSON.parse(readFileSync(queued, 'utf8')).music : undefined;
        music = asked === 'ninguna' ? null : (asked ?? 'bossa-antigua');
      }
      if (typeof music === 'string') out.push({ stem, music });
    } catch {
      // sello roto: no cuenta
    }
  }
  return out;
}

/** Clima que le va al turno: noche para los de la noche, misterio para el juego de adivinar.
 * @param {Post} post
 * @param {any} stem
 */
export function moodsFor(post, stem) {
  if (post?.formato === 'adivina') return ['groove', 'tranqui'];
  // Remotion corta al compás: temas con pulso marcado.
  if (post?.remotion) return ['groove', 'latina', 'tranqui'];
  if (/-(4|7|8)$/.test(stem)) return ['noche', 'tranqui', 'latina'];
  if (/-(3|5)$/.test(stem)) return ['tranqui', 'groove'];
  return ['groove', 'tranqui', 'latina'];
}

/** Número estable a partir de un texto (desempata sin azar: el mismo día da el mismo orden).
 * @param {any} s
 */
const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

/**
 * Temas posibles para una publicación, en orden de preferencia. Nunca uno que sonó en los últimos 7 días
 * (ni otro video del mismo día). Si todo el catálogo sonó en la semana (no debería pasar), el que sonó hace más.
 * @param {Post} post
 * @param {any} stem
 * @param {any} [history]
 * @param {any} [catalog]
 */
export function rankTracks(post, stem, history = musicHistory(), catalog = CATALOG) {
  const today = dayOf(stem);
  const last = new Map();
  for (const h of history) {
    if (h.stem === stem) continue; // el propio video, si se rehace
    const d = dayOf(h.stem);
    if (!last.has(h.music) || last.get(h.music) < d) last.set(h.music, d);
  }
  const age = (/** @type {any} */ t) => (last.has(t.id) ? daysBetween(last.get(t.id), today) : Infinity);
  const fresh = catalog.filter((/** @type {any} */ t) => age(t) >= NO_REPEAT_DAYS);
  const moods = moodsFor(post, stem);
  const fit = (/** @type {any} */ t) => (moods.includes(t.mood) ? moods.indexOf(t.mood) : moods.length);
  const byPreference = (/** @type {any} */ a, /** @type {any} */ b) => fit(a) - fit(b) || age(b) - age(a) || hash(stem + a.id) - hash(stem + b.id);
  const asked = post?.music && post.music !== 'ninguna' ? trackById(post.music) : null;
  if (fresh.length) {
    const ranked = [...fresh].sort(byPreference);
    return asked && fresh.includes(asked) ? [asked, ...ranked.filter((t) => t !== asked)] : ranked;
  }
  return [...catalog].sort((a, b) => age(b) - age(a) || hash(stem + a.id) - hash(stem + b.id));
}

/** Baja un tema a .cache/musica/<id>.mp3 (una vez).
 * @param {any} t
 * @param {Record<string, any>} opts
 */
export async function downloadTrack(t, { dir = '.cache/musica', download = safeDownload } = {}) {
  const file = `${dir}/${t.id}.mp3`;
  if (existsSync(file)) return file;
  if (LOCAL[t.id] && existsSync(LOCAL[t.id])) return LOCAL[t.id];
  const { buf } = await download(trackUrl(t), { kind: 'audio', headers: { 'User-Agent': 'CheHagamosBot/1.0 (+https://www.chehagamos.com)' } });
  mkdirSync(dir, { recursive: true });
  writeFileSync(file, buf);
  return file;
}

/**
 * Tema para el video de `stem`: { id, file, credit } o null si la publicación pide "ninguna".
 * Prueba los primeros temas del ranking; si ninguno baja, usa uno guardado en el repo.
 * @param {Post} post
 * @param {any} stem
 * @param {Record<string, any>} opts
 */
export async function chooseMusic(post, stem, { history = musicHistory(), download = safeDownload, dir = '.cache/musica' } = {}) {
  if (post?.music === 'ninguna') return null;
  const ranked = rankTracks(post, stem, history);
  for (const t of ranked.slice(0, 4)) {
    try {
      const file = await downloadTrack(t, { dir, download });
      return { id: t.id, file, credit: creditOf(t) };
    } catch (e) {
      console.warn(`música: no bajó "${t.title}" (${e.message}); pruebo otro tema`);
    }
  }
  const local = ranked.find((t) => LOCAL[t.id] && existsSync(LOCAL[t.id])) ?? trackById('bossa-antigua');
  return { id: local.id, file: LOCAL[local.id], credit: creditOf(local) };
}

/**
 * Crédito de las fotos (dueño, 04/12/2026): nada en pantalla; en el texto de la publicación, una línea simple.
 * El crédito completo de cada foto (autor y licencia) sigue guardado en la cola (slides[].credit).
 */
export const FOTOS_COMMONS = 'Fotos: Wikimedia Commons';
/**
 * @param {Post} post
 */
export const photoCredit = (post) => ((post?.slides ?? []).some((/** @type {any} */ s) => /commons/i.test(s.credit ?? '')) ? FOTOS_COMMONS : null);

/** Créditos para el texto de la publicación: música (si es video) y fotos.
 * @param {Post} post
 * @param {any} [video]
 */
export function postCredits(post, video = true) {
  return [video ? musicCredit(post) : null, photoCredit(post)].filter(Boolean).join('\n') || null;
}

/** Crédito de la música de una publicación ("music": id del catálogo; sin dato, el tema por defecto).
 * @param {Post} post
 */
export function musicCredit(post) {
  if (post?.music === 'ninguna') return null;
  const t = trackById(post?.music ?? 'bossa-antigua');
  return t ? creditOf(t) : null;
}

/**
 * La publicación con el tema que de verdad suena en su video (lo dice el sello), para que el crédito no mienta.
 * Videos de antes del 04/12/2026 no tienen "music" en el sello: queda lo que pedía la publicación. No se guarda.
 * @param {Post} post
 * @param {any} stem
 * @param {any} [root]
 */
export function withPlayedMusic(post, stem, root = 'public/redes/v') {
  try {
    const { music } = JSON.parse(readFileSync(`${root}/${stem}.calidad.json`, 'utf8'));
    if (music === null) return { ...post, music: 'ninguna' };
    if (typeof music === 'string') return { ...post, music };
  } catch {
    // sin sello: lo que pide la publicación
  }
  return post;
}
