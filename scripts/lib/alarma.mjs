// Alarma de robots (dueño, 09/12/2026; auditoría AUT-02): reglas puras, sin red, para poder testearlas.
// Un robot está "caído" cuando sus últimas corridas de main terminaron en rojo tantas veces seguidas como su umbral.
// Los que corren muchas veces por día avisan con 2 seguidas para no hacer ruido; los diarios, con la primera.

/** Robots vigilados: archivo del workflow, nombre para el aviso y cuántas corridas seguidas en rojo hacen falta. */
export const ROBOTS = [
  { archivo: 'agenda-diaria.yml', nombre: 'Agenda diaria (03:30)', umbral: 1 },
  { archivo: 'analytics-diario.yml', nombre: 'Analytics diario', umbral: 1 },
  { archivo: 'buscadores.yml', nombre: 'Avisar a buscadores', umbral: 1 },
  { archivo: 'banco-libre.yml', nombre: 'Banco sin créditos', umbral: 1 },
  { archivo: 'videos-banco.yml', nombre: 'Banco de videos', umbral: 2 },
  { archivo: 'ci.yml', nombre: 'CI', umbral: 2 },
  { archivo: 'guardian.yml', nombre: 'Guardián del sitio', umbral: 1 },
  { archivo: 'pistas-redes.yml', nombre: 'Pistas de redes (00:20)', umbral: 1 },
  { archivo: 'redes.yml', nombre: 'Redes', umbral: 2 },
  { archivo: 'reporte-diario.yml', nombre: 'Reporte diario', umbral: 1 },
  { archivo: 'reporte-semanal.yml', nombre: 'Reporte semanal', umbral: 1 },
  { archivo: 'semanal.yml', nombre: 'Resumen semanal', umbral: 1 },
  // Sube el sitio a Cloudflare desde GitHub (10/12/2026). Corre muchas veces por día: avisa con 2 seguidas en rojo.
  { archivo: 'subida-cloudflare.yml', nombre: 'Subida a Cloudflare', umbral: 2 },
  { archivo: 'voces.yml', nombre: 'Voces', umbral: 2 },
];

export const ETIQUETA = 'alarma';
export const marca = (archivo) => `<!-- alarma:${archivo} -->`;

/** Corridas que cuentan: terminadas, de main, que no sean de pull requests ni canceladas o salteadas. */
export function corridasQueCuentan(runs) {
  return runs.filter(
    (r) =>
      r.status === 'completed' &&
      r.head_branch === 'main' &&
      r.event !== 'pull_request' &&
      r.conclusion !== 'cancelled' &&
      r.conclusion !== 'skipped',
  );
}

/** Cuántas corridas seguidas en rojo lleva, de la más nueva hacia atrás (runs ordenadas de nueva a vieja). */
export function rachaRoja(runs) {
  const r = corridasQueCuentan(runs);
  const i = r.findIndex((x) => x.conclusion === 'success');
  return i === -1 ? r.length : i;
}

/**
 * Qué hacer con el aviso de un robot: 'abrir', 'actualizar', 'cerrar' o 'nada'.
 * Si ya hay un aviso abierto y sigue en rojo, se actualiza aunque esté bajo el umbral (no se cierra hasta un verde).
 */
export function decidir(robot, runs, abierto) {
  const cuentan = corridasQueCuentan(runs);
  if (!cuentan.length) return { accion: 'nada', seguidas: 0 };
  const seguidas = rachaRoja(runs);
  if (seguidas === 0) return { accion: abierto ? 'cerrar' : 'nada', seguidas, ultima: cuentan[0] };
  if (abierto) return { accion: 'actualizar', seguidas, ultima: cuentan[0] };
  return { accion: seguidas >= robot.umbral ? 'abrir' : 'nada', seguidas, ultima: cuentan[0] };
}

const horaBA = (iso) =>
  new Date(Date.parse(iso) - 3 * 3600e3).toISOString().replace(/^\d{4}-(\d{2})-(\d{2})T(\d{2}:\d{2}).*$/, '$2/$1 $3');

/** Texto del aviso: sin números del negocio (repo público), con dónde falló y el link a la corrida. */
export function cuerpo(robot, { seguidas, ultima }, pasos = []) {
  const donde = pasos.length ? pasos.map((p) => `- ${p}`).join('\n') : '- (sin detalle de pasos: mirá la corrida)';
  return [
    marca(robot.archivo),
    `**${robot.nombre}** está en rojo: ${seguidas} corrida${seguidas === 1 ? '' : 's'} seguida${seguidas === 1 ? '' : 's'}. ` +
      `Última: ${horaBA(ultima.updated_at ?? ultima.created_at)} (hora de Buenos Aires).`,
    '',
    'Dónde falló:',
    donde,
    '',
    `Corrida: ${ultima.html_url}`,
    '',
    'Lo lee el orquestador en su parte y despacha el arreglo. Este aviso se cierra solo con la próxima corrida verde.',
  ].join('\n');
}

/** Pasos que fallaron en una corrida (respuesta de /actions/runs/{id}/jobs). */
export function pasosFallidos(jobs) {
  return (jobs ?? [])
    .filter((j) => j.conclusion === 'failure' || j.conclusion === 'timed_out')
    .map((j) => {
      const pasos = (j.steps ?? []).filter((s) => s.conclusion === 'failure').map((s) => s.name);
      return pasos.length ? `${j.name}: ${pasos.join(', ')}` : j.name;
    });
}

// Latido del reloj de redes (RED-10, 17/12/2026): el Worker de Cloudflare (infra/reloj-redes/worker.mjs) pide redes.yml
// con workflow_dispatch a T−3 y T+12 de CADA turno de TURNOS_UTC, haya pieza o no, feriado o no (la cadencia de 6 u 4 por
// día la decide el robot, no el Worker). Si pasaron más de 10 minutos del turno y GitHub no registra ningún
// workflow_dispatch de redes.yml creado desde 10 minutos antes del turno, el Worker no disparó.
import { TURNOS_UTC } from '../../infra/reloj-redes/worker.mjs';

