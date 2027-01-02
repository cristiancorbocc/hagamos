// Puntualidad de los robots de GitHub Actions contra su horario (automatizaciones, 11/12/2026).
// GitHub atrasa los crons hasta 2 h, y el parte del orquestador no decía cuánto. Acá se compara el horario del cron
// (leído del propio .github/workflows/<flujo>.yml, así no se desfasa) con la hora del último commit que dejó el robot
// en el repo (autor fijo de cada robot). Sin API de GitHub, sin token: solo `git log`.
//
// Semáforo: 🟢 llegó dentro de 30 min; 🟡 hasta 2 h; 🔴 más de 2 h o no llegó. Un robot que falla no deja su commit:
// se ve como "no llegó". (La alarma de robots, scripts/alarma.mjs, es la que abre el aviso con el motivo.)

export const VERDE = '🟢';
export const AMARILLO = '🟡';
export const ROJO = '🔴';
export const MIN_VERDE = 30;
export const MIN_AMARILLO = 120;
// Robots con respaldo del Worker (infra/reloj-redes: mira a los :45 y los pide si no corrieron). GitHub llega tarde
// con el cron a la hora en punto casi todos los días (guardián: 47 a 49 min del 13 al 18/12, siempre guardado ~09:59
// UTC = respaldo de las 09:45 + lo que tarda). Eso es demora normal, no falla: verde hasta MIN_VERDE_RESPALDO. Pasado
// ese margen, o si el robot no corre, sigue amarillo/rojo como siempre.
export const MIN_VERDE_RESPALDO = 60;

/**
 * Robots de Actions con cron propio que dejan un commit en main (la alarma y los de redes se miden aparte).
 * `duraMin`: lo que tarda el robot desde que arranca hasta que guarda; se resta, así el atraso es el del cron.
 * `cron`: el horario (UTC) de los que ya corren en el servidor propio; su flujo de GitHub quedó solo a mano, sin cron.
 */
export const ROBOTS_RELOJ = [
  { id: 'agenda-diaria', nombre: 'Agenda + Quality Gate', flujo: 'agenda-diaria.yml', autor: 'hagamos-agenda-bot', duraMin: 12, respaldo: true },
  { id: 'analytics-diario', nombre: 'Analytics diario', flujo: 'analytics-diario.yml', autor: 'hagamos-analytics-bot', duraMin: 3, cron: ['30 7 * * *'] },
  { id: 'guardian', nombre: 'Robot guardián', flujo: 'guardian.yml', autor: 'hagamos-guardian-bot', duraMin: 12, cron: ['0 9 * * *'] },
  { id: 'pistas-redes', nombre: 'Pistas de redes', flujo: 'pistas-redes.yml', autor: 'hagamos-pistas-bot', duraMin: 1, cron: ['20 3 * * *'] },
  { id: 'semanal', nombre: 'Resumen semanal (lunes)', flujo: 'semanal.yml', autor: 'hagamos-semanal-bot', duraMin: 4 },
];

/** Valores que acepta un campo de cron: '*', número, lista '1,2,3' (lo que usan nuestros flujos). */
function campo(texto, min, max) {
  if (texto === '*') return Array.from({ length: max - min + 1 }, (_, i) => min + i);
  const v = texto.split(',').map((x) => Number(x));
  if (v.some((n) => !Number.isInteger(n) || n < min || n > max)) throw new Error(`cron no soportado: ${texto}`);
  return v;
}

/** '30 6 * * *' → { minutos, horas, dias } (UTC; días 0 a 6, domingo 0; día del mes y mes solo con '*'). */
export function parseCron(expr) {
  const p = expr.trim().split(/\s+/);
  if (p.length !== 5 || p[2] !== '*' || p[3] !== '*') throw new Error(`cron no soportado: ${expr}`);
  return { minutos: campo(p[0], 0, 59), horas: campo(p[1], 0, 23), dias: campo(p[4], 0, 6) };
}

/** Los `- cron: '...'` de un flujo. */
export const crones = (yaml = '') => [...yaml.matchAll(/^\s*-\s*cron:\s*['"]([^'"]+)['"]/gm)].map((m) => m[1]);

/** Horario de un robot: el fijo de los que corren en el servidor propio o el de su flujo de GitHub. */
export const horarioDe = (robot, leerFlujo) => robot.cron ?? crones(leerFlujo(robot.flujo));

/** Última hora programada (ms, UTC) que ya pasó, entre todos los crones; null si no hay ninguna en los últimos 8 días. */
export function ultimaProgramada(ahoraMs, expresiones) {
  let mejor = null;
  for (const expr of expresiones) {
    const { minutos, horas, dias } = parseCron(expr);
    const base = new Date(ahoraMs);
    base.setUTCHours(0, 0, 0, 0);
    for (let d = 0; d <= 8; d++) {
      const dia = new Date(base.getTime() - d * 864e5);
      if (!dias.includes(dia.getUTCDay())) continue;
      for (const h of horas)
        for (const m of minutos) {
          const t = dia.getTime() + (h * 60 + m) * 60e3;
          if (t <= ahoraMs && (mejor == null || t > mejor)) mejor = t;
        }
    }
  }
  return mejor;
}

