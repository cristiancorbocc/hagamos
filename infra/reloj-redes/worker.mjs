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

/** Las expresiones cron de wrangler.toml (en UTC). */
export const CRONS = ['57 10,0 * * *', '12 11,1 * * *', '27 13,15,18,20,21,23 * * *', '42 13,15,18,20,21,23 * * *'];

export async function dispatch(env, fetchImpl = globalThis.fetch) {
  const res = await fetchImpl(`https://api.github.com/repos/${REPO}/actions/workflows/${WORKFLOW}/dispatches`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.GITHUB_TOKEN}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'chehagamos-reloj-redes',
    },
    body: JSON.stringify({ ref: 'main' }),
  });
  if (res.status !== 204) throw new Error(`GitHub respondió ${res.status}`);
  return res.status;
}

export default {
  async scheduled(_event, env, ctx) {
    ctx.waitUntil(dispatch(env));
  },
};
