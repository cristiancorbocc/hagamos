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
import { spawnSync } from 'node:child_process';

export const CABECERA = 'http.https://github.com/.extraheader';

/** Variables de entorno que le dan a git el token del paso (o {} si el paso no lo tiene). */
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

if (process.argv[1]?.endsWith('git-token.mjs')) {
  if (!process.env.GIT_PUSH_TOKEN && process.env.GITHUB_ACTIONS === 'true') {
    console.log('::error::Falta GIT_PUSH_TOKEN en el env de este paso: sin él git no puede guardar en main (persist-credentials: false).');
    process.exit(1);
  }
  const r = spawnSync('git', process.argv.slice(2), { stdio: 'inherit', env: { ...process.env, ...entornoGit() } });
  process.exit(r.status ?? 1);
}
