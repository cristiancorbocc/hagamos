// Crea en la Unión Europea las bases (y el lugar de las fotos) que falten y escribe wrangler.subida.toml. No borra ni cambia nada.
// Fotos y mails se prenden aparte, con las variables PASAPORCHE_FOTOS y PASAPORCHE_CORREO en "si".
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { env } from 'node:process';

const VERSION = 'wrangler@4.172.1';
const wrangler = (...args) => execFileSync('npx', ['--yes', VERSION, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });
const listar = () => {
  const salida = wrangler('d1', 'list', '--json');
  return JSON.parse(salida.slice(salida.indexOf('[')));
};

const prendida = (v) => /^s[ií]$/i.test((v ?? '').trim());
const avisar = (que, v) => console.log(`::notice::${que}: ${prendida(v) ? 'prendidas' : (v ?? '').trim() ? 'apagadas' : 'apagadas (la variable falta o está vacía)'}`);
avisar('Fotos', env.PASAPORCHE_FOTOS);
avisar('Entradas por mail', env.PASAPORCHE_CORREO);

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
if (prendida(env.PASAPORCHE_FOTOS)) {
  const deposito = 'pasaporche-fotos';
  if (!new RegExp(`\\b${deposito}\\b`).test(wrangler('r2', 'bucket', 'list', '--jurisdiction', 'eu'))) {
    wrangler('r2', 'bucket', 'create', deposito, '--jurisdiction', 'eu');
    console.log('Lugar para las fotos creado en la Unión Europea.');
  }
  config += `\n[[r2_buckets]]\nbinding = "FOTOS"\nbucket_name = "${deposito}"\njurisdiction = "eu"\n`;
}
if (prendida(env.PASAPORCHE_CORREO)) {
  config += '\n[[send_email]]\nname = "CORREO"\nallowed_sender_addresses = ["pasaporche@chehagamos.com"]\n';
}
writeFileSync('wrangler.subida.toml', config);
