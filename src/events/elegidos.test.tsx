// @vitest-environment jsdom
import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import archivo from '../../content/agenda/elegidos.json';
import { ElegidosFinde } from '../components/ElegidosFinde';
import { RouterProvider } from '../router';
import { elegidosDelFinde, type FindeEscrito } from './elegidos';
import type { AgendaEvent } from './importer';

const ev = (id: string, category: string, mas: Partial<AgendaEvent> = {}): AgendaEvent =>
  ({ id, title: `Plan ${id}`, venue: `Sala ${id}`, barrio: 'Palermo', category, free: null, start: '2026-12-05', end: '2026-12-06', schedule: '', description: '', sourceUrl: 'https://x', sourceName: 'Fuente', ...mas }) as unknown as AgendaEvent;

// Miércoles 2/12/2026: el finde es sábado 5 y domingo 6.
const MIE = '2026-12-02';
const DOM = '2026-12-06';
const EVENTOS = [
  ev('feria', 'Feria', { free: true, schedule: 'Sábados y domingos de 11 a 18 h' }),
  ev('titeres', 'Infantil', { end: '2026-12-05' }),
  ev('risas', 'Teatro', { title: 'Noche de stand up', end: '2026-12-05' }),
  ev('jazz', 'Música', { schedule: 'Sábado a las 20 h; domingo a las 19 h.' }),
  ev('muestra', 'Exposición', { start: '2026-10-01', cierre: '2026-12-06' }),
  ev('obra', 'Teatro'),
];
const FINDES: FindeEscrito[] = [{ finde: '2026-12-05', elegidos: [{ id: 'titeres', tipo: 'chicos', para: 'Si van con los más chicos', motivo: 'Dura poco.' }, { id: 'ya-no-esta', tipo: 'musica', para: 'x', motivo: 'x' }, { id: 'jazz', tipo: 'musica', para: 'Si te gusta el jazz', motivo: 'Club chico.' }] }];

describe('los 5 elegidos del finde', () => {
  it('primero lo escrito por el curador; lo que falta se completa sin repetir tipo ni lugar', () => {
    const l = elegidosDelFinde(EVENTOS, MIE, FINDES);
    expect(l.map((x) => x.id)).toEqual(['titeres', 'jazz', 'feria', 'risas', 'muestra']);
    expect(new Set(l.map((x) => x.tipo)).size).toBe(5);
    expect(l[0]!.motivo).toBe('Dura poco.');
    expect(l[4]!.motivo).toContain('Termina este finde');
  });

  it('sin nada escrito para ese finde también salen cinco', () => {
    expect(elegidosDelFinde(EVENTOS, MIE, [])).toHaveLength(5);
  });

  it('el domingo no ofrece lo que fue el sábado, y sigue usando lo escrito', () => {
    const l = elegidosDelFinde(EVENTOS, DOM, FINDES);
    expect(l.map((x) => x.id)).not.toContain('titeres');
    expect(l[0]).toMatchObject({ id: 'jazz', cuando: 'Domingo, 19 h' });
  });

  it('dice el día y la hora de cada uno', () => {
    const l = elegidosDelFinde(EVENTOS, MIE, FINDES);
    expect(l.find((x) => x.id === 'jazz')!.cuando).toBe('Sábado, 20 h · Domingo, 19 h');
    expect(l.find((x) => x.id === 'feria')!.cuando).toBe('Sábado y domingo, de 11 a 18 h');
    expect(l.find((x) => x.id === 'titeres')!.cuando).toBe('Sábado');
  });

  it('un destacado pago nunca es un elegido, ni aunque esté escrito', () => {
    const pagos = EVENTOS.map((e) => (e.id === 'jazz' ? { ...e, destacado: { hasta: '2026-12-31' } } : e)) as AgendaEvent[];
    expect(elegidosDelFinde(pagos, MIE, FINDES).map((x) => x.id)).not.toContain('jazz');
  });

  it('la página los muestra con su motivo, su ficha y la salida; con menos de tres, nada', () => {
    const { unmount } = render(<RouterProvider><ElegidosFinde events={EVENTOS} today={MIE} /></RouterProvider>);
    const s = screen.getByRole('region', { name: 'Nuestros 5 elegidos' });
    expect(within(s).getAllByRole('listitem')).toHaveLength(5);
    expect(within(s).getByRole('link', { name: 'Plan jazz' })).toHaveAttribute('href', '/agenda/jazz');
    expect(within(s).getByRole('link', { name: 'Armá la salida con esto: Plan titeres' })).toHaveAttribute('href', '/arma-tu-salida?cuando=finde&momento=tarde&con=chicos&plan=e-titeres');
    // De noche, sin momento (es lo de por defecto); de 11 a 18 h, a la tarde.
    expect(within(s).getByRole('link', { name: 'Armá la salida con esto: Plan jazz' })).toHaveAttribute('href', '/arma-tu-salida?cuando=finde&plan=e-jazz');
    expect(within(s).getByRole('link', { name: 'Armá la salida con esto: Plan feria' })).toHaveAttribute('href', '/arma-tu-salida?cuando=finde&momento=tarde&plan=e-feria');
    // Cada uno con su foto; si no es del lugar, lo dice (27/12/2026).
    expect(s.querySelectorAll('.card-photo img')).toHaveLength(5);
    expect(s.querySelectorAll('.ilustrativa')).toHaveLength(5);
    unmount();
    render(<RouterProvider><ElegidosFinde events={EVENTOS.slice(0, 2)} today={MIE} /></RouterProvider>);
    expect(screen.queryByRole('region')).toBeNull();
  });

  // Lo escribe un agente: que un error de forma frene acá y no en el sitio.
  it.each(archivo.findes.map((f) => [f.finde, f] as const))('content/agenda/elegidos.json, finde %s: cinco, sin repetir, cortos y sin precios ni horarios', (finde, f) => {
    expect(new Date(`${finde}T12:00:00Z`).getUTCDay()).toBe(6);
    expect(f.elegidos).toHaveLength(5);
    expect(new Set(f.elegidos.map((x) => x.id)).size).toBe(5);
    expect(new Set(f.elegidos.map((x) => x.tipo)).size).toBe(5);
    for (const x of f.elegidos) {
      expect(['distinto', 'musica', 'gratis', 'reirse', 'chicos', 'ultima', 'paseo', 'teatro']).toContain(x.tipo);
      expect(x.para).toMatch(/^Si /);
      expect(x.para.length).toBeLessThanOrEqual(50);
      expect(x.motivo.length).toBeLessThanOrEqual(160);
      expect(x.motivo).not.toMatch(/\$|\bapp\b|\d+\s?h\b|imperdible|increíble/i);
    }
  });
});
