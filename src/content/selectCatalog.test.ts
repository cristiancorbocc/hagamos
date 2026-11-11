import { describe, expect, it } from 'vitest';
import seed from '../../content/missions_seed.json';
import { makeMission } from '../test/fixtures';
import claudeDrafts from './missions_drafts_claude.json';
import { selectBuildCatalog, shouldIncludeDrafts } from './selectCatalog';

describe('filtro de catálogo en build', () => {
  const all = [...seed, ...claudeDrafts] as unknown[];

  it('producción no incluye ningún borrador (hoy queda vacío)', () => {
    expect(selectBuildCatalog(all, false)).toEqual([]);
  });

  it('producción incluye solo aprobadas y publicadas', () => {
    const approved = makeMission({ id: 'ok' });
    const reviewed = makeMission({ id: 'rev', editorialStatus: 'reviewed', published: false });
    expect(selectBuildCatalog([approved, reviewed, null, 'x'], false)).toEqual([approved]);
  });

  it('vista de borradores incluye todo', () => {
    expect(selectBuildCatalog(all, true)).toHaveLength(all.length);
  });

  it('solo `vite build` sin --mode drafts excluye borradores', () => {
    expect(shouldIncludeDrafts('build', 'production')).toBe(false);
    expect(shouldIncludeDrafts('build', 'drafts')).toBe(true);
    expect(shouldIncludeDrafts('serve', 'development')).toBe(true);
    expect(shouldIncludeDrafts('build', 'test')).toBe(true);
  });

  it('Cloudflare: links de prueba (ramas) con borradores; main sin borradores', () => {
    expect(shouldIncludeDrafts('build', 'production', 'feat/mejoras-rapidas')).toBe(true);
    expect(shouldIncludeDrafts('build', 'production', 'main')).toBe(false);
    expect(shouldIncludeDrafts('build', 'production', '')).toBe(false);
    expect(shouldIncludeDrafts('build', 'production', undefined)).toBe(false);
  });
});
