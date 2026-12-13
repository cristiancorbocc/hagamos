import { describe, expect, it } from 'vitest';
import seed from '../../content/missions_seed.json';
import { makeMission } from '../test/fixtures';
import claudeDrafts from './missions_drafts_claude.json';
import { BETA_SHOWS_DRAFTS, selectBuildCatalog, shouldIncludeDrafts } from './selectCatalog';

describe('filtro de catálogo en build', () => {
  const all = [...seed, ...claudeDrafts] as unknown[];

  it("producción incluye los 27 aprobados y ningún borrador", () => {
    const selected = selectBuildCatalog(all, false) as Array<{ editorialStatus: string }>;
    expect(selected).toHaveLength(27);
    expect(selected.every((m) => m.editorialStatus === "approved")).toBe(true);
  });

  it('producción incluye solo aprobadas y publicadas', () => {
    const approved = makeMission({ id: 'ok' });
    const reviewed = makeMission({ id: 'rev', editorialStatus: 'reviewed', published: false });
    expect(selectBuildCatalog([approved, reviewed, null, 'x'], false)).toEqual([approved]);
  });

  it('vista de borradores incluye todo', () => {
    expect(selectBuildCatalog(all, true)).toHaveLength(all.length);
  });

});

describe('interruptor de beta', () => {
  it('con la beta activa, producción muestra borradores (etiquetados en la UI)', () => {
    expect(shouldIncludeDrafts('build', 'production', true)).toBe(true);
  });

  it('al apagar la beta, producción no muestra borradores', () => {
    expect(shouldIncludeDrafts('build', 'production', false)).toBe(false);
  });

  it('dev, drafts y tests siempre los muestran', () => {
    expect(shouldIncludeDrafts('serve', 'development', false)).toBe(true);
    expect(shouldIncludeDrafts('build', 'drafts', false)).toBe(true);
    expect(shouldIncludeDrafts('build', 'test', false)).toBe(true);
  });

  it('estado actual: sin borradores en producción (todo el catálogo está aprobado y publicado)', () => {
    expect(BETA_SHOWS_DRAFTS).toBe(false);
  });
});
