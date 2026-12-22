import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import { selectBuildCatalog, shouldIncludeDrafts } from './src/content/selectCatalog.ts';
import { interesDePortada, vistasDePortada } from './src/events/datosPortada.ts';

const CATALOG_SOURCES = [
  fileURLToPath(new URL('./content/missions_seed.json', import.meta.url)),
  fileURLToPath(new URL('./src/content/missions_drafts_claude.json', import.meta.url)),
  fileURLToPath(new URL('./src/content/missions_family_claude.json', import.meta.url)),
];

const VIRTUAL_ID = 'virtual:hagamos-catalog';
const RESOLVED_ID = `\0${VIRTUAL_ID}`;

/** Módulo virtual con el catálogo ya filtrado para este build. */
function catalogPlugin(includeDrafts: boolean): Plugin {
  return {
    name: 'hagamos-catalog',
    resolveId(source) {
      return source === VIRTUAL_ID ? RESOLVED_ID : undefined;
    },
    load(id) {
      if (id !== RESOLVED_ID) return undefined;
      const all = CATALOG_SOURCES.flatMap((file) => {
        this.addWatchFile(file);
        return JSON.parse(readFileSync(file, 'utf8')) as unknown[];
      });
      return `export default ${JSON.stringify(selectBuildCatalog(all, includeDrafts))};`;
    },
  };
}

/** Achica los datos de robots que baja cada visita (src/events/datosPortada.ts). Solo al armar el sitio. */
function datosPortadaPlugin(): Plugin {
  return {
    name: 'hagamos-datos-portada',
    apply: 'build',
    enforce: 'pre',
    transform(code, id) {
      const file = id.replaceAll('\\', '/');
      if (file.endsWith('/content/agenda/interes.json')) return { code: JSON.stringify(interesDePortada(JSON.parse(code))), map: null };
      if (file.endsWith('/content/analytics/latest.json')) return { code: JSON.stringify(vistasDePortada(JSON.parse(code))), map: null };
      return undefined;
    },
  };
}

// `npm run dev` y `npm run build:drafts` (--mode drafts) muestran borradores con etiqueta.
// `npm run build` (producción) NUNCA incluye borradores en el bundle.
export default defineConfig(({ command, mode }) => {
  const includeDrafts = shouldIncludeDrafts(command, mode);
  return {
    plugins: [react(), catalogPlugin(includeDrafts), datosPortadaPlugin()],
    define: {
      __INCLUDE_DRAFTS__: JSON.stringify(includeDrafts),
      // Día del armado en Buenos Aires (AAAA-MM-DD): elige qué anuncios salen, igual en el HTML y en el navegador.
      __FECHA_ARMADO__: JSON.stringify(new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Argentina/Buenos_Aires' }).format(new Date())),
    },
    build: {
      target: 'es2022',
      sourcemap: false,
    },
    test: {
      // Por defecto `node` (rápido). Los tests que necesitan DOM llevan `// @vitest-environment jsdom` en la 1.ª línea.
      environment: 'node',
      setupFiles: ['./src/test/setup.ts'],
      include: ['src/**/*.test.{ts,tsx}'],
      restoreMocks: true,
      // En una PC lenta algunos recorridos completos pasan los 5 s por defecto: se cortaban sin estar rotos.
      testTimeout: 30_000,
      hookTimeout: 30_000,
    },
  };
});
