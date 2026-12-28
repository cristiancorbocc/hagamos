// Pronóstico de los próximos días para el molde «Plan según el cielo» (dueño, 28/12/2026: «Dale, conectá también los dos moldes
// que faltan»). Open-Meteo, gratis y sin clave, el mismo del sitio. Lo baja redes.yml al empezar cada turno.
//   · plan-dia.mjs pide el molde solo el día en que el cielo es noticia (tormenta, mucho calor o mucho frío);
//   · auto-pieza.mjs pone el número en pantalla y frena si el pronóstico ya no lo respalda;
//   · reemplazo.mjs lo vuelve a mirar en el turno: si el tiempo cambió, entra una reserva en el mismo horario.
//   node scripts/social/pronostico.mjs   → content/social/pronostico.json
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { AIRE_LIBRE } from './contexto-temporal.mjs';

export const PRONOSTICO = 'content/social/pronostico.json';
export const MOLDE_CIELO = 'plan-segun-el-cielo';
/** Un pronóstico guardado hace más de estas horas no decide nada. */
export const FRESCO_H = 24;
const URL_PRONOSTICO = 'https://api.open-meteo.com/v1/forecast?latitude=-34.61&longitude=-58.38' +
  '&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum&timezone=America%2FArgentina%2FBuenos_Aires&forecast_days=7';

/** @typedef {{ max: number, min: number, lluvia: number, mm: number }} Dia */
/** @typedef {'lluvia' | 'calor' | 'frio'} Cielo */

/** Cuándo el cielo es noticia (para planearlo) y cuándo lo sigue siendo (para no bajar una pieza por un grado). */
export const CIELOS = {
  lluvia: { es: (/** @type {Dia} */ d) => d.lluvia >= 70 && d.mm >= 3, sigue: (/** @type {Dia} */ d) => d.lluvia >= 50, dato: (/** @type {Dia} */ d) => ({ valor: Math.round(d.lluvia), sufijo: '% LLUVIA' }) },
  calor: { es: (/** @type {Dia} */ d) => d.max >= 32, sigue: (/** @type {Dia} */ d) => d.max >= 30, dato: (/** @type {Dia} */ d) => ({ valor: Math.round(d.max), sufijo: '°C DE MÁXIMA' }) },
  frio: { es: (/** @type {Dia} */ d) => d.max <= 12, sigue: (/** @type {Dia} */ d) => d.max <= 15, dato: (/** @type {Dia} */ d) => ({ valor: Math.round(d.min), sufijo: '°C DE MÍNIMA' }) },
};
/** @param {any} t @returns {t is Cielo} */
const esCielo = (t) => Object.hasOwn(CIELOS, String(t));

/** El cielo que es noticia ese día, o null. La lluvia manda sobre el calor. @param {Dia | undefined} d @returns {Cielo | null} */
export const cieloDelDia = (d) => (d ? /** @type {Cielo[]} */ (['lluvia', 'calor', 'frio']).find((k) => CIELOS[k].es(d)) ?? null : null);

/** Lo guardado, si está fresco. @param {number} [ahora] @param {string} [archivo] @returns {Record<string, Dia>} */
export function pronosticoGuardado(ahora = Date.now(), archivo = PRONOSTICO) {
  if (!existsSync(archivo)) return {};
  const p = JSON.parse(readFileSync(archivo, 'utf8'));
  return ahora - Date.parse(p.fetchedAt) <= FRESCO_H * 36e5 ? p.dias : {};
}

