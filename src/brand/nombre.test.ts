// MAR-04: el nombre se escribe igual en todos lados: "Che, hagamos" (coma y h minúscula). Frena variantes en los textos de src/.
// Excepción: el nombre real de la página de Facebook (src/config/site.ts), que el dueño renombra en la red.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const archivos = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? archivos(join(dir, e.name)) : /\.(ts|tsx)$/.test(e.name) ? [join(dir, e.name)] : [],
  );

const MALAS = /Che,? Hagamos|Che hagamos|CHE,? HAGAMOS|Che,hagamos/;

describe('nombre de la marca', () => {
  it('no hay variantes del nombre en los textos del sitio', () => {
    const malas = archivos('src')
      .filter((f) => !f.replace(/\\/g, '/').endsWith('src/config/site.ts') && !f.endsWith('nombre.test.ts'))
      .flatMap((f) =>
        readFileSync(f, 'utf8')
          .split('\n')
          .map((t, i) => ({ f, n: i + 1, t }))
          .filter((l) => MALAS.test(l.t))
          .map((l) => `${l.f}:${l.n}`),
      );
    expect(malas).toEqual([]);
  });
});
