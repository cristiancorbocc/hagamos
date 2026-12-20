// @vitest-environment jsdom
import { render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { AgendaPage } from '../pages/AgendaPage';
import { RouterProvider } from '../router';
import { filtrarCurados } from './qualityGate';
import { eventFromElement } from '../analytics/analytics';
import { estaDestacado, subirDestacados } from './destacadoPago';
import { validateEvent, type AgendaEvent } from './importer';

// "Destacar mi evento" (dueño, 20/12/2026): marca visible, orden, tope de 3 y vencimiento.
const ev = (id: string, extra: Partial<AgendaEvent> = {}): AgendaEvent => ({
  id,
  title: id.replace(/-/g, ' '),
  description: '',
  category: 'Música',
  venue: 'Sala X',
  address: '',
  barrio: 'Palermo',
  lat: null,
  lng: null,
  free: null,
  start: '2026-12-20',
  end: '2026-12-20',
  schedule: 'Domingo 20, 21 h.',
  sourceUrl: 'https://x',
  sourceName: 'X',
  sourceLicense: 'CC BY 2.5 AR',
  fetchedAt: '2026-12-19',
  ...extra,
});
const HOY = '2026-12-20';
const vigente = { destacado: { hasta: '2026-12-31' } };

describe('estaDestacado y subirDestacados', () => {
  it('vigente hasta el día "hasta" inclusive; vencido o sin campo, no', () => {
    expect(estaDestacado(ev('a', vigente), HOY)).toBe(true);
    expect(estaDestacado(ev('a', { destacado: { hasta: HOY } }), HOY)).toBe(true);
    expect(estaDestacado(ev('a', { destacado: { hasta: '2026-12-19' } }), HOY)).toBe(false);
    expect(estaDestacado(ev('a'), HOY)).toBe(false);
  });

  it('sube como máximo 3, sin repetir y sin romper el orden del resto', () => {
    const lista = [ev('a'), ev('b', vigente), ev('c'), ev('d', vigente), ev('e'), ev('f', vigente), ev('g', vigente), ev('b', vigente)];
    const r = subirDestacados(lista, HOY).map((e) => e.id);
    expect(r.slice(0, 3)).toEqual(['b', 'd', 'f']);
    // El resto, en su orden original (g sigue marcado pero no sube: pasó el tope).
    expect(r.slice(3)).toEqual(['a', 'c', 'e', 'g', 'b']);
    expect(r).toHaveLength(lista.length);
  });

  it('vencidos no suben y sin destacados la lista queda igual', () => {
    const lista = [ev('a'), ev('b', { destacado: { hasta: '2026-12-01' } }), ev('c')];
    expect(subirDestacados(lista, HOY).map((e) => e.id)).toEqual(['a', 'b', 'c']);
  });
});

describe('datos y Quality Gate', () => {
  it('validateEvent acepta {hasta} y rechaza otras formas', () => {
    expect(validateEvent(ev('a', vigente))).toEqual([]);
    expect(validateEvent({ ...ev('a'), destacado: { hasta: 'mañana' } })).toContain('destacado inválido (hasta AAAA-MM-DD)');
    expect(validateEvent({ ...ev('a'), destacado: true })).toContain('destacado inválido (hasta AAAA-MM-DD)');
  });

  it('el Quality Gate no pierde el campo destacado de un plan aprobado', () => {
    const e = ev('a', vigente);
    const r = filtrarCurados([e], { today: HOY, publicados: [], lugares: ['Sala X'], vigencia: false });
    const salio = r.aprobados[0] ?? r.descartados[0]?.event;
    expect(salio?.destacado).toEqual({ hasta: '2026-12-31' });
  });
});

describe('tarjeta en la agenda', () => {
  afterEach(() => window.history.replaceState({}, '', '/'));
  const NOW = new Date('2026-12-20T15:00:00Z');
  const render_ = (events: AgendaEvent[], url = '/agenda/hoy') => {
    window.history.replaceState({}, '', url);
    return render(
      <RouterProvider>
        <AgendaPage events={events} now={NOW} />
      </RouterProvider>,
    );
  };

  it('muestra la etiqueta visible "Destacado" con aria-label y el clic lleva destacado: true', () => {
    render_([ev('Plan uno'), ev('Plan pago', vigente), ev('Plan tres')], '/agenda?cuando=hoy');
    const marcas = screen.getAllByLabelText(/^Destacado:/);
    expect(marcas.length).toBeGreaterThan(0);
    expect(marcas[0]).toHaveTextContent('Destacado');
    const tarjeta = marcas[0]!.closest('article')!;
    const link = within(tarjeta).getAllByRole('link', { name: /Plan pago/ })[0]!;
    expect(eventFromElement(link)?.params).toMatchObject({ item_id: 'Plan pago', destacado: true });
    const normal = screen.getAllByRole('link', { name: /Plan uno/ })[0]!;
    expect(eventFromElement(normal)?.params).not.toHaveProperty('destacado');
  });

  it('vencido no se destaca: sin etiqueta', () => {
    render_([ev('Plan uno'), ev('Plan viejo', { destacado: { hasta: '2026-12-19' } })]);
    expect(screen.queryByLabelText(/^Destacado:/)).toBeNull();
  });

  it('en la página del día, los destacados salen primero (máx. 3)', () => {
    const lista = [ev('Aaa plan'), ev('Bbb plan'), ev('Ccc pago', vigente), ev('Ddd pago', vigente), ev('Eee pago', vigente), ev('Fff pago', vigente)];
    render_(lista);
    const titulos = screen.getAllByRole('link').map((a) => a.textContent ?? '').filter((t) => /plan|pago/.test(t));
    const orden = titulos.filter((t) => /pago/.test(t));
    expect(screen.getAllByLabelText(/^Destacado:/)).toHaveLength(4);
    expect(orden[0]).toMatch(/Ccc pago/);
    const pagos = document.querySelector('.agenda-pagos');
    expect(pagos?.querySelectorAll('article')).toHaveLength(3);
  });
});
