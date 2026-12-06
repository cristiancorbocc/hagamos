import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import curated from '../../content/curated-events.json';
import published from '../../content/events.json';
import { PLACES } from '../places/places';
import { ESCAPADAS } from '../escapadas/escapadas';
import { distanciaKm, OBELISCO, quitarEscapada, revisarRuta } from '../escapadas/qualityGate';
import type { AgendaEvent } from './importer';
import { aplicaGate, estadoDeRespuesta, fallaDeFuente, filtrarCurados, revisarPlan, type ContextoGate } from './qualityGate';

const bueno: AgendaEvent = {
  id: 'cur-jazz-prueba',
  title: 'Ciclo de jazz de prueba',
  description: 'Cuarteto de jazz en vivo.',
  category: 'Música',
  venue: 'Sala de prueba',
  address: 'Av. Corrientes 1530',
  barrio: 'San Nicolás',
  lat: null,
  lng: null,
  free: true,
  start: '2026-12-10',
  end: '2026-12-20',
  schedule: 'Jueves a las 21 h',
  sourceUrl: 'https://example.org/jazz',
  sourceName: 'Sala de prueba',
  sourceLicense: 'Verificado por Che, hagamos en la fuente oficial',
  fetchedAt: '2026-12-08',
};
const ctx: ContextoGate = { today: '2026-12-08', publicados: [], lugares: ['Teatro Colón'] };
const criterios = (e: AgendaEvent, c: ContextoGate = ctx, otros: AgendaEvent[] = []) => revisarPlan(e, otros, c).map((f) => f.criterio);

describe('Quality Gate de la curaduría', () => {
  it('aprueba un plan completo y verificado', () => {
    expect(revisarPlan(bueno, [], ctx)).toEqual([]);
    expect(criterios({ ...bueno, free: null, pago: true })).toEqual([]);
  });

  it('descarta cada una de las fallas, por criterio', () => {
    expect(criterios({ ...bueno, sourceUrl: 'http://example.org/jazz' })).toContain('fuente');
    expect(criterios({ ...bueno, barrio: 'CABA' })).toContain('ubicacion');
    expect(criterios({ ...bueno, address: 'Centro' })).toContain('ubicacion');
    expect(criterios({ ...bueno, schedule: 'Jueves' })).toContain('fecha');
    expect(criterios({ ...bueno, end: '2026-12-01', start: '2026-11-01' })).toContain('fecha');
    expect(criterios({ ...bueno, fetchedAt: '2026-11-01' })).toContain('fecha');
    expect(criterios({ ...bueno, free: null })).toContain('costo');
    expect(criterios({ ...bueno, pago: true })).toContain('costo');
    expect(criterios({ ...bueno, title: 'Teatro Colón' })).toContain('duplicado');
    expect(criterios(bueno, { ...ctx, publicados: [{ ...bueno, id: 'tba-1', title: 'CICLO DE JAZZ DE PRUEBA' }] })).toContain('duplicado');
    expect(criterios(bueno, ctx, [{ ...bueno, id: 'cur-otro' }])).toContain('duplicado');
  });

  it('acepta esquinas y alturas; exige hora en el horario', () => {
    expect(criterios({ ...bueno, address: 'Av. de Mayo y Perú' })).not.toContain('ubicacion');
    expect(criterios({ ...bueno, schedule: 'Sábados de 17 a 23 h' })).not.toContain('fecha');
    expect(criterios({ ...bueno, schedule: 'Viernes 20:30 hs' })).not.toContain('fecha');
    expect(criterios({ ...bueno, schedule: 'Sábado 19 de diciembre desde las 15.30.' })).not.toContain('fecha');
    expect(criterios({ ...bueno, schedule: 'Domingo de 20 a 2' })).not.toContain('fecha');
    expect(criterios({ ...bueno, schedule: 'Sábado 19 de diciembre' })).toContain('fecha');
    expect(criterios({ ...bueno, address: 'Av. Sarmiento s/n' })).not.toContain('ubicacion');
    expect(criterios({ ...bueno, address: 'Avenida de Mayo' })).toContain('ubicacion');
  });

  it('descarta en lugar de dejar en borrador, y lo viejo espera su re-verificación', () => {
    const viejo = { ...bueno, id: 'cur-viejo', title: 'Otro plan', fetchedAt: '2026-12-01', free: null };
    const nuevoMalo = { ...bueno, id: 'cur-malo', title: 'Plan sin costo', free: null };
    const r = filtrarCurados([bueno, viejo, nuevoMalo], ctx);
    expect(r.aprobados.map((e) => e.id)).toEqual(['cur-jazz-prueba', 'cur-viejo']);
    expect(r.descartados.map((d) => d.event.id)).toEqual(['cur-malo']);
    expect(filtrarCurados([viejo], ctx, true).descartados).toHaveLength(1);
  });

  it('lee bien el estado de una fuente', () => {
    expect(estadoDeRespuesta(200)).toBe('activa');
    expect(estadoDeRespuesta(404)).toBe('caida');
    expect(estadoDeRespuesta('sin-dominio')).toBe('caida');
    expect(estadoDeRespuesta(403)).toBe('bloqueada');
    expect(fallaDeFuente('caida', '2026-12-08', '2026-12-08')).not.toBeNull();
    expect(fallaDeFuente('bloqueada', '2026-12-07', '2026-12-08')).toBeNull();
    expect(fallaDeFuente('bloqueada', '2026-12-01', '2026-12-08')).not.toBeNull();
  });

  it('todo lo que el curador verificó desde que rige el gate lo pasa (sin red)', () => {
    const data = curated as AgendaEvent[];
    const enGate = data.filter(aplicaGate);
    const today = enGate.reduce((m, e) => (e.fetchedAt > m ? e.fetchedAt : m), '2026-12-07');
    const nombres = PLACES.map((p) => p.name);
    const r = filtrarCurados(data, { today, publicados: published as AgendaEvent[], lugares: nombres, vigencia: false });
    // Que una fuente abierta publique después algo que ya tenía el curador no rompe el check: lo limpia el robot diario.
    const fallas = r.descartados.map((d) => ({ ...d, fallas: d.fallas.filter((f) => !f.motivo.startsWith('ya está en events.json')) }));
    const malos = fallas.filter((d) => d.fallas.length > 0 && (aplicaGate(d.event) || d.fallas.some((f) => f.criterio === 'duplicado')));
    expect(malos.map((d) => `${d.event.id}: ${d.fallas.map((f) => f.motivo).join('; ')}`)).toEqual([]);
  });
});

