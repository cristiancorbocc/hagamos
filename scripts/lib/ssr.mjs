// Carga los datos del sitio (lugares, agenda, guías) desde una build de servidor propia: scripts/prerender.mjs borra
// dist-ssr al terminar, así que los scripts de informes arman la suya en una carpeta aparte y la borran después.
import { execSync } from 'node:child_process';
import { existsSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

export async function loadSite(root = process.cwd()) {
  const dir = join(root, 'dist-ssr-tools');
  try {
    execSync('npx vite build --ssr src/entry-server.tsx --outDir dist-ssr-tools --logLevel error', { cwd: root, stdio: ['ignore', 'ignore', 'inherit'] });
    return await import(pathToFileURL(join(dir, 'entry-server.js')).href);
  } finally {
    if (existsSync(dir)) rmSync(dir, { recursive: true, force: true });
  }
}
