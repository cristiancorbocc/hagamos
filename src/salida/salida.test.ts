// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { cleanStops, decodeVoto, encodeVoto, moveStop, readSalida, toggleStop, votarPath, writeSalida, type Stop } from './miSalida';
import { GUEST_STORAGE_KEY, LEGACY_SALIDA_KEY, absorberSalidaVieja, emptyGuestData, loadGuestData } from '../storage/guestStorage';
import { decidir, decisorBarrios } from './decisor';
import { legLabel, legs, resolveStop, routeUrl } from './resolve';
import { PLACES, groupOf } from '../places/places';
import { PLACE_COORDS } from '../places/coords';
import { abiertoAhora, ahoraEnBA, PASEO_CALLEJERO, type Horario } from '../places/horarios';
import { ESCAPADAS, sinAuto } from '../escapadas/escapadas';
import { INTENCIONES } from '../planes/planes';

const lugar = (id: string): Stop => ({ k: 'lugar', id });

describe('Mi salida: guardado', () => {
  beforeEach(() => window.localStorage.clear());

  it('guarda sin tope de 5 (una sola lista), no repite y saca si se toca otra vez', () => {
    const ids = PLACES.slice(0, 7).map((p) => p.id);
    expect(toggleStop(lugar(ids[0]!))).toBe('sumada');
    expect(toggleStop(lugar(ids[0]!))).toBe('quitada');
    for (const id of ids) expect(toggleStop(lugar(id))).toBe('sumada');
    expect(readSalida().map((s) => s.id)).toEqual(ids);
    expect(Object.keys(JSON.parse(window.localStorage.getItem(GUEST_STORAGE_KEY)!).bookmarks)).toHaveLength(7);
  });

  it('reordenar cambia el orden de la lista guardada y lo guarda en las guardadas del invitado', () => {
    writeSalida([lugar('a'), lugar('b'), lugar('c')]);
    writeSalida(moveStop(readSalida(), 0, 1));
    expect(readSalida().map((s) => s.id)).toEqual(['b', 'a', 'c']);
  });

  it('no toca los planes de Ideas guardados en la misma clave', () => {
    const data = { ...emptyGuestData(), items: { 'plan-uno': { id: 'plan-uno', status: 'saved' as const, savedAt: '2026-12-01T10:00:00.000Z' } } };
    window.localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(data));
    toggleStop(lugar('a'));
    toggleStop(lugar('a'));
    expect(loadGuestData(window.localStorage).data.items['plan-uno']).toBeDefined();
  });

  it('migra la lista vieja de "Mi salida" a las guardadas sin perder nada ni el orden, y borra la clave vieja', () => {
    const vieja = [{ k: 'evento', id: 'pl-4mrbpo' }, { k: 'lugar', id: 'plaza-de-mayo' }, { k: 'escapada', id: 'tigre' }];
    const nuevo = { version: 1, items: {}, bookmarks: { 'lugar:el-cedron': { kind: 'lugar', id: 'el-cedron', savedAt: '2026-12-05T10:00:00.000Z' } } };
    window.localStorage.setItem(LEGACY_SALIDA_KEY, JSON.stringify(vieja));
    window.localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(nuevo));
    expect(readSalida().map((s) => `${s.k}:${s.id}`)).toEqual(['lugar:el-cedron', 'evento:pl-4mrbpo', 'lugar:plaza-de-mayo', 'escapada:tigre']);
    expect(window.localStorage.getItem(LEGACY_SALIDA_KEY)).toBeNull();
    // Idempotente: otra lectura no duplica ni resucita nada.
    expect(loadGuestData(window.localStorage).data.bookmarks).toHaveProperty(['escapada:tigre']);
    expect(Object.keys(loadGuestData(window.localStorage).data.bookmarks!)).toHaveLength(4);
  });

  it('migra aunque todavía no existan guardadas del invitado, y tolera lo roto', () => {
    window.localStorage.setItem(LEGACY_SALIDA_KEY, JSON.stringify([{ k: 'lugar', id: 'a' }, { k: 'lugar', id: 'a' }, { k: 'lugar', id: '<x>' }]));
    const { data } = loadGuestData(window.localStorage);
    expect(Object.keys(data.bookmarks!)).toEqual(['lugar:a']);
    expect(absorberSalidaVieja(emptyGuestData(), '{roto', new Date()).data.bookmarks).toBeUndefined();
    window.localStorage.clear();
    window.localStorage.setItem(LEGACY_SALIDA_KEY, '{roto');
    expect(loadGuestData(window.localStorage).data.bookmarks).toBeUndefined();
    expect(window.localStorage.getItem(LEGACY_SALIDA_KEY)).toBeNull();
  });

  it('ignora lo guardado roto o inventado (sin tipo conocido, ids raros)', () => {
    window.localStorage.setItem(LEGACY_SALIDA_KEY, JSON.stringify([{ k: 'lugar', id: '<script>' }, { k: 'otro', id: 'x' }, { k: 'evento', id: 'pl-4mrbpo' }]));
    expect(readSalida()).toEqual([{ k: 'evento', id: 'pl-4mrbpo' }]);
    window.localStorage.setItem(GUEST_STORAGE_KEY, '{roto');
    expect(readSalida()).toEqual([]);
  });

  it('reordena con las flechas', () => {
    const s = [lugar('a'), lugar('b'), lugar('c')];
    expect(moveStop(s, 0, 1).map((x) => x.id)).toEqual(['b', 'a', 'c']);
    expect(moveStop(s, 0, -1).map((x) => x.id)).toEqual(['a', 'b', 'c']);
    writeSalida(s);
    expect(readSalida()).toHaveLength(3);
  });
});