describe('Quality Gate de Escapadas (validación 5)', () => {
  it('compara lo declarado con la ruta real y la ubicación de OpenStreetMap', () => {
    const e = { km: 32, minutos: 26, coords: [-34.4246, -58.5797] as const };
    expect(revisarRuta(e, { km: 33, minutos: 30 }, [-34.42, -58.58])).toEqual([]);
    expect(revisarRuta(e, { km: 80, minutos: 30 }, [-34.42, -58.58]).join()).toMatch(/km/);
    expect(revisarRuta({ ...e, minutos: 250 }, { km: 33, minutos: 250 }, [-34.42, -58.58]).join()).toMatch(/4 h/);
    expect(revisarRuta(e, { km: 33, minutos: 30 }, [-31.4, -64.18]).join()).toMatch(/coordenadas/);
    expect(revisarRuta(e, { km: 33, minutos: 30 }, null).join()).toMatch(/Nominatim/);
  });

  it('todas quedan a 4 h o menos y su línea recta es coherente con los km declarados', () => {
    for (const e of ESCAPADAS) {
      expect(e.minutos, e.slug).toBeLessThanOrEqual(240);
      // La ruta nunca es más corta que la línea recta desde el Obelisco.
      expect(e.km, e.slug).toBeGreaterThanOrEqual(Math.floor(distanciaKm(OBELISCO, e.coords) * 0.95));
    }
  });

  it('no hay dos escapadas al mismo destino (validación 6)', () => {
    for (const [i, a] of ESCAPADAS.entries())
      for (const b of ESCAPADAS.slice(i + 1)) {
        expect(a.nombre.toLowerCase(), `${a.slug} / ${b.slug}`).not.toBe(b.nombre.toLowerCase());
        expect(distanciaKm(a.coords, b.coords), `${a.slug} / ${b.slug}`).toBeGreaterThan(3);
      }
  });

  it('el descarte automático saca exactamente una escapada del archivo', () => {
    const fuente = readFileSync(join(process.cwd(), 'src', 'escapadas', 'escapadas.ts'), 'utf8');
    const slug = ESCAPADAS[1]!.slug;
    const sin = quitarEscapada(fuente, slug);
    expect(sin).not.toBeNull();
    expect(sin).not.toContain(`slug: '${slug}'`);
    for (const e of ESCAPADAS) if (e.slug !== slug) expect(sin, e.slug).toContain(`slug: '${e.slug}'`);
    expect((sin!.match(/\n {4}slug: '/g) ?? []).length).toBe(ESCAPADAS.length - 1);
    expect(quitarEscapada(fuente, 'no-existe')).toBeNull();
  });
});
