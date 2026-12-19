// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RouterProvider, matchRoute } from '../router';
import { AGENDA_EVENTS } from '../events/agenda';
import { timeOn } from '../events/times';
import { PLACES } from '../places/places';
import { PLACE_COORDS } from '../places/coords';
import { PLACE_HOURS, abiertoAhora, horarioDe, horarioFilas, openingHoursLd } from '../places/horarios';
import { decidir } from '../salida/decisor';
import { decodeVoto, readSalida, salidaArmadaPath, writeSalida, type Stop } from '../salida/miSalida';
import { salidaWhatsappText } from '../salida/compartir';
import { resolveStop } from '../salida/resolve';
import { FRANJAS, hoyEn, hoyFaq, hoyOg } from './hoy';
import { HOY_BARRIOS, HOY_MIN_LUGARES, hoyBarrioFromSlug, hoyPath } from './paths';
import { HoyPage } from '../pages/HoyPage';
import { SalidaArmadaPage } from '../pages/SalidaArmadaPage';
import { MiSalidaAcceso } from '../components/MiSalidaAcceso';
import { VolverASalida } from '../components/VolverASalida';

// Lunes 07/12/2026 en Buenos Aires.
const TODAY = '2026-12-07';

describe('Qué hacer hoy en <barrio>', () => {
  it('solo barrios con lugares de sobra; rutas propias', () => {
    expect(HOY_BARRIOS.length).toBeGreaterThanOrEqual(10);
    for (const b of HOY_BARRIOS) expect(PLACES.filter((p) => p.barrio === b && PLACE_COORDS[p.id]).length).toBeGreaterThanOrEqual(HOY_MIN_LUGARES);
    expect(hoyPath('San Telmo')).toBe('/hoy/san-telmo');
    expect(matchRoute('/hoy/san-telmo')).toEqual({ name: 'hoy', slug: 'san-telmo' });
    expect(hoyBarrioFromSlug('san-telmo')).toBe('San Telmo');
    expect(hoyBarrioFromSlug('no-existe')).toBeNull();
    // El atajo /hoy sigue siendo la agenda de hoy.
    expect(matchRoute('/hoy').name).toBe('landing');
  });

  it('arma franjas sin repetir paradas y cada actividad empieza dentro de su franja', () => {
    for (const barrio of HOY_BARRIOS) {
      const h = hoyEn(barrio, AGENDA_EVENTS, TODAY);
      expect(h.franjas.length).toBeGreaterThanOrEqual(2);
      const ids = h.franjas.flatMap((f) => f.d.stops.map((s) => `${s.stop.k}:${s.stop.id}`));
      expect(new Set(ids).size).toBe(ids.length);
      for (const f of h.franjas) {
        // Nunca una actividad con su propia sala como segunda parada.
        if (f.d.stops[0].stop.k === 'evento') expect(f.d.minutes).toBeGreaterThanOrEqual(2);
        for (const s of f.d.stops) {
          if (s.stop.k !== 'evento') continue;
          const e = AGENDA_EVENTS.find((x) => x.id === s.stop.id)!;
          const info = timeOn(e, TODAY)!;
          const start = info.kind === 'range' ? info.from : info.times.find((t) => t >= f.franja.hora)!;
          expect(start < f.franja.hasta).toBe(true);
        }
      }
    }
  });

  it('preguntas con respuesta directa y la imagen con las salidas del día', () => {
    const h = hoyEn('Palermo', AGENDA_EVENTS, TODAY);
    const faq = hoyFaq(h);
    expect(faq[0]!.q).toBe('¿Qué hacer hoy en Palermo?');
    for (const f of faq) expect(f.a.split(/\s+/).length).toBeLessThanOrEqual(70);
    const og = hoyOg(h);
    expect(og.top).toBe('Hoy en Palermo');
    expect(og.picks.length).toBe(Math.min(3, h.franjas.length));
    expect(FRANJAS.map((f) => f.id)).toEqual(['manana', 'tarde', 'noche', 'gratis']);
  });

  it('la página muestra las franjas, la agenda y las preguntas', () => {
    render(
      <RouterProvider>
        <HoyPage slug="palermo" />
      </RouterProvider>,
    );
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Qué hacer hoy en Palermo');
    expect(screen.getAllByRole('link', { name: /Mandar por WhatsApp/ }).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByRole('heading', { name: 'Preguntas frecuentes' })).toBeInTheDocument();
  });
});

