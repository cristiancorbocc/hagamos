import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { matchRoute, RouterProvider } from '../router';
import { FamosoPorBarrioPage } from './FamosoPorBarrioPage';
import { JuegosPage } from './JuegosPage';
import { STORAGE_KEY, anotar, famoso, leerPartida, nuevaPartida, type Fase, type Partida } from '../juegos/famosoPorBarrio';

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

  /** Deja guardada una partida de 2 equipos en una fase y la retoma. */
  const retomarEn = (fase: Fase, ajustar: (p: Partida) => Partida = (p) => p) => {
    const p = ajustar({ ...nuevaPartida({ equipos: [{ nombre: 'Rojos', color: 'naranja' }, { nombre: 'Azules', color: 'azul' }], preguntas: 2, tiempo: 60, semilla: 5 }), fase, enCurso: false });
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
    pagina();
    fireEvent.click(screen.getByRole('button', { name: 'Seguir la partida' }));
    return p;
  };

  it('¿Quién soy?: en papel, el anfitrión solo marca la pista de cada equipo y al final quién acertó', () => {
    vi.useFakeTimers();
    const p = retomarEn({ tipo: 'pregunta', ronda: 4, i: 0 });
    const f = famoso(p.plan.r4[0]!.famoso);
    // Pista 1: Rojos dan vuelta el papel.
    fireEvent.click(screen.getByRole('button', { name: /Rojos.*dio vuelta el papel/ }));
    act(() => {
      vi.advanceTimersByTime(16_000);
    });
    fireEvent.click(screen.getByRole('button', { name: 'Pista 2' }));
    // Rojos ya escribió: no puede cambiar. Azules escribe en la pista 2.
    expect(screen.getByRole('button', { name: /Rojos.*pista 1/ })).toHaveProperty('disabled', true);
    fireEvent.click(screen.getByRole('button', { name: /Azules.*dio vuelta el papel/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Ver quién es' }));
    expect(document.querySelector('.juego-revela')?.textContent).toContain(f.nombre);
    fireEvent.click(screen.getByLabelText(/Escribió .*pista 1: 10 puntos/));
    fireEvent.click(screen.getByRole('button', { name: 'Ver puntos' }));
    fireEvent.click(screen.getByRole('button', { name: 'Siguiente' }));
    const h = leerPartida(window.localStorage.getItem(STORAGE_KEY))!.historial;
    expect(h.map((j) => [j.equipo, j.puntos])).toEqual([[0, 10]]);
  });

  it('apuestas: hasta lo ganado y se dan vuelta todas juntas a la cuenta de 3', () => {
    vi.useFakeTimers();
    retomarEn({ tipo: 'apuestas' }, (p) => anotar(p, { ronda: 5, equipo: 0, puntos: 12, motivo: 'test', tipo: 'juego' }));
    expect(screen.getByText(/puede apostar de 0 a 12/)).toBeTruthy();
    expect(screen.getByText(/no tiene puntos para apostar/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Todos los papeles boca abajo' }));
    expect(screen.getByRole('timer').textContent).toContain('3');
    for (let k = 0; k < 5; k++)
      act(() => {
        vi.advanceTimersByTime(1_000);
      });
    const input = screen.getByLabelText(/Apuesta de Rojos/);
    fireEvent.change(input, { target: { value: '20' } });
    expect(screen.getByText(/Máximo 12/)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'A la pregunta final' })).toHaveProperty('disabled', true);
    fireEvent.change(input, { target: { value: '12' } });
    fireEvent.click(screen.getByRole('button', { name: 'A la pregunta final' }));
    expect(leerPartida(window.localStorage.getItem(STORAGE_KEY))!.apuestas).toEqual([12, 0]);
  });
});