export const RELOJ = { archivo: 'reloj-redes', nombre: 'Reloj de redes (Worker)' };
/** Minutos después del turno que se espera antes de dar la alarma (el Worker pide a T−3). */
export const RELOJ_GRACIA_MIN = 10;
/** Cuánto hacia atrás se mira el último turno (más viejo que esto ya no se alarma). */
export const RELOJ_VENTANA_MIN = 180;

/** Último turno vencido (epoch ms y "HH:MM" de Buenos Aires) cuyo plazo de gracia ya pasó, dentro de la ventana; o null. */
export function turnoVencido(ahora, turnosUtc = TURNOS_UTC) {
  const dia = Math.floor(ahora / 86400e3) * 86400e3;
  let mejor = null;
  for (const delta of [-1, 0]) {
    for (const hhmm of turnosUtc) {
      const [h, m] = hhmm.split(':').map(Number);
      const t = dia + delta * 86400e3 + (h * 60 + m) * 60e3;
      const pasaron = (ahora - t) / 60e3;
      if (pasaron > RELOJ_GRACIA_MIN && pasaron <= RELOJ_VENTANA_MIN && (!mejor || t > mejor.t)) mejor = { t, hora: horaBAdeEpoch(t) };
    }
  }
  return mejor;
}

const horaBAdeEpoch = (t) => new Date(t - 3 * 3600e3).toISOString().slice(11, 16);

/**
 * ¿El Worker disparó ese turno? `runs` = corridas de redes.yml (cualquier estado). Cuenta un workflow_dispatch creado
 * desde 10 minutos antes del turno. Devuelve { turno, disparo } o null si no hay turno vencido que evaluar.
 */
export function evaluarReloj(ahora, runs, turnosUtc = TURNOS_UTC) {
  const turno = turnoVencido(ahora, turnosUtc);
  if (!turno) return null;
  const desde = turno.t - 10 * 60e3;
  const disparo = (runs ?? []).some((r) => r.event === 'workflow_dispatch' && Date.parse(r.created_at) >= desde);
  return { turno, disparo };
}

/** Misma convención que decidir(): 'abrir', 'cerrar' o 'nada' (si falta la lista de corridas no se alarma). */
export function decidirReloj(ahora, runs, abierto, turnosUtc = TURNOS_UTC) {
  const ev = evaluarReloj(ahora, runs, turnosUtc);
  if (!ev) return { accion: 'nada' };
  if (ev.disparo) return { accion: abierto ? 'cerrar' : 'nada', turno: ev.turno };
  return { accion: abierto ? 'actualizar' : 'abrir', turno: ev.turno };
}

export function cuerpoReloj(turno) {
  return [
    marca(RELOJ.archivo),
    `**${RELOJ.nombre}**: el reloj de redes (Worker) no disparó el turno de las ${turno.hora} (hora de Buenos Aires). ` +
      'Pasaron más de 10 minutos y GitHub no registra ninguna corrida de redes.yml pedida por el Worker para ese turno.',
    '',
    'Qué mirar: Cloudflare → Workers → reloj-redes → Logs / Triggers (crons) y que el secreto GITHUB_TOKEN del Worker no haya vencido.',
    'Mientras tanto, el cron de respaldo de GitHub (T+23) publica con atraso.',
    '',
    'Este aviso se cierra solo cuando el Worker vuelve a disparar un turno.',
  ].join('\n');
}

// Respaldo de los robots semanales (21/12/2026): GitHub larga tarde las crons de los lunes (el 14/12 el reporte semanal de
// las 08:30 salió a las 10:14 y el resumen a las 10:44 de Buenos Aires) y puede saltearlas, como hizo con los diarios el
// 12/12. El 21/12 la rutina de las 09:00 no encontró el mail del reporte porque GitHub todavía no lo había largado.
// La alarma la pide el Worker (infra/reloj-redes) unas 16 veces por día: los lunes, si un robot semanal no arrancó
// `espera` minutos después de su horario, lo pide ella. Horarios en UTC (Buenos Aires = UTC−3).
export const SEMANALES = [
  // Reporte semanal (el mail del lunes): cron 09:30Z = 06:30 de Buenos Aires; el Worker pide la alarma a las 10:57Z.
  { archivo: 'reporte-semanal.yml', nombre: 'Reporte semanal', desde: '09:30', espera: 60 },
  // Resumen semanal: cron 11:47Z (después de las métricas de redes). Espera más para no correr dos veces si GitHub
  // solo lo atrasa (el 14/12 arrancó 2 h tarde). La alarma de las 13:27Z todavía espera; lo pide la de las 15:27Z.
  { archivo: 'semanal.yml', nombre: 'Resumen semanal', desde: '11:47', espera: 180 },
];

/**
 * ¿Hay que pedir este robot semanal? Solo los lunes (UTC), pasada la espera desde su horario y si GitHub no registra
 * ninguna corrida suya (de cualquier tipo y estado) creada desde ese horario. `runs` = corridas del workflow.
 */
export function semanalPendiente(ahora, robot, runs) {
  const fecha = new Date(ahora);
  if (fecha.getUTCDay() !== 1) return false;
  const [h, m] = robot.desde.split(':').map(Number);
  const desde = Math.floor(ahora / 86400e3) * 86400e3 + (h * 60 + m) * 60e3;
  if (ahora - desde < robot.espera * 60e3) return false;
  return !(runs ?? []).some((r) => Date.parse(r.created_at) >= desde);
}
