// Voz evolutiva (dueño, 06/12/2026): cierres que rotan y aprenden, y una voz más humana frase a frase.
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo .mjs sin tipos
import * as ve from '../../scripts/social/voz-evolutiva.mjs';
// @ts-expect-error módulo .mjs sin tipos
import * as voz from '../../scripts/social/voz.mjs';

type Item = { id: string; estado: string; pruebas_realizadas: number; score_promedio: number | null; texto?: string; lineas?: string[]; prosodia?: unknown; variacion?: unknown };
type Reg = { cierres: Item[]; perfiles: Item[]; actualizado?: string };
type Seg = { rate: string; pitch: string; volume: string; pausa: number; bloque: number };

const reg = (): Reg => structuredClone(ve.leerRegistroVoz()) as Reg;
const n = (s: string) => parseInt(s, 10);
const BLOQUES = [
  '¿Otro domingo igual? Dale: transpirar o tirarte al pasto en *Saavedra*.',
  'Si querés moverte, el Sarmiento tiene *bicisenda*, pista y canchas.',
  'Si querés bajar un cambio, el Saavedra tiene pasto y *calesita*. Ojo con la hora.',
  'Ojo, que acá no hay respuesta incorrecta. *¿Vos cuál elegís?*',
  'El próximo plan te lo tiramos en *chehagamos punto com*.',
];

describe('registro de voz', () => {
  it('el registro del repo es válido: cierres a la web, cortos y sin folleto; perfiles moderados', () => {
    expect(ve.registroVozProblems(reg())).toEqual([]);
  });

  it('el cierre aprobado por el dueño sigue ALWAYS_ON y es el de la referencia', () => {
    const c = reg().cierres.find((x) => x.id === 'innovar');
    expect(c?.estado).toBe('ALWAYS_ON');
    expect(c?.texto).toBe(voz.CIERRE_VOZ);
  });

  it('rechaza cierres que no terminan en la web, largos, con "app" o con exclamación', () => {
    expect(ve.cierreProblems({ id: 'x', texto: 'Seguinos para más.', lineas: ['a', 'b'] }).length).toBeGreaterThan(0);
    expect(ve.cierreProblems({ id: 'x', texto: '¡Bajate la app de chehagamos punto com!', lineas: ['a', 'b'] }).join()).toMatch(/app/);
    expect(ve.cierreProblems({ id: 'x', texto: 'Uno dos tres cuatro cinco seis siete ocho nueve en chehagamos punto com.', lineas: ['a', 'b'] }).join()).toMatch(/palabras/);
  });

  it('rechaza perfiles exagerados (que suenen a dibujito)', () => {
    const p = { id: 'x', prosodia: { gancho: { rate: '+30%', pitch: '+6Hz', volume: '+0%' }, parada: { rate: '+5%', pitch: '+0Hz', volume: '+0%' }, cierre: { rate: '+3%', pitch: '+2Hz', volume: '+0%' } }, variacion: { rate: 1, pitch: 1, pausa: 0.04 } };
    expect(ve.perfilProblems(p).join()).toMatch(/fuera de rango/);
  });
});

describe('elección por pieza', () => {
  it('es reproducible: la misma pieza sale siempre igual', () => {
    const r = reg();
    expect(ve.elegirVoz('2026-12-08-3', { reg: r })).toEqual(ve.elegirVoz('2026-12-08-3', { reg: r }));
  });

  it('nunca repite el cierre del turno anterior y rota entre varios en el día', () => {
    const r = reg();
    let anterior: string | null = null;
    const usados = new Set<string>();
    for (let d = 1; d <= 14; d++) {
      for (const s of voz.ORDEN_TURNOS as string[]) {
        const v: { cierre: string; perfil: string } = ve.elegirVoz(`2026-12-${String(d).padStart(2, '0')}${s}`, { reg: r, anterior });
        expect(v.cierre).not.toBe(anterior);
        usados.add(v.cierre);
        anterior = v.cierre;
      }
    }
    expect(usados.size).toBeGreaterThanOrEqual(4);
  });

  it('nunca elige algo archivado', () => {
    const r = reg();
    for (const c of r.cierres) if (c.id !== 'innovar') c.estado = 'ARCHIVED';
    for (let i = 0; i < 30; i++) expect(ve.elegirVoz(`p${i}`, { reg: r }).cierre).toBe('innovar');
  });

  it('respeta lo que pide la pieza y valida ids', () => {
    const r = reg();
    const v = ve.vozDePieza({ voz: { cierre: 'mandaselo', perfil: 'charla' } }, '2026-12-08', { reg: r, orden: voz.ORDEN_TURNOS });
    expect([v.cierre.id, v.perfil.id]).toEqual(['mandaselo', 'charla']);
    expect(ve.vozElegidaProblems({ cierre: 'no-existe' }, r).join()).toMatch(/no está/);
    expect(ve.vozElegidaProblems({ cierre: 'innovar', perfil: 'aprobada' }, r)).toEqual([]);
  });

  it('turnoAnterior sigue el orden de los turnos del día', () => {
    expect(ve.turnoAnterior('2026-12-08-5', voz.ORDEN_TURNOS)).toBe('2026-12-08-3');
    expect(ve.turnoAnterior('2026-12-08-3', voz.ORDEN_TURNOS)).toBeNull();
  });
});