describe('Votar: link sin backend', () => {
  it('codifica 2 a 4 opciones en una dirección limpia y la vuelve a leer', () => {
    const s: Stop[] = [lugar('plaza-de-mayo'), { k: 'evento', id: 'pl-4mrbpo' }, { k: 'escapada', id: 'tigre' }];
    expect(encodeVoto(s)).toBe('l-plaza-de-mayo,e-pl-4mrbpo,x-tigre');
    expect(votarPath(s)).toBe('/votar?p=l-plaza-de-mayo,e-pl-4mrbpo,x-tigre');
    expect(decodeVoto('l-plaza-de-mayo,e-pl-4mrbpo,x-tigre')).toEqual(s);
  });

  it('descarta lo que no entiende, los repetidos y más de 4', () => {
    expect(decodeVoto('z-hola,l-a,l-a,l-<b>,l-b,l-c,l-d,l-e')).toEqual(['a', 'b', 'c', 'd'].map(lugar));
    expect(decodeVoto(null)).toEqual([]);
    expect(cleanStops('no es lista')).toEqual([]);
  });
});

describe('Paradas y caminata', () => {
  const conCoords = PLACES.filter((p) => p.zone !== 'Escapadas' && PLACE_COORDS[p.id]);

  it('resuelve lugares y escapadas; lo que no existe da null', () => {
    expect(resolveStop(lugar(conCoords[0]!.id))?.title).toBe(conCoords[0]!.name);
    expect(resolveStop({ k: 'escapada', id: ESCAPADAS[0]!.slug })?.kind).toBe('Escapada');
    expect(resolveStop(lugar('no-existe'))).toBeNull();
    expect(resolveStop({ k: 'evento', id: 'no-existe' })).toBeNull();
  });

  it('calcula minutos a pie entre paradas y arma el recorrido en Google Maps', () => {
    const r = [conCoords[0]!, conCoords[1]!].map((p) => resolveStop(lugar(p.id))!);
    const [leg] = legs(r);
    expect(leg!.minutes).toBeGreaterThan(0);
    expect(legLabel(leg!)).toMatch(/min a pie|bondi/);
    expect(routeUrl(r)).toMatch(/^https:\/\/www\.google\.com\/maps\/dir\/\?api=1&origin=/);
    expect(legLabel({ km: 0, minutes: null })).toBe('Distancia sin calcular');
  });
});