/** @param {any} data @returns {Record<string, Dia>} */
export function diasDe(data) {
  const d = data.daily;
  return Object.fromEntries(d.time.map((/** @type {string} */ f, /** @type {number} */ i) => [f, { max: d.temperature_2m_max[i], min: d.temperature_2m_min[i], lluvia: d.precipitation_probability_max[i] ?? 0, mm: d.precipitation_sum[i] ?? 0 }])
    .filter((/** @type {any} */ [, x]) => Number.isFinite(x.max) && Number.isFinite(x.min)));
}
export async function bajarPronostico() {
  const r = await fetch(URL_PRONOSTICO, { signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error(`Open-Meteo respondió ${r.status}`);
  return diasDe(await r.json());
}

const DIAS = ['DOMINGO', 'LUNES', 'MARTES', 'MIÉRCOLES', 'JUEVES', 'VIERNES', 'SÁBADO'];
/** @param {string} f */
const diaMes = (f) => `${f.slice(8, 10)}/${f.slice(5, 7)}`;
/** La pastilla del pronóstico para la pantalla. @param {string} fecha @param {Cielo} tipo @param {Dia} d @param {string} hoy */
export const pastilla = (fecha, tipo, d, hoy) => ({
  dia: `${DIAS[new Date(`${fecha}T12:00:00Z`).getUTCDay()]} ${diaMes(fecha)}`, ...CIELOS[tipo].dato(d), fuente: `Pronóstico CABA: Open-Meteo, consultado el ${diaMes(hoy)}`,
});

/** Controles de la pieza, sin red. @param {any} pieza (con su corte) @param {{ id: string, name: string, kind: string }[]} lugares */
export function problemasDeCielo(pieza, lugares) {
  /** @type {string[]} */
  const e = [];
  const tipo = pieza?.cielo?.tipo, ids = pieza?.cielo?.planes ?? [];
  if (!esCielo(tipo)) return [`"cielo.tipo" tiene que ser ${Object.keys(CIELOS).join(', ')}`];
  if (new Set(ids).size !== 3 || pieza.corte?.planes?.length !== 3) e.push('"cielo.planes" lleva 3 ids distintos de src/places, uno por plan de la pantalla');
  for (const id of ids) {
    const l = lugares.find((x) => x.id === id);
    if (!l) e.push(`«${id}» no está en src/places`);
    else if (tipo === 'lluvia' && AIRE_LIBRE.includes(l.kind)) e.push(`${l.name} es al aire libre: no va en un día de lluvia`);
  }
  const voz = (pieza.segmentos ?? []).map((/** @type {any} */ s) => s.texto ?? '').join(' ');
  if (/\d+\s*(?:%|por ciento|grados)|\bgrados\b/i.test(voz)) e.push('la voz no dice los grados ni el porcentaje: los pone el robot con el pronóstico del día en que se arma');
  if (pieza.corte?.clima !== tipo) e.push(`"corte.clima" tiene que ser "${tipo}", igual que "cielo.tipo"`);
  return e;
}

/** ¿El tiempo cambió y la pieza ya no va? Sin pronóstico fresco no se toca nada. @param {any} post @param {Record<string, Dia>} dias @returns {string | null} */
export function motivoCielo(post, dias) {
  if (post?.molde !== MOLDE_CIELO) return null;
  const tipo = post.cielo, d = dias[post.date];
  if (!esCielo(tipo) || !d || CIELOS[tipo].sigue(d)) return null;
  return `el pronóstico cambió: la pieza es de ${tipo} y ahora da ${Math.round(d.max)} °C de máxima y ${Math.round(d.lluvia)} % de lluvia`;
}

if (process.argv[1]?.endsWith('pronostico.mjs')) {
  bajarPronostico().then((dias) => {
    writeFileSync(PRONOSTICO, `${JSON.stringify({ fetchedAt: new Date().toISOString(), fuente: 'Open-Meteo', dias }, null, 1)}\n`);
    for (const [f, d] of Object.entries(dias)) console.error(`${f}: ${Math.round(d.min)} a ${Math.round(d.max)} °C, lluvia ${d.lluvia} % (${d.mm} mm)${cieloDelDia(d) ? ` → ${cieloDelDia(d)}` : ''}`);
  }).catch((e) => { console.error(`::warning::pronóstico: ${e.message} (sigue el guardado)`); });
}
