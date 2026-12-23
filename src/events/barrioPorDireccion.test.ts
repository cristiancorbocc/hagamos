import { describe, expect, it } from 'vitest';
import type { AgendaEvent } from './importer';
import { averiguarBarrios, barrioDeUsig, claveDireccion, completarBarrios, direccionesPendientes, puntoDeUsig } from './barrioPorDireccion';

const ev = (x: Partial<AgendaEvent>): AgendaEvent => ({
  id: 'x', title: 'X', description: '', category: 'Música', venue: 'Sala', address: '', barrio: '', lat: null, lng: null, free: null,
  start: '2026-12-22', end: '2026-12-22', schedule: 'A las 21 h', sourceUrl: 'https://x.com', sourceName: 'X', sourceLicense: 'X', fetchedAt: '2026-12-22', ...x,
});
const dir = (direccion: string, x: string, y: string, tipo = 'calle_altura') => ({ direccion, tipo, cod_partido: 'caba', coordenadas: { x, y } });
const URIARTE = { direccionesNormalizadas: [dir('URIARTE 1289, CABA', '-58.435387', '-34.589729')] };

describe('barrio por dirección (UX-15)', () => {
  it('limpia la dirección y exige altura', () => {
    expect(claveDireccion('Uriarte, 1289')).toBe('uriarte 1289');
    expect(claveDireccion('José León Suárez 1103, Buenos Aires, Argentina')).toBe('jose leon suarez 1103');
    expect(claveDireccion('Federico Lacroze 4181 - 6° Piso')).toBe('federico lacroze 4181');
    expect(claveDireccion('Avenida Costanera Rafael Obligado 6151, Ciudad Autónoma de Buenos Aires, Argentina')).toBe('avenida costanera rafael obligado 6151');
    for (const sin of ['Avenida San Martín', '', 'Palermo']) expect(claveDireccion(sin)).toBe('');
  });

  it('solo acepta una dirección única de la Ciudad con altura', () => {
    expect(puntoDeUsig(URIARTE)).toEqual({ lat: -34.589729, lng: -58.435387 });
    expect(puntoDeUsig({ direccionesNormalizadas: [...URIARTE.direccionesNormalizadas, dir('OTRA', '-58.4', '-34.6')] })).toBeNull();
    expect(puntoDeUsig({ direccionesNormalizadas: [dir('URIARTE', '-58.4', '-34.6', 'calle')] })).toBeNull();
    for (const mal of [null, {}, { direccionesNormalizadas: [] }]) expect(puntoDeUsig(mal)).toBeNull();
  });

  it('usa el nombre del sitio y descarta lo que no es un barrio', () => {
    expect(barrioDeUsig({ barrio: 'Nuñez' })).toBe('Núñez');
    expect(barrioDeUsig({ barrio: 'Paternal' })).toBe('La Paternal');
    expect(barrioDeUsig({ barrio: 'Palermo' })).toBe('Palermo');
    expect(barrioDeUsig({ barrio: '' })).toBe('');
    expect(barrioDeUsig({ barrio: 'Avellaneda' })).toBe('');
  });

  it('completa lo que falta sin pisar lo que dice la fuente', () => {
    const saben = { 'uriarte 1289': { barrio: 'Palermo', lat: -34.59, lng: -58.43 } };
    const [a, b, c, d] = completarBarrios(
      [ev({ address: 'Uriarte, 1289' }), ev({ address: 'Uriarte 1289', barrio: 'Villa Crespo', lat: -34.1, lng: -58.1 }), ev({ venue: 'Café Berlín', address: 'Avenida San Martín' }), ev({ venue: 'Café Berlín', barrio: 'Villa Devoto' })],
      saben,
    );
    expect(a).toMatchObject({ barrio: 'Palermo', lat: -34.59, lng: -58.43 });
    expect(b).toMatchObject({ barrio: 'Villa Crespo', lat: -34.1 });
    expect(c!.barrio).toBe('Villa Devoto');
    expect(d!.barrio).toBe('Villa Devoto');
  });

  it('una sala con dos barrios distintos en la fuente no sirve para completar', () => {
    const r = completarBarrios([ev({}), ev({ barrio: 'Palermo' }), ev({ barrio: 'Recoleta' })], {});
    expect(r[0]!.barrio).toBe('');
  });

  it('pregunta una vez por dirección, anota lo que no existe y corta si el servicio está caído', async () => {
    const evs = [ev({ address: 'Uriarte 1289' }), ev({ address: 'Uriarte, 1289' }), ev({ address: 'Calle Falsa 123' })];
    expect(direccionesPendientes(evs, {})).toEqual(['uriarte 1289', 'calle falsa 123']);
    const saben = await averiguarBarrios(evs, {}, async (u) => (u.includes('datos_utiles') ? { barrio: 'Palermo' } : u.includes('uriarte') ? URIARTE : { direccionesNormalizadas: [] }));
    expect(saben).toEqual({ 'uriarte 1289': { barrio: 'Palermo', lat: -34.589729, lng: -58.435387 }, 'calle falsa 123': null });
    expect(direccionesPendientes(evs, saben)).toEqual([]);
    let n = 0;
    const muchas = Array.from({ length: 9 }, (_, i) => ev({ address: `Calle Larga ${100 + i}` }));
    expect(await averiguarBarrios(muchas, {}, async () => { n += 1; throw new Error('caído'); })).toEqual({});
    expect(n).toBe(3);
  });
});
