// Semáforo de Pinterest (dueño, 18/12/2026: «hacele seguimiento para que no vuelva a ocurrir»). Reglas puras, sin red.
// Rojo: pasaron más de 8 h DENTRO del horario de publicación sin un pin, o las 2 últimas corridas dieron error (después
// del último pin). Ámbar: hoy van menos pines de los que tocaban a esta hora. Verde: al día.
// Entradas: content/social/pinterest-historial.json (pines) y content/social/pinterest-errores.json (una fila por corrida
// fallida, la escribe pinterest.mjs).
export const ERRORES = 'content/social/pinterest-errores.json';
export const TURNOS_PIN = ['10:30', '12:30', '15:30', '17:30', '20:30']; // hora de Buenos Aires (docs/PINTEREST_ESTRATEGIA.md)
export const MAX_HORAS_SIN_PIN = 8;
const VENTANA = [9 * 60, 23 * 60]; // minutos del día en Buenos Aires
const BA_MS = 3 * 3600e3;
const DIA = 864e5;

const baMs = (ms) => ms - BA_MS; // «reloj de pared» de Buenos Aires como si fuera UTC
const diaBA = (ms) => new Date(baMs(ms)).toISOString().slice(0, 10);
const horaBA = (ms) => new Date(baMs(ms)).toISOString().slice(11, 16);

/** Minutos entre `desde` y `hasta` que caen dentro de la ventana de publicación (09:00–23:00 de Buenos Aires). */
export function minutosEnVentana(desdeMs, hastaMs) {
  if (!(hastaMs > desdeMs)) return 0;
  let total = 0;
  const primerDia = Math.floor(baMs(desdeMs) / DIA);
  const ultimoDia = Math.floor(baMs(hastaMs) / DIA);
  for (let d = primerDia; d <= ultimoDia; d++) {
    const ini = d * DIA + BA_MS + VENTANA[0] * 60e3;
    const fin = d * DIA + BA_MS + VENTANA[1] * 60e3;
    total += Math.max(0, Math.min(hastaMs, fin) - Math.max(desdeMs, ini));
  }
  return Math.round(total / 60e3);
}

/** Motivo corto y entendible del mensaje de error de la API. */
export function motivoCorto(msg = '') {
  const m = String(msg);
  if (/invalid[_ ]grant|refresh token|401|unauthorized|expired|vencid/i.test(m)) return 'token vencido o inválido (hay que reconectar)';
  if (/sandbox|trial access|not authorized to access|403/i.test(m)) return 'sandbox / sin permiso (acceso de prueba)';
  if (/board/i.test(m) && /(404|not found|does not exist|invalid)/i.test(m)) return 'tablero no encontrado';
  if (/less than 50|Name should be/i.test(m)) return 'nombre de tablero demasiado largo';
  if (/429|rate limit/i.test(m)) return 'tope de la API (429)';
  if (/Cannot find package|sharp/i.test(m)) return 'faltan paquetes (sharp)';
  return m.replace(/\s+/g, ' ').slice(0, 60) || 'error sin detalle';
}

/**
 * @param {{historial?: {at: string}[], errores?: {at: string, motivo?: string, mensaje?: string}[], nowMs?: number, porDia?: number}} p
 * @returns {{estado: string, nota: string, hoy: number, esperados: number, ultimo: string|null, errorsSeguidos: number}}
 */
export function evaluarPinterest({ historial = [], errores = [], nowMs = Date.now(), porDia = 5 } = {}) {
  const VERDE = '🟢', AMARILLO = '🟡', ROJO = '🔴';
  const hoyFecha = diaBA(nowMs);
  const hoy = historial.filter((h) => diaBA(Date.parse(h.at)) === hoyFecha).length;
  const hora = horaBA(nowMs);
  const horaMin = Number(hora.slice(0, 2)) * 60 + Number(hora.slice(3));
  // Un turno cuenta como «esperado» 30 min después de su hora.
  const esperados = Math.min(
    porDia,
    TURNOS_PIN.filter((t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3)) + 30 <= horaMin).length,
  );
  const ultimoMs = Math.max(0, ...historial.map((h) => Date.parse(h.at)).filter(Number.isFinite));
  const ultimo = ultimoMs ? `${diaBA(ultimoMs)} ${horaBA(ultimoMs)}` : null;
  const seguidos = errores
    .filter((e) => Date.parse(e.at) > ultimoMs)
    .sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
  const ultimoError = seguidos.at(-1);
  const motivo = ultimoError ? ultimoError.motivo ?? motivoCorto(ultimoError.mensaje) : '';
  const horasSin = ultimoMs ? minutosEnVentana(ultimoMs, nowMs) / 60 : Infinity;

  const base = `hoy ${hoy}/${porDia} (tocaban ${esperados} a las ${hora}), último pin ${ultimo ?? 'ninguno'}`;
  if (seguidos.length >= 2) return { estado: ROJO, nota: `${base}; las últimas ${seguidos.length} corridas dieron error: ${motivo}.`, hoy, esperados, ultimo, errorsSeguidos: seguidos.length };
  if (horasSin > MAX_HORAS_SIN_PIN)
    return { estado: ROJO, nota: `${base}; pasaron ${Number.isFinite(horasSin) ? `${Math.floor(horasSin)} h` : 'más de 8 h'} de horario de publicación sin pin${motivo ? ` (último error: ${motivo})` : ''}.`, hoy, esperados, ultimo, errorsSeguidos: seguidos.length };
  if (hoy < esperados) return { estado: AMARILLO, nota: `${base}; van menos de los esperados${motivo ? ` (último error: ${motivo})` : ''}.`, hoy, esperados, ultimo, errorsSeguidos: seguidos.length };
  return { estado: VERDE, nota: `${base}.`, hoy, esperados, ultimo, errorsSeguidos: seguidos.length };
}
