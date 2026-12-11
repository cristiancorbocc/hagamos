// Último paso de agenda-diaria.yml: resume qué fuentes se leyeron y deja la corrida en rojo solo si alguna falló por algo que
// nadie anotó. Las reglas y el porqué están en scripts/lib/resumen-fuentes.mjs (con tests en src/events/resumenFuentes.test.ts).
// Uso: node scripts/resumen-fuentes.mjs   (después de `npm run import:agenda`, que deja importer-report.json)
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { resumirFuentes } from './lib/resumen-fuentes.mjs';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const informe = join(raiz, 'importer-report.json');
const catalogo = join(raiz, 'content', 'fuentes-curaduria.json');

if (!existsSync(informe)) {
  console.log('::error::No hay importer-report.json: el importador no dejó el informe de sus fuentes.');
  process.exit(1);
}

const { sources } = JSON.parse(readFileSync(informe, 'utf8'));

let anotadas = [];
try {
  anotadas = JSON.parse(readFileSync(catalogo, 'utf8')).fuentes ?? [];
} catch (error) {
  // Sin el catálogo ninguna fuente figura como anotada: lo que no se lea queda en rojo, que es el lado seguro.
  console.log(`::warning::No se pudo leer content/fuentes-curaduria.json (${error instanceof Error ? error.message : String(error)}): hoy ninguna fuente figura como anotada.`);
}

const { lineas, rojo } = resumirFuentes(sources, anotadas);
for (const linea of lineas) console.log(linea);
process.exit(rojo ? 1 : 0);