describe('aprendizaje', () => {
  it('carga pruebas, piezas con datos reales y score desde las observaciones', () => {
    const r = reg();
    const obs = [
      { dims: { cierre: 'te-tiramos', perfil: 'charla' }, indice: 20, guardados: 0, compartidos: 5, comentarios: 0, retencion: null },
      { dims: { cierre: 'te-tiramos', perfil: 'aprobada' }, indice: 10, guardados: 0, compartidos: 0, comentarios: 0, retencion: null },
    ];
    ve.actualizarRegistroVoz(r, obs, '2026-12-20');
    const c = r.cierres.find((x) => x.id === 'te-tiramos');
    expect([c?.pruebas_realizadas, c?.score_promedio]).toEqual([2, 15]);
    // Solo la primera trae datos reales (compartidos); la segunda es todo cero.
    expect((c as Item & { piezas_con_datos?: number }).piezas_con_datos).toBe(1);
    expect(r.actualizado).toBe('2026-12-20');
  });

  it('gradúa con +15 % y 3 pruebas; archiva con −30 % y 5 pruebas; nunca toca el aprobado', () => {
    const r = reg();
    const get = (id: string) => r.cierres.find((x) => x.id === id)!;
    Object.assign(get('te-tiramos'), { pruebas_realizadas: 3, piezas_con_datos: 6, score_promedio: 12 });
    Object.assign(get('sin-vueltas'), { pruebas_realizadas: 5, piezas_con_datos: 6, score_promedio: 6 });
    Object.assign(get('mandaselo'), { pruebas_realizadas: 2, piezas_con_datos: 6, score_promedio: 50 });
    const cambios = ve.evolucionarVoz(r, 10, '2026-12-21');
    expect(get('te-tiramos').estado).toBe('ALWAYS_ON');
    expect(get('sin-vueltas').estado).toBe('ARCHIVED');
    expect(get('mandaselo').estado).toBe('TESTING');
    expect(get('innovar').estado).toBe('ALWAYS_ON');
    expect(cambios).toHaveLength(2);
    expect(ve.registroVozProblems(r)).toEqual([]);
  });

  it('sin 6 piezas con datos reales no gradúa ni archiva: solo informa qué haría (auditoría LOOP-01)', () => {
    expect(ve.MIN_PIEZAS_CON_DATOS).toBe(6);
    const r = reg();
    const get = (id: string) => r.cierres.find((x) => x.id === id)!;
    Object.assign(get('te-tiramos'), { pruebas_realizadas: 9, piezas_con_datos: 5, score_promedio: 30 });
    Object.assign(get('sin-vueltas'), { pruebas_realizadas: 9, piezas_con_datos: 0, score_promedio: 0 });
    const informe: string[] = [];
    expect(ve.evolucionarVoz(r, 10, '2026-12-21', informe)).toEqual([]);
    expect([get('te-tiramos').estado, get('sin-vueltas').estado]).toEqual(['TESTING', 'TESTING']);
    expect(informe.join('\n')).toMatch(/te-tiramos: pasaría a ALWAYS_ON.*5 de 6 piezas con datos reales/);
    expect(informe.join('\n')).toMatch(/sin-vueltas: se archivaría.*0 de 6/);
    // Datos reales = retención medida o alguna interacción que sume al índice; todo en cero no cuenta.
    expect([ve.conDatosReales({ retencion: 0.4 }), ve.conDatosReales({ comentarios: 1 }), ve.conDatosReales({ guardados: 0, compartidos: 0, comentarios: 0, retencion: null })]).toEqual([true, true, false]);
  });
});

describe('voz humanizada', () => {
  it('sin perfil suena exactamente como la referencia aprobada', () => {
    const s = voz.segmentosDe(BLOQUES) as Seg[];
    expect(s[0]).toMatchObject({ rate: '+9%', pitch: '+6Hz', volume: '+10%', pausa: 0.5 });
    expect(s.at(-1)?.pausa).toBe(0);
  });

  it('el cierre elegido reemplaza al fijo', () => {
    const b = voz.conCierre(['Gancho.'], 'El próximo plan te lo tiramos en *chehagamos punto com*.');
    expect(b).toEqual(['Gancho.', 'El próximo plan te lo tiramos en *chehagamos punto com*.']);
    expect(voz.conCierre(['Gancho.']).at(-1)).toBe(voz.CIERRE_VOZ);
  });

  it('con perfil varía frase a frase, dentro de rango y de forma reproducible', () => {
    const perfil = ve.perfilPorId('charla', reg());
    const a = voz.segmentosDe(BLOQUES, { perfil, semilla: '2026-12-08' }) as Seg[];
    const b = voz.segmentosDe(BLOQUES, { perfil, semilla: '2026-12-08' }) as Seg[];
    const c = voz.segmentosDe(BLOQUES, { perfil, semilla: '2026-12-09' }) as Seg[];
    expect(a).toEqual(b);
    expect(a).not.toEqual(c);
    // El gancho conserva su tono de golpe; el resto se mueve un poco.
    expect(a[0]?.pitch).toBe('+5Hz');
    const paradas = a.filter((x) => x.bloque > 0);
    expect(new Set(paradas.map((x) => `${x.rate}${x.pitch}`)).size).toBeGreaterThan(1);
    for (const x of a) {
      expect(Math.abs(n(x.rate))).toBeLessThanOrEqual(15);
      expect(Math.abs(n(x.pitch))).toBeLessThanOrEqual(12);
    }
    a.forEach((x, i) => {
      const [lo, hi] = i === a.length - 1 ? [0, 0] : a[i + 1]?.bloque !== x.bloque ? [0.45, 0.65] : [0.28, 0.42];
      expect(x.pausa).toBeGreaterThanOrEqual(lo);
      expect(x.pausa).toBeLessThanOrEqual(hi);
    });
  });

  it('el SSML usa la prosodia del perfil', () => {
    const perfil = ve.perfilPorId('entusiasta', reg());
    expect(voz.ssmlDe(BLOQUES, voz.VOCES.elena, perfil)).toContain('rate="+7%" pitch="+2Hz" volume="+4%"');
  });
});
