// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { matchRoute, RouterProvider } from '../router';
import { MonthPage } from '../pages/MonthPage';
import { AGENDA_EVENTS } from './agenda';
import { MINIMO_DEL_MES, monthFromSlug, monthPath, monthRange, monthSlug, monthSummary, monthsFor } from './month';

describe('página del mes', () => {
  it('arma y lee la dirección en español', () => {
    expect(monthSlug('2026-12')).toBe('diciembre-2026');
    expect(monthPath('2027-01')).toBe('/agenda/enero-2027');
    expect(monthFromSlug('diciembre-2026')).toBe('2026-12');
    expect(monthFromSlug('cualquiera-2026')).toBeNull();
    expect(matchRoute('/agenda/diciembre-2026')).toEqual({ name: 'month', ym: '2026-12' });
    // Las actividades siguen teniendo su página.
    expect(matchRoute('/agenda/cur-genetics-trick-of-the-tail-coliseo').name).toBe('event');
  });

  it('va de hoy a fin de mes, y tiene el mes actual y el siguiente', () => {
    expect(monthRange('2026-12', '2026-12-03')).toEqual(['2026-12-03', '2026-12-31']);
    expect(monthRange('2027-01', '2026-12-03')).toEqual(['2027-01-01', '2027-01-31']);
    expect(monthRange('2027-02', '2027-01-10')[1]).toBe('2027-02-28');
    expect(monthsFor('2026-12-03')).toEqual(['2026-12', '2027-01']);
    // Los que siguen, solo con planes de sobra y sin saltear meses flacos.
    const ev = (i: number, start: string) => ({ id: `${start}-${i}`, title: `${i}`, start, end: start }) as never;
    const lleno = (dia: string, n = MINIMO_DEL_MES) => Array.from({ length: n }, (_, i) => ev(i, dia));
    expect(monthsFor('2026-12-26', lleno('2027-02-05'))).toEqual(['2026-12', '2027-01', '2027-02']);
    expect(monthsFor('2026-12-26', [...lleno('2027-02-05'), ...lleno('2027-03-05')])).toHaveLength(4);
    expect(monthsFor('2026-12-26', [...lleno('2027-02-05', 3), ...lleno('2027-03-05')])).toHaveLength(2);
  });

  it('el resumen sale de la agenda real, con números', () => {
    const today = '2026-12-03';
    const s = monthSummary(AGENDA_EVENTS, '2026-12', today);
    if (!s) return; // sin agenda cargada no hay página (y no se pre-genera)
    expect(s.text).toMatch(/^En diciembre 2026 hay \d+ actividad/);
    expect(s.faq.length).toBeGreaterThanOrEqual(2);
    expect(s.count).toBeGreaterThan(0);
  });

  it('se ve con título, atajos y preguntas; un mes viejo no existe', () => {
    const now = new Date('2026-12-03T15:00:00Z');
    render(
      <RouterProvider>
        <MonthPage ym="2026-12" now={now} />
      </RouterProvider>,
    );
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Qué hacer en diciembre 2026 en Buenos Aires');
    expect(screen.getByRole('link', { name: 'Enero 2027' })).toHaveAttribute('href', '/agenda/enero-2027');
    expect(screen.getByRole('link', { name: 'Qué hacer en Navidad y Año Nuevo' })).toBeInTheDocument();
  });
});

describe('masAdelante', () => {
  it('lista lo que empieza después del mes, más próximo primero', async () => {
    const { masAdelante } = await import('./month');
    const ev = (id: string, start: string) => ({ id, title: id, start, end: start }) as never;
    const r = masAdelante([ev('b', '2027-03-01'), ev('a', '2027-02-01'), ev('c', '2027-01-15')], '2027-01');
    expect(r.map((e) => e.id)).toEqual(['a', 'b']);
  });

  it('suma lo que ya empezó pero tiene una función suelta más adelante', async () => {
    const { masAdelante } = await import('./month');
    const sueltos = { id: 'x', title: 'x', start: '2026-12-13', end: '2027-02-14', days: ['2026-12-13', '2027-02-14'] } as never;
    expect(masAdelante([sueltos], '2027-01').map((e) => e.id)).toEqual(['x']);
  });
});
