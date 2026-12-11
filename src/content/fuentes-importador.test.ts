// El robot de las 03:30 sabe qué fuentes le rechazan el acceso solo si el catálogo de los curadores (content/fuentes-curaduria.json)
// las nombra con el id que usa el importador (campo `importador`). Si ese vínculo se pierde, una fuente que bloquea al robot
// vuelve a dejar la corrida de agenda-diaria.yml en rojo todos los días (09 y 10/12/2026). Corre en `npm test` y en el CI,
// no en `npm run test:agenda`: un cambio del catálogo no tiene que frenar la agenda del día (ING-01).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import catalogo from '../../content/fuentes-curaduria.json';
import { ENABLED_SOURCES } from '../events/sources';

type Entrada = { id: string; nombre: string; estado: string; importador?: string };
const fuentes = catalogo.fuentes as Entrada[];

describe('catálogo de fuentes ↔ importador de la agenda', () => {
  it('cada fuente que lee el robot figura una sola vez en el catálogo, con su id en `importador`', () => {
    for (const s of ENABLED_SOURCES) {
      const entradas = fuentes.filter((f) => f.importador === s.id);
      expect(entradas.map((f) => f.id), `${s.id} (${s.name})`).toHaveLength(1);
    }
  });

  it('ningún `importador` apunta a una fuente que el robot no lee', () => {
    const ids = new Set(ENABLED_SOURCES.map((s) => s.id));
    for (const f of fuentes.filter((e) => e.importador !== undefined)) expect(ids.has(f.importador as string), f.id).toBe(true);
  });

  it('el workflow llama al resumen y no vuelve al "algo falló = rojo" de un script suelto', () => {
    const yml = readFileSync('.github/workflows/agenda-diaria.yml', 'utf8');
    const sinComentarios = yml.split('\n').filter((l) => !l.trimStart().startsWith('#')).join('\n');
    expect(sinComentarios).toContain('node scripts/resumen-fuentes.mjs');
    expect(sinComentarios).not.toContain('r.sources.some((s) => !s.ok)');
  });
});