describe('Abierto ahora (solo horarios confirmados)', () => {
  const museo: Horario = { dias: { 2: [{ desde: '10:00', hasta: '19:00' }], 5: [{ desde: '20:00', hasta: '02:00' }] }, fuente: 'https://ejemplo.gob.ar', verificado: '2026-12-01' };
  const hours = { museo };
  // 08/12/2026 es martes. 15 h en Buenos Aires = 18 h UTC.
  const at = (iso: string) => new Date(iso);

  it('usa la hora de Buenos Aires', () => {
    expect(ahoraEnBA(at('2026-12-08T18:00:00Z'))).toEqual({ dia: 2, fecha: '2026-12-08', hhmm: '15:00' });
  });

  it('abierto dentro del horario, cerrado fuera; sin horario no se sabe', () => {
    expect(abiertoAhora('museo', at('2026-12-08T18:00:00Z'), false, hours)).toBe(true);
    expect(abiertoAhora('museo', at('2026-12-08T23:30:00Z'), false, hours)).toBe(false);
    expect(abiertoAhora('sin-dato', at('2026-12-08T18:00:00Z'), false, hours)).toBeNull();
  });

  it('una franja que pasa la medianoche sigue abierta el día siguiente', () => {
    // Sábado 12/12 a la 1 de la mañana (viernes 20 a 2).
    expect(abiertoAhora('museo', at('2026-12-12T04:00:00Z'), false, hours)).toBe(true);
    // Viernes 11/12 a la 1 de la mañana: la franja del jueves no existe.
    expect(abiertoAhora('museo', at('2026-12-11T04:00:00Z'), false, hours)).toBe(false);
  });

  it('en feriado solo cuenta si la fuente lo dice; un horario vencido no cuenta', () => {
    expect(abiertoAhora('museo', at('2026-12-08T18:00:00Z'), true, hours)).toBeNull();
    expect(abiertoAhora('museo', at('2026-12-08T18:00:00Z'), true, { museo: { ...museo, feriados: 'abre' } })).toBe(true);
    expect(abiertoAhora('museo', at('2026-12-08T18:00:00Z'), false, { museo: { ...museo, verificado: '2026-08-01' } })).toBeNull();
  });

  it('las calles y barrios para caminar cuentan de 8 a 21; todos existen en la guía', () => {
    for (const id of PASEO_CALLEJERO) expect(PLACES.some((p) => p.id === id)).toBe(true);
    expect(abiertoAhora('caminito', at('2026-12-08T18:00:00Z'))).toBe(true);
    expect(abiertoAhora('caminito', at('2026-12-09T03:00:00Z'))).toBe(false);
  });
});

describe('Escapadas sin auto', () => {
  it('lee el transporte público de "Cómo llegar"', () => {
    expect(sinAuto({ llegar: 'Sin auto, el tren Mitre ramal Tigre llega desde Retiro.' })).toEqual(['tren']);
    expect(sinAuto({ llegar: 'Hay micros desde Retiro.' })).toEqual(['micro']);
    expect(sinAuto({ llegar: 'En auto por la ruta 7.' })).toEqual([]);
    expect(ESCAPADAS.filter((e) => sinAuto(e).length).length).toBeGreaterThan(10);
  });
});

describe('Elegí por mí', () => {
  // Martes 08/12/2026 a las 15 en Buenos Aires.
  const now = new Date('2026-12-08T18:00:00Z');
  const base = { audience: 'any' as const, gratis: false, barrio: null, clima: null, now, seed: 0 };

  it('arma 2 paradas a menos de 20 minutos a pie, con una línea de por qué', () => {
    const d = decidir(base, [])!;
    expect(d).not.toBeNull();
    expect(d.stops).toHaveLength(2);
    expect(d.minutes).toBeLessThanOrEqual(20);
    expect(d.why).toMatch(/min a pie/);
  });

  it('respeta gratis, lluvia (bajo techo) y el barrio', () => {
    const gratis = decidir({ ...base, gratis: true }, [])!;
    for (const s of gratis.stops) expect(PLACES.find((p) => p.id === s.stop.id)?.free).toBe(true);
    const lluvia = decidir({ ...base, clima: 'lluvia' }, [])!;
    for (const s of lluvia.stops) expect(INTENCIONES.lluvia.place(PLACES.find((p) => p.id === s.stop.id)!)).toBe(true);
    const barrio = decisorBarrios()[0]!;
    const d = decidir({ ...base, barrio }, []);
    if (d) expect(d.stops[0].where).toBe(barrio);
  });

  it('de día no propone bares; "Otra combinación" cambia la propuesta', () => {
    const d = decidir(base, [])!;
    for (const s of d.stops) expect(groupOf(PLACES.find((p) => p.id === s.stop.id)!.kind)).not.toBe('noche');
    const otra = decidir({ ...base, seed: 1 }, [])!;
    expect(otra.stops.map((s) => s.stop.id)).not.toEqual(d.stops.map((s) => s.stop.id));
  });
});
