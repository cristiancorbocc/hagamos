// RED-04: registro por turno (qué pasó con cada pieza en cada red, con motivo y hora). Solo datos falsos en carpetas temporales.
import { mkdtempSync, readFileSync, rmSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { MOTIVO_MAX, estadosDePieza, lineaFallos, motivoCorto, podarTurnos, redDeFallo, registrarTurno } from '../../scripts/social/turnos.mjs';

let dir = '';
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'turnos-'));
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

const leer = (fecha: string) => JSON.parse(readFileSync(join(dir, `${fecha}.json`), 'utf8'));

describe('registro por turno', () => {
  it('escribe estado y motivo por pieza y red', () => {
    registrarTurno({
      dir,
      fecha: '2026-12-16',
      hora: '12:30',
      piezas: [
        {
          stem: '2026-12-16-3',
          pub: {
            instagram: { id: '1', at: '2026-12-16T15:31:00Z' },
            tiktok: { publish_id: 'v_inbox', mode: 'bandeja', at: '2026-12-16T15:31:05Z' },
            threads: { omitido: 'repetido: ya salió ayer' },
            stories: { error: 'boom', at: '2026-12-16T15:32:00Z' },
          },
          fallos: ['Facebook: (#100) Param video_id invalido', 'YouTube (2026-12-16-3): tope de subidas'],
        },
      ],
    });
    const r = leer('2026-12-16').piezas['2026-12-16-3'];
    expect(r.instagram).toEqual({ estado: 'publicado', hora: '12:31' });
    expect(r.tiktok.estado).toBe('bandeja');
    expect(r.threads).toMatchObject({ estado: 'omitido', motivo: 'repetido: ya salió ayer', hora: '12:30' });
    expect(r.historia).toMatchObject({ estado: 'fallo', motivo: 'boom' });
    expect(r.facebook).toMatchObject({ estado: 'fallo', motivo: '(#100) Param video_id invalido', hora: '12:30' });
    expect(r.youtube.estado).toBe('fallo');
  });

  it('si la red se recupera en otra corrida, el estado final es publicado y no se apila', () => {
    const base = { dir, fecha: '2026-12-16' };
    registrarTurno({ ...base, hora: '12:30', piezas: [{ stem: 'a', pub: {}, fallos: ['Instagram: timeout'] }] });
    expect(leer('2026-12-16').piezas.a.instagram.estado).toBe('fallo');
    registrarTurno({ ...base, hora: '13:00', piezas: [{ stem: 'a', pub: { instagram: { id: '9', at: '2026-12-16T16:00:00Z' } } }] });
    const r = leer('2026-12-16').piezas.a;
    expect(r.instagram).toEqual({ estado: 'publicado', hora: '13:00' });
    expect(Object.keys(r).filter((k) => k === 'instagram')).toHaveLength(1);
    // un pendiente posterior no pisa lo ya conocido
    registrarTurno({ ...base, hora: '14:00', piezas: [{ stem: 'a', pub: {} }] });
    expect(leer('2026-12-16').piezas.a.instagram.estado).toBe('publicado');
  });

  it('un fallo general (falta el video) se da por recuperado cuando la corrida siguiente ya no lo repite', () => {
    const base = { dir, fecha: '2026-12-16' };
    registrarTurno({ ...base, hora: '00:30', piezas: [{ stem: 'a', pub: {}, fallos: ['2026-12-16: falta el video public/redes/v/a.mp4'] }] });
    expect(leer('2026-12-16').piezas.a.general.estado).toBe('fallo');
    registrarTurno({ ...base, hora: '11:00', piezas: [{ stem: 'a', pub: { instagram: { id: '9', at: '2026-12-16T14:00:00Z' } } }] });
    expect(leer('2026-12-16').piezas.a.general).toBeUndefined();
  });

  it('un fallo de la corrida no pisa lo que ya salió', () => {
    const e = estadosDePieza({ pub: { facebook: { id: '1' } }, fallos: ['Facebook: algo'], hora: '10:00' });
    expect(e.facebook.estado).toBe('publicado');
  });

  it('motivo recortado a 160 caracteres, sin URLs ni tokens', () => {
    const m = motivoCorto(`error en https://graph.facebook.com/x?access_token=EAAB1234567890abcdef ${'z'.repeat(400)} Bearer abc.def`);
    expect(m.length).toBeLessThanOrEqual(MOTIVO_MAX);
    expect(m).not.toMatch(/https?:|EAAB|access_token=EAA/);
    expect(motivoCorto('a\n\n b')).toBe('a b');
  });

  it('red de cada mensaje de fallo', () => {
    expect(redDeFallo('Historias de Instagram: x')).toBe('historia');
    expect(redDeFallo('TikTok (s): x')).toBe('tiktok');
    expect(redDeFallo('otra cosa')).toBeNull();
  });

  it('poda los archivos de más de 14 días', () => {
    mkdirSync(dir, { recursive: true });
    for (const f of ['2026-11-01', '2026-12-10']) writeFileSync(join(dir, `${f}.json`), '{}');
    podarTurnos({ dir, hoy: '2026-12-16' });
    expect(existsSync(join(dir, '2026-11-01.json'))).toBe(false);
    expect(existsSync(join(dir, '2026-12-10.json'))).toBe(true);
  });
});

describe('línea del parte', () => {
  it('verde si no hay fallos sin recuperar', () => {
    registrarTurno({ dir, fecha: '2026-12-16', hora: '10:00', piezas: [{ stem: 'a', pub: { instagram: { id: '1' } } }] });
    expect(lineaFallos({ dir, hoy: '2026-12-16', ayer: '2026-12-15' }).estado).toBe('🟢');
  });

  it('lista fallos de ayer y hoy por red con su motivo', () => {
    registrarTurno({ dir, fecha: '2026-12-15', hora: '22:00', piezas: [{ stem: 'a', pub: {}, fallos: ['TikTok: rate limit'] }] });
    registrarTurno({ dir, fecha: '2026-12-16', hora: '10:00', piezas: [{ stem: 'b', pub: {}, fallos: ['Facebook: token vencido'] }] });
    const l = lineaFallos({ dir, hoy: '2026-12-16', ayer: '2026-12-15' });
    expect(l.estado).not.toBe('🟢');
    expect(l.nota).toMatch(/tiktok ×1 \(a: rate limit\)/);
    expect(l.nota).toMatch(/facebook ×1 \(b: token vencido\)/);
  });
});
