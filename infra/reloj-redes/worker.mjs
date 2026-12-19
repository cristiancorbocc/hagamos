// Reloj del robot de redes (04/12/2026). GitHub larga tarde o directamente saltea las corridas programadas de
// .github/workflows/redes.yml (el 04/12 largó 4 de las 15 que tocaban entre las 07:30 y las 15:30 y el turno de las 15:30 no
// salió solo). Este Worker de Cloudflare (plan gratis, cron al minuto) le pide a GitHub que corra el robot
// 3 minutos antes de cada turno y, por las dudas, otra vez 12 minutos después. El robot nunca publica dos veces
// (content/social/publicado/) y acepta publicar hasta 10 minutos antes del turno.
// Secreto del Worker: GITHUB_TOKEN = token "fine-grained" solo del repo hagamos, permiso Actions: Read and write.
// Instalación (la hace el dueño, son 5 minutos): infra/reloj-redes/README.md.

export const REPO = 'cristiancorbocc/hagamos';
export const WORKFLOW = 'redes.yml';

/** Turnos de Buenos Aires y su hora UTC (UTC−3). Tiene que coincidir con SLOT_STEM de scripts/social/validate.mjs. */
export const TURNOS_UTC = ['11:00', '13:30', '15:30', '18:30', '20:30', '21:30', '23:30', '01:00'];

// Robots diarios (12/12/2026): ese día GitHub salteó las corridas programadas de la agenda (03:30), Analytics (04:30)
// y el guardián (06:00). Con una sola cron más (CRON_DIARIOS), el Worker mira a los 45 de cada hora si el robot ya
// corrió desde su horario y, si no, lo pide. Hora UTC → workflow y desde qué minuto UTC cuenta como "ya corrió".
export const CRON_DIARIOS = '45 3,6,7,9 * * *';
export const ROBOTS_DIARIOS = {
  // Pistas de redes (13/12/2026): su cron de las 00:20 de Buenos Aires no largó la primera noche.
  3: { workflow: 'pistas-redes.yml', desde: '03:20' },
  6: { workflow: 'agenda-diaria.yml', desde: '06:30' },
  7: { workflow: 'analytics-diario.yml', desde: '07:30' },
  9: { workflow: 'guardian.yml', desde: '09:00' },
};

/** Las expresiones cron de wrangler.toml (en UTC). */
export const CRONS = ['57 10,0 * * *', '12 11,1 * * *', '27 13,15,18,20,21,23 * * *', '42 13,15,18,20,21,23 * * *', CRON_DIARIOS];

const headers = (env) => ({
  Authorization: `Bearer ${env.GITHUB_TOKEN}`,
  Accept: 'application/vnd.github+json',
  'X-GitHub-Api-Version': '2022-11-28',
  'User-Agent': 'chehagamos-reloj-redes',
});

export async function dispatch(env, fetchImpl = globalThis.fetch, workflow = WORKFLOW) {
  const res = await fetchImpl(`https://api.github.com/repos/${REPO}/actions/workflows/${workflow}/dispatches`, {
    method: 'POST',
    headers: { ...headers(env), 'Content-Type': 'application/json' },
    body: JSON.stringify({ ref: 'main' }),
  });
  if (res.status !== 204) throw new Error(`GitHub respondió ${res.status}`);
  return res.status;
}

/** ¿El workflow ya arrancó (programado o a mano) desde `desdeIso`? */
export async function yaCorrio(env, workflow, desdeIso, fetchImpl = globalThis.fetch) {
  const url = `https://api.github.com/repos/${REPO}/actions/workflows/${workflow}/runs?branch=main&per_page=1&created=%3E%3D${encodeURIComponent(desdeIso)}`;
  const res = await fetchImpl(url, { headers: headers(env) });
  if (!res.ok) throw new Error(`GitHub respondió ${res.status}`);
  const datos = await res.json();
  return (datos.total_count ?? 0) > 0;
}

/** Robot diario de respaldo: lo pide solo si GitHub no lo largó desde su horario. Devuelve qué hizo. */
export async function robotDiario(env, scheduledTime, fetchImpl = globalThis.fetch) {
  const ahora = new Date(scheduledTime);
  const robot = ROBOTS_DIARIOS[ahora.getUTCHours()];
  if (!robot) return 'nada';
  const desde = `${ahora.toISOString().slice(0, 10)}T${robot.desde}:00Z`;
  if (await yaCorrio(env, robot.workflow, desde, fetchImpl)) return `ya corrió ${robot.workflow}`;
  await dispatch(env, fetchImpl, robot.workflow);
  return `pedido ${robot.workflow}`;
}

// Alarma de robots (16/12/2026): su cron de cada 15 min la larga GitHub unas 2 veces por día, así un robot caído
// avisaba horas tarde y el aviso seguía abierto horas después de volver a verde (#37). Con cada pedido de redes
// (~16 por día) el Worker pide también la alarma; si ese pedido falla, el de redes no se entera.
export const ALARMA = 'alarma.yml';

/** Turno de redes y, después, la alarma de robots. Devuelve qué pidió. */
export async function turno(env, fetchImpl = globalThis.fetch) {
  await dispatch(env, fetchImpl);
  try {
    await dispatch(env, fetchImpl, ALARMA);
    return `pedido ${WORKFLOW} y ${ALARMA}`;
  } catch {
    return `pedido ${WORKFLOW}`;
  }
}

export default {
  async scheduled(event, env, ctx) {
    ctx.waitUntil(event?.cron === CRON_DIARIOS ? robotDiario(env, event.scheduledTime) : turno(env));
  },
};
