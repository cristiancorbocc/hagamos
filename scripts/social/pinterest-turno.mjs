// ¿Toca un pin de Pinterest en este turno? Sin paquetes de npm, a propósito (09/12/2026): el pin se dibuja con sharp y
// en un turno sin placas ni portadas nadie instaló node_modules. Hasta ese día redes.yml corría pinterest.mjs directo,
// que moría en 0 s con "Cannot find package 'sharp'" antes de mirar nada; continue-on-error dejaba la corrida en verde
// y no salió un solo pin. Ahora el paso pregunta acá primero y recién si toca instala las dependencias y publica.
//
//   node scripts/social/pinterest-turno.mjs   → "si" o "no" (el motivo y los avisos van a stderr; lo usa redes.yml)
//
// Solo módulos de Node: un paquete de npm acá vuelve a romper el paso (pinterest-turno.test.ts lo prueba sin
// node_modules). pinterest.mjs re-exporta todo esto, así que se puede seguir importando desde ahí.
import { existsSync, readFileSync } from 'node:fs';

export const MIN_ENTRE_PINES = 110; // minutos: 5 pines entran en los turnos de 10:30, 12:30, 15:30, 17:30 y 20:30
export const VENTANA = ['09:00', '23:00']; // hora de Buenos Aires
export const HISTORIAL = 'content/social/pinterest-historial.json';

/** Las tres claves que necesita el robot (GitHub → Settings → Secrets and variables → Actions → Repository secrets). */
export const CLAVES_PINTEREST = ['PINTEREST_APP_ID', 'PINTEREST_APP_SECRET', 'PINTEREST_REFRESH_TOKEN'];
/**
 * Las que el robot no ve: solo los NOMBRES, nunca los valores. Un secreto que no existe llega vacío al paso, así que
 * vacío cuenta como faltante.
 */
export const clavesFaltantes = (env = process.env) => CLAVES_PINTEREST.filter((k) => !env[k]);
export const pinReady = (env = process.env) => clavesFaltantes(env).length === 0;
/**
 * Aviso del paso cuando falta alguna (dueño, 09/12/2026): antes se salteaba en silencio y en verde, sin decir cuál.
 * Sale como ::warning:: en el resumen de la corrida, sin ponerla en rojo.
 */
export const avisoSinClaves = (env = process.env) => {
  const faltan = clavesFaltantes(env);
  const la = faltan.length === 1 ? 'la' : 'las';
  return `::warning::Pinterest no publica: el robot no ve ${faltan.join(', ')}. Carga${la} en GitHub → Settings → Secrets and variables → Actions → Repository secrets, con ese nombre exacto (como variable, como secreto de un entorno o de Dependabot no ${la} ve).`;
};
export const porDia = (env = process.env) => {
  const n = Number(env.PINTEREST_POR_DIA);
  return Number.isInteger(n) && n >= 1 && n <= 10 ? n : 5;
};
export const pausado = (env = process.env) => env.SOCIAL_PAUSED === 'true' || existsSync('content/social/PAUSA');
export const leerHistorial = () => (existsSync(HISTORIAL) ? JSON.parse(readFileSync(HISTORIAL, 'utf8')) : []);

// ---------- Cuándo toca ----------
/** El instante en hora de Buenos Aires (UTC−3, sin horario de verano), como ISO. */
export const ba = (ms) => new Date(ms - 3 * 3600e3).toISOString();
/** ¿Toca publicar un pin ahora? Dentro de la ventana, con cupo del día y separado del anterior. */
export function tocaAhora(historial, nowMs, n = porDia()) {
  const hora = ba(nowMs).slice(11, 16);
  if (hora < VENTANA[0] || hora > VENTANA[1]) return { ok: false, motivo: `fuera de la ventana ${VENTANA.join('–')}` };
  const hoy = ba(nowMs).slice(0, 10);
  const deHoy = historial.filter((h) => ba(Date.parse(h.at)).slice(0, 10) === hoy);
  if (deHoy.length >= n) return { ok: false, motivo: `ya salieron los ${n} pines de hoy` };
  const ultimo = Math.max(0, ...historial.map((h) => Date.parse(h.at)));
  const faltan = MIN_ENTRE_PINES - Math.round((nowMs - ultimo) / 60000);
  if (faltan > 0) return { ok: false, motivo: `el último pin salió hace poco (faltan ${faltan} min)` };
  return { ok: true };
}

/**
 * Lo que decide el paso, en orden: claves, pausa, ventana, cupo del día y espera entre pines.
 * → { toca: true } o { toca: false, motivo, aviso? } (aviso: el ::warning:: con las claves que faltan).
 */
export function decidir({ env = process.env, nowMs = Date.now(), historial = leerHistorial(), enPausa = pausado(env) } = {}) {
  if (!pinReady(env)) return { toca: false, motivo: 'faltan claves', aviso: avisoSinClaves(env) };
  if (enPausa) return { toca: false, motivo: 'redes en pausa' };
  const t = tocaAhora(historial, nowMs, porDia(env));
  return t.ok ? { toca: true } : { toca: false, motivo: t.motivo };
}

if (process.argv[1]?.endsWith('pinterest-turno.mjs')) {
  const d = decidir();
  if (!d.toca) console.error(d.aviso ?? `Pinterest: no toca (${d.motivo}).`);
  console.log(d.toca ? 'si' : 'no');
}
