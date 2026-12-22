import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { barrioSeguro, buscarLocal, entradaDe, leerBanco, lugaresDelSitio, LICENCIA_OK } from '../../scripts/social/banco-commons.mjs';
import { PLACES } from '../places/places';

const pagina = (titulo: string, w: number, h: number, md: Record<string, string>) => ({
  title: `File:${titulo}`,
  imageinfo: [{ width: w, height: h, mime: 'image/jpeg', extmetadata: Object.fromEntries(Object.entries(md).map(([k, v]) => [k, { value: v }])) }],
});

describe('banco grande de Commons para redes', () => {
  it('acepta licencias libres con autor y tamaño suficiente', () => {
    const e = entradaDe(pagina('Obelisco de noche.jpg', 4000, 6000, { LicenseShortName: 'CC BY-SA 4.0', Artist: '<a>Ana</a>', Categories: 'Obelisco de Buenos Aires|Quality images' }));
    expect(e).toMatchObject({ file: 'Obelisco de noche.jpg', autor: 'Ana', lic: 'CC BY-SA 4.0', vertical: true, calidad: 2 });
  });

  it('frena lo que no sirve: licencia NC/ND, sin autor, chica, mapas, archivo, IA y derechos de imagen', () => {
    const ok = { LicenseShortName: 'CC BY 4.0', Artist: 'Ana', Categories: 'Palermo' };
    expect(entradaDe(pagina('a.jpg', 4000, 3000, { ...ok, LicenseShortName: 'CC BY-NC 2.0' }))).toBeNull();
    expect(entradaDe(pagina('a.jpg', 4000, 3000, { ...ok, Artist: 'Unknown author' }))).toBeNull();
    expect(entradaDe(pagina('a.jpg', 1500, 1000, ok))).toBeNull();
    expect(entradaDe(pagina('Mapa de Palermo.jpg', 4000, 3000, ok))).toBeNull();
    expect(entradaDe(pagina('a.jpg', 4000, 3000, { ...ok, Categories: 'Archivo General de la Nación' }))).toBeNull();
    expect(entradaDe(pagina('a.jpg', 4000, 3000, { ...ok, Categories: 'AI-generated images' }))).toBeNull();
    expect(entradaDe(pagina('a.jpg', 4000, 3000, { ...ok, Categories: 'Personality rights warning' }))).toBeNull();
    // Dominio público sin autor sí entra: no exige crédito.
    expect(entradaDe(pagina('a.jpg', 4000, 3000, { LicenseShortName: 'Public domain', Artist: '', Categories: '' }))).not.toBeNull();
  });

  it('lee todos los lugares del sitio', () => {
    expect(lugaresDelSitio().length).toBeGreaterThan(PLACES.length * 0.9);
  });

  it('el banco del repo cumple las reglas y es grande', () => {
    const b = leerBanco();
    expect(b.fotos.length).toBeGreaterThan(500);
    const ids = new Set(PLACES.map((p) => p.id));
    const vistos = new Set<string>();
    for (const f of b.fotos) {
      expect(vistos.has(f.file)).toBe(false);
      vistos.add(f.file);
      expect(f.lic).toMatch(LICENCIA_OK);
      expect(Math.min(f.w, f.h)).toBeGreaterThanOrEqual(1080);
      if (f.lugar) expect(ids.has(f.lugar)).toBe(true);
    }
  });

  it('no hereda el barrio de una avenida que cruza la ciudad (el Obelisco no es Almagro)', () => {
    const f = { file: 'Obelisco.jpg', barrio: 'Almagro', cats: ['Avenida Corrientes, Buenos Aires', 'Obelisk of Buenos Aires'] };
    expect(barrioSeguro(f)).toBeNull();
    expect(barrioSeguro({ ...f, file: 'Avenida Corrientes en Almagro.jpg' })).toBe('Almagro');
    expect(barrioSeguro({ ...f, cats: ['Las Violetas'] })).toBe('Almagro');
    expect(barrioSeguro({ ...f, lugar: 'las-violetas' })).toBe('Almagro');
    expect(barrioSeguro({ file: 'Avenida Belgrano 01.jpg', barrio: 'Belgrano', cats: ['Avenida Belgrano, Buenos Aires'] })).toBeNull();
    expect(barrioSeguro({ file: 'Parroquia San Pedro González Telmo.jpg', barrio: 'Boedo', cats: ['Calle Humberto Primo, Buenos Aires'] })).toBeNull();
    const mal = leerBanco().fotos.filter((x: { barrio?: string }) => x.barrio && !barrioSeguro(x));
    expect(mal).toHaveLength(0);
  });

  it('busca sin internet por texto y por lugar', () => {
    const b = { fotos: [
      { file: 'Teatro Colón sala.jpg', w: 3000, h: 4000, calidad: 2, vertical: true, cats: ['Teatro Colón'], lugar: 'teatro-colon' },
      { file: 'Obelisco.jpg', w: 3000, h: 2000, calidad: 0, vertical: false, cats: [], lugar: null },
      { file: 'Colon descartada.jpg', w: 3000, h: 2000, calidad: 3, vertical: false, cats: ['Teatro Colón'], apto: false },
    ] };
    expect(buscarLocal(b, 'teatro colon').map((f: { file: string }) => f.file)).toEqual(['Teatro Colón sala.jpg']);
    expect(buscarLocal(b, '', { lugar: 'teatro-colon' })).toHaveLength(1);
    // Las que alguien ya miró van antes, aunque otra tenga estrella de Commons.
    const c = { fotos: [{ ...b.fotos[0]!, file: 'Colon estrella.jpg' }, { ...b.fotos[0]!, file: 'Colon mirada.jpg', calidad: 0, apto: true }] };
    expect(buscarLocal(c, 'colon')[0].file).toBe('Colon mirada.jpg');
    expect(buscarLocal(b, '', { vertical: true })).toHaveLength(1);
  });
});
