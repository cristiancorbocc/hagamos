import { describe, expect, it } from 'vitest';
import { destacadosDelDia, vistasPorEvento } from './destacados';
import { actualizarInteres, interesPorEvento, nombraActividad } from './interes';
import type { AgendaEvent } from './importer';

const TODAY = '2026-12-18';
const ev = (id: string, o: Partial<AgendaEvent> = {}): AgendaEvent => ({
  id,
  title: `Obra ${id}`,
  description: '',
  category: 'Teatro',
  venue: 'Sala',
  address: '',
  barrio: 'Palermo',
  lat: null,
  lng: null,
  free: null,
  start: TODAY,
  end: '2026-12-30',
  schedule: '',
  sourceUrl: 'https://example.org',
  sourceName: 'Fuente',
  sourceLicense: '',
  fetchedAt: TODAY,
  ...o,
});
const SIN = { interes: new Map(), vistas: new Map() };

describe('interés en redes', () => {
  it('reconoce la actividad por su título específico o por título corto + sala', () => {
    expect(nombraActividad('¡Vuelve Les Luthiers en concierto al Gran Rex!', { title: 'Les Luthiers en concierto', venue: 'Teatro Gran Rex' })).toBe(true);
    expect(nombraActividad('Esta semana Hamlet en el San Martín', { title: 'Hamlet', venue: 'Teatro San Martín' })).toBe(false); // falta "teatro"
    expect(nombraActividad('Hamlet en el Teatro San Martín', { title: 'Hamlet', venue: 'Teatro San Martín' })).toBe(true);
    expect(nombraActividad('Hamlet, imperdible', { title: 'Hamlet', venue: 'Teatro San Martín' })).toBe(false);
    // Un título de palabras genéricas no identifica nada.
    expect(nombraActividad('Feria de Navidad en Palermo', { title: 'Feria de Navidad', venue: 'Plaza' })).toBe(false);
  });

  it('suma la ventana de 14 días, actualiza los posts releídos y descarta las listas', () => {
    const eventos = [{ id: 'a', title: 'Les Luthiers en concierto', venue: 'Gran Rex' }];
    const leidos = [
      { code: 'p1', handle: 'cuenta1', fecha: '2026-12-15', texto: 'Les Luthiers en concierto!', interacciones: 100 },
      { code: 'p2', handle: 'cuenta2', fecha: '2026-11-01', texto: 'Les Luthiers en concierto', interacciones: 999 },
      { code: 'p3', handle: 'cuenta3', fecha: '2026-12-16', texto: 'Les Luthiers en concierto', interacciones: null },
    ];
    const a = actualizarInteres(null, leidos, eventos, TODAY);
    expect(Object.keys(a.posts)).toEqual(['p1']);
    const b = actualizarInteres(a, [{ ...leidos[0]!, interacciones: 150 }], eventos, TODAY);
    expect(interesPorEvento(b, TODAY).get('a')).toEqual({ interacciones: 150, posts: 1, cuentas: 1 });
    // Ningún texto de terceros queda guardado.
    expect(JSON.stringify(b)).not.toContain('concierto');
  });
});

describe('Los 3 de hoy', () => {
  it('elige por interés en redes y lo dice con el número real', () => {
    const events = [ev('a'), ev('b', { free: true }), ev('c', { title: 'Experiencia inmersiva Van Gogh', category: 'Exposición' })];
    const interes = new Map([['a', { interacciones: 1234, posts: 3, cuentas: 2 }]]);
    const [uno, dos, tres] = destacadosDelDia(events, TODAY, { interes, vistas: new Map() });
    expect(uno!.event.id).toBe('a');
    expect(uno!.etiqueta).toBe('El más esperado');
    expect(uno!.razon).toBe('1.234 me gusta y comentarios en 2 cuentas de planes de Buenos Aires, últimas 2 semanas.');
    expect(dos!.event.id).toBe('b');
    expect(dos!.etiqueta).toBe('Gratis');
    expect(tres!.event.id).toBe('c');
    expect(tres!.razon).toBe('Experiencia inmersiva.');
  });

  it('sin interacciones medidas usa las vistas de la guía; sin nada, no inventa demanda', () => {
    const events = [ev('a'), ev('b'), ev('g', { free: true })];
    const vistas = vistasPorEvento([{ pagePath: '/agenda/b', screenPageViews: 20 }, { pagePath: '/agenda/zz', screenPageViews: 99 }], new Set(['a', 'b', 'g']));
    expect(vistas.get('zz')).toBeUndefined();
    const lista = destacadosDelDia(events, TODAY, { interes: new Map(), vistas });
    expect(lista[0]!.event.id).toBe('b');
    expect(lista[0]!.etiqueta).toBe('El más buscado');
    const sinSenal = destacadosDelDia(events, TODAY, SIN);
    for (const d of sinSenal) expect(d.razon).not.toMatch(/me gusta|visto/);
  });

  it('no repite, no rellena con otro día y deja afuera talleres', () => {
    const events = [ev('a'), ev('t', { title: 'Taller de cerámica' }), ev('m', { start: '2026-12-19' })];
    const lista = destacadosDelDia(events, TODAY, SIN);
    expect(lista.map((d) => d.event.id)).toEqual(['a']);
  });

  it('lo distinto es otra categoría: si no hay nada anunciado distinto, la categoría menos común de hoy', () => {
    const events = [ev('a'), ev('b'), ev('c'), ev('k', { category: 'Circo' })];
    const lista = destacadosDelDia(events, TODAY, SIN);
    const distinto = lista.find((d) => d.tipo === 'distinto')!;
    expect(distinto.event.id).toBe('k');
    expect(distinto.razon).toBe('El único plan de circo de hoy.');
  });
});
