import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import curated from '../../content/curated-events.json';
import published from '../../content/events.json';
import { PLACES } from '../places/places';
import { ESCAPADAS } from '../escapadas/escapadas';
import { distanciaKm, esFallaGraveRuta, OBELISCO, quitarEscapada, revisarRuta } from '../escapadas/qualityGate';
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
    // Sin saber si es gratis o pago igual se publica (dueño, 06/12/2026).
    expect(criterios({ ...bueno, free: null })).toEqual([]);
  });

  it('descarta cada una de las fallas, por criterio', () => {
    expect(criterios({ ...bueno, sourceUrl: 'http://example.org/jazz' })).toContain('fuente');
    expect(criterios({ ...bueno, barrio: 'CABA' })).toContain('ubicacion');
    expect(criterios({ ...bueno, address: 'Centro' })).toContain('ubicacion');
    expect(criterios({ ...bueno, schedule: 'Jueves' })).toContain('fecha');
    expect(criterios({ ...bueno, end: '2026-12-01', start: '2026-11-01' })).toContain('fecha');
    expect(criterios({ ...bueno, fetchedAt: '2026-11-01' })).toContain('fecha');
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
    expect(criterios({ ...bueno, schedule: 'Horario del museo: 11 a 19.30.' })).not.toContain('fecha');
    expect(criterios({ ...bueno, schedule: 'Sábado 19 de diciembre' })).toContain('fecha');
    expect(criterios({ ...bueno, address: 'Av. Sarmiento s/n' })).not.toContain('ubicacion');
    expect(criterios({ ...bueno, address: 'Avenida de Mayo' })).toContain('ubicacion');
  });

  it('nunca descarta un plan disponible: sin hora, sin altura o barrio raro se publica con aviso (dueño, 06/12)', () => {
    const sinHora = { ...bueno, id: 'cur-sin-hora', title: 'Plan sin horario', schedule: 'Jueves' };
    const sinAltura = { ...bueno, id: 'cur-sin-altura', title: 'Plan sin altura', address: 'Avenida de Mayo', barrio: 'CABA' };
    const terminado = { ...bueno, id: 'cur-terminado', title: 'Plan terminado', start: '2026-11-01', end: '2026-12-01' };
    const r = filtrarCurados([bueno, sinHora, sinAltura, terminado, { ...bueno, id: 'cur-repetido' }], ctx);
    expect(r.aprobados.map((e) => e.id)).toEqual(['cur-jazz-prueba', 'cur-sin-hora', 'cur-sin-altura']);
    expect(r.descartados.map((d) => d.event.id)).toEqual(['cur-terminado', 'cur-repetido']);
    expect(r.avisos.map((a) => a.event.id)).toEqual(['cur-sin-hora', 'cur-sin-altura']);
    expect(filtrarCurados([sinHora], ctx, true).descartados).toHaveLength(0);
  });

  it('lee bien el estado de una fuente', () => {
    expect(estadoDeRespuesta(200)).toBe('activa');
    expect(estadoDeRespuesta(404)).toBe('caida');
    expect(estadoDeRespuesta('sin-dominio')).toBe('caida');
    expect(estadoDeRespuesta(403)).toBe('bloqueada');
    expect(fallaDeFuente('caida', '2026-12-08', '2026-12-08')).not.toBeNull();
    expect(fallaDeFuente('bloqueada', '2026-12-07', '2026-12-08')).toBeNull();
    expect(fallaDeFuente('bloqueada', '2026-12-01', '2026-12-08')?.aviso).toBe(true);
    expect(fallaDeFuente('caida', '2026-12-08', '2026-12-08')?.aviso).toBeUndefined();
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
    expect(esFallaGraveRuta('la ruta real es de 260 min (más de 4 h)')).toBe(true);
    expect(esFallaGraveRuta('Nominatim no encontró el lugar por su nombre')).toBe(false);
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
