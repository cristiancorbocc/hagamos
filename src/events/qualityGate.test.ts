import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import curated from '../../content/curated-events.json';
import published from '../../content/events.json';
import { PLACES } from '../places/places';
import { ESCAPADAS } from '../escapadas/escapadas';
import { distanciaKm, esFallaGraveRuta, OBELISCO, quitarEscapada, revisarRuta } from '../escapadas/qualityGate';
import { armarAgenda, type AgendaEvent } from './importer';
import { aplicaGate, bitacoraConRepetidos, estadoDeRespuesta, fallaDeFuente, filtrarCurados, revisarPlan, type ContextoGate } from './qualityGate';
// @ts-expect-error módulo JS de scripts sin tipos
import { fechaBitacora, ultimaEntrada } from '../../scripts/lib/orquestador.mjs';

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

  it('detecta cada una de las fallas, por criterio', () => {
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

  it('un duplicado es aviso, nunca descarte (dueño, 09/12/2026)', () => {
    const copias = [
      revisarPlan({ ...bueno, title: 'Teatro Colón' }, [], ctx),
      revisarPlan(bueno, [], { ...ctx, publicados: [{ ...bueno, id: 'tba-1' }] }),
      revisarPlan(bueno, [{ ...bueno, id: 'cur-otro' }], ctx),
      revisarPlan(bueno, [bueno], ctx), // el mismo id dos veces
    ];
    for (const fallas of copias) {
      expect(fallas.map((f) => f.criterio)).toContain('duplicado');
      expect(fallas.filter((f) => !f.aviso)).toEqual([]);
    }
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

  it('sin altura, barrio raro, sin hora de inicio o repetido se publica con aviso (dueño, 06/12 y 09/12)', () => {
    const sinHora = { ...bueno, id: 'cur-sin-hora', title: 'Plan sin horario', schedule: 'Jueves' };
    const sinAltura = { ...bueno, id: 'cur-sin-altura', title: 'Plan sin altura', address: 'Avenida de Mayo', barrio: 'CABA' };
    const terminado = { ...bueno, id: 'cur-terminado', title: 'Plan terminado', start: '2026-11-01', end: '2026-12-01' };
    const r = filtrarCurados([bueno, sinHora, sinAltura, terminado, { ...bueno, id: 'cur-repetido' }], ctx);
    expect(r.aprobados.map((e) => e.id)).toEqual(['cur-jazz-prueba', 'cur-sin-hora', 'cur-sin-altura', 'cur-repetido']);
    expect(r.descartados.map((d) => d.event.id)).toEqual(['cur-terminado']);
    expect(r.avisos.map((a) => a.event.id)).toEqual(['cur-sin-hora', 'cur-sin-altura', 'cur-repetido']);
  });

  describe('una muestra larga contra la copia semanal de una fuente abierta (Viva Frida, Mafalda: 08/12/2026)', () => {
    // La curada dura hasta marzo; Turismo BA la lista en "Qué hacer esta semana" con la semana nada más.
    const muestra: AgendaEvent = {
      ...bueno, id: 'cur-muestra-larga', title: 'Muestra de prueba', category: 'Exposición', start: '2026-12-03', end: '2027-03-15',
      schedule: 'Jueves a lunes de 12 a 20 h', fetchedAt: '2026-12-07',
    };
    // Más completa (con entradas): antes ganaba por eso, aunque terminara el domingo.
    const semanal: AgendaEvent = {
      ...muestra, id: 'tba-muestra-semanal', title: 'MUESTRA DE PRUEBA', start: '2026-11-30', end: '2026-12-08', sourceName: 'Turismo BA',
      sourceUrl: 'https://turismo.example.org/semana', ticketUrl: 'https://entradas.example.org/muestra', fetchedAt: '2026-12-08',
    };

    it('el gate la deja con un aviso: no la borra del archivo', () => {
      const r = filtrarCurados([muestra], { ...ctx, publicados: [semanal] });
      expect(r.aprobados.map((e) => e.id)).toEqual(['cur-muestra-larga']);
      expect(r.descartados).toEqual([]);
      expect(r.avisos[0]!.fallas.map((f) => f.motivo).join()).toContain('tba-muestra-semanal');
    });

    it('el sitio muestra la que dura más y la otra queda oculta, sin perderse', () => {
      for (const today of ['2026-12-05', '2026-12-08']) {
        const { kept, ocultas } = armarAgenda([semanal], [muestra], today);
        expect(kept.map((e) => e.id), today).toEqual(['cur-muestra-larga']);
        expect(ocultas.map((o) => [o.oculta.id, o.visible.id]), today).toEqual([['tba-muestra-semanal', 'cur-muestra-larga']]);
      }
      // Dos copias curadas, en cualquier orden: también queda la que dura más.
      const copia = { ...semanal, id: 'cur-copia-semanal' };
      for (const curadas of [[muestra, copia], [copia, muestra]])
        expect(armarAgenda([], curadas, '2026-12-05').kept.map((e) => e.id)).toEqual(['cur-muestra-larga']);
    });

    it('cuando la copia semanal vence, la muestra sigue (antes desaparecían las dos)', () => {
      // Si el robot falla, la copia vencida queda en events.json: primero se mira la fecha y después los repetidos.
      const { kept, ocultas } = armarAgenda([semanal], [muestra], '2026-12-09');
      expect(kept.map((e) => e.id)).toEqual(['cur-muestra-larga']);
      expect(ocultas).toEqual([]);
      expect(armarAgenda([semanal], [muestra], '2027-03-16').kept).toEqual([]);
    });

    it('la bitácora del curador anota cuál se ve y cuál queda oculta, sin tocar sus entradas ni su fecha en el parte', () => {
      const bitacora = '# Bitácora del curador de la agenda\n\n## 2026-12-08 — nube\n- **Sumadas: 3**. Barrí las boleterías.\n';
      const { ocultas } = armarAgenda([semanal], [muestra], '2026-12-05');
      const con = bitacoraConRepetidos(bitacora, ocultas, '2026-12-05');
      expect(con).toContain('se ve `cur-muestra-larga` (hasta el 15/03/2027); queda oculta `tba-muestra-semanal` (hasta el 08/12/2026)');
      expect(con).toContain('## 2026-12-08 — nube\n- **Sumadas: 3**. Barrí las boleterías.\n');
      // El parte del orquestador sigue viendo la última corrida del curador, no la del robot.
      expect(fechaBitacora(con)).toBe('2026-12-08');
      expect(ultimaEntrada(con).lineas.join('\n')).toContain('Sumadas: 3');
      // Misma lista otro día: no cambia nada (no hay un commit por día con lo mismo).
      expect(bitacoraConRepetidos(con, ocultas, '2026-12-06')).toBe(con);
      // Lista nueva: reemplaza el bloque, no suma otro.
      const sin = bitacoraConRepetidos(con, [], '2026-12-09');
      expect(sin).toContain('Desde el 09/12/2026 no hay planes repetidos.');
      expect(sin).not.toContain('tba-muestra-semanal');
      expect(sin.match(/## Planes repetidos/g)).toHaveLength(1);
      expect(sin).toContain('## 2026-12-08 — nube');
      // Sin bitácora todavía: la crea con su título.
      expect(bitacoraConRepetidos('', ocultas, '2026-12-05')).toMatch(/^# Bitácora del curador de la agenda\n\n<!-- repetidos/);
    });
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
    // Que una fuente abierta publique después algo que ya tenía el curador es un aviso: el sitio muestra una sola copia.
    const malos = r.descartados.filter((d) => aplicaGate(d.event));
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
