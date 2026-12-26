// @vitest-environment jsdom
import { render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { HoyPorHora } from '../components/HoyPorHora';
import { RouterProvider } from '../router';
import { diaPorHora, yaEmpezo } from './hoyPorHora';
import type { AgendaEvent } from './importer';

const HOY = '2026-12-25';
const ev = (id: string, schedule: string, start = HOY, end = start): AgendaEvent =>
  ({ id, title: id, venue: `Sala ${id}`, barrio: 'Palermo', address: '', description: '', category: 'Música', free: null, lat: null, lng: null, start, end, schedule, sourceUrl: 'https://x', sourceName: 'F', sourceLicense: 'CC', fetchedAt: HOY }) as AgendaEvent;

const lista = [
  ev('Trasnoche', 'Viernes, 1:30 h.'),
  ev('Recital', 'Viernes, 21 h.'),
  ev('Milonga', 'Viernes, 16 h.'),
  ev('Obra larga', 'Viernes, 20:30 h.', '2026-12-04', '2027-01-29'),
  ev('Muestra', 'Todos los días, de 11 a 19 h.', '2026-11-01', '2027-02-01'),
  ev('Arbolito', '', '2026-12-08', '2027-01-06'),
  ev('Feria', 'De 14 a 20 h.'),
  ev('Misterio', 'Hora a confirmar en la fuente'),
];

describe('hoy por horario', () => {
  it('ordena por hora de inicio (la madrugada, al final) y separa lo que sigue en cartel y lo que no tiene hora', () => {
    const d = diaPorHora(lista, HOY);
    expect(d.conHora.map((x) => `${x.hora} ${x.event.id}`)).toEqual(['14:00 Feria', '16:00 Milonga', '20:30 Obra larga', '21:00 Recital', '01:30 Trasnoche']);
    expect(d.enCartel.map((x) => x.event.id)).toEqual(['Arbolito', 'Muestra']);
    expect(d.enCartel[1]!.horario).toBe('de 11 a 19 h');
    expect(d.sinHora.map((e) => e.id)).toEqual(['Misterio']);
    expect(d.conHora.length + d.enCartel.length + d.sinHora.length).toBe(lista.length);
  });

  it('la madrugada con fecha exacta de boletería es la de ese día (ya pasó); la trasnoche de una sala, la de esa noche', () => {
    const d = diaPorHora([ev('Trasnoche', 'Viernes, 1:30 h.'), ev('Fiesta', 'vie 25/12, 00:45 h. Entradas en Venti.'), ev('Milonga', 'Viernes, 16 h.')], HOY).conHora;
    expect(d.map((x) => x.event.id)).toEqual(['Fiesta', 'Milonga', 'Trasnoche']);
    const empezaron = (min: number) => d.filter((x) => yaEmpezo(x, min)).map((x) => x.event.id);
    expect(empezaron(23 * 60)).toEqual(['Fiesta', 'Milonga']);
    expect(empezaron(18)).toEqual([]);
  });

  describe('en la página', () => {
    afterEach(() => vi.useRealTimers());
    const dibujar = (hora: string, hoy = lista, todos = [...lista, ev('Peña', 'Sábado, 22 h.', '2026-12-26')]) => {
      vi.useFakeTimers({ toFake: ['Date'], now: new Date(`${HOY}T${hora}:00-03:00`) });
      render(<RouterProvider><HoyPorHora hoy={hoy} todos={todos} today={HOY} /></RouterProvider>);
    };

    it('lo que ya empezó baja a su desplegable y mañana se adelanta con su link', () => {
      dibujar('18:00');
      expect(screen.getByText('Ya empezaron (2)')).toBeInTheDocument();
      const hoy = screen.getByRole('region', { name: 'Hoy, por horario' });
      expect(within(hoy).getAllByRole('link')[0]).toHaveTextContent('20:30Obra larga');
      expect(screen.getByRole('region', { name: 'Siguen en cartel hoy' })).toHaveTextContent('Muestra');
      const manana = screen.getByRole('region', { name: 'Mañana' });
      expect(manana).toHaveTextContent('Peña');
      expect(within(manana).getByRole('link', { name: 'Ver los 4 planes de mañana' })).toHaveAttribute('href', '/agenda?fecha=2026-12-26');
    });

    it('si todo ya empezó lo dice, y sin nada para mañana no hay bloque vacío', () => {
      dibujar('23:00', [ev('Milonga', 'Viernes, 16 h.')], []);
      expect(screen.getByText(/ya empezaron\. Abajo/)).toBeInTheDocument();
      expect(screen.queryByRole('region', { name: 'Mañana' })).toBeNull();
    });
  });
});