describe('Salida armada para compartir', () => {
  beforeEach(() => window.localStorage.clear());
  const conCoords = PLACES.filter((p) => p.zone !== 'Escapadas' && PLACE_COORDS[p.id]).slice(0, 5);
  const stops: Stop[] = conCoords.map((p) => ({ k: 'lugar', id: p.id }));

  it('el link lleva hasta 5 paradas en orden y el texto de WhatsApp lo trae', () => {
    expect(salidaArmadaPath(stops)).toBe(`/salida-armada?p=${stops.map((s) => `l-${s.id}`).join(',')}`);
    expect(decodeVoto(stops.map((s) => `l-${s.id}`).join(','), 5)).toEqual(stops);
    const t = salidaWhatsappText(stops.map((s) => resolveStop(s)!), 'https://www.chehagamos.com');
    expect(t).toContain(`1. ${conCoords[0]!.name}`);
    expect(t).toContain('https://www.chehagamos.com/salida-armada?p=');
    expect(t).toContain('utm_campaign=salida_armada');
    expect(matchRoute('/salida-armada')).toEqual({ name: 'salida-armada' });
  });

  it('la página muestra el itinerario y "Sumarla a mi salida" la guarda', async () => {
    const user = userEvent.setup();
    window.history.replaceState({}, '', salidaArmadaPath(stops.slice(0, 3)));
    render(
      <RouterProvider>
        <SalidaArmadaPage />
      </RouterProvider>,
    );
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Te armaron una salida');
    expect(screen.getByRole('list', { name: 'Paradas de la salida' }).querySelectorAll(':scope > li')).toHaveLength(3);
    await user.click(screen.getByRole('button', { name: 'Sumarla a mi salida' }));
    expect(readSalida()).toEqual(stops.slice(0, 3));
  });
});

describe('Horarios confirmados en la ficha y en los datos', () => {
  // Martes 15/12/2026 a las 15 en Buenos Aires (el 8 es feriado: ahí la fuente no dice si abre).
  const martes = new Date('2026-12-15T18:00:00Z');

  it('cada horario es de un lugar de la guía, con fuente https y fecha', () => {
    for (const [id, h] of Object.entries(PLACE_HOURS)) {
      expect(PLACES.some((p) => p.id === id)).toBe(true);
      expect(h.fuente).toMatch(/^https:\/\//);
      expect(h.verificado).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it('agrupa los días iguales y arma el formato de schema.org', () => {
    const malba = horarioDe('malba', martes)!;
    expect(horarioFilas(malba)).toEqual([
      { dias: 'Lunes', horas: '12 a 20 h' },
      { dias: 'Martes', horas: 'Cerrado' },
      { dias: 'Miércoles', horas: '11 a 20 h' },
      { dias: 'Jueves a domingo', horas: '12 a 20 h' },
    ]);
    expect(openingHoursLd(malba)).toHaveLength(6);
    expect(openingHoursLd(malba)[0]).toMatchObject({ '@type': 'OpeningHoursSpecification', opens: '12:00', closes: '20:00' });
    // Vencido a los 45 días: deja de mostrarse.
    expect(horarioDe('malba', new Date('2027-03-01T15:00:00Z'))).toBeNull();
  });

  it('el decisor no propone un lugar que según su fuente está cerrado', () => {
    expect(abiertoAhora('malba', martes)).toBe(false);
    for (let seed = 0; seed < 20; seed++) {
      const d = decidir({ audience: 'any', gratis: false, barrio: 'Palermo', clima: null, now: martes, seed }, []);
      if (d) expect(d.stops.map((s) => s.stop.id)).not.toContain('malba');
    }
  });
});

describe('Volver a tu salida', () => {
  beforeEach(() => window.localStorage.clear());

  it('en la portada ofrece seguir (abre el panel) o empezar otra', async () => {
    const user = userEvent.setup();
    const [a] = PLACES.filter((p) => PLACE_COORDS[p.id]);
    const { container } = render(
      <RouterProvider>
        <VolverASalida />
        <MiSalidaAcceso />
      </RouterProvider>,
    );
    expect(container).toBeEmptyDOMElement();
    writeSalida([{ k: 'lugar', id: a!.id }]);
    expect(await screen.findByText(/Tenés 1 plan en tu lista/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Mandarla por WhatsApp' }));
    expect(await screen.findByRole('dialog')).toBeInTheDocument();
  });
});