/**
 * Semáforo de un robot. `corridaMs`: hora del último commit que dejó (null = nunca). Atraso = corrida - programada -
 * duración. Si el último commit es anterior a la hora programada y ya pasó el plazo, no llegó.
 */
export function evaluarReloj(robot, { ahoraMs, programadaMs, corridaMs, cronCambioMs = null }) {
  const base = { id: robot.id, nombre: robot.nombre };
  if (programadaMs == null) return { ...base, estado: VERDE, atrasoMin: null, nota: 'sin horario reciente que medir' };
  // Si el cron se cambió después de la hora que se mide, esa hora no era la del robot (semanal: cron nuevo del 16/12 contra
  // la corrida del lunes 14/12 con el cron viejo = "182 min tarde" falso). Se mide desde la próxima vez que toque.
  if (cronCambioMs != null && programadaMs < cronCambioMs)
    return { ...base, estado: VERDE, atrasoMin: null, nota: 'cron cambiado después de la última hora programada: se mide desde la próxima' };
  const verde = robot.respaldo ? MIN_VERDE_RESPALDO : MIN_VERDE;
  const dura = (robot.duraMin ?? 0) * 60e3;
  const min = (ms) => Math.round(ms / 60e3);
  const hhmm = (ms) => new Date(ms - 3 * 3600e3).toISOString().slice(5, 16).replace('T', ' ');
  const horario = `${hhmm(programadaMs)} ART`;
  if (corridaMs != null && corridaMs >= programadaMs) {
    const atrasoMin = Math.max(0, min(corridaMs - programadaMs - dura));
    const estado = atrasoMin <= verde ? VERDE : atrasoMin <= MIN_AMARILLO ? AMARILLO : ROJO;
    return { ...base, estado, atrasoMin, nota: `tocaba ${horario}; guardó ${hhmm(corridaMs)}, atraso ${atrasoMin} min` };
  }
  const espera = Math.max(0, min(ahoraMs - programadaMs - dura));
  if (espera <= verde) return { ...base, estado: VERDE, atrasoMin: null, nota: `tocaba ${horario}; todavía en plazo (${espera} min)` };
  const estado = espera <= MIN_AMARILLO ? AMARILLO : ROJO;
  return { ...base, estado, atrasoMin: espera, nota: `tocaba ${horario} y no llegó (van ${espera} min)${corridaMs == null ? '' : `; lo último fue ${hhmm(corridaMs)}`}` };
}

/**
 * Hora que se mide: el PRIMER guardado desde la hora programada (no el último). Si GitHub larga tarde la cron después
 * de que el reloj de Cloudflare ya la pidió a tiempo, el segundo commit no tiene que tapar al primero (16/12/2026: las
 * pistas guardaron 00:46 y la cron atrasada 11:34 las marcaba 673 min tarde). Sin guardado desde entonces, el último.
 * `tiemposMs`: horas de los commits del robot, en cualquier orden.
 */
export function corridaAMedir(tiemposMs, programadaMs) {
  const ts = tiemposMs.filter((t) => Number.isFinite(t) && t > 0);
  if (!ts.length) return null;
  const desde = programadaMs == null ? [] : ts.filter((t) => t >= programadaMs);
  return desde.length ? Math.min(...desde) : Math.max(...ts);
}

/** Peor estado de la lista. */
export const peorReloj = (rs) => (rs.some((r) => r.estado === ROJO) ? ROJO : rs.some((r) => r.estado === AMARILLO) ? AMARILLO : VERDE);

/**
 * Agenda desde la PC del dueño (18/12/2026): tarea de Windows diaria, sin cron de Actions. Se mide por su último commit
 * ("Agenda desde la PC: …"). Hasta 36 h, verde; hasta 4 días (PC apagada un finde largo), amarillo; después, rojo:
 * Teatrina deja de sumar lo nuevo (lo ya importado sigue mientras esté vigente).
 */
export function evaluarAgendaPc({ ahoraMs, ultimaMs, copiaCorta = false }) {
  const base = { id: 'agenda-pc', nombre: 'Agenda desde la PC (Teatrina)' };
  // 23/12/2026: en una copia corta (shallow) el último commit de la PC puede no estar en la historia local: el 23/12
  // dio «nunca subió» (rojo) cuando había subido el 21/12. Sin historia completa no se afirma un rojo.
  if (ultimaMs == null && copiaCorta)
    return { ...base, estado: AMARILLO, atrasoMin: null, nota: 'no se pudo medir: la copia del repo es corta (git fetch --unshallow y repetí)' };
  if (ultimaMs == null) return { ...base, estado: ROJO, atrasoMin: null, nota: 'nunca subió: revisar la tarea de Windows y agenda-pc.log' };
  const horas = Math.round((ahoraMs - ultimaMs) / 3_600_000);
  if (horas <= 36) return { ...base, estado: VERDE, atrasoMin: null, nota: `subió hace ${horas} h` };
  const nota = `no sube hace ${horas} h: prender la PC o mirar C:\\Users\\ACER\\HAGAMOS_agenda-pc\\agenda-pc.log`;
  return { ...base, estado: horas <= 96 ? AMARILLO : ROJO, atrasoMin: (horas - 24) * 60, nota };
}
