// Registro por turno (auditoría RED-04): qué pasó con cada pieza en cada red, con el motivo corto y la hora.
// content/social/turnos/<AAAA-MM-DD>.json (fecha de Buenos Aires), una entrada por pieza y por red que se SOBRESCRIBE:
// si una red falla y en otra corrida sale, el estado final es "publicado". No decide nada: lee lo que ya quedó en
// publicado/ y los `failures` de publish.mjs. Tests: src/social/turnos.test.ts.
import { existsSync, mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { salio } from './registro.mjs';

export const TURNOS_DIR = 'content/social/turnos';
export const REDES_TURNO = ['instagram', 'historia', 'facebook', 'tiktok', 'youtube', 'threads'];
export const MOTIVO_MAX = 160;
export const DIAS_GUARDADOS = 14;

/** Motivo corto y seguro: una línea, sin URLs (pueden traer credenciales en la query) ni tokens, hasta 160 caracteres.
 * @param {any} texto
 */
export function motivoCorto(texto) {
  const s = String(texto ?? '')
    .replace(/https?:\/\/\S+/gi, '[url]')
    .replace(/\b(access_token|refresh_token|client_secret|token|key)=[^&\s"']+/gi, '$1=***')
    .replace(/\bBearer\s+[^\s"']+/gi, 'Bearer ***')
    .replace(/\b(EAA|IGAA|ya29\.|AIza)[\w.-]{12,}/g, '***')
    .replace(/\s+/g, ' ')
    .trim();
  return s.length > MOTIVO_MAX ? `${s.slice(0, MOTIVO_MAX - 1)}…` : s;
}

/** Red a la que pertenece un mensaje de `failures` (por su comienzo), o null.
 * @param {string} msg
 */
export function redDeFallo(msg) {
  const m = String(msg);
  if (/^Historias de Instagram/i.test(m)) return 'historia';
  if (/^Instagram/i.test(m)) return 'instagram';
  if (/^Facebook/i.test(m)) return 'facebook';
  if (/^TikTok/i.test(m)) return 'tiktok';
  if (/^YouTube/i.test(m)) return 'youtube';
  if (/^Threads/i.test(m)) return 'threads';
  return null;
}

/** Lo anotado en publicado/<pieza>.json para una red, traducido a estado.
 * @param {any} v
 * @param {string} red
 */
function estadoDeEntrada(v, red) {
  if (!v || typeof v !== 'object') return null;
  if (red === 'historia' ? v.ids?.length : salio(v)) return { estado: red === 'tiktok' && v.mode === 'bandeja' ? 'bandeja' : 'publicado', hora: v.at };
  if (v.omitido) return { estado: 'omitido', motivo: v.omitido, hora: v.at };
  if (v.error) return { estado: 'fallo', motivo: v.error, hora: v.at };
  return null;
}

const horaDe = (/** @type {any} */ iso, /** @type {string} */ porDefecto) => {
  if (typeof iso !== 'string' || !/^\d{4}-\d\d-\d\dT/.test(iso)) return porDefecto;
  return new Date(iso).toLocaleTimeString('en-GB', { timeZone: 'America/Argentina/Buenos_Aires', hour: '2-digit', minute: '2-digit' });
};

/** Estado de cada red de una pieza tras la corrida. Lo anotado en publicado/ manda; un fallo de esta corrida sin
 * anotación queda como "fallo"; lo que no tiene nada y es de las 3 redes base queda "pendiente".
 * @param {{ pub?: any, fallos?: string[], hora: string, redesBase?: string[] }} a
 * @returns {Record<string, { estado: string, motivo?: string, hora: string }>}
 */
export function estadosDePieza({ pub = {}, fallos = [], hora, redesBase = ['instagram', 'facebook', 'tiktok'] }) {
  /** @type {Record<string, any>} */ const out = {};
  for (const red of REDES_TURNO) {
    const key = red === 'historia' ? 'stories' : red;
    const e = estadoDeEntrada(pub[key], red);
    if (e) out[red] = { estado: e.estado, ...(e.motivo ? { motivo: motivoCorto(e.motivo) } : {}), hora: horaDe(e.hora, hora) };
  }
  for (const f of fallos) {
    const red = redDeFallo(f) ?? 'general';
    if (out[red]?.estado === 'publicado' || out[red]?.estado === 'bandeja') continue;
    out[red] = { estado: 'fallo', motivo: motivoCorto(f.replace(/^[^:]*:\s*/, '')), hora };
  }
  for (const red of redesBase) if (!out[red]) out[red] = { estado: 'pendiente', hora };
  return out;
}

const leer = (/** @type {string} */ ruta) => {
  try {
    return existsSync(ruta) ? JSON.parse(readFileSync(ruta, 'utf8')) : {};
  } catch {
    return {};
  }
};

/** Anota la corrida en el archivo del día: por pieza y por red, lo nuevo pisa lo viejo (un "pendiente" nunca pisa
 * un estado ya conocido). Poda los archivos de más de 14 días. Devuelve el archivo escrito.
 * @param {{ fecha: string, hora: string, piezas: { stem: string, pub?: any, fallos?: string[] }[], dir?: string, redesBase?: string[] }} a
 */
export function registrarTurno({ fecha, hora, piezas, dir = TURNOS_DIR, redesBase }) {
  mkdirSync(dir, { recursive: true });
  const ruta = `${dir}/${fecha}.json`;
  const previo = leer(ruta);
  /** @type {Record<string, any>} */ const piezasOut = { ...(previo.piezas ?? {}) };
  for (const p of piezas) {
    const nuevo = estadosDePieza({ pub: p.pub, fallos: p.fallos, hora, redesBase });
    const actual = { ...(piezasOut[p.stem] ?? {}) };
    for (const [red, est] of Object.entries(nuevo)) if (est.estado !== 'pendiente' || !actual[red]) actual[red] = est;
    // Un fallo "general" (p. ej. falta el video) de una corrida anterior se da por recuperado cuando esta corrida ya no lo repite.
    if (actual.general?.estado === 'fallo' && !nuevo.general) delete actual.general;
    if (Object.keys(actual).length) piezasOut[p.stem] = actual;
  }
  writeFileSync(ruta, `${JSON.stringify({ fecha, actualizado: hora, piezas: piezasOut }, null, 2)}\n`);
  podarTurnos({ dir, hoy: fecha });
  return ruta;
}

/** Borra los archivos de turnos de más de 14 días.
 * @param {{ dir?: string, hoy: string, dias?: number }} a
 */
export function podarTurnos({ dir = TURNOS_DIR, hoy, dias = DIAS_GUARDADOS }) {
  if (!existsSync(dir)) return [];
  const corte = new Date(Date.parse(`${hoy}T12:00:00Z`) - dias * 864e5).toISOString().slice(0, 10);
  const borrados = readdirSync(dir).filter((f) => /^\d{4}-\d\d-\d\d\.json$/.test(f) && f.slice(0, 10) < corte);
  for (const f of borrados) unlinkSync(`${dir}/${f}`);
  return borrados;
}

/** Fallos sin recuperar de los días dados (por defecto ayer y hoy), por red y con motivo.
 * @param {{ dir?: string, dias: string[] }} a
 */
export function fallosSinRecuperar({ dir = TURNOS_DIR, dias }) {
  /** @type {{ fecha: string, stem: string, red: string, motivo: string, hora: string }[]} */ const out = [];
  for (const fecha of dias) {
    const piezas = leer(`${dir}/${fecha}.json`).piezas ?? {};
    for (const [stem, redes] of Object.entries(piezas))
      for (const [red, e] of Object.entries(/** @type {Record<string, any>} */ (redes))) if (e?.estado === 'fallo') out.push({ fecha, stem, red, motivo: String(e.motivo ?? 'sin motivo'), hora: String(e.hora ?? '') });
  }
  return out;
}

/** Línea del parte del orquestador: los fallos de ayer y hoy por red con su motivo. 🟢 si no hay fallos sin recuperar.
 * @param {{ dir?: string, hoy: string, ayer: string }} a
 * @returns {{ estado: string, nota: string }}
 */
export function lineaFallos({ dir = TURNOS_DIR, hoy, ayer }) {
  const f = fallosSinRecuperar({ dir, dias: [ayer, hoy] });
  if (!f.length) return { estado: '🟢', nota: 'sin fallos sin recuperar (ayer y hoy)' };
  const porRed = new Map();
  for (const x of f) porRed.set(x.red, [...(porRed.get(x.red) ?? []), x]);
  const partes = [...porRed].map(([red, xs]) => `${red} ×${xs.length} (${xs[0].stem}: ${xs[0].motivo.slice(0, 90)})`);
  return { estado: f.length >= 3 ? '🔴' : '🟡', nota: `${f.length} fallo(s) sin recuperar entre ayer y hoy: ${partes.join('; ')}` };
}
