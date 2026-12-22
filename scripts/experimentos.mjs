// Evaluador del registro único de experimentos (LOOP-05, 12/12/2026). Sin red, sin IA.
// Uso:
//   node scripts/experimentos.mjs               → una línea con el resumen y los problemas del registro
//   node scripts/experimentos.mjs --reporte     → además escribe content/experimentos.md
//   node scripts/experimentos.mjs --hoy 2026-12-20   → simula otra fecha
// Sale siempre con 0: es un aviso para el resumen del lunes y el parte del orquestador, nunca frena nada.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { evaluar, lineaResumen, reporteMarkdown, validarRegistro } from './lib/experimentos.mjs';
import { fechaBA } from '../src/lib/fechaBA.ts';
import { piezasPublicadas } from './social/por-pieza.mjs';
import { PRUEBAS, medicionComoExperimento } from './social/plan-dia.mjs';

const leerJson = (f, fallback) => {
  try {
    return existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : fallback;
  } catch {
    return fallback;
  }
};

/** Todo junto: lo usan este script, semanal.mjs y orquestador.mjs. */
export function evaluarRepo({ hoy = fechaBA() } = {}) {
  const registro = leerJson('content/experimentos.json', { experimentos: [] });
  const ciclo = leerJson('context/ciclo-semanal.json', { pruebas: [] });
  const analytics = leerJson('content/analytics/latest.json', {});
  const tablero = leerJson('content/analytics/tablero.json', null);
  let piezas = null;
  try {
    piezas = piezasPublicadas();
  } catch {
    piezas = null;
  }
  // Las pruebas de redes viven en content/social/pruebas.json (las mide y las cierra plan-dia.mjs): acá solo se muestran.
  const conRedes = { ...registro, experimentos: [...registro.experimentos, ...leerJson(PRUEBAS, { pruebas: [] }).pruebas.map(medicionComoExperimento)] };
  const r = evaluar({ registro: conRedes, ciclo, analytics, tablero, hoy, piezas });
  return { ...r, hoy, linea: lineaResumen(r), problemas: validarRegistro(registro, ciclo) };
}

if (process.argv[1]?.replace(/\\/g, '/').endsWith('scripts/experimentos.mjs')) {
  const args = process.argv.slice(2);
  const i = args.indexOf('--hoy');
  const hoy = i >= 0 ? args[i + 1] : fechaBA();
  const r = evaluarRepo({ hoy });
  console.log(`Experimentos ${hoy}: ${r.linea}`);
  for (const p of r.problemas) console.log(`  - registro: ${p}`);
  if (args.includes('--reporte')) {
    writeFileSync('content/experimentos.md', reporteMarkdown(r, hoy));
    console.log('content/experimentos.md');
  }
}
