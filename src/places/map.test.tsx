// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { matchRoute, RouterProvider } from '../router';
import { clusterPins, eventCoords, MapPage, MapSheet, placePins, venuePins } from '../pages/MapPage';
import { AGENDA_EVENTS } from '../events/agenda';
import { VENUE_COORDS, venueKey } from '../events/venueCoords';
import { PLACE_COORDS } from './coords';
import { FULL, frame, toMap } from './mapGeo';
import { PLACES, inGroup } from './places';

describe('mapa', () => {
  it('cada lugar de la ciudad con coordenadas cae dentro del mapa; las escapadas, afuera', () => {
    for (const p of PLACES) {
      const c = PLACE_COORDS[p.id];
      if (!c) continue;
      const pt = toMap(c[0], c[1]);
      if (p.zone === 'Escapadas' && !['tecnopolis', 'memphis-social-bowling', 'irondriver-maldini-park', 'gridx-kart-lanus'].includes(p.id)) expect(pt, p.id).toBeNull();
      else if (p.zone !== 'Escapadas') expect(pt, p.id).not.toBeNull();
    }
    // Los imperdibles están en el mapa.
    for (const id of ['plaza-de-mayo', 'teatro-colon', 'caminito', 'feria-san-telmo', 'cementerio-recoleta', 'rosedal', 'reserva-costanera-sur']) expect(PLACE_COORDS[id], id).toBeTruthy();
  });

  it('cada lugar tiene coordenadas: sale en el mapa y en los datos para buscadores', () => {
    for (const p of PLACES) expect(PLACE_COORDS[p.id], p.id).toBeTruthy();
  });

  it('Plaza de Mayo queda al este de Palermo y al norte de La Boca', () => {
    const plaza = toMap(...(PLACE_COORDS['plaza-de-mayo'] as [number, number]))!;
    const rosedal = toMap(...(PLACE_COORDS['rosedal'] as [number, number]))!;
    const caminito = toMap(...(PLACE_COORDS['caminito'] as [number, number]))!;
    expect(plaza.x).toBeGreaterThan(rosedal.x);
    expect(plaza.y).toBeLessThan(caminito.y);
  });

  it('el encuadre de una zona entra en la imagen', () => {
    const b = frame([{ x: 900, y: 600 }, { x: 1000, y: 700 }]);
    expect(b.x).toBeGreaterThanOrEqual(0);
    expect(b.x + b.w).toBeLessThanOrEqual(FULL.w);
    expect(b.y + b.h).toBeLessThanOrEqual(FULL.h);
    expect(frame([])).toEqual(FULL);
  });

  it('se abre en /mapa con los filtros y deja todo como links para lectores de pantalla', () => {
    expect(matchRoute('/mapa')).toEqual({ name: 'map' });
    render(
      <RouterProvider>
        <MapPage now={new Date('2026-12-03T15:00:00Z')} />
      </RouterProvider>,
    );
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Mapa de planes en Buenos Aires');
    expect(screen.getByRole('region', { name: /Mapa: \d+ lugares, \d+ escapadas y \d+ actividades/ })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Caminito' })).toBeInTheDocument();
    // Capas = leyenda: “Lugares” arranca prendida y se apaga con un toque.
    const lugares = screen.getByRole('button', { name: /^Lugares\s*\d+$/ });
    expect(lugares).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(lugares);
    expect(lugares).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('region', { name: /Mapa: 0 lugares/ })).toBeInTheDocument();
    // Los filtros finos están en el panel de filtros (patrón único); "Gratis" queda a la vista.
    expect(screen.getByRole('button', { name: 'Gratis' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'De noche' })).not.toBeInTheDocument();
    const filtros = screen.getByRole('button', { name: 'Filtros' });
    expect(filtros).toHaveAttribute('aria-haspopup', 'dialog');
    fireEvent.click(filtros);
    expect(screen.getByRole('button', { name: 'De noche' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Pantalla completa' }));
    expect(document.documentElement).toHaveClass('map-lock');
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar' }));
    expect(document.documentElement).not.toHaveClass('map-lock');
  });

  it('/mapa#cerca pide la ubicación al llegar; /mapa sin eso, nunca', async () => {
    const getCurrentPosition = vi.fn();
    Object.defineProperty(window.navigator, 'geolocation', { value: { getCurrentPosition }, configurable: true });
    Element.prototype.scrollIntoView = vi.fn();
    const mapa = (
      <RouterProvider>
        <MapPage now={new Date('2026-12-03T15:00:00Z')} />
      </RouterProvider>
    );
    const { unmount } = render(mapa);
    await new Promise((ok) => setTimeout(ok, 30));
    expect(getCurrentPosition).not.toHaveBeenCalled();
    unmount();
    window.history.replaceState(null, '', '/mapa#cerca');
    render(mapa);
    await waitFor(() => expect(getCurrentPosition).toHaveBeenCalledTimes(1));
    Reflect.deleteProperty(window.navigator, 'geolocation');
    window.history.replaceState(null, '', '/');
  });
  it('filtro por tipo: ?tipo=comer abre solo lugares para comer, sin la agenda', () => {
    window.history.replaceState({}, '', '/mapa?tipo=comer');
    render(
      <RouterProvider>
        <MapPage now={new Date('2026-12-03T15:00:00Z')} />
      </RouterProvider>,
    );
    const n = PLACES.filter((p) => inGroup(p, 'comer') && PLACE_COORDS[p.id]).length;
    expect(screen.getByRole('region', { name: `Mapa: ${n} lugares, 0 escapadas y 0 actividades de esta semana` })).toBeInTheDocument();
    // El filtro que llega en la dirección se cuenta en el botón y está marcado adentro del panel.
    fireEvent.click(screen.getByRole('button', { name: 'Filtros · 1' }));
    expect(screen.getByRole('button', { name: 'Comer y beber' })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByRole('button', { name: 'Todos los tipos' }));
    expect(screen.getByRole('region', { name: /Mapa: \d+ lugares, \d+ escapadas y [1-9]\d* actividades/ })).toBeInTheDocument();
    window.history.replaceState({}, '', '/');
  });

  it('la ficha de un lugar trae cómo llegar, guardar y el texto tal cual (sin HTML)', () => {
    const caminito = placePins().find((p) => p.place.id === 'caminito')!;
    const raro = { ...caminito, place: { ...caminito.place, name: '<b>x</b> & "y"' } };
    render(
      <RouterProvider>
        <MapSheet pin={raro} today="2026-12-03" onClose={() => undefined} />
      </RouterProvider>,
    );
    expect(screen.getByRole('link', { name: /Cómo llegar/ })).toHaveAttribute('target', '_blank');
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('<b>x</b> & "y"');
    expect(screen.getByRole('link', { name: '<b>x</b> & "y"' })).toHaveAttribute('data-ev', 'map_pick');
    expect(screen.getByRole('button', { name: 'Cerrar la ficha' })).toBeInTheDocument();
  });

  it('los puntos cercanos se agrupan y los lejanos no', () => {
    const pts = [
      { lat: 0, lng: 0 },
      { lat: 0, lng: 10 },
      { lat: 0, lng: 200 },
    ];
    const groups = clusterPins(pts, (lat, lng) => ({ x: lng, y: lat }));
    expect(groups.map((g) => g.length).sort()).toEqual([1, 2]);
  });

  it('las actividades sin coordenadas usan las de su sala y van agrupadas por punto', () => {
    const base = AGENDA_EVENTS[0]!;
    const a = { ...base, id: 'a', lat: null, lng: null, venue: 'Teatro Colón · Sala principal' };
    const b = { ...base, id: 'b', lat: null, lng: null, venue: 'Teatro Colón' };
    const c = { ...base, id: 'c', lat: null, lng: null, venue: 'Sala que no existe' };
    expect(eventCoords(a)).toEqual(VENUE_COORDS['Teatro Colón']);
    expect(eventCoords(c)).toBeNull();
    const pins = venuePins([a, b, c]);
    expect(pins).toHaveLength(1);
    expect(pins[0]!.events.map((e) => e.id)).toEqual(['a', 'b']);
    render(
      <RouterProvider>
        <MapSheet pin={pins[0]!} today="2026-12-03" onClose={() => undefined} />
      </RouterProvider>,
    );
    expect(screen.getByText('2 actividades esta semana')).toBeInTheDocument();
    // Mapa del día: la hoja dice "hoy" en lugar de "esta semana".
    render(
      <RouterProvider>
        <MapSheet pin={pins[0]!} today="2026-12-03" periodo="hoy" onClose={() => undefined} />
      </RouterProvider>,
    );
    expect(screen.getByText('2 actividades hoy')).toBeInTheDocument();
  });

  it('las salas con coordenadas caen en el área metropolitana', () => {
    for (const [k, [lat, lng]] of Object.entries(VENUE_COORDS)) {
      expect(lat, k).toBeLessThan(-34.3);
      expect(lat, k).toBeGreaterThan(-34.95);
      expect(lng, k).toBeGreaterThan(-58.95);
      expect(lng, k).toBeLessThan(-58.2);
    }
    expect(venueKey('Usina del Arte / Sala Sinfónica')).toBe('Usina del Arte');
  });
});

describe('filtros del mapa en el link (07/12/2026)', () => {
  it('ida y vuelta con listas cerradas', async () => {
    const { mapaQuery, leerMapaQuery } = await import('../pages/MapPage');
    const q = mapaQuery({ soloAgenda: true, zone: 'Palermo y Chacarita', group: 'all', onlyFree: true, kids: false, momento: 'noche', dia: '2026-12-07' });
    expect(q).toBe('?capa=agenda&fecha=2026-12-07&zona=palermo&gratis=1&momento=noche');
    expect(leerMapaQuery(q)).toEqual({ zone: 'Palermo y Chacarita', momento: 'noche', gratis: true, chicos: false });
    expect(leerMapaQuery('?zona=<script>&momento=madrugada')).toEqual({ zone: 'all', momento: 'all', gratis: false, chicos: false });
    expect(mapaQuery({ soloAgenda: false, zone: 'all', group: 'all', onlyFree: false, kids: false, momento: 'all', dia: null })).toBe('');
  });
});

describe('la zona filtra el mapa (07/12/2026)', () => {
  it('con ?zona=palermo los números son solo de Palermo', () => {
    window.history.replaceState({}, '', '/mapa?zona=palermo');
    render(
      <RouterProvider>
        <MapPage now={new Date('2026-12-03T15:00:00Z')} />
      </RouterProvider>,
    );
    const n = Number(screen.getByRole('button', { name: /^Lugares\s*\d+$/ }).textContent!.replace(/\D/g, ''));
    expect(n).toBeGreaterThan(0);
    expect(n).toBe(PLACES.filter((p) => p.zone === 'Palermo y Chacarita' && PLACE_COORDS[p.id]).length);
    window.history.replaceState({}, '', '/');
  });
});

describe('más filtros en el mapa: rubro, barrio y búsqueda (11/12/2026)', () => {
  const montar = (url: string) => {
    window.history.replaceState({}, '', url);
    render(
      <RouterProvider>
        <MapPage now={new Date('2026-12-03T15:00:00Z')} />
      </RouterProvider>,
    );
  };
  const lugaresN = () => Number(screen.getByRole('button', { name: /^Lugares\s*\d+$/ }).textContent!.replace(/\D/g, ''));
  const conCoords = PLACES.filter((p) => PLACE_COORDS[p.id]);

  it('el rubro solo aparece con un tipo elegido y filtra los lugares', () => {
    montar('/mapa');
    fireEvent.click(screen.getByRole('button', { name: 'Filtros' }));
    expect(screen.queryByRole('button', { name: 'Todos los rubros' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Comer y beber' }));
    expect(screen.getByRole('button', { name: 'Todos los rubros' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Pizzerías' }));
    expect(lugaresN()).toBe(conCoords.filter((p) => p.kind === 'Pizzería').length);
    expect(window.location.search).toContain('rubro=Pizzer');
    fireEvent.click(screen.getByRole('button', { name: 'Todos los tipos' }));
    expect(screen.queryByRole('button', { name: 'Todos los rubros' })).not.toBeInTheDocument();
    expect(window.location.search).not.toContain('rubro');
    window.history.replaceState({}, '', '/');
  });

  it('el barrio filtra y queda en el link; Limpiar lo saca', () => {
    const barrio = conCoords[0]!.barrio;
    montar('/mapa');
    fireEvent.click(screen.getByRole('button', { name: 'Filtros' }));
    fireEvent.change(screen.getByRole('combobox', { name: 'Barrio' }), { target: { value: barrio } });
    expect(lugaresN()).toBe(conCoords.filter((p) => p.barrio === barrio).length);
    expect(new URLSearchParams(window.location.search).get('barrio')).toBe(barrio);
    fireEvent.click(screen.getByRole('button', { name: /^Limpiar/ }));
    expect(window.location.search).not.toContain('barrio');
    window.history.replaceState({}, '', '/');
  });

  it('buscar por nombre o barrio ignora tildes y mayúsculas, y el 0 dice qué sacar', () => {
    const p = conCoords[0]!;
    montar('/mapa');
    fireEvent.click(screen.getByRole('button', { name: 'Filtros' }));
    const caja = screen.getByLabelText('Buscar en el mapa');
    const raro = p.name.toUpperCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    fireEvent.change(caja, { target: { value: raro } });
    expect(lugaresN()).toBeGreaterThan(0);
    expect(new URLSearchParams(window.location.search).get('q')).toBe(raro);
    fireEvent.change(caja, { target: { value: 'zzzxxqq' } });
    expect(lugaresN()).toBe(0);
    expect(screen.getByText(/Búsqueda “zzzxxqq”/)).toBeInTheDocument();
    window.history.replaceState({}, '', '/');
  });

  it('el link trae rubro, barrio y búsqueda solo de listas cerradas', async () => {
    const { mapaQuery, leerMapaExtra } = await import('../pages/MapPage');
    const k = conCoords[0]!;
    const q = mapaQuery({ soloAgenda: false, zone: 'all', group: 'all', onlyFree: false, kids: false, momento: 'all', dia: null, barrio: k.barrio, q: 'tango' });
    expect(leerMapaExtra(q)).toEqual({ rubro: 'all', barrio: k.barrio, q: 'tango' });
    expect(leerMapaExtra('?rubro=<img>&barrio=<script>').rubro).toBe('all');
    expect(leerMapaExtra('?barrio=<script>').barrio).toBe('');
    expect(mapaQuery({ soloAgenda: false, zone: 'all', group: 'comer', onlyFree: false, kids: false, momento: 'all', dia: null, rubro: 'Pizzería' })).toBe('?tipo=comer&rubro=Pizzer%C3%ADa');
  });
});
