// Voz de Chatterbox preparada antes del turno (dueño, 07/12/2026: "me gusta mucho más Chatterbox").
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { CB_EXPRESION, cbLista, generarVozCb, palabrasAprox, podar, segmentosCb } from '../../scripts/social/voz-cb.mjs';

const post = {
  date: '2026-12-08',
  voz: { duo: true, bloques: ['¡¿Último día del finde?! Elegí uno de estos tres y salí.', 'Primera opción: *San Isidro*, para caminar sin apuro.'] },
};
const CIERRE = 'Para innovar en tus planes, *chehagamos punto com*.';

describe('voz de Chatterbox', () => {
  it('parte la pieza como la voz de siempre: golpe solo y más expresivo, dúo con la referencia', () => {
    const segs = segmentosCb(post, CIERRE, { refDuo: 'scripts/social/voz-ref/duo.wav' });
    expect(segs.map((s: { parte: string }) => s.parte)).toEqual(['golpe', 'gancho', 'parada', 'cierre']);
    expect(segs[0]).toMatchObject({ texto: '¡¿Último día del finde?!', exaggeration: CB_EXPRESION.golpe, ref: 'scripts/social/voz-ref/duo.wav' });
    expect(segs[1].ref).toBeNull();
    expect(segs[3].texto).toBe('Para innovar en tus planes, chehagamos punto com.');
    // La huella depende del texto: si cambia la pieza, se regenera; si no, se reusa.
    expect(segmentosCb(post, CIERRE)[1].id).toBe(segs[1].id);
    const otro = { ...post, voz: { ...post.voz, bloques: ['¡¿Último día del finde?! Elegí uno y salí.', post.voz.bloques[1]] } };
    expect(segmentosCb(otro, CIERRE)[1].id).not.toBe(segs[1].id);
    expect(segmentosCb({ date: '2026-12-08' }, CIERRE)).toEqual([]);
  });

  it('reparte las palabras entre el comienzo y el fin de la voz, en orden', () => {
    const ps = palabrasAprox('Primera opción: *San Isidro*, para caminar.', 0.2, 2.6);
    expect(ps.map((p: { w: string }) => p.w)).toEqual(['Primera', 'opción:', 'San', 'Isidro,', 'para', 'caminar.']);
    expect(ps[0].t0).toBeCloseTo(0.2, 3);
    expect(ps.at(-1).t1).toBeLessThanOrEqual(2.6);
    for (let i = 1; i < ps.length; i++) expect(ps[i].t0).toBeGreaterThan(ps[i - 1].t0);
  });

  it('usa la caché solo si están todos los segmentos; si uno se trabó, vuelve a edge-tts', () => {
    const dir = mkdtempSync(join(tmpdir(), 'vozcb-'));
    const segs = segmentosCb(post, CIERRE);
    expect(cbLista(segs, dir)).toBe(false);
    for (const s of segs) {
      writeFileSync(join(dir, `${s.id}.wav`), '');
      writeFileSync(join(dir, `${s.id}.json`), JSON.stringify({ dur: 2, t0: 0.1, t1: 1.9 }));
    }
    expect(cbLista(segs, dir)).toBe(true);
    // Un segmento de 4 palabras que dura 40 s: el modelo se trabó.
    writeFileSync(join(dir, `${segs[0].id}.json`), JSON.stringify({ dur: 40, t0: 0.1, t1: 39 }));
    const base = join(dir, 'salida', 'x');
    mkdirSync(join(dir, 'salida'), { recursive: true });
    expect(generarVozCb(segs, base, { dir, run: () => '' })).toBeNull();
  });

  it('poda la caché vieja', () => {
    const dir = mkdtempSync(join(tmpdir(), 'vozcb-'));
    writeFileSync(join(dir, 'a.wav'), '');
    expect(podar(dir, 4, Date.now() + 5 * 864e5)).toBe(1);
    expect(podar(join(dir, 'no-existe'))).toBe(0);
  });
});

// Dueño, 07/12/2026: "Siempre Elena primero 70%, luego 30% rotando con otras voces. Vayamos viendo qué funciona mejor".
// @ts-expect-error módulo JS de scripts sin tipos
import { REPARTO_LOCUTOR, elegirLocutor, evolucionarVoz, leerRegistroVoz, registroVozProblems, vozDePieza } from '../../scripts/social/voz-evolutiva.mjs';

describe('voz: Elena 70 %, 30 % rotando', () => {
  const reg = leerRegistroVoz();
  it('el registro es válido y Elena es la fija', () => {
    expect(registroVozProblems(reg)).toEqual([]);
    expect(reg.voces.find((v: { fija?: boolean }) => v.fija).id).toBe('elena');
    expect(REPARTO_LOCUTOR.fija).toBe(0.7);
  });

  it('Elena sale en ~70 % y el resto rota entre todas las de prueba', () => {
    const cuenta: Record<string, number> = {};
    for (let d = 0; d < 1500; d++) {
      const id = elegirLocutor(`2026-12-${d}-3`, { reg }).id;
      cuenta[id] = (cuenta[id] ?? 0) + 1;
    }
    expect((cuenta.elena ?? 0) / 1500).toBeGreaterThan(0.65);
    expect((cuenta.elena ?? 0) / 1500).toBeLessThan(0.75);
    for (const v of reg.voces.filter((x: { fija?: boolean }) => !x.fija)) expect(cuenta[v.id]).toBeGreaterThan(50);
    // Reproducible: la misma pieza siempre con la misma voz.
    expect(elegirLocutor('2026-12-08-4', { reg }).id).toBe(elegirLocutor('2026-12-08-4', { reg }).id);
  });

  it('la pieza puede pedir la voz; Elena nunca se archiva', () => {
    expect(vozDePieza({ voz: { locutor: 'chatterbox' } }, '2026-12-08-3', { reg }).locutor.id).toBe('chatterbox');
    expect(vozDePieza({ voz: { quien: 'tomas' } }, '2026-12-08-3', { reg }).locutor.id).toBe('tomas');
    const r = structuredClone(reg);
    for (const v of r.voces) Object.assign(v, { pruebas_realizadas: 9, piezas_con_datos: 9, score_promedio: 0.1 });
    r.voces[0].estado = 'TESTING';
    evolucionarVoz(r, 10, '2026-12-20');
    expect(r.voces.find((v: { id: string }) => v.id === 'elena').estado).not.toBe('ARCHIVED');
    expect(r.voces.find((v: { id: string }) => v.id === 'chatterbox').estado).toBe('ARCHIVED');
  });

  it('Chatterbox con timbre de Elena: toda la pieza con la referencia, el golpe del dúo con la voz base', () => {
    const segs = segmentosCb(post, CIERRE, { ref: 'scripts/social/voz-ref/duo.wav' });
    expect(segs[0].ref).toBeNull();
    expect(segs.slice(1).every((s: { ref: string | null }) => s.ref === 'scripts/social/voz-ref/duo.wav')).toBe(true);
  });
});
