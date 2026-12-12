// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { Place } from '../places/places';
import { SalidaPage, salidaWhatsapp } from '../pages/SalidaPage';
import { RouterProvider } from '../router';
import type { AgendaEvent } from './importer';
import { buildSalidas, salidaFromQuery, salidaQuery, salidaRange } from './salida';

const ev = (id: string, category: string, barrio: string, start: string, end: string, free: boolean | null = null, recurring = false): AgendaEvent =>
  ({ id, title: `Actividad ${id}`, venue: `Sala ${id}`, barrio, category, free, start, end, schedule: '', recurring, sourceUrl: 'https://x', sourceName: 'Fuente', sourceLicense: 'CC' }) as unknown as AgendaEvent;
const place = (id: string, zone: Place['zone'], kind: Place['kind'], extra: Partial<Place> = {}): Place => ({ id, name: `Lugar ${id}`, barrio: 'Barrio', zone, kind, why: 'Porque sí.', ...extra });

// Miércoles 2/12/2026: el finde es sábado 5 y domingo 6.
const TODAY = '2026-12-02';
const events = [
  ev('teatro-sur', 'Teatro', 'San Telmo', '2026-12-02', '2026-12-02'),
  ev('musica-sur', 'Música', 'La Boca', '2026-12-05', '2026-12-05', true),
  ev('chicos-sur', 'Infantil', 'Barracas', '2026-12-05', '2026-12-06', true),
  ev('fiesta-palermo', 'Fiesta', 'Palermo', '2026-12-05', '2026-12-05'),
  ev('cine-sin-zona', 'Cine', 'Lomas de Zamora', '2026-12-05', '2026-12-05'),
  { ...ev('taller-sur', 'Teatro', 'San Telmo', '2026-12-02', '2026-12-31'), title: 'Taller de teatro para adultos' },
];
const places = [
  place('bar-sur', 'Sur', 'Bar notable'),
  place('cafe-sur', 'Sur', 'Café y bar'),
  place('feria-sur', 'Sur', 'Feria y mercado', { kids: true, name: 'Feria de prueba' }),
  place('parque-sur', 'Sur', 'Parque', { free: true, kids: true }),
  place('museo-centro', 'Centro', 'Museo', { kids: true }),
  place('resto-centro', 'Centro', 'Restaurante'),
  place('tigre', 'Escapadas', 'Paseo', { free: true }),
];

describe('Armá tu salida', () => {
  it('rangos: hoy, mañana y el finde', () => {
    expect(salidaRange('hoy', TODAY)).toEqual(['2026-12-02', '2026-12-02']);
    expect(salidaRange('manana', TODAY)).toEqual(['2026-12-03', '2026-12-03']);
    expect(salidaRange('finde', TODAY)).toEqual(['2026-12-05', '2026-12-06']);
  });

  it('actividad de la agenda y después dónde comer en la misma zona, sin repetir lugares', () => {
    const s = buildSalidas({ when: 'finde', who: 'friends', zone: 'Sur', free: false }, events, TODAY, places);
    expect(s[0]!.first.kind === 'event' && s[0]!.first.event.id).toBe('musica-sur');
    expect(s[0]!.then?.zone).toBe('Sur');
    const thens = s.map((x) => x.then?.id).filter(Boolean);
    expect(new Set(thens).size).toBe(thens.length);
    // Con amigos no van las actividades para chicos.
    expect(s.some((x) => x.first.kind === 'event' && x.first.event.category === 'Infantil')).toBe(false);
  });

  it('cursos y talleres no son una salida; las ferias, solo el finde', () => {
    const hoy = buildSalidas({ when: 'hoy', who: 'couple', zone: 'Sur', free: false }, events, TODAY, places);
    expect(hoy.some((x) => x.first.kind === 'event' && x.first.event.id === 'taller-sur')).toBe(false);
    expect(hoy.some((x) => x.then?.kind === 'Feria y mercado')).toBe(false);
    // Sin más bares en la zona, el segundo paso es una caminata cerca.
    const solo = [place('bar-1', 'Sur', 'Bar notable'), place('paseo-1', 'Sur', 'Paseo', { free: true })];
    const two = buildSalidas({ when: 'hoy', who: 'couple', zone: 'Sur', free: false }, [events[0]!, { ...events[0]!, id: 'otra', category: 'Cine' }], TODAY, solo);
    expect(two.map((x) => x.then?.id)).toEqual(['bar-1', 'paseo-1']);
  });

  it('con chicos: sin fiestas ni bares, y lugares aptos', () => {
    const s = buildSalidas({ when: 'finde', who: 'family', zone: null, free: false }, events, TODAY, places);
    expect(s.some((x) => x.first.kind === 'event' && x.first.event.category === 'Fiesta')).toBe(false);
    expect(s.some((x) => x.then?.kind === 'Bar notable')).toBe(false);
    expect(s.some((x) => x.first.kind === 'event' && x.first.event.id === 'chicos-sur')).toBe(true);
  });

  it('gratis: actividad gratis y después una caminata gratis', () => {
    const s = buildSalidas({ when: 'finde', who: 'couple', zone: 'Sur', free: true }, events, TODAY, places);
    expect(s[0]!.first.kind === 'event' && s[0]!.first.event.free).toBe(true);
    expect(s[0]!.then?.id).toBe('parque-sur');
  });

  it('si la agenda no alcanza, completa con lugares del sitio (nunca escapadas fuera de la Ciudad)', () => {
    const s = buildSalidas({ when: 'manana', who: 'couple', zone: 'Centro', free: false }, events, TODAY, places);
    expect(s[0]!.first.kind === 'place' && s[0]!.first.place.id).toBe('museo-centro');
    expect(s[0]!.then?.id).toBe('resto-centro');
    expect(buildSalidas({ when: 'hoy', who: 'couple', zone: null, free: true }, [], TODAY, places).every((x) => x.zone !== ('Escapadas' as never))).toBe(true);
  });

  it('la elección viaja en el link y vuelve igual', () => {
    const input = { when: 'finde' as const, who: 'friends' as const, zone: 'Sur' as const, free: true };
    expect(salidaQuery(input)).toBe('?cuando=finde&con=amigos&zona=sur&gratis=1');
    expect(salidaFromQuery(salidaQuery(input))).toEqual(input);
    expect(salidaFromQuery('?cuando=x&con=y')).toEqual({ when: 'hoy', who: 'couple', zone: null, free: false });
  });

  it('la página muestra la salida y el WhatsApp lleva los dos pasos y el link', () => {
    render(
      <RouterProvider initialPath="/arma-tu-salida">
        <SalidaPage events={events} now={new Date('2026-12-02T15:00:00Z')} />
      </RouterProvider>,
    );
    expect(screen.getByRole('heading', { level: 1, name: 'Armá tu salida' })).toBeTruthy();
    expect(screen.getAllByText('Primero').length).toBeGreaterThan(0);
    const s = buildSalidas({ when: 'hoy', who: 'couple', zone: 'Sur', free: false }, events, TODAY, places)[0]!;
    const url = decodeURIComponent(salidaWhatsapp(s, { when: 'hoy', who: 'couple', zone: 'Sur', free: false }, TODAY));
    expect(url).toContain('Primero: Actividad teatro-sur');
    expect(url).toContain('Después: Lugar bar-sur');
    expect(url).toContain('https://www.chehagamos.com/arma-tu-salida?zona=sur');
  });
});
