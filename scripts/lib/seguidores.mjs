// Seguidores por red (dueño, 18/12/2026: «La finalidad es aumentar seguidores en todas las redes»).
// Funciones puras: sacan el conteo de cada red de lo que ya bajan los robots (content/social/datos/*.json), lo guardan
// día por día (content/social/datos/seguidores.json) y calculan variaciones. Sin red, sin APIs, sin claves.
export const REDES_SEGUIDORES = ['instagram', 'facebook', 'youtube', 'threads', 'tiktok', 'pinterest'];

const num = (v) => {
  const x = typeof v === 'string' && v.trim() !== '' ? Number(v) : v;
  return typeof x === 'number' && Number.isFinite(x) && x >= 0 ? x : null;
};

/**
 * Seguidores actuales de cada red según los datos que bajó el robot. Red sin dato → no aparece (nunca se inventa).
 * @param {Record<string, any>} datos { instagram, facebook, youtube, threads, tiktok, pinterest } (contenido de cada JSON o null)
 */
export function fotoSeguidores(datos = {}) {
  const f = {
    instagram: num(datos.instagram?.account?.followers_count),
    facebook: num(datos.facebook?.account?.followers),
    youtube: datos.youtube?.account?.hiddenSubscriberCount ? null : num(datos.youtube?.account?.subscriberCount),
    threads: num(datos.threads?.account?.followers_count),
    tiktok: num(datos.tiktok?.account?.follower_count),
    pinterest: num(datos.pinterest?.account?.follower_count),
  };
  return Object.fromEntries(Object.entries(f).filter(([, v]) => v != null));
}

/** Suma la foto del día al historial (reemplaza la del mismo día) y deja como máximo `max` días. */
export function registrarFoto(hist, fecha, foto, max = 400) {
  const fechas = { ...(hist?.fechas ?? {}) };
  if (Object.keys(foto).length) fechas[fecha] = { ...(fechas[fecha] ?? {}), ...foto };
  const claves = Object.keys(fechas).sort();
  for (const k of claves.slice(0, Math.max(0, claves.length - max))) delete fechas[k];
  return { fechas };
}

/** Último valor conocido de la red a esa fecha o antes (los días sin dato no cortan la serie). */
export function valorA(hist, red, fecha) {
  const ks = Object.keys(hist?.fechas ?? {}).filter((k) => k <= fecha && hist.fechas[k][red] != null).sort();
  return ks.length ? { fecha: ks.at(-1), valor: hist.fechas[ks.at(-1)][red] } : null;
}

/** Cambio de seguidores de una red entre dos fechas; null si falta algún extremo. */
export function variacion(hist, red, desde, hasta) {
  const a = valorA(hist, red, desde);
  const b = valorA(hist, red, hasta);
  if (!a || !b || a.fecha === b.fecha) return null;
  return b.valor - a.valor;
}

const sumar = (d, n) => new Date(Date.parse(`${d}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);

/** Por red: seguidores hoy y variación contra hace 7 días (null si todavía no hay una semana de historia). */
export function resumenSeguidores(hist, hoy) {
  return REDES_SEGUIDORES.map((red) => {
    const ahora = valorA(hist, red, hoy);
    return { red, seguidores: ahora?.valor ?? null, delta7: ahora ? variacion(hist, red, sumar(hoy, -7), hoy) : null };
  }).filter((r) => r.seguidores != null);
}

/** Línea del parte del orquestador. */
export function lineaSeguidores(hist, hoy) {
  const NOMBRE = { instagram: 'Instagram', facebook: 'Facebook', youtube: 'YouTube', threads: 'Threads', tiktok: 'TikTok', pinterest: 'Pinterest' };
  const r = resumenSeguidores(hist, hoy);
  if (!r.length) return 'sin historial de seguidores todavía (lo arma `analyze-learnings.mjs`).';
  const s = (d) => (d == null ? 'sin 7 días' : `${d > 0 ? '+' : ''}${d} en 7 días`);
  return r.map((x) => `${NOMBRE[x.red]} ${x.seguidores} (${s(x.delta7)})`).join(' · ');
}
