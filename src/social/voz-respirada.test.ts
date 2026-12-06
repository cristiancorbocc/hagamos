// Ritmo respirado, gancho con tensión, regla anti-turista, mezcla con groove y cortes de escena en las pausas
// (dueño, 06/12/2026, después de ver el video de prueba "San Telmo de 5 a 9").
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { CIERRE_VOZ, PAUSAS, RITMO, bloquesDe, conCierre, pausaTras, unirBloques, vozRespiradaProblems } from '../../scripts/social/voz.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { ganchoProblems } from '../../scripts/social/voz-editorial.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { esPostal, postalesProblems } from '../../scripts/social/anti-turista.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { elegirPistaPropia } from '../../scripts/social/musica-propia.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { mezclaDe } from '../../remotion/scripts/render.mjs';
import { ajustar, duracion, FPS, tramos, volumenMusica, type Guion } from '../../remotion/src/marca';

const w = (texto: string, t0: number, paso = 0.3) => texto.split(' ').map((x, i) => ({ w: x, t0: t0 + i * paso, t1: t0 + i * paso + 0.25 }));

describe('voz respirada', () => {
  it('habla casi a velocidad natural y cierra siempre con la web', () => {
    expect(RITMO).toBe('+5%');
    expect(conCierre(['Gancho.', 'Parada.'])).toEqual(['Gancho.', 'Parada.', CIERRE_VOZ]);
    expect(CIERRE_VOZ).toBe('Para innovar en tus planes, chehagamos punto com.');
    expect(bloquesDe({ voz: { texto: 'Uno dos. Tres cuatro. Para innovar en tus planes, chehagamos punto com.' } })).toEqual(['Uno dos.', 'Tres cuatro.']);
  });

  it('deja silencios reales de 450 a 650 ms entre bloques', () => {
    for (const p of Object.values(PAUSAS) as number[]) {
      expect(p).toBeGreaterThanOrEqual(0.45);
      expect(p).toBeLessThanOrEqual(0.65);
    }
    expect([0, 1, 2, 3, 4].map((i) => pausaTras(i, 5))).toEqual([PAUSAS.gancho, PAUSAS.parada, PAUSAS.parada, PAUSAS.cierre, 0]);
    const partes = [0, 1, 2].map(() => ({ palabras: w('una oración de prueba', 0.1), dur: 1.6 }));
    const u = unirBloques(partes);
    // Silencio que se oye = de la última palabra de un bloque a la primera del siguiente.
    const ultima = (i: number) => u.palabras[i * 4 + 3]!.t1;
    const primera = (i: number) => u.palabras[i * 4]!.t0;
    expect(primera(1) - ultima(0)).toBeCloseTo(PAUSAS.gancho, 2);
    expect(primera(2) - ultima(1)).toBeCloseTo(PAUSAS.cierre, 2);
    expect(u.bloques[1].desde).toBeGreaterThan(u.bloques[0].hasta);
  });

  it('pide un bloque por parte, una oración por parada y 18 a 24 segundos de texto', () => {
    const post = { date: '2026-12-08', voz: { bloques: ['Dejá Palermo este sábado: Saavedra tiene lago, bicisenda y bodegón.', 'A las cinco, Parque Sarmiento: bicisenda y pista entre árboles, lejos del tránsito.', 'A las siete, picnic en el lago del Parque Saavedra, sin el ruido del centro.', 'A las nueve, cena casera en Raíces, la vieja proveeduría del barrio.'] } };
    expect(vozRespiradaProblems(post, 4)).toEqual([]);
    expect(vozRespiradaProblems(post, 5).join(' ')).toMatch(/tiene que haber 5/);
    expect(vozRespiradaProblems({ ...post, voz: { bloques: [...post.voz.bloques.slice(0, 3), 'Cerrá en Raíces. Pedí la tortilla.'] } }, 4).join(' ')).toMatch(/una sola oración/);
    expect(vozRespiradaProblems({ date: '2026-12-08', voz: { texto: 'Todo junto.' } }).join(' ')).toMatch(/bloques/);
    expect(vozRespiradaProblems({ date: '2026-12-07', voz: { texto: 'Pieza vieja.' } })).toEqual([]);
  });
});

