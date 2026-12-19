import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import curated from '../../content/curated-events.json';
import published from '../../content/events.json';
import { PLACES } from '../places/places';
import { ESCAPADAS } from '../escapadas/escapadas';
import { distanciaKm, esFallaGraveRuta, OBELISCO, quitarEscapada, revisarRuta } from '../escapadas/qualityGate';
import { armarAgenda, type AgendaEvent } from './importer';
import { scheduleSegments, sinHora } from './horario';
import {
  aplicaGate,
  bitacoraConRepetidos,
  CORRIDAS_PARA_CAIDA,
  esDominioEstacionado,
  estadoDeRespuesta,
  fallaDeFuente,
  filtrarCurados,
  fueraDeLineaDeArchivo,
  registrarFuentes,
  registroDeArchivo,
  revisarPlan,
  volverDeFueraDeLinea,
  type ContextoGate,
  type EstadoUrl,
  type PlanFueraDeLinea,
} from './qualityGate';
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
    // Una falla de DNS ya no es "caída" sola (CUR-09): hace falta que se repita.
    expect(estadoDeRespuesta('sin-dominio')).toBe('dudosa');
    expect(estadoDeRespuesta('estacionada')).toBe('estacionada');
    expect(estadoDeRespuesta('error')).toBe('bloqueada');
    expect(estadoDeRespuesta(503)).toBe('bloqueada');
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

// Regresiones de la auditoría (CUR-04, CUR-09, CUR-11): lo que de verdad se rompió.
describe('hora de inicio: un solo detector para el gate y el sitio (CUR-04)', () => {
  // Cinco formatos reales de content/curated-events.json (antes el sitio decía "hora a confirmar" y el gate sí encontraba hora).
  const reales: Array<[string, string]> = [
    ['Lunes 21 de diciembre a las 20. Sala principal.', '20:00'],
    ['Sábado 12 de diciembre desde las 15.30.', '15:30'],
    ['Sábado 12 de diciembre: puertas a las 19, show a las 20. Patio.', '19:00'],
    ['Jueves 17 y viernes 18 de diciembre, a las 20 y a las 22.30.', '20:00'],
    ['Hasta el 14/02/2027. Horario del museo: 11 a 19.30.', '11:00'],
  ];

  it('reconoce los formatos reales: ni el gate pide la hora ni el sitio dice "a confirmar"', () => {
    for (const [schedule, desde] of reales) {
      const e = { ...bueno, schedule };
      expect(sinHora(e), schedule).toBe(false);
      expect(criterios(e), schedule).not.toContain('fecha');
      const info = scheduleSegments(schedule)[0]!.info;
      expect(info.kind === 'times' ? info.times[0] : info.from, schedule).toBe(desde);
    }
  });

  it('sin hora de verdad sigue siendo aviso (la fecha no es una hora)', () => {
    for (const schedule of ['Sábado 19 de diciembre', 'Jueves', 'Del 12 al 25 de noviembre', 'Jueves 24 de diciembre, a la noche (el restaurante abre de 19 a 24 h). Hora de la cena a confirmar en la fuente.']) {
      const e = { ...bueno, schedule };
      expect(sinHora(e), schedule).toBe(true);
      expect(revisarPlan(e, [], ctx).find((f) => f.motivo.startsWith('sin hora de inicio'))?.aviso, schedule).toBe(true);
    }
  });

  it('en toda la agenda curada real los dos lados coinciden (si el gate encuentra hora, el sitio también)', () => {
    for (const e of curated as AgendaEvent[]) {
      const gateSinHora = revisarPlan(e, [], { ...ctx, vigencia: false }).some((f) => f.motivo.startsWith('sin hora de inicio'));
      expect(gateSinHora, e.id).toBe(sinHora(e));
    }
  });
});

