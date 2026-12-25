// Instagram a mano (dueño, 25/12/2026): lecturas de capturas de la cuenta nueva dentro del circuito de aprendizaje.
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { MIN_PIEZAS, buscarInstagram, cuentaManual, mediaManual, problemasDeLectura, separarCuentaAnterior, sumarLectura } from '../../scripts/social/instagram-manual.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { publicaciones } from '../../scripts/social/historial.mjs';
import { fechaBA } from '../lib/fechaBA';

const pieza = (stem: string, extra = {}) => ({ stem, subido: '2026-12-26T08:00:00-03:00', vistas: 100, alcance: 80, ...extra });
const lectura = (at: string, piezas: object[], seguidores?: number) => ({ at, piezas, seguidores });

describe('Instagram a mano', () => {
  it('la captura más nueva manda y conserva lo que no muestra', () => {
    let m = sumarLectura({}, lectura('2026-12-27T20:00:00-03:00', [pieza('a', { guardados: 3 })]));
    m = sumarLectura(m, lectura('2026-12-28T20:00:00-03:00', [pieza('a', { vistas: 150 })]));
    m = sumarLectura(m, lectura('2026-12-26T20:00:00-03:00', [pieza('a', { vistas: 10 })]));
    expect(m.piezas.a).toMatchObject({ vistas: 150, guardados: 3 });
  });
  it('un reel leído antes de las 24 h todavía no cuenta', () => {
    expect(mediaManual(sumarLectura({}, lectura('2026-12-26T20:00:00-03:00', [pieza('a')])))).toHaveLength(0);
    expect(mediaManual(sumarLectura({}, lectura('2026-12-27T09:00:00-03:00', [pieza('a')])))).toHaveLength(1);
  });
  it('las cuentas no se mezclan: decide la anterior hasta que la nueva junta piezas suficientes', () => {
    const dir = mkdtempSync(join(tmpdir(), 'ig-'));
    writeFileSync(join(dir, 'instagram.json'), JSON.stringify({ media: [{ id: '1', insights: { reach: 900 } }] }));
    const guardar = (n: number) => writeFileSync(join(dir, 'instagram-manual.json'), JSON.stringify(sumarLectura({}, lectura('2026-12-29T09:00:00-03:00', Array.from({ length: n }, (_, k) => pieza(`p${k}`))))));
    guardar(MIN_PIEZAS - 1);
    expect(publicaciones('instagram', dir).map((x: { id: string }) => x.id)).toEqual(['1']);
    guardar(MIN_PIEZAS);
    const nueva = publicaciones('instagram', dir) as { id: string }[];
    expect(nueva).toHaveLength(MIN_PIEZAS);
    expect(nueva.every((x) => x.id.startsWith('mano:'))).toBe(true);
  });
  it('encuentra la pieza por turno si es a mano y por id si salió por la API', () => {
    expect(buscarInstagram('a', {}, [{ id: 'mano:a', stem: 'a' }])?.id).toBe('mano:a');
    expect(buscarInstagram('a', { instagram: { id: 7 } }, [{ id: '7' }])?.id).toBe('7');
    expect(buscarInstagram('a', {}, [{ id: '7' }])).toBeNull();
  });
  it('los seguidores valen solo el día en que se leyeron y los de la cuenta anterior quedan aparte', () => {
    const m = sumarLectura({}, lectura('2026-12-25T19:10:00-03:00', [], 11));
    expect(cuentaManual(m, '2026-12-25', fechaBA).account).toEqual({ followers_count: 11 });
    expect(cuentaManual(m, '2026-12-26', fechaBA).account).toEqual({});
    expect(separarCuentaAnterior({ fechas: { '2026-12-24': { instagram: 117, tiktok: 31 } } }, '2026-12-25').fechas['2026-12-24']).toEqual({ instagram_anterior: 117, tiktok: 31 });
  });
  it('frena una lectura mal cargada', () => {
    expect(problemasDeLectura(lectura('2026-12-27T20:00:00-03:00', [pieza('a')]))).toEqual([]);
    expect(problemasDeLectura(lectura('2026-12-27T20:00:00-03:00', [{ stem: 'x', subido: '2026-12-28T08:00:00-03:00' }]), () => false)).toHaveLength(3);
  });
});
