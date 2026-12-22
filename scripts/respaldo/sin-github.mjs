// Guarda lo que NO está en GitHub, para que el respaldo no tenga que copiar todo .git (22/12/2026: .git pasó de 5 a
// 10,6 GB y llenó los 15 GB del Drive). Deja en <carpeta>: commits sin subir de todas las ramas y copias de trabajo
// (commits-sin-subir.bundle) y los cambios guardados aparte (stash-N.patch).
// Uso: node scripts/respaldo/sin-github.mjs <carpeta> [--repo <carpeta>]
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const args = process.argv.slice(2);
const carpeta = args[0];
const repo = args.includes('--repo') ? args[args.indexOf('--repo') + 1] : process.cwd();
if (!carpeta) { console.error('falta la carpeta'); process.exit(1); }
const git = (...a) => execFileSync('git', a, { cwd: repo, encoding: 'utf8', maxBuffer: 1 << 29, stdio: ['ignore', 'pipe', 'pipe'] });

git('fetch', '-q', 'origin');
fs.mkdirSync(carpeta, { recursive: true });
const bundle = path.join(carpeta, 'commits-sin-subir.bundle');
const nuevo = `${bundle}.nuevo`;
const rango = ['--all', '--not', '--remotes=origin'];
const cuantos = Number(git('rev-list', '--count', ...rango).trim());
if (cuantos) {
  git('bundle', 'create', nuevo, ...rango);
  git('bundle', 'verify', nuevo);
  fs.renameSync(nuevo, bundle);
} else fs.rmSync(bundle, { force: true });

const stashes = git('stash', 'list', '--format=%H').trim().split('\n').filter(Boolean);
stashes.forEach((sha, i) => fs.writeFileSync(path.join(carpeta, `stash-${i}.patch`),
  execFileSync('git', ['stash', 'show', '-p', '--binary', '--include-untracked', sha], { cwd: repo, maxBuffer: 1 << 29 })));
for (const f of fs.readdirSync(carpeta)) {
  const m = /^stash-(\d+)\.patch$/.exec(f);
  if (m && Number(m[1]) >= stashes.length) fs.rmSync(path.join(carpeta, f));
}
const mb = fs.readdirSync(carpeta).reduce((t, f) => t + fs.statSync(path.join(carpeta, f)).size, 0) / 1e6;
console.log(`${cuantos} commits y ${stashes.length} stash sin GitHub guardados (${mb.toFixed(1)} MB)`);
