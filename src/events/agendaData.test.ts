import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { AGENDA_EVENTS } from './agenda';

const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? files(p) : /\.tsx?$/.test(f) && !/\.test\.tsx?$/.test(f) ? [p] : [];
  });

describe('datos de la agenda', () => {
  it('se cargan al arrancar (pre-render y tests)', () => {
    expect(AGENDA_EVENTS.length).toBeGreaterThan(0);
  });

  it('solo los importa agendaData.ts, que el navegador carga aparte: crecen todos los días y no pueden inflar el JS inicial', () => {
    const importers = files('src').filter((f) => /content\/(curated-)?events\.json['"]/.test(readFileSync(f, 'utf8')));
    expect(importers.map((f) => f.split('\\').join('/'))).toEqual(['src/events/agendaData.ts']);
    expect(readFileSync('src/main.tsx', 'utf8')).toContain("import('./events/agendaData')");
  });
});
