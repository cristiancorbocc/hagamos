// Mini-mapa real (dueño, 08/12/2026: "que sea real, no una referencia").
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo .mjs sin tipos
import { LADO_MAXIMO, asegurarMapa, consulta, mapaSvg, ordenar, proyector, recuadro } from '../../scripts/social/mapa-real.mjs';

const geom = (...pts: ([number, number] | null)[]) => pts.map((p) => (p ? { lat: p[0], lon: p[1] } : null));

describe('mapa real de OpenStreetMap', () => {
  it('el recuadro es cuadrado en metros, contiene los puntos y tiene un lado mínimo', () => {
    const [s, w, n, e] = recuadro([[-34.6037, -58.3816]]);
    expect(n - s).toBeCloseTo(0.008, 3);
    expect((e - w) * Math.cos((-34.6 * Math.PI) / 180)).toBeCloseTo(n - s, 3);
    const b = recuadro([[-34.6, -58.38], [-34.62, -58.4]]);
    expect(b[0]).toBeLessThan(-34.62);
    expect(b[2]).toBeGreaterThan(-34.6);
  });
  it('pide calles, verdes, agua y tren recortados al recuadro; en uno grande, sin calles de barrio', () => {
    const q = consulta([-34.61, -58.39, -34.6, -58.38]);
    expect(q).toContain('residential');
    expect(q).toContain('out geom(-34.61,-58.39,-34.6,-58.38)');
    expect(q).toMatch(/cemetery/);
    expect(consulta([-34.65, -58.45, -34.6, -58.38])).not.toContain('residential');
    expect(LADO_MAXIMO).toBeGreaterThan(0.02);
  });
  it('ordena la respuesta y corta los tramos donde Overpass deja puntos afuera (null)', () => {
    const d = ordenar(
      [
        { tags: { highway: 'primary' }, geometry: geom([-34.6, -58.38], [-34.601, -58.381], null, [-34.603, -58.383], [-34.604, -58.384]) },
        { tags: { leisure: 'park' }, geometry: geom([-34.6, -58.38], [-34.6, -58.382], [-34.602, -58.382]) },
        { tags: { landuse: 'cemetery' }, geometry: geom([-34.6, -58.38], [-34.6, -58.385], [-34.605, -58.385]) },
        { tags: { railway: 'rail' }, geometry: geom([-34.6, -58.38], [-34.61, -58.39]) },
      ],
      [-34.61, -58.39, -34.6, -58.38],
    );
    expect(d.vias).toHaveLength(2);
    expect(d.verdes).toHaveLength(2);
    expect(d.tren).toHaveLength(1);
    expect(d.fuente).toMatch(/OpenStreetMap/);
  });
  it('el SVG dibuja las calles reales, el alfiler y la atribución; sin datos no inventa nada', () => {
    const bbox = [-34.61, -58.39, -34.6, -58.38];
    const d = ordenar([{ tags: { highway: 'residential' }, geometry: geom([-34.605, -58.39], [-34.605, -58.38]) }], bbox);
    const svg = mapaSvg(d, 300, { ink: '#121212', accent: '#FF4A1C', fondo: '#fff', puntos: [[-34.605, -58.385]] });
    expect(svg).toContain('<path d="M0 150L300 150"');
    expect(svg).toContain('© OpenStreetMap');
    expect(svg).not.toMatch(/rotate\(-38/); // el damero esquemático de antes
    expect(mapaSvg(null, 300, { ink: '#000', accent: '#000', fondo: '#fff' })).toBeNull();
    expect(proyector(bbox, 100)([-34.6, -58.39])).toEqual([0, 0]);
  });
  it('si Overpass falla, devuelve null (la pieza sale sin mapa) y no tira', async () => {
    const malo = async () => ({ ok: false, status: 502 });
    expect(await asegurarMapa([-80.0001, -10.0001, -80, -10], { fetchFn: malo, espera: 0 })).toBeNull();
  }, 30_000);
});
