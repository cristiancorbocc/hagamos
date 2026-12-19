// @vitest-environment jsdom
import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SalidaPage } from '../pages/SalidaPage';
import { RouterProvider } from '../router';
import { PLACE_COORDS } from '../places/coords';
import { PASEO_CALLEJERO } from '../places/horarios';
import { distanceKm, walkMinutes } from '../places/nearby';
import { PLACES } from '../places/places';
import { resolveStop } from '../salida/resolve';
import { buildPlanes, cambiarPaso, fitsMomento, PASO_MAX_MIN, planElegido, planFromQuery, planQueryExtra, type Plan, type PlanInput } from '../salida/plan';
import { cuandoFrase, opcionesWhatsappText, planWhatsappText, totalAPie } from '../salida/planTexto';
import type { AgendaEvent } from './importer';
import { AGENDA_CRUDA } from './agendaData';
import { addDays, armarAgenda, occursBetween } from './importer';
import { salidaFromQuery, salidaQuery, salidaRange, type SalidaWhen } from './salida';

// Plaza Dorrego (San Telmo): la actividad de prueba está ahí, así los pasos de antes y después son lugares reales cerca.
const DORREGO = { lat: -34.6205, lng: -58.3714 };
const ev = (id: string, category: string, barrio: string, start: string, end: string, extra: Partial<AgendaEvent> = {}): AgendaEvent =>
  ({ id, title: `Actividad ${id}`, venue: `Sala ${id}`, barrio, category, free: null, start, end, schedule: '', recurring: false, lat: null, lng: null, sourceUrl: 'https://x', sourceName: 'Fuente', sourceLicense: 'CC', ...extra }) as unknown as AgendaEvent;

// Miércoles 2/12/2026: el finde es sábado 5 y domingo 6.
const TODAY = '2026-12-02';
const base: PlanInput = { when: 'hoy', who: 'couple', zone: null, free: false, momento: 'noche', techo: false };
const events = [
  ev('teatro-sur', 'Teatro', 'San Telmo', TODAY, TODAY, { ...DORREGO, schedule: 'Todos los días, 21 h.' }),
  ev('expo-sur', 'Exposición', 'San Telmo', TODAY, '2026-12-31', { ...DORREGO, schedule: 'Todos los días, de 10 a 18 h.' }),
  ev('fiesta-sur', 'Fiesta', 'San Telmo', TODAY, TODAY, DORREGO),
  ev('chicos-sur', 'Infantil', 'San Telmo', TODAY, '2026-12-06', { ...DORREGO, free: true }),
  ev('paseo-sur', 'Paseo', 'San Telmo', TODAY, TODAY, { ...DORREGO, free: true }),
  ev('taller-sur', 'Teatro', 'San Telmo', TODAY, '2026-12-31', { ...DORREGO, title: 'Taller de teatro para adultos' }),
];
const byId = new Map(PLACES.map((p) => [p.id, p]));
const lugar = (plan: Plan, franja: 'antes' | 'despues') => {
  const paso = plan.pasos.find((p) => p.franja === franja);
  return paso ? byId.get(paso.stop.id)! : null;
};
const principal = (plan: Plan) => plan.pasos.find((p) => p.franja === 'principal')!.stop;

