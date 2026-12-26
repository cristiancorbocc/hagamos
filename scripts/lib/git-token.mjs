// Credenciales de git solo para el proceso que guarda en main (auditoría SEG-02, 10/12/2026).
//
// Los checkouts de los flujos van con `persist-credentials: false`: el token de Actions ya no queda escrito en
// .git/config, donde lo podía leer cualquier paso del job (npm ci, pip, Remotion, ffmpeg) y cualquier artefacto que se
// llevara la carpeta. El paso que guarda recibe el token por env (`GIT_PUSH_TOKEN: ${{ github.token }}`) y git lo usa
// por GIT_CONFIG_COUNT (git 2.31 o más nuevo): vive en el entorno de ese proceso de git y nunca en disco. git no imprime
// la cabecera en ningún mensaje. Además apaga los hooks de git en ese proceso, así un hook plantado en un paso anterior
// no corre con el token a mano. Sin GIT_PUSH_TOKEN (sesiones locales, tests) no agrega nada: git usa lo de la compu.
//
//   import { entornoGit } from '../lib/git-token.mjs'   → env extra para spawn('git', …) (guardar.mjs, registro.mjs)
//   node scripts/lib/git-token.mjs <args de git>        → corre git con ese env (pasos de shell: pull y push)
//   node scripts/lib/git-token.mjs empujar              → pull --rebase + push con 4 intentos (robots que guardan 1 vez)
//     EMPUJAR_PREFERIR_MAIN="a b"                      → en un choque de esos archivos generados gana main
import { spawnSync } from 'node:child_process';

export const CABECERA = 'http.https://github.com/.extraheader';

/** Variables de entorno que le dan a git el token del paso (o {} si el paso no lo tiene).
 * @param {any} [env]
 */
export function entornoGit(env = process.env) {
  const token = env.GIT_PUSH_TOKEN;
  if (!token) return {};
  const basic = Buffer.from(`x-access-token:${token}`).toString('base64');
  return {
    GIT_CONFIG_COUNT: '2',
    GIT_CONFIG_KEY_0: CABECERA,
    GIT_CONFIG_VALUE_0: `AUTHORIZATION: basic ${basic}`,
    GIT_CONFIG_KEY_1: 'core.hooksPath',
    GIT_CONFIG_VALUE_1: '/dev/null',
  };
}

/**
 * Sumar lo propio sobre el main de ese momento y empujar, con reintentos (los robots y las rutinas empujan a main todo el
 * día: un solo `pull --rebase` + `push` pierde el reporte si otro empujó en el medio). `git(args)` devuelve el código de
 * salida. Un rebase que choca se aborta antes de reintentar. → true si quedó empujado.
 * @param {any} git
 * @param {Record<string, any>} opts
 */
export function empujarConReintentos(git, { intentos = 4, esperaMs = 4000, preferirMain = [] } = {}) {
  for (let i = 1; i <= intentos; i++) {
    if (git(['pull', '--rebase', 'origin', 'main']) !== 0 && !resolverConMain(git, preferirMain)) {
      git(['rebase', '--abort']);
    } else if (git(['push']) === 0) {
      return true;
    }
    if (i < intentos) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, i * esperaMs);
  }
  return false;
}

/**
 * Choque en archivos generados (26/12/2026: la agenda de las 03:30, atrasada por GitHub, chocó en content/events.json
 * con la agenda desde la PC, que había subido 2 min antes una importación completa). En esos archivos gana la versión
 * de main (en un rebase, `--ours` es main): es la más nueva. Si queda otro archivo en conflicto, no resuelve nada.
 * Si lo propio queda vacío, se saltea. → true si el rebase quedó terminado.
 * @param {any} git
 * @param {string[]} archivos
 */
export function resolverConMain(git, archivos) {
  if (!archivos.length) return false;
  for (const f of archivos) {
    if (git(['checkout', '--ours', '--', f]) === 0) git(['add', '--', f]);
  }
  // --quiet sale con 1 si queda algún archivo sin resolver.
  if (git(['diff', '--quiet', '--diff-filter=U']) !== 0) return false;
  if (git(['-c', 'core.editor=true', 'rebase', '--continue']) === 0) return true;
  return git(['rebase', '--skip']) === 0;
}

if (process.argv[1]?.endsWith('git-token.mjs')) {
  if (!process.env.GIT_PUSH_TOKEN && process.env.GITHUB_ACTIONS === 'true') {
    console.log('::error::Falta GIT_PUSH_TOKEN en el env de este paso: sin él git no puede guardar en main (persist-credentials: false).');
    process.exit(1);
  }
  if (process.argv[2] === 'empujar') {
    const env = { ...process.env, ...entornoGit() };
    const preferirMain = (process.env.EMPUJAR_PREFERIR_MAIN ?? '').split(/\s+/).filter(Boolean);
    const ok = empujarConReintentos((/** @type {any} */ a) => spawnSync('git', a, { stdio: 'inherit', env }).status ?? 1, { preferirMain });
    process.exit(ok ? 0 : 1);
  }
  const r = spawnSync('git', process.argv.slice(2), { stdio: 'inherit', env: { ...process.env, ...entornoGit() } });
  process.exit(r.status ?? 1);
}
