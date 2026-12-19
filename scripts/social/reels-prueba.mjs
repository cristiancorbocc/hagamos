// Reels de prueba de Instagram (dueño 07/12/2026: "probemos reel de prueba… y evaluemos"). Instagram muestra el reel
// SOLO a gente que no sigue la cuenta; si rinde, pasa solo al perfil (graduation_strategy SS_PERFORMANCE).
// Experimento: hasta PRUEBAS_POR_DIA reel por día va como prueba; el resto, normal. Cada lunes se comparan alcance,
// vistas, guardados y compartidos (content/social/reels-prueba.md) y se decide con números si conviene seguir.
//
// Qué va como prueba: un reel (nunca carrusel ni historia) que la cola marca "instagram": { "prueba": true } o, si
// no marca nada, el del 10 % de exploración del motor (motor.modo = exploracion). Nunca un plan con fecha (la
// prueba tarda en distribuirse y llegaría tarde). IG_PRUEBA=off apaga el experimento. Con menos de SEGUIDORES_MINIMOS
// seguidores ni se intenta: sale normal y el experimento arranca solo al llegar.
//
//   node scripts/social/reels-prueba.mjs   → escribe content/social/reels-prueba.md con la comparación
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fechaBA } from '../../src/lib/fechaBA.ts';

export const PRUEBAS_POR_DIA = 1;
export const TRIAL_PARAMS = JSON.stringify({ graduation_strategy: 'SS_PERFORMANCE' });
/** Si Instagram rechaza la prueba igual (cuenta fuera de recomendaciones, otra regla suya), no se reintenta en 7 días. */
export const PAUSA_SI_RECHAZA_DIAS = 7;
/**
 * Seguidores que Instagram pide para reels de prueba en una cuenta profesional (Centro de ayuda,
 * help.instagram.com/1013292530224018, visto el 09/12/2026; además, cuenta pública y que pueda aparecer en
 * recomendaciones). No es un permiso de Meta: la API los admite desde el 03/12/2025 con los permisos de publicar.
 */
export const SEGUIDORES_MINIMOS = 200;

/**
 * @param {any} [env]
 */
export const pruebaActiva = (env = process.env) => env.IG_PRUEBA !== 'off';

/** Seguidores de la cuenta según el último dato del robot (content/social/datos/instagram.json), o null sin dato.
 * @param {any} [f]
 */
export function seguidoresInstagram(f = 'content/social/datos/instagram.json') {
  try {
    const n = JSON.parse(readFileSync(f, 'utf8')).account?.followers_count;
    return Number.isFinite(n) ? n : null;
  } catch {
    return null;
  }
}

/**
 * ¿Este reel sale como prueba? `eventos` = cuántos eventos con fecha nombra (vigencia de threads.mjs);
 * `pruebasHoy` = cuántos reels de prueba salieron hoy; `state` = estado del robot (rechazos anteriores);
 * `seguidores` = de la cuenta (sin dato, no se prueba).
 * @param {Post} post
 * @param {Record<string, any>} opts
 */
export function esPrueba(post, { eventos = 0, pruebasHoy = 0, state = {}, nowMs = Date.now(), env = process.env, seguidores = null } = {}) {
  if (!pruebaActiva(env) || post?.instagram?.format !== 'reel') return false;
  if (post.instagram.prueba === false) return false;
  if (!(seguidores >= SEGUIDORES_MINIMOS)) return false;
  if (state.igPruebaRechazadaAt && nowMs - Date.parse(state.igPruebaRechazadaAt) < PAUSA_SI_RECHAZA_DIAS * 864e5) return false;
  if (eventos > 0 || pruebasHoy >= PRUEBAS_POR_DIA) return false;
  return post.instagram.prueba === true || post.motor?.modo === 'exploracion';
}

/** ¿El error de Instagram es por la prueba (y conviene reintentar como reel normal)? Solo se mira cuando el pedido
 * llevaba trial_params. 09/12/2026, 20:30: la primera prueba real volvió con "Application does not have permission for
 * this action" (sin la palabra trial), no se reintentó como reel normal y la pieza no salió en Instagram. La cuenta
 * tenía 11 seguidores y el motivo de Meta no quedó guardado (desde entonces sí: meta-errores.mjs).
 * @param {any} [msg]
 */
export const rechazoDePrueba = (msg = '') => /trial|permission/i.test(msg);

/**
 * @param {any} xs
 */
const prom = (xs) => (xs.length ? xs.reduce((/** @type {any} */ a, /** @type {any} */ b) => a + b, 0) / xs.length : null);
/**
 * @param {any} n
 * @param {any} [d]
 */
const fmt = (n, d = 0) => (n === null ? '–' : n.toFixed(d).replace('.', ','));

