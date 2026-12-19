// Cloudflare Pages no acepta archivos de más de 25 MiB: uno solo frena toda la subida (14/12/2026, un video
// restaurado de 26,5 MB dejó el sitio y los videos de redes sin actualizar toda la tarde).
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const TOPE = 25 * 1024 * 1024;

function grandes(dir: string): string[] {
  const out: string[] = [];
  for (const nombre of readdirSync(dir)) {
    const ruta = join(dir, nombre);
    const st = statSync(ruta);
    if (st.isDirectory()) out.push(...grandes(ruta));
    else if (st.size >= TOPE) out.push(`${ruta} (${(st.size / 1048576).toFixed(1)} MiB)`);
  }
  return out;
}

describe('tope de Cloudflare Pages', () => {
  it('ningún archivo de public/ llega a 25 MiB', () => {
    expect(grandes('public')).toEqual([]);
  });
});
