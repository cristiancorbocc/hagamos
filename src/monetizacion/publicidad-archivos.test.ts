import { existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ESPECIFICACIONES_PDF, MEDIA_KIT_PDF } from '../config/site';

// Lo que /publicidad y el media kit linkean tiene que existir y ser liviano (17/12/2026).
describe('archivos de publicidad', () => {
  it('existen los dos PDF y los videos de ejemplo, con peso razonable', () => {
    const archivos: [string, number][] = [
      [MEDIA_KIT_PDF, 3000],
      [ESPECIFICACIONES_PDF, 1000],
      ['/publicidad/ejemplo-video-vertical.mp4', 2500],
      ['/publicidad/ejemplo-video-horizontal.mp4', 2500],
    ];
    for (const [ruta, kb] of archivos) {
      const f = join(process.cwd(), 'public', ruta);
      expect(existsSync(f), ruta).toBe(true);
      expect(statSync(f).size / 1024, ruta).toBeLessThanOrEqual(kb);
    }
  });
});
