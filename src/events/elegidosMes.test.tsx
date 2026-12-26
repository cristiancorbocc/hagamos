// @vitest-environment jsdom
import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import archivo from '../../content/agenda/elegidos.json';
import { ElegidosMes } from '../components/ElegidosMes';
import { EventDetailPage } from '../pages/EventDetailPage';
import { RouterProvider } from '../router';
import { GRUPOS_MES, elegidosDelMes, type MesEscrito } from './elegidosMes';
import { validateEvent, type AgendaEvent } from './importer';
import { MESES_CON_ELEGIDOS } from './month';

const ev = (id: string, mas: Partial<AgendaEvent> = {}): AgendaEvent => ({ id, title: `Plan ${id}`, venue: `Sala ${id}`, address: '', barrio: 'Palermo', category: 'Música', lat: null, lng: null, free: null, start: '2027-01-08', end: '2027-01-08', schedule: '21 h', description: '', sourceUrl: 'https://x.ar', sourceName: 'Fuente', sourceLicense: 'x', fetchedAt: '2026-12-26', ...mas });
const HOY = '2026-12-26';
const cierra = (id: string, end: string) => ev(id, { category: 'Exposición', start: '2026-12-01', end, cierre: end });
const EVENTOS = [cierra('tapices', '2027-01-17'), cierra('fotos', '2027-01-24'), ev('autos', { category: 'Infantil', start: '2026-12-01', end: '2027-01-24' }), ev('gira', { days: ['2027-01-10', '2027-01-12', '2027-01-13', '2027-01-14', '2027-01-15'], end: '2027-01-15' }), ev('solo'), ev('otro')];
const MES: MesEscrito[] = [{ mes: '2027-01', elegidos: [['tapices', 'cierran'], ['fotos', 'cierran'], ['autos', 'chicos'], ['gira', 'noche'], ['solo', 'noche'], ['ya-no-esta', 'chicos']].map(([id, grupo]) => ({ id: id!, grupo: grupo!, motivo: `Por qué ${id}.` })) }];

describe('los elegidos del mes', () => {
  it('en tres grupos, con hasta cuándo o de cuándo a cuándo', () => {
    const g = elegidosDelMes(EVENTOS, '2027-01', HOY, MES);
    expect(g.map((x) => x.titulo)).toEqual(['Antes de que cierren', 'Con chicos en vacaciones', 'Para una noche de enero']);
    expect(g.map((x) => x.planes.map((p) => p.event.id))).toEqual([['tapices', 'fotos'], ['autos'], ['gira', 'solo']]);
    expect(g[0]!.planes[0]!.cuando).toMatch(/^Hasta el dom,? 17 ene$/);
    expect(g[1]!.planes[0]!.cuando).toMatch(/^Con fechas hasta el dom,? 24 ene$/);
    expect(g[2]!.planes[0]!.cuando).toMatch(/^Del dom,? 10 ene al vie,? 15 ene$/);
  });

  it('sale solo lo terminado; con menos de cuatro no hay bloque; nunca uno pago ni un cierre sin confirmar', () => {
    expect(elegidosDelMes(EVENTOS, '2027-01', '2027-01-18', MES)).toEqual([]);
    expect(elegidosDelMes(EVENTOS, '2027-02', HOY, MES)).toEqual([]);
    const cambia = (id: string, mas: Partial<AgendaEvent>) => elegidosDelMes(EVENTOS.map((e) => (e.id === id ? { ...e, ...mas } : e)), '2027-01', HOY, MES).flatMap((x) => x.planes.map((p) => p.event.id));
    expect(cambia('solo', { destacado: { hasta: '2027-01-31' } })).not.toContain('solo');
    expect(cambia('fotos', { cierre: undefined })).not.toContain('fotos');
  });

  it('sin nada escrito, la página no muestra el bloque', () => {
    render(<RouterProvider><ElegidosMes ym="2027-01" events={[]} today={HOY} /></RouterProvider>);
    expect(screen.queryByRole('region')).toBeNull();
  });

  // Lo escribe un agente: que un error de forma frene acá y no en el sitio.
  it.each(archivo.meses.map((m) => [m.mes, m] as const))('content/agenda/elegidos.json, mes %s: seis, dos por grupo, cortos y sin precios ni horarios', (mes, m) => {
    expect(MESES_CON_ELEGIDOS).toContain(mes);
    expect(new Set(m.elegidos.map((x) => x.id)).size).toBe(6);
    for (const g of GRUPOS_MES) expect(m.elegidos.filter((x) => x.grupo === g.id)).toHaveLength(2);
    for (const x of m.elegidos) {
      expect(x.motivo.length).toBeLessThanOrEqual(160);
      expect(x.motivo).not.toMatch(/\$|\bapp\b|\d+\s?h\b|imperdible|increíble/i);
    }
  });
  it('la portada no anuncia un mes sin elegidos', () => {
    expect(MESES_CON_ELEGIDOS).toEqual(archivo.meses.map((m) => m.mes));
  });
});

describe('aviso de cierre en la ficha', () => {
  const ficha = (dia: string, mas: Partial<AgendaEvent> = {}) => {
    const { container, unmount } = render(<RouterProvider><EventDetailPage id="tapices" events={[{ ...EVENTOS[0]!, ...mas }]} now={new Date(`${dia}T15:00:00Z`)} /></RouterProvider>);
    const t = within(container).getByText(/ene|Cierra|cierra/, { selector: '.event-when-lead' }).textContent!;
    unmount();
    return t;
  };
  it('aparece 14 días antes, cambia el último día y no sale sin cierre confirmado', () => {
    expect(ficha('2027-01-02')).not.toContain('Últimos días');
    expect(ficha('2027-01-03')).toMatch(/Últimos días: hasta el dom,? 17 ene/);
    expect(ficha('2027-01-17')).toContain('Último día: cierra hoy');
    expect(ficha('2027-01-10', { cierre: undefined })).not.toContain('Últimos días');
  });
  it('el validador exige que coincida con el final', () => {
    expect(validateEvent(EVENTOS[0])).toEqual([]);
    expect(validateEvent({ ...EVENTOS[0], cierre: '2027-01-20' })).toContain('cierre debe ser igual a end');
  });
});
