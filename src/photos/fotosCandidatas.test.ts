import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { armarJson, buscarPorCoordenadas, candidatasDeLugar, descarteVigente, elegirLugares, filtrarCandidatas, licenciaAceptable, parsearCoords, planAplicacion, sumarAPlacePhotos } from '../../scripts/lib/fotos-candidatas.mjs';

const pagina = (title: string, lic: string, width = 2000, extra: Record<string, unknown> = {}) => ({
  title: `File:${title}`,
  imageinfo: [{ width, height: 1500, mime: 'image/jpeg', descriptionurl: `https://commons.wikimedia.org/wiki/File:${title}`, thumburl: 'https://upload.wikimedia.org/x.jpg', extmetadata: { LicenseShortName: { value: lic }, Artist: { value: '<a href="x">Ana</a>' } }, ...extra }],
});

describe('licencias', () => {
  it('acepta CC0, dominio público, CC BY y BY-SA; rechaza NC, ND y copyright', () => {
    for (const l of ['CC0', 'Public domain', 'CC BY 4.0', 'CC BY-SA 3.0', 'CC BY-SA 2.5 ar']) expect(licenciaAceptable(l)).toBe(true);
    for (const l of ['CC BY-NC 4.0', 'CC BY-ND 2.0', 'Copyrighted free use', 'GFDL', '']) expect(licenciaAceptable(l)).toBe(false);
  });
});

describe('filtrarCandidatas', () => {
  it('filtra ancho, licencia, Unsplash, no-bitmap y usados; ordena sin atribución primero; máximo 3', () => {
    const r = filtrarCandidatas(
      [
        pagina('a.jpg', 'CC BY-SA 4.0', 3000),
        pagina('b.jpg', 'CC0', 1300),
        pagina('chica.jpg', 'CC0', 800),
        pagina('nc.jpg', 'CC BY-NC 4.0'),
        pagina('unsplash-x.jpg', 'CC0'),
        pagina('usada.jpg', 'CC0'),
        { title: 'File:dibujo.svg', imageinfo: [{ width: 5000, mime: 'image/svg+xml', extmetadata: { LicenseShortName: { value: 'CC0' } } }] },
        pagina('c.jpg', 'CC BY 4.0', 2500),
        pagina('d.jpg', 'CC BY 4.0', 1900),
        pagina('a.jpg', 'CC BY-SA 4.0', 3000),
      ],
      { usados: new Set(['usada.jpg']) },
    );
    expect(r.map((c: { archivo: string }) => c.archivo)).toEqual(['b.jpg', 'a.jpg', 'c.jpg']);
    expect(r[0].autor).toBe('Ana');
  });
});

describe('elegirLugares', () => {
  const sinFoto = ['a', 'b', 'c', 'd', 'e'].map((id) => ({ id, nombre: id.toUpperCase() }));
  it('primero la gastronomía, después los más nuevos; salta descartes de menos de 30 días y pendientes', () => {
    const r = elegirLugares({ sinFoto, gastroIds: ['b'], descartes: { e: '2026-12-10', d: '2026-10-01' }, pendientes: ['a'], hoy: '2026-12-20', max: 3 });
    expect(r.map((l: { id: string }) => l.id)).toEqual(['b', 'd', 'c']);
  });
  it('descarteVigente vence a los 30 días', () => {
    expect(descarteVigente({ x: '2026-11-20' }, 'x', '2026-12-20')).toBe(false);
    expect(descarteVigente({ x: '2026-11-21' }, 'x', '2026-12-20')).toBe(true);
  });
  it('respeta el máximo de 15 por defecto', () => {
    const muchos = Array.from({ length: 40 }, (_, i) => ({ id: `l${i}`, nombre: `L${i}` }));
    expect(elegirLugares({ sinFoto: muchos, hoy: '2026-12-20' })).toHaveLength(15);
  });
});

describe('json y coordenadas', () => {
  it('parsea coords.ts', () => {
    expect(parsearCoords("  'konex': [-34.60605, -58.41027],\n  'x-y': [1, 2],")).toEqual({ konex: [-34.60605, -58.41027], 'x-y': [1, 2] });
  });
  it('armarJson conserva lo previo, suma lo nuevo y quita la miniatura', () => {
    const r = armarJson([{ id: 'p', nombre: 'P', candidatas: [] }], [{ id: 'q', nombre: 'Q', candidatas: [{ archivo: 'q.jpg', url: 'u', autor: 'A', licencia: 'CC0', ancho: 1, alto: 2, miniatura: 'm' }] }, { id: 'vacio', nombre: 'V', candidatas: [] }]);
    expect(r.map((e: { id: string }) => e.id)).toEqual(['p', 'q']);
    expect(r[1].candidatas[0]).not.toHaveProperty('miniatura');
  });
});

describe('Commons con fetch simulado', () => {
  it('une coordenadas y nombre y arma las URLs esperadas', async () => {
    const urls: string[] = [];
    const fetchImpl = (async (u: string) => {
      urls.push(u);
      return { ok: true, json: async () => ({ query: { pages: [pagina(u.includes('geosearch') ? 'geo.jpg' : 'nombre.jpg', 'CC0')] } }) };
    }) as unknown as typeof fetch;
    const r = await candidatasDeLugar({ id: 'x', nombre: 'Bar X' }, [-34.6, -58.4], { fetchImpl });
    expect(r.map((c: { archivo: string }) => c.archivo).sort()).toEqual(['geo.jpg', 'nombre.jpg']);
    expect(urls[0]).toContain('ggsradius=200');
    expect(urls[0]).toContain('ggsnamespace=6');
    expect(decodeURIComponent(urls[1] ?? "")).toContain('filetype:bitmap');
    await expect(buscarPorCoordenadas([0, 0], { fetchImpl: (async () => ({ ok: false, status: 500 })) as unknown as typeof fetch })).rejects.toThrow('500');
  });
});

describe('aplicación de aprobadas', () => {
  const candidatas = [{ id: 'p', nombre: 'Plaza P', candidatas: [{ archivo: 'p1.jpg' }, { archivo: 'p2.jpg' }] }, { id: 'q', nombre: 'Q', candidatas: [{ archivo: 'q1.jpg' }] }];
  it('aplica la elegida, descarta null y rechaza lo que no era candidata', () => {
    const r = planAplicacion({ aprobadas: { p: { archivo: 'File:p2.jpg', position: 'bottom' }, q: null, z: { archivo: 'z.jpg' }, w: { archivo: 'otra.jpg' } }, candidatas });
    expect(r.aplicar).toEqual([{ id: 'p', name: 'Plaza P', file: 'p2.jpg', position: 'bottom' }]);
    expect(r.descartar).toEqual(['q']);
    expect(r.rechazar.map((x: { id: string }) => x.id)).toEqual(['z', 'w']);
    expect(planAplicacion({ aprobadas: { q: { archivo: 'p1.jpg' } }, candidatas }).rechazar).toHaveLength(1);
  });
  it('sumarAPlacePhotos reemplaza sin perder el extra', () => {
    const r = sumarAPlacePhotos([{ id: 'p', name: 'P', file: 'viejo.jpg', extra: [{ file: 'e.jpg' }] }], [{ id: 'p', name: 'P', file: 'nuevo.jpg' }, { id: 'n', name: 'N', file: 'n.jpg' }]);
    expect(r).toEqual([{ id: 'p', name: 'P', file: 'nuevo.jpg', extra: [{ file: 'e.jpg' }] }, { id: 'n', name: 'N', file: 'n.jpg' }]);
  });
});
