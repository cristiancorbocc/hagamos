// Crea en la Unión Europea las bases que falten y escribe wrangler.subida.toml con sus números. No borra ni cambia nada.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const VERSION = 'wrangler@4.172.1';
const wrangler = (...args) => execFileSync('npx', ['--yes', VERSION, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });
const listar = () => {
  const salida = wrangler('d1', 'list', '--json');
  return JSON.parse(salida.slice(salida.indexOf('[')));
};

let config = readFileSync('wrangler.toml', 'utf8');
const nombres = [...config.matchAll(/^database_name = "([a-z-]+)"$/gm)].map((m) => m[1]);
let bases = listar();
for (const nombre of nombres) {
  if (bases.some((b) => b.name === nombre)) continue;
  wrangler('d1', 'create', nombre, '--jurisdiction', 'eu');
  console.log(`Base creada en la Unión Europea: ${nombre}`);
}
bases = listar();
for (const nombre of nombres) {
  const id = bases.find((b) => b.name === nombre)?.uuid;
  if (!/^[0-9a-f-]{36}$/.test(id ?? '')) throw new Error(`No encuentro la base ${nombre}`);
  config = config.replace(`PENDIENTE-${nombre}`, id);
}
writeFileSync('wrangler.subida.toml', config);
