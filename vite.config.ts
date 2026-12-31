import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import { selectBuildCatalog, shouldIncludeDrafts } from './src/content/selectCatalog.ts';
import { interesDePortada, vistasDePortada } from './src/events/datosPortada.ts';
import { armarAgenda, todayInBuenosAires } from './src/events/importer.ts';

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
  // Ids de todas las actividades que puede tener el armado (superset de la agenda final): el resto no se muestra nunca.
  let ids: Set<string> | undefined;
  const idsAgenda = () => {
    if (ids) return ids;
    ids = new Set<string>();
    for (const f of ['events.json', 'curated-events.json']) {
      try {
        const j = JSON.parse(readFileSync(fileURLToPath(new URL(`./content/${f}`, import.meta.url)), 'utf8'));
        for (const e of Array.isArray(j) ? j : (j.events ?? [])) if (e?.id) ids.add(String(e.id));
      } catch {
        return undefined;
      }
    }
    return ids;
  };
  return {
    name: 'hagamos-datos-portada',
    apply: 'build',
    enforce: 'pre',
    transform(code, id) {
      const file = id.replaceAll('\\', '/');
      if (file.endsWith('/content/agenda/interes.json')) return { code: JSON.stringify(interesDePortada(JSON.parse(code), undefined, idsAgenda())), map: null };
      if (file.endsWith('/content/analytics/latest.json')) return { code: JSON.stringify(vistasDePortada(JSON.parse(code), idsAgenda())), map: null };
      return undefined;
    },
  };
}

/** El navegador recibe la agenda ya validada y sin repetidos (SA-08). El HTML (--ssr) sigue con los datos enteros. */
function agendaArmadaPlugin(): Plugin {
  const curada = fileURLToPath(new URL('./content/curated-events.json', import.meta.url));
  return {
    name: 'hagamos-agenda-armada',
    enforce: 'pre',
    transform(code, id) {
      const file = id.replaceAll('\\', '/');
      if (file.endsWith('/content/events.json')) return { code: JSON.stringify(armarAgenda(JSON.parse(code), JSON.parse(readFileSync(curada, 'utf8')), todayInBuenosAires()).kept), map: null };
      if (file.endsWith('/content/curated-events.json')) return { code: '[]', map: null };
      return undefined;
    },
  };
}

// `npm run dev` y `npm run build:drafts` (--mode drafts) muestran borradores con etiqueta.
// `npm run build` (producción) NUNCA incluye borradores en el bundle.
export default defineConfig(({ command, mode, isSsrBuild }) => {
  const agendaArmada = command === 'build' && !isSsrBuild;
  const includeDrafts = shouldIncludeDrafts(command, mode);
  return {
    plugins: [react(), catalogPlugin(includeDrafts), datosPortadaPlugin(), ...(agendaArmada ? [agendaArmadaPlugin()] : [])],
    define: {
      __AGENDA_ARMADA__: JSON.stringify(agendaArmada),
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
