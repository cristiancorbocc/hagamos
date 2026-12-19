#!/usr/bin/env node
// Panel de citas en IAs (GEO-03). Uso:
//   node scripts/geo/citas.mjs --plantilla 2026-12-14   -> content/geo/citas-2026-12-14.md para anotar
//   node scripts/geo/citas.mjs --sumar                  -> content/geo/citas.json con % por IA y por mes
// No hay proxy automático de "indexada en Bing": sin cuenta de Bing Webmaster ni clave no hay forma gratis y estable
// (el buscador de Bing bloquea clientes automáticos y IndexNow solo envía, no consulta). Ver docs/SEO_GEO.md §7.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { leerPlantilla, plantillaMarkdown, sumar } from '../lib/citas.mjs';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const dir = path.join(raiz, 'content', 'geo');
const { ias, preguntas } = JSON.parse(fs.readFileSync(path.join(dir, 'preguntas.json'), 'utf8'));
const args = process.argv.slice(2);

if (args[0] === '--plantilla') {
  const fecha = args[1];
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha || '')) { console.error('Falta la fecha: --plantilla AAAA-MM-DD'); process.exit(1); }
  const destino = path.join(dir, `citas-${fecha}.md`);
  if (fs.existsSync(destino)) { console.error(`Ya existe ${path.relative(raiz, destino)}: no lo piso.`); process.exit(1); }
  fs.writeFileSync(destino, plantillaMarkdown(fecha, preguntas, ias));
  console.log(`Plantilla lista: ${path.relative(raiz, destino)} (${preguntas.length} preguntas x ${ias.length} IAs)`);
} else if (args[0] === '--sumar') {
  const archivos = fs.readdirSync(dir).filter((f) => /^citas-\d{4}-\d{2}-\d{2}\.md$/.test(f));
  const meds = archivos.map((f) => leerPlantilla(fs.readFileSync(path.join(dir, f), 'utf8'), f, ias));
  const errores = meds.flatMap((m) => m.errores);
  if (errores.length) { console.error(errores.join('\n')); process.exit(1); }
  const meses = sumar(meds, ias);
  const salida = { generado: new Date().toISOString().slice(0, 10), ias, meses };
  fs.writeFileSync(path.join(dir, 'citas.json'), JSON.stringify(salida, null, 1) + '\n');
  for (const [mes, m] of Object.entries(meses)) console.log(`${mes}: ${m.pct_preguntas_citadas ?? 'sin medir'} % de preguntas citadas en alguna IA (${m.preguntas_citadas_en_alguna_ia}/${m.preguntas})`);
  if (!Object.keys(meses).length) console.log('Sin mediciones todavía.');
} else {
  console.error('Uso: --plantilla AAAA-MM-DD | --sumar');
  process.exit(1);
}
