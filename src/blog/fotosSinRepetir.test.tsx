// @vitest-environment jsdom
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from '../App';
import { ALL_MISSIONS } from '../content/catalog';
import { memoryStore } from '../test/fixtures';
import { POSTS, postPath } from './posts';

// Dueño, 06/12/2026: ninguna foto se repite en la misma pantalla. Vale para todas las guías del blog.
describe('guías del blog: fotos sin repetir', () => {
  it('ninguna guía repite una foto de tarjeta', () => {
    const malas: string[] = [];
    for (const p of POSTS) {
      window.history.replaceState({}, '', postPath(p.slug));
      const { container, unmount } = render(
        <App catalog={[...ALL_MISSIONS]} includesDrafts={false} localStore={memoryStore()} sessionStore={memoryStore()} />,
      );
      const srcs = [...container.querySelectorAll('main .card-photo img')].map((i) => i.getAttribute('src'));
      const dup = [...new Set(srcs.filter((s, i) => srcs.indexOf(s) !== i))];
      if (dup.length) malas.push(`${p.slug}: ${dup.join(', ')}`);
      unmount();
    }
    expect(malas).toEqual([]);
  }, 120000);
});