describe('gancho y anti-turista', () => {
  it('prohíbe abrir con un título descriptivo y pide tensión en 12 palabras', () => {
    expect(ganchoProblems('San Telmo de 5 a 9').join(' ')).toMatch(/descriptivo/);
    expect(ganchoProblems('Un domingo en San Telmo').join(' ')).toMatch(/descriptivo/);
    expect(ganchoProblems('Lindo plan para hoy').join(' ')).toMatch(/tensión/);
    expect(ganchoProblems('Dejá de caer en los mismos tres bares de Palermo este sábado.')).toEqual([]);
    expect(ganchoProblems('Si vas a San Telmo antes de las cinco te comés todas las filas.').join(' ')).toMatch(/máximo 12/);
  });

  it('frena las postales turísticas salvo un evento puntual declarado', () => {
    expect(esPostal('paseo-de-la-historieta')).toBe(true);
    expect(esPostal('Caminito')).toBe(true);
    expect(esPostal('Obelisco')).toBe(true);
    expect(esPostal('El Banderín')).toBe(false);
    const post = { remotion: { paradas: [{ antes: 'Seguí por Defensa', nombre: 'Mafalda', lugar: 'paseo-de-la-historieta' }, { antes: 'Cerrá en', nombre: 'El Banderín', lugar: 'el-banderin' }] } };
    expect(postalesProblems(post)).toHaveLength(1);
    post.remotion.paradas[0] = { ...post.remotion.paradas[0], postalEvento: 'muestra nueva de Quino por los 60 años' } as (typeof post.remotion.paradas)[0];
    expect(postalesProblems(post)).toEqual([]);
  });
});

describe('música con groove y armonía con la voz', () => {
  const pistas = [
    { id: 'house', mood: 'energetico', ruta: 'x', bpm: 122 },
    { id: 'soul', mood: 'neo-soul', ruta: 'y', bpm: 88 },
    { id: 'lofi', mood: 'lofi-focus', ruta: 'z', bpm: 82, para_voz: true },
  ];
  it('elige la pista propia según la vibra del plan y no repite la última', () => {
    expect(elegirPistaPropia({ vibra: 'noche', pistas }).id).toBe('lofi');
    expect(elegirPistaPropia({ vibra: 'dia', pistas }).id).toBe('house');
    expect(elegirPistaPropia({ vibra: 'noche', pistas, usadas: ['lofi'] }).id).toBe('soul');
  });

  it('la música sola casi al nivel de la voz, más baja mientras habla y sube en las pausas', () => {
    const m = mezclaDe(-21, -14.4);
    expect(m.sola).toBeGreaterThan(m.pausa);
    expect(m.pausa).toBeGreaterThan(m.bajo);
    // 10 dB debajo de la voz mientras habla: (-21 - 10) - (-14.4) = -16.6 dB → 0,148.
    expect(m.bajo).toBeCloseTo(0.148, 2);
    const g = { gancho: { etiqueta: '', lineas: [], remate: [] }, paradas: [], cierre: { lineas: [], sitio: '' }, musica: { id: 'x', desde: 0, bpm: 90 }, mezcla: { sola: 0.8, pausa: 0.5, bajo: 0.2 }, voz: { archivo: 'v', palabras: [], bloques: [{ desde: 0.2, hasta: 3 }, { desde: 3.6, hasta: 6 }] } } as Guion;
    expect(volumenMusica(g, 1.5)).toBeCloseTo(0.2);
    expect(volumenMusica(g, 3.3)).toBeCloseTo(0.5);
    expect(volumenMusica(g, 8)).toBeCloseTo(0.8);
  });

  it('cada escena empieza cuando termina la pausa de la voz anterior y la placa final aparece con el cierre', () => {
    const bloques = [{ desde: 0, hasta: 4.1 }, { desde: 4.6, hasta: 9.5 }, { desde: 9.9, hasta: 14.2 }, { desde: 14.6, hasta: 18.6 }, { desde: 19.0, hasta: 21.7 }];
    const g = { plantilla: 'ruta', gancho: { etiqueta: '', lineas: [], remate: [] }, paradas: [1, 2, 3].map(() => ({ antes: '', nombre: 'x', barrio: 'y', fotos: [] })), cierre: { lineas: [], sitio: '' }, musica: { id: 'x', desde: 0, bpm: 90 }, voz: { archivo: 'v', palabras: [], bloques } } as Guion;
    const t = tramos(g);
    expect(t.map((x) => x.parte)).toEqual(['gancho', 'parada0', 'parada1', 'parada2', 'cierre']);
    expect(t.slice(1).map((x) => x.desde)).toEqual(bloques.slice(1).map((b) => Math.round(b.desde * FPS)));
    t.slice(1).forEach((x, i) => expect(x.desde).toBe(t[i]!.desde + t[i]!.largo));
    expect(duracion(g) / FPS).toBeGreaterThan(21.7);
    expect(duracion(g) / FPS).toBeLessThan(24);
  });
});

describe('títulos de tarjeta', () => {
  it('nunca cortan una palabra: si no entran grandes, van en dos renglones', () => {
    const a = ajustar('Seguí por Defensa Mafalda', 160, 880, 1.08);
    expect(a.lineas.length).toBe(2);
    expect(a.lineas.join(' ')).toBe('Seguí por Defensa Mafalda');
    for (const l of a.lineas) expect(l.length * 0.62 * 1.08 * a.tamaño).toBeLessThanOrEqual(880);
    expect(ajustar('Raíces', 160, 880).lineas).toEqual(['Raíces']);
  });
});
