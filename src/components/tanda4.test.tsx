// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as analytics from '../analytics/analytics';
import { esBajoTecho } from '../events/bajoTecho';
import type { AgendaEvent } from '../events/importer';
import { RouterProvider, matchRoute } from '../router';
import { avisoDe, parseDias } from '../weather/clima';
import { AvisarDato } from './AvisarDato';
import { PlanB } from './PlanB';
// @ts-expect-error script sin tipos
import { avisosDeLaGente, revisionMarkdown } from '../../scripts/revision-rotativa.mjs';

const HOY = '2026-12-27';
const ev = (id: string, category: string, mas: Partial<AgendaEvent> = {}): AgendaEvent =>
  ({ id, title: `Plan ${id}`, venue: `Sala ${id}`, barrio: 'Palermo', category, free: null, start: HOY, end: HOY, schedule: '', description: '', ...mas }) as AgendaEvent;

describe('avisar un dato mal con un toque', () => {
  afterEach(() => vi.restoreAllMocks());
  const pintar = () => render(<RouterProvider><AvisarDato tipo="event" id="x" nombre="Obra" /></RouterProvider>);

  it('manda el motivo y agradece', async () => {
    vi.spyOn(analytics, 'medicionLista').mockReturnValue(true);
    const track = vi.spyOn(analytics, 'trackEvent').mockImplementation(() => {});
    pintar();
    await userEvent.click(screen.getByText('¿Algún dato está mal? Avisanos'));
    await userEvent.click(screen.getByRole('button', { name: 'El costo' }));
    expect(track).toHaveBeenCalledWith('reportar_costo', { content_type: 'event', item_id: 'x' });
    expect(screen.getByRole('status')).toHaveTextContent('¡Gracias! Lo revisamos contra la fuente.');
  });

  it('si el aviso no puede llegar, no agradece en falso: ofrece el mail', async () => {
    vi.spyOn(analytics, 'medicionLista').mockReturnValue(false);
    pintar();
    await userEvent.click(screen.getByText('¿Algún dato está mal? Avisanos'));
    await userEvent.click(screen.getByRole('button', { name: 'El día o el horario' }));
    expect(screen.getByRole('status')).not.toHaveTextContent('Gracias');
    expect(screen.getByRole('link', { name: 'Contanos por mail' })).toHaveAttribute('href', expect.stringContaining('mailto:'));
  });

  it('lo avisado encabeza la revisión diaria; una ruta rara no entra', () => {
    const reportes = [
      { path: '/lugares/malba', motivo: 'horario', fecha: '2026-12-26', personas: 1 },
      { path: '/agenda/x|[mal](http://z)', motivo: 'costo', fecha: '2026-12-27', personas: 9 },
      { path: '/agenda/obra-1', motivo: 'cerrado', fecha: '2026-12-27', personas: 2 },
    ];
    expect(avisosDeLaGente(reportes).map((r: { path: string }) => r.path)).toEqual(['/agenda/obra-1', '/lugares/malba']);
    const md: string = revisionMarkdown([], { today: HOY, reportes });
    expect(md.indexOf('Avisos de la gente')).toBeLessThan(md.indexOf('## Lote de hoy'));
    expect(revisionMarkdown([], { today: HOY })).not.toContain('Avisos de la gente');
    expect(readFileSync('scripts/ga-report.mjs', 'utf8')).toMatch(/^ {2}reportes,/m);
  });
});

describe('plan B por lluvia o calor', () => {
  const dias = (lluvia: number, max: number) => ({ daily: { time: [HOY, '2026-12-28'], temperature_2m_max: [max, 20], precipitation_probability_max: [lluvia, 90] } });

  it('avisa con lluvia probable o 33° o más, y solo mira los días pedidos', () => {
    expect(avisoDe(parseDias(dias(70, 25)), HOY, HOY)).toEqual({ tipo: 'lluvia', valor: 70 });
    expect(avisoDe(parseDias(dias(10, 34)), HOY, HOY)).toEqual({ tipo: 'calor', valor: 34 });
    expect(avisoDe(parseDias(dias(10, 31)), HOY, HOY)).toBeNull();
    expect(avisoDe(parseDias(dias(10, 25)), HOY, '2026-12-28')).toEqual({ tipo: 'lluvia', valor: 90 });
    expect(avisoDe(parseDias({}), HOY, HOY)).toBeNull();
  });

  it('bajo techo: ante la duda, no', () => {
    expect(esBajoTecho(ev('a', 'Teatro', { venue: 'Paseo La Plaza' }))).toBe(true);
    expect(esBajoTecho(ev('b', 'Exposición', { venue: 'Museo Moderno' }))).toBe(true);
    expect(esBajoTecho(ev('c', 'Música', { venue: 'Parque Centenario' }))).toBe(false);
    expect(esBajoTecho(ev('d', 'Cine', { title: 'Cine al aire libre' }))).toBe(false);
    expect(esBajoTecho(ev('e', 'Feria'))).toBe(false);
    expect(esBajoTecho(ev('f', 'Música', { venue: '' }))).toBe(false);
  });

  describe('en la página', () => {
    beforeEach(() => window.localStorage.clear());
    afterEach(() => {
      vi.unstubAllGlobals();
      vi.useRealTimers();
    });
    const pintar = (json: unknown) => {
      vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-27T15:00:00Z') });
      vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => json })));
      const events = [ev('tarde', 'Teatro', { schedule: 'Domingo, 21 h.' }), ev('paso', 'Teatro', { schedule: 'Domingo, 10 h.' }), ev('muestra', 'Exposición'), ev('feria', 'Feria')];
      return render(<RouterProvider><PlanB events={events} today={HOY} desde={HOY} hasta={HOY} /></RouterProvider>);
    };

    it('con lluvia ofrece lo que se hace en una sala y todavía no empezó', async () => {
      pintar(dias(80, 24));
      const s = await screen.findByRole('region', { name: 'Plan B: en salas y museos' });
      expect(within(within(s).getByRole('list')).getAllByRole('link').map((l) => l.getAttribute('href'))).toEqual(['/agenda/tarde', '/agenda/muestra']);
      expect(s).toHaveTextContent('80 % de probabilidad de lluvia para hoy');
    });

    it('con buen tiempo no aparece', async () => {
      const { container } = pintar(dias(5, 27));
      await new Promise((r) => setTimeout(r, 20));
      expect(container.querySelector('section')).toBeNull();
    });
  });
});

it('/como-verificamos existe', () => {
  expect(matchRoute('/como-verificamos')).toEqual({ name: 'legal', page: 'como-verificamos' });
});