/**
 * Compara reels de prueba contra reels normales publicados en la misma ventana. `media` = instagram.json (media con
 * insights); `pruebas` = ids de reels de prueba. Devuelve filas y el veredicto (con n mínimo para no concluir de más).
 * @param {any} media
 * @param {any} pruebas
 * @param {Record<string, any>} opts
 */
export function comparar(media, pruebas, { minN = 5 } = {}) {
  const reels = media.filter((/** @type {any} */ m) => m.media_type === 'VIDEO' && m.insights && !m.insights.error);
  const grupo = (/** @type {any} */ esP) => reels.filter((/** @type {any} */ m) => pruebas.has(m.id) === esP);
  const resumen = (/** @type {any} */ g) => ({
    n: g.length,
    alcance: prom(g.map((/** @type {any} */ m) => m.insights.reach ?? 0)),
    vistas: prom(g.map((/** @type {any} */ m) => m.insights.views ?? 0)),
    guardados: prom(g.map((/** @type {any} */ m) => m.insights.saved ?? 0)),
    compartidos: prom(g.map((/** @type {any} */ m) => m.insights.shares ?? 0)),
  });
  const p = resumen(grupo(true));
  const n = resumen(grupo(false));
  let veredicto;
  if (p.n < minN || n.n < minN) veredicto = `Todavía no alcanza: hacen falta ${minN} reels de cada lado (hay ${p.n} de prueba y ${n.n} normales).`;
  else {
    const ratio = n.alcance ? p.alcance / n.alcance : null;
    veredicto =
      ratio === null ? 'Sin alcance en los reels normales para comparar.'
      : ratio >= 1.2 ? `La prueba llega ${fmt(ratio, 1)} veces más lejos: subir a 2 por día y probar ganchos distintos del mismo video.`
      : ratio <= 0.8 ? `La prueba llega menos (${fmt(ratio, 1)} veces): volver a reels normales y reintentar con más seguidores.`
      : `Empate (${fmt(ratio, 1)} veces): seguir con 1 por día una semana más.`;
  }
  return { prueba: p, normal: n, veredicto };
}

/**
 * @param {Record<string, any>} opts
 * @param {any} fecha
 * @param {Record<string, any>} opts
 */
export function informe({ prueba, normal, veredicto }, fecha, { seguidores = null } = {}) {
  const fila = (/** @type {any} */ nombre, /** @type {any} */ r) => `| ${nombre} | ${r.n} | ${fmt(r.alcance)} | ${fmt(r.vistas)} | ${fmt(r.guardados, 1)} | ${fmt(r.compartidos, 1)} |`;
  const espera = !(seguidores >= SEGUIDORES_MINIMOS)
    ? [`**En espera:** Instagram pide ${SEGUIDORES_MINIMOS} seguidores para reels de prueba y la cuenta tiene ${seguidores ?? 'sin dato'}. Hasta entonces salen todos normales; la prueba arranca sola al llegar.`, '']
    : [];
  return [
    '# Reels de prueba de Instagram',
    '',
    `Lo escribe el robot (scripts/social/reels-prueba.mjs); datos al ${fecha}. Prueba = Instagram lo muestra solo a gente que no sigue la cuenta y lo pasa al perfil si rinde.`,
    '',
    '| Grupo | Reels | Alcance prom. | Vistas prom. | Guardados prom. | Compartidos prom. |',
    '|---|---|---|---|---|---|',
    fila('De prueba', prueba),
    fila('Normales', normal),
    '',
    `**Veredicto:** ${veredicto}`,
    '',
    ...espera,
  ].join('\n');
}

/** Ids de reels de prueba según content/social/publicado/.
 * @param {any} [dir]
 */
export function idsDePrueba(dir = 'content/social/publicado') {
  const ids = new Set();
  if (!existsSync(dir)) return ids;
  for (const f of readdirSync(dir).filter((x) => x.endsWith('.json'))) {
    try {
      const p = JSON.parse(readFileSync(`${dir}/${f}`, 'utf8'));
      if (p.instagram?.prueba && p.instagram.id) ids.add(p.instagram.id);
    } catch {
      /* archivo roto: se ignora */
    }
  }
  return ids;
}

if (process.argv[1]?.endsWith('reels-prueba.mjs')) {
  const f = 'content/social/datos/instagram.json';
  const media = existsSync(f) ? (JSON.parse(readFileSync(f, 'utf8')).media ?? []) : [];
  const out = informe(comparar(media, idsDePrueba()), fechaBA(), { seguidores: seguidoresInstagram(f) });
  writeFileSync('content/social/reels-prueba.md', out);
  console.log(out);
}
