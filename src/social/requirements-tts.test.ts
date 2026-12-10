// Voz de respaldo (edge-tts) con versión fija y hashes de PyPI (auditoría SEG-02, 10/12/2026).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { aplica, texto } from '../../scripts/social/requirements-tts.mjs';

describe('requirements de la voz (edge-tts)', () => {
  it('evalúa los marcadores de PyPI como el runner de GitHub (CPython 3.12 en Linux)', () => {
    expect(aplica(undefined)).toBe(true);
    expect(aplica('python_version < "3.11"')).toBe(false);
    expect(aplica('python_version>="3.9"')).toBe(true);
    expect(aplica('extra == "speedups"')).toBe(false);
    expect(aplica('sys_platform == "win32"')).toBe(false);
    expect(aplica('python_version < "3.13" and sys_platform != "win32"')).toBe(true);
    expect(() => aplica('algo raro')).toThrow(/marcador/);
  });

  it('cada paquete va con versión fija y sus sha256, y edge-tts en la versión que corre hoy', () => {
    const t = readFileSync('scripts/social/requirements-tts.txt', 'utf8');
    const reqs = t
      .replace(/\\\r?\n/g, ' ')
      .split(/\r?\n/)
      .filter((l) => l && !l.startsWith('#'));
    expect(reqs.map((r) => r.split(' ')[0])).toContain('edge-tts==7.4.2');
    for (const r of reqs) expect(r).toMatch(/^[a-z0-9-]+==\S+ +--hash=sha256:[0-9a-f]{64}/);
    expect(texto(new Map([['x', { version: '1.0', hashes: ['a'.repeat(64), 'b'.repeat(64)] }]]))).toMatch(/\nx==1\.0 \\\n {4}--hash=sha256:a{64} \\\n {4}--hash=sha256:b{64}\n$/);
  });
});