describe('Armá tu salida: el plan resuelto', () => {
  it('rangos: hoy, mañana y el finde', () => {
    expect(salidaRange('hoy', TODAY)).toEqual(['2026-12-02', '2026-12-02']);
    expect(salidaRange('manana', TODAY)).toEqual(['2026-12-03', '2026-12-03']);
    expect(salidaRange('finde', TODAY)).toEqual(['2026-12-05', '2026-12-06']);
  });

  it('de noche: una previa antes, la actividad y dónde comer después, todo a pie y sin repetir', () => {
    const [plan] = buildPlanes(base, events, TODAY);
    expect(plan!.pasos.map((p) => p.franja)).toEqual(['antes', 'principal', 'despues']);
    expect(principal(plan!)).toEqual({ k: 'evento', id: 'teatro-sur' });
    expect(['Bar notable', 'Coctelería', 'Cervecería', 'Terraza', 'Café y bar']).toContain(lugar(plan!, 'antes')!.kind);
    expect(['Pizzería', 'Bodegón', 'Parrilla', 'Restaurante', 'Heladería']).toContain(lugar(plan!, 'despues')!.kind);
    for (const f of ['antes', 'despues'] as const) {
      const km = distanceKm([DORREGO.lat, DORREGO.lng], PLACE_COORDS[lugar(plan!, f)!.id]!);
      expect(walkMinutes(km)).toBeLessThanOrEqual(PASO_MAX_MIN);
    }
    const ids = plan!.pasos.map((p) => p.stop.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('el momento manda: de tarde la muestra, de noche la función y la fiesta; talleres nunca', () => {
    const noche = buildPlanes(base, events, TODAY).map((p) => principal(p).id);
    const tarde = buildPlanes({ ...base, momento: 'tarde' }, events, TODAY).map((p) => principal(p).id);
    expect(noche).toContain('teatro-sur');
    expect(noche).not.toContain('expo-sur');
    expect(tarde).toContain('expo-sur');
    expect(tarde).not.toContain('teatro-sur');
    expect([...noche, ...tarde]).not.toContain('taller-sur');
    expect(fitsMomento({ schedule: '', category: 'Fiesta' }, TODAY, 'tarde')).toBe(false);
    expect(fitsMomento({ schedule: '', category: 'Infantil' }, TODAY, 'noche')).toBe(false);
    expect(fitsMomento({ schedule: '', category: 'Música' }, TODAY, 'tarde')).toBe(true);
  });

  it('con chicos: de tarde, sin fiestas ni bares', () => {
    const planes = buildPlanes({ ...base, who: 'family', momento: 'tarde' }, events, TODAY);
    expect(planes.map((p) => principal(p).id)).toContain('chicos-sur');
    expect(planes.map((p) => principal(p).id)).not.toContain('fiesta-sur');
    for (const p of planes) for (const f of ['antes', 'despues'] as const) expect(['Bar notable', 'Coctelería', 'Cervecería', 'Terraza', 'Milonga']).not.toContain(lugar(p, f)?.kind);
  });

  it('gratis: todo gratis; de noche, la previa es una calle para recorrer a pie', () => {
    for (const p of buildPlanes({ ...base, free: true, momento: 'tarde' }, events, TODAY))
      for (const f of ['antes', 'despues'] as const) if (lugar(p, f)) expect(lugar(p, f)!.free).toBe(true);
    const noche = buildPlanes({ ...base, free: true }, [ev('recital', 'Música', 'San Telmo', TODAY, TODAY, { ...DORREGO, free: true, schedule: 'Todos los días, 21 h.' })], TODAY);
    for (const p of noche) {
      expect(lugar(p, 'despues')).toBeNull();
      if (lugar(p, 'antes')) expect(PASEO_CALLEJERO).toContain(lugar(p, 'antes')!.id);
    }
  });

  it('bajo techo: sin parques, paseos ni terrazas, y sin actividades al aire libre', () => {
    const planes = buildPlanes({ ...base, techo: true, momento: 'tarde' }, events, TODAY);
    expect(planes.map((p) => principal(p).id)).not.toContain('paseo-sur');
    for (const p of planes)
      for (const paso of p.pasos) if (paso.stop.k === 'lugar') expect(['Parque', 'Paseo', 'Mirador', 'Feria y mercado', 'Terraza']).not.toContain(byId.get(paso.stop.id)!.kind);
  });

  it('feriado: el plan lo marca (content/feriados-ar.json)', () => {
    const navidad = ev('navidad', 'Teatro', 'San Telmo', '2026-12-25', '2026-12-25', { ...DORREGO, schedule: 'Todos los días, 21 h.' });
    const [plan] = buildPlanes(base, [navidad], '2026-12-25');
    expect(plan!.feriado).toBe(true);
    expect(buildPlanes(base, events, TODAY)[0]!.feriado).toBe(false);
  });

  it('si la agenda no alcanza, el plan es un lugar de la guía (nunca una escapada)', () => {
    const planes = buildPlanes({ ...base, momento: 'tarde', zone: 'Centro' }, [], TODAY);
    expect(planes.length).toBeGreaterThan(0);
    for (const p of planes) expect(byId.get(principal(p).id)!.zone).toBe('Centro');
  });

  it('cambiar un paso no toca los otros; cambiar el plan rearma lo de alrededor', () => {
    const [plan] = buildPlanes(base, events, TODAY);
    const otro = cambiarPaso(plan!, 'despues', base, events, TODAY)!;
    expect(otro.pasos.find((p) => p.franja === 'despues')!.stop.id).not.toBe(lugar(plan!, 'despues')!.id);
    expect(otro.pasos.find((p) => p.franja === 'antes')).toEqual(plan!.pasos.find((p) => p.franja === 'antes'));
    expect(principal(otro)).toEqual(principal(plan!));
    const nuevo = cambiarPaso(plan!, 'principal', base, events, TODAY)!;
    expect(principal(nuevo)).not.toEqual(principal(plan!));
  });
});

describe('Armá tu salida: el link reproduce el plan', () => {
  it('filtros de siempre: viajan en el link y vuelven igual', () => {
    const input = { when: 'finde' as const, who: 'friends' as const, zone: 'Sur' as const, free: true };
    expect(salidaQuery(input)).toBe('?cuando=finde&con=amigos&zona=sur&gratis=1');
    expect(salidaFromQuery(salidaQuery(input))).toEqual(input);
    expect(salidaFromQuery('?cuando=x&con=y')).toEqual({ when: 'hoy', who: 'couple', zone: null, free: false });
  });

  it('los pasos fijados en el link dan exactamente el mismo plan', () => {
    const plan = cambiarPaso(buildPlanes(base, events, TODAY)[0]!, 'despues', base, events, TODAY)!;
    const query = `?${planQueryExtra(base, 0, plan, true).join('&')}`;
    expect(query).toMatch(/^\?antes=l-[\w-]+&plan=e-teatro-sur&despues=l-[\w-]+$/);
    const leido = planFromQuery(query, salidaFromQuery(query));
    expect(leido.input).toEqual(base);
    expect(planElegido(leido.input, leido.opcion, leido.fijos, events, TODAY).plan).toEqual(plan);
  });

  it('momento, techo y opción; lo de chicos es de tarde por defecto', () => {
    expect(planQueryExtra({ ...base, momento: 'tarde', techo: true }, 1, null, false)).toEqual(['momento=tarde', 'techo=1', 'opcion=2']);
    expect(planQueryExtra({ ...base, who: 'family', momento: 'tarde' }, 0, null, false)).toEqual([]);
    expect(planFromQuery('?con=chicos', salidaFromQuery('?con=chicos')).input.momento).toBe('tarde');
    expect(planFromQuery('?opcion=9', salidaFromQuery('')).opcion).toBe(0);
  });

  it('lo que no es un id válido se ignora (y antes/después nunca son actividades ni escapadas)', () => {
    const q = '?plan=e-teatro-sur&antes=l-%3Cscript%3E&despues=x-tigre';
    const { fijos } = planFromQuery(q, salidaFromQuery(q));
    expect(fijos).toEqual({ principal: { k: 'evento', id: 'teatro-sur' } });
    expect(planFromQuery('?plan=l-a%20b', salidaFromQuery('')).fijos).toBeNull();
  });

  it('si la actividad fijada ya terminó, se muestra la opción del día', () => {
    const q = '?plan=e-no-existe&despues=l-la-poesia';
    const { input, opcion, fijos } = planFromQuery(q, salidaFromQuery(q));
    expect(planElegido(input, opcion, fijos, events, TODAY).plan).toEqual(buildPlanes(base, events, TODAY)[0]);
  });
});

describe('Armá tu salida: mandarlo al grupo', () => {
  it('texto corto: cuándo, un paso por línea, la caminata, la nota de la fuente y el link al final', () => {
    const [plan] = buildPlanes(base, events, TODAY);
    const pasos = plan!.pasos.map((p) => resolveStop(p.stop, new Date('2026-12-02T15:00:00Z'), events)!);
    const texto = planWhatsappText(plan!, pasos, cuandoFrase(plan!.day, TODAY, 'noche'), 'https://www.chehagamos.com/arma-tu-salida?plan=e-teatro-sur', 14);
    const lineas = texto.split('\n');
    expect(lineas[0]).toBe('Che, ¿hagamos esto hoy a la noche? 👇');
    expect(lineas[2]).toBe('El plan: Actividad teatro-sur (Sala teatro-sur · San Telmo)');
    expect(texto).toContain('unos 14 min a pie');
    expect(texto).toContain('confirmalos en la fuente');
    expect(lineas.at(-1)).toBe('https://www.chehagamos.com/arma-tu-salida?plan=e-teatro-sur');
    expect(texto).not.toMatch(/\$|\d{1,2} h\b/);
    expect(opcionesWhatsappText([{ title: 'A', where: 'B', url: 'https://x' }], 'el sábado a la noche')).toBe('Che, ¿cuál hacemos el sábado a la noche? Cada link es un plan entero, todo cerca 👇\n1. A (B)\nhttps://x');
  });

  it('cuándo en palabras y caminata total solo si todo es caminable', () => {
    expect(cuandoFrase(TODAY, TODAY, 'tarde')).toBe('hoy a la tarde');
    expect(cuandoFrase('2026-12-03', TODAY, 'noche')).toBe('mañana a la noche');
    expect(cuandoFrase('2026-12-05', TODAY, 'noche')).toBe('el sábado a la noche');
    expect(totalAPie([5, 9], 30)).toBe(14);
    expect(totalAPie([5, null], 30)).toBeNull();
    expect(totalAPie([5, 45], 30)).toBeNull();
  });

  it('la página muestra el plan con sus pasos, los minutos a pie, cambia un paso y manda el link al grupo', async () => {
    render(
      <RouterProvider initialPath="/arma-tu-salida">
        <SalidaPage events={events} now={new Date('2026-12-02T15:00:00Z')} />
      </RouterProvider>,
    );
    expect(screen.getByRole('heading', { level: 1, name: 'Armá tu salida' })).toBeTruthy();
    expect(screen.getByRole('heading', { level: 2, name: 'Tu plan para hoy a la noche' })).toBeTruthy();
    expect(screen.getByText('El plan')).toBeTruthy();
    expect(screen.getByText('Antes')).toBeTruthy();
    expect(screen.getByText('Después')).toBeTruthy();
    expect(screen.getAllByText(/min a pie/).length).toBeGreaterThan(0);
    expect(document.body.textContent).not.toMatch(/\bapp\b/i);
    const wa = screen.getByRole('link', { name: /Mandar al grupo/ });
    expect(wa.getAttribute('data-ev-label')).toContain('whatsapp');
    const texto = decodeURIComponent(wa.getAttribute('href')!);
    expect(texto).toContain('Che, ¿hagamos esto hoy a la noche?');
    expect(texto).toContain('https://www.chehagamos.com/arma-tu-salida?antes=l-');
    expect(texto).toContain('plan=e-teatro-sur');
    expect(texto).toContain('utm_source=whatsapp');
    const antes = texto;
    const cambiar = screen.getAllByRole('button', { name: /Cambiar este paso/ });
    await act(async () => fireEvent.click(cambiar.at(-1)!));
    expect(decodeURIComponent(screen.getByRole('link', { name: /Mandar al grupo/ }).getAttribute('href')!)).not.toBe(antes);
  });

  it('las fechas de una actividad se leen bien (capturas del 13/12/2026)', () => {
    const domingo = '2026-12-13';
    const expo = { ...ev('argentinismos', 'Exposición', 'San Nicolás', '2026-02-11', '2027-12-12'), weekdays: [0, 3, 4, 5, 6] } as AgendaEvent;
    const r = resolveStop({ k: 'evento', id: 'argentinismos' }, new Date(`${domingo}T15:00:00Z`), [expo])!;
    expect(r.when).toContain('Hasta el dom, 12 dic 2027');
    const ayer = ev('ayer', 'Teatro', 'San Telmo', '2026-12-12', '2026-12-12', DORREGO);
    expect(buildPlanes({ ...base, when: 'finde', momento: 'tarde' }, [ayer, expo], domingo).map((p) => principal(p).id)).not.toContain('ayer');
  });

  it('con la agenda real, ningún día de diciembre y enero propone algo vencido, fuera del día o lejos', () => {
    const whens: SalidaWhen[] = ['hoy', 'manana', 'finde'];
    for (let hoy = '2026-12-01'; hoy <= '2027-01-31'; hoy = addDays(hoy, 4)) {
      const agenda = armarAgenda(AGENDA_CRUDA.raw, AGENDA_CRUDA.curated, hoy).kept;
      for (const when of whens) {
        const [from, to] = salidaRange(when, hoy);
        for (const who of ['couple', 'family'] as const) {
          for (const momento of ['tarde', 'noche'] as const) {
            for (const plan of buildPlanes({ ...base, when, who, momento }, agenda, hoy)) {
              const main = principal(plan);
              if (main.k === 'evento') {
                const e = agenda.find((x) => x.id === main.id)!;
                expect(e.end >= hoy, `${hoy} ${when}: ${e.id} terminó el ${e.end}`).toBe(true);
                expect(occursBetween(e, from, to), `${hoy} ${when}: ${e.id} no ocurre entre ${from} y ${to}`).toBe(true);
              }
              const main0 = plan.pasos.find((p) => p.franja === 'principal')!;
              for (const p of plan.pasos)
                if (p.franja !== 'principal' && main0.coords && p.coords) expect(walkMinutes(distanceKm(main0.coords, p.coords))).toBeLessThanOrEqual(PASO_MAX_MIN);
              const ids = plan.pasos.map((p) => `${p.stop.k}:${p.stop.id}`);
              expect(new Set(ids).size).toBe(ids.length);
            }
          }
        }
      }
    }
  });
});
