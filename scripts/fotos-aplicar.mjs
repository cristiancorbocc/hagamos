// Robot de fotos de lugares, PASO B: aplica las fotos que alguien MIRÓ y aprobó (content/fotos/aprobadas.json).
//   node scripts/fotos-aplicar.mjs
// aprobadas.json: { "<id>": { "archivo": "<una de las candidatas>", "position": "bottom" (opcional) }, "<id>": null }
//   - archivo: pasa a scripts/place-photos.json (formato de siempre) y se baja con place-photos.mjs --solo=<ids>.
//   - null: descarta el lugar por 30 días (content/fotos/descartes.json); fotos-candidatas.mjs lo respeta.
// Lo aplicado se borra de aprobadas.json y de candidatas.json. Si place-photos.mjs no pudo con alguna (licencia,
// persona, Unsplash), se saca de place-photos.json, se descarta 30 días y se avisa.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fechaBA } from '../src/lib/fechaBA.ts';
import { planAplicacion, sumarAPlacePhotos } from './lib/fotos-candidatas.mjs';

const DIR = 'content/fotos';
const PP = 'scripts/place-photos.json';
const leer = (f, def) => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : def);
const guardar = (f, d, sangria = 2) => fs.writeFileSync(f, `${JSON.stringify(d, null, sangria)}\n`);

const aprobadas = leer(`${DIR}/aprobadas.json`, {});
if (!Object.keys(aprobadas).length) {
  console.log('Nada aprobado: no hay nada que aplicar.');
  process.exit(0);
}
const hoy = fechaBA();
const candidatas = leer(`${DIR}/candidatas.json`, []);
const descartes = leer(`${DIR}/descartes.json`, {});
const { aplicar, descartar, rechazar } = planAplicacion({ aprobadas, candidatas });
for (const r of rechazar) console.log(`rechazada ${r.id}: ${r.motivo}`);

const antes = fs.readFileSync(PP, 'utf8');
const lista = JSON.parse(antes);
const conAplicadas = sumarAPlacePhotos(lista, aplicar);
const fallidas = [];
if (aplicar.length) {
  fs.writeFileSync(PP, `${JSON.stringify(conAplicadas, null, 1)}\n`);
  const ids = aplicar.map((a) => a.id).join(',');
  const r = spawnSync(process.execPath, ['scripts/place-photos.mjs', PP, `--solo=${ids}`], { stdio: 'inherit' });
  const photos = fs.readFileSync('src/places/photos.ts', 'utf8');
  for (const a of aplicar) {
    const ok = photos.includes(`"${a.id}": {"file":${JSON.stringify(a.file)}`);
    if (!ok) fallidas.push(a.id);
  }
  if (r.status !== 0) console.log(`place-photos.mjs terminó con código ${r.status}`);
  if (fallidas.length) {
    console.log(`No se pudieron aplicar: ${fallidas.join(', ')} (se descartan 30 días)`);
    const sinFallidas = JSON.parse(antes).filter((x) => !fallidas.includes(x.id));
    const previoDe = new Map(lista.map((x) => [x.id, x]));
    guardar(PP, [...sinFallidas, ...fallidas.map((id) => previoDe.get(id)).filter(Boolean)], 1);
  }
}

const aplicadas = aplicar.filter((a) => !fallidas.includes(a.id)).map((a) => a.id);
for (const id of [...descartar, ...fallidas]) descartes[id] = hoy;
guardar(`${DIR}/descartes.json`, descartes);
const salen = new Set([...aplicadas, ...descartar, ...fallidas, ...rechazar.map((r) => r.id)]);
guardar(`${DIR}/candidatas.json`, candidatas.filter((e) => ![...aplicadas, ...descartar, ...fallidas].includes(e.id)));
// Lo rechazado (id o archivo que no eran candidatas) también sale, para no trabar el flujo: queda dicho en el log.
guardar(`${DIR}/aprobadas.json`, Object.fromEntries(Object.entries(aprobadas).filter(([id]) => !salen.has(id))));
console.log(`aplicadas: ${aplicadas.length} · descartadas: ${descartar.length} · fallidas: ${fallidas.length} · rechazadas: ${rechazar.length}`);