describe('fuente caída: una falla puntual no borra nada (CUR-09 y CUR-11)', () => {
  const HOY = '2026-12-12';
  const url = 'https://example.org/jazz';

  it('un DNS o timeout puntual es aviso; recién en la segunda corrida distinta se saca', () => {
    expect(fallaDeFuente('dudosa', '2026-12-10', HOY, 1)?.aviso).toBe(true);
    expect(fallaDeFuente('bloqueada', '2026-12-10', HOY, 1)).toBeNull(); // timeout/403 en una verificación de hace 2 días
    const segunda = fallaDeFuente('dudosa', '2026-12-10', HOY, CORRIDAS_PARA_CAIDA);
    expect(segunda && !segunda.aviso).toBe(true);
    expect(fallaDeFuente('activa', '2026-12-10', HOY, 5)).toBeNull();
  });

  it('el registro cuenta días distintos: correr dos veces el mismo día no cuenta doble, y revivir lo limpia', () => {
    const dudosa = new Map<string, EstadoUrl>([[url, 'dudosa']]);
    const dia1 = registrarFuentes({}, dudosa, '2026-12-11');
    expect(dia1.corridas.get(url)).toBe(1);
    expect(registrarFuentes(dia1.registro, dudosa, '2026-12-11').corridas.get(url)).toBe(1);
    const dia2 = registrarFuentes(dia1.registro, dudosa, '2026-12-12');
    expect(dia2.corridas.get(url)).toBe(2);
    // La fuente revive: se borra del registro y la próxima falla vuelve a contar desde 1.
    const viva = registrarFuentes(dia2.registro, new Map<string, EstadoUrl>([[url, 'activa']]), '2026-12-13');
    expect(viva.registro[url]).toBeUndefined();
    expect(registrarFuentes(viva.registro, dudosa, '2026-12-14').corridas.get(url)).toBe(1);
    // Una URL que hoy no se miró conserva su historia.
    expect(registrarFuentes(dia1.registro, new Map(), '2026-12-12').registro[url]?.dias).toEqual(['2026-12-11']);
  });

  it('un archivo de registro roto se ignora sin tirar la corrida', () => {
    expect(registroDeArchivo(null)).toEqual({});
    expect(registroDeArchivo([1, 2])).toEqual({});
    expect(registroDeArchivo({ [url]: { estado: 'raro', dias: ['2026-12-11'] }, otra: 'x' })).toEqual({});
    expect(registroDeArchivo({ [url]: { estado: 'dudosa', dias: ['2026-12-11', 'ayer', 5] } })).toEqual({ [url]: { estado: 'dudosa', dias: ['2026-12-11'] } });
  });

  it('detecta dominios estacionados o a la venta (textos y redirecciones)', () => {
    const real = '<html><title>Ciclo de jazz</title><body>Jueves a las 21 h. Entradas en la boletería.</body></html>';
    expect(esDominioEstacionado(real, url, url)).toBe(false);
    for (const cuerpo of [
      '<h1>This domain is for sale</h1>',
      '<p>Domain Parking - Buy this domain</p>',
      '<h1>Comprá este dominio</h1>',
      '<p>Este dominio está a la venta</p>',
      '<p>sedoparking</p>',
    ])
      expect(esDominioEstacionado(cuerpo, url, url), cuerpo).toBe(true);
    // La fuente terminó redirigiendo a un mercado de dominios.
    expect(esDominioEstacionado('<html></html>', 'https://dan.com/buy-domain/sala.example', url)).toBe(true);
    expect(esDominioEstacionado('<html></html>', 'https://www.sedo.com/search/?domain=sala.example', url)).toBe(true);
    // El mismo dominio no se confunde con su propio sitio.
    expect(esDominioEstacionado(real, 'https://www.example.org/jazz', url)).toBe(false);
    // Estacionado una sola vez = aviso; en dos corridas = se saca.
    expect(fallaDeFuente('estacionada', '2026-12-10', HOY, 1)?.aviso).toBe(true);
    expect(fallaDeFuente('estacionada', '2026-12-10', HOY, 2)?.aviso).toBeUndefined();
  });

  it('lo que se saca queda entero y vuelve si la fuente revive; si terminó, no', () => {
    const plan = (id: string, end: string): PlanFueraDeLinea => ({ event: { ...bueno, id, end, sourceUrl: `https://example.org/${id}` }, motivo: 'fuente caída', desde: '2026-12-10' });
    const fuera = [plan('cur-vive', '2026-12-30'), plan('cur-sigue-caido', '2026-12-30'), plan('cur-termino', '2026-12-11')];
    const estados = new Map<string, EstadoUrl>([
      ['https://example.org/cur-vive', 'activa'],
      ['https://example.org/cur-sigue-caido', 'estacionada'],
      ['https://example.org/cur-termino', 'activa'],
    ]);
    const { vuelven, siguenFuera } = volverDeFueraDeLinea(fuera, estados, '2026-12-12');
    expect(vuelven.map((e) => e.id)).toEqual(['cur-vive']);
    expect(siguenFuera.map((p) => p.event.id)).toEqual(['cur-sigue-caido']);
    // Sin red hoy (no se miró): sigue fuera, no vuelve ni se pierde.
    expect(volverDeFueraDeLinea(fuera, new Map(), '2026-12-12').siguenFuera.map((p) => p.event.id)).toEqual(['cur-vive', 'cur-sigue-caido']);
    expect(fueraDeLineaDeArchivo({ roto: true })).toEqual([]);
    expect(fueraDeLineaDeArchivo([plan('cur-a', '2026-12-30'), { event: 1 }, null])).toHaveLength(1);
  });
});

describe('duplicado que se oculta y vuelve (CUR-11)', () => {
  const larga: AgendaEvent = { ...bueno, id: 'cur-larga', start: '2026-12-03', end: '2027-03-15', fetchedAt: '2026-12-07' };
  const corta: AgendaEvent = { ...larga, id: 'tba-corta', start: '2026-12-03', end: '2026-12-08', sourceName: 'Turismo BA' };

  it('se ve la que dura más; cuando esa termina o se va, la otra no se perdió y reaparece', () => {
    const a = armarAgenda([corta], [larga], '2026-12-05');
    expect(a.kept.map((e) => e.id)).toEqual(['cur-larga']);
    expect(a.ocultas.map((o) => o.oculta.id)).toEqual(['tba-corta']);
    // La larga sale de los datos (fuente fuera de línea): la corta, que seguía en events.json, se ve de nuevo.
    expect(armarAgenda([corta], [], '2026-12-05').kept.map((e) => e.id)).toEqual(['tba-corta']);
    // La larga vuelve (la fuente revivió): otra vez se ve una sola.
    expect(armarAgenda([corta], [larga], '2026-12-06').kept.map((e) => e.id)).toEqual(['cur-larga']);
  });

  it('el gate nunca descarta un duplicado, aunque estén las dos copias', () => {
    const r = filtrarCurados([larga, { ...larga, id: 'cur-larga-2' }], { ...ctx, publicados: [corta], vigencia: false });
    expect(r.descartados).toEqual([]);
    expect(r.aprobados).toHaveLength(2);
  });
});
