import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { matchRoute, RouterProvider } from '../router';
import { FamosoPorBarrioPage } from './FamosoPorBarrioPage';
import { JuegosPage } from './JuegosPage';
import { STORAGE_KEY, famoso, leerPartida } from '../juegos/famosoPorBarrio';

const pagina = () =>
  render(
    <RouterProvider>
      <FamosoPorBarrioPage />
    </RouterProvider>,
  );

describe('Juegos (escondidos)', () => {
  beforeEach(() => window.localStorage.clear());
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('rutas', () => {
    expect(matchRoute('/juegos')).toEqual({ name: 'juegos' });
    expect(matchRoute('/juegos/famoso-por-barrio')).toEqual({ name: 'juegos', juego: 'famoso-por-barrio' });
  });

  it('el HTML prerenderizado no trae estilos en línea (la CSP los bloquea)', () => {
    const html = renderToString(
      <RouterProvider>
        <FamosoPorBarrioPage />
      </RouterProvider>,
    );
    expect(html).toContain('juego-c-naranja');
    expect(html).not.toMatch(/ style="/);
  });

  it('/juegos tiene una sola opción', () => {
    render(
      <RouterProvider>
        <JuegosPage />
      </RouterProvider>,
    );
    expect(screen.getAllByRole('link').filter((a) => a.getAttribute('href')?.startsWith('/juegos/'))).toHaveLength(1);
  });

  it('armado: equipos, preguntas, tiempo y duración; antes de empezar avisa pausa y celulares', () => {
    pagina();
    expect(screen.getByLabelText('Nombre del equipo 1')).toHaveProperty('value', 'Los del Sur');
    expect(screen.getByText(/Dura unos/).textContent).toContain('42 minutos');
    fireEvent.click(screen.getByRole('button', { name: '2' }));
    expect(screen.getByText(/menos de 40 minutos/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Subir a 3 preguntas' }));
    fireEvent.click(screen.getByRole('button', { name: 'Sumar un equipo' }));
    expect(screen.getByLabelText('Nombre del equipo 3')).toBeTruthy();
    // El color de otro equipo no se puede elegir.
    expect(within(screen.getByRole('radiogroup', { name: 'Color del equipo 3' })).getByRole('radio', { name: /Naranja/ })).toHaveProperty('disabled', true);
    fireEvent.click(screen.getByRole('button', { name: 'Seguir' }));
    const reglas = [...document.querySelectorAll('.juego-regla-fuerte')].map((x) => x.textContent).join(' ');
    expect(reglas).toContain('La pausa es solo entre rondas');
    expect(reglas).toContain('Celulares guardados');
    expect(reglas).toContain('ni para buscar una foto');
  });

  it('ronda 1: acierto +10 al tocar Siguiente; se guarda para retomar', () => {
    vi.useFakeTimers();
    pagina();
    fireEvent.click(screen.getByRole('button', { name: 'Seguir' }));
    fireEvent.click(screen.getByRole('button', { name: 'Entendido, empezamos' }));
    fireEvent.click(screen.getByRole('button', { name: 'Empezar ronda' }));
    const guardada = leerPartida(window.localStorage.getItem(STORAGE_KEY))!;
    const q = guardada.plan.r1[0]!;
    expect(screen.getByRole('heading', { level: 2 }).textContent).toContain(famoso(q.famoso).nombre);
    fireEvent.click(screen.getByRole('button', { name: q.correcta }));
    expect(document.querySelector('.juego-puntos')?.textContent).toContain('+10');
    fireEvent.click(screen.getByRole('button', { name: 'Siguiente' }));
    const despues = leerPartida(window.localStorage.getItem(STORAGE_KEY))!;
    expect(despues.historial.at(-1)).toMatchObject({ equipo: q.equipo, puntos: 10 });
  });

  it('ronda 1: si se acaba el tiempo, rebota al otro equipo (+5)', () => {
    vi.useFakeTimers();
    pagina();
    fireEvent.click(screen.getByRole('button', { name: 'Seguir' }));
    fireEvent.click(screen.getByRole('button', { name: 'Entendido, empezamos' }));
    fireEvent.click(screen.getByRole('button', { name: 'Empezar ronda' }));
    const q = leerPartida(window.localStorage.getItem(STORAGE_KEY))!.plan.r1[0]!;
    act(() => {
      vi.advanceTimersByTime(61_000);
    });
    expect(screen.getByText(/Rebota a/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: q.correcta }));
    expect(document.querySelector('.juego-puntos')?.textContent).toContain('+5');
  });
});
