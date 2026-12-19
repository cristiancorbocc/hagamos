// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { RouterProvider } from '../router';
import { DesafioPage } from './DesafioPage';
import { DESAFIO_FAQ, DESAFIO_KEY, barrioDelDia, leerEstado, preguntasDelDia } from '../juegos/desafio';

const eventos = vi.hoisted(() => [] as [string, Record<string, unknown>][]);
vi.mock('../analytics/analytics', async (original) => ({
  ...(await original<typeof import('../analytics/analytics')>()),
  trackEvent: (nombre: string, params: Record<string, unknown> = {}) => {
    eventos.push([nombre, params]);
  },
}));

const HOY = '2026-12-10';
/** Texto de una opción como expresión regular (los nombres pueden traer puntos o paréntesis). */
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const pagina = () =>
  render(
    <RouterProvider>
      <DesafioPage />
    </RouterProvider>,
  );

describe('Desafío del día (página)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    eventos.length = 0;
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(`${HOY}T15:00:00Z`));
  });
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('el HTML prerenderizado no trae estilos en línea ni la fecha (se calcula en el navegador)', () => {
    const html = renderToString(
      <RouterProvider>
        <DesafioPage />
      </RouterProvider>,
    );
    expect(html).not.toMatch(/style="/);
    expect(html).toContain('Desafío del día');
    expect(html).not.toContain('Hoy es');
    expect(html).toMatch(/<button[^>]*disabled[^>]*>Jugar el desafío/);
  });

  it('se juega de punta a punta: 5 preguntas, resultado, racha, barrio y compartir sin respuestas', () => {
    pagina();
    const preguntas = preguntasDelDia(HOY);
    expect(screen.getByText(/Hoy es jueves 10 de diciembre/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Jugar el desafío' }));
    preguntas.forEach((p, i) => {
      expect(screen.getByText(`Pregunta ${i + 1} de 5`)).toBeTruthy();
      expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(p.texto);
      const elegida = i === 1 ? (p.correcta + 1) % 4 : p.correcta; // erra solo la segunda
      fireEvent.click(screen.getByRole('button', { name: p.opciones[elegida] }));
      expect(screen.getByRole('status').textContent).toContain(i === 1 ? 'No: era ' : '¡Bien!');
      expect(screen.getByRole('status').textContent).toContain(p.dato);
      // Ya respondida, otra opción no cambia nada.
      // Ya respondida, el nombre del botón puede sumar "(correcta)" o "(tu respuesta)".
      const otra = new RegExp(`^${esc(p.opciones[(elegida + 2) % 4]!)}( \\(|$)`);
      fireEvent.click(screen.getByRole('button', { name: otra }));
      fireEvent.click(screen.getByRole('button', { name: i < 4 ? 'Siguiente' : 'Ver mi resultado' }));
    });
    expect(screen.getByRole('heading', { name: /4 de 5/ })).toBeTruthy();
    const e = leerEstado(window.localStorage.getItem(DESAFIO_KEY));
    expect([e.racha, e.ultimo]).toEqual([1, HOY]);
    expect(e.resultado?.aciertos).toEqual([true, false, true, true, true]);

    const b = barrioDelDia(HOY);
    expect(screen.getByRole('heading', { name: `Hoy en ${b.barrio}` })).toBeTruthy();
    expect(screen.getByRole('link', { name: `Ver qué hacer en ${b.barrio}` }).getAttribute('href')).toBe(b.path);
    const wa = decodeURIComponent(screen.getByRole('link', { name: /Mandar por WhatsApp/ }).getAttribute('href')!);
    expect(wa).toContain('🟧⬜🟧🟧🟧 4 de 5');
    for (const p of preguntas) expect(wa).not.toContain(p.famoso.nombre);
    // Redes (dueño, 15/12/2026): Facebook, Threads, Telegram y X con su UTM, y la imagen para historias con Albus.
    for (const red of ['Facebook', 'Threads', 'Telegram', 'X']) {
      const href = decodeURIComponent(screen.getByRole('link', { name: new RegExp(`^${red}\\s?\\(`) }).getAttribute('href')!);
      expect(href).toContain(`utm_source=${red.toLowerCase()}`);
      expect(href).toContain('utm_campaign=desafio-del-dia');
      for (const p of preguntas) expect(href).not.toContain(p.famoso.nombre);
    }
    expect(screen.getByRole('button', { name: 'Imagen para historias' })).toBeTruthy();
    expect(document.querySelector('.juego-compartir > :first-child')?.textContent).toBe('Imagen para historias');
    expect(document.querySelector('.desafio-final [hidden] svg')).toBeTruthy();

    // Medición: inicio y fin, con números cerrados y sin ninguna respuesta.
    expect(eventos.filter(([n]) => n.startsWith('desafio'))).toEqual([
      ['desafio_inicio', { item_id: 'desafio-del-dia', fecha: HOY }],
      ['desafio_fin', { item_id: 'desafio-del-dia', fecha: HOY, aciertos: 4, segundos: 1, racha: 1 }],
    ]);
  });

  it('si ya jugó hoy ve su resultado y no puede volver a sumar', () => {
    const guardado = { v: 1, racha: 2, ultimo: HOY, resultado: { fecha: HOY, aciertos: [true, true, true, true, true], segundos: 80 } };
    window.localStorage.setItem(DESAFIO_KEY, JSON.stringify(guardado));
    pagina();
    expect(screen.getByRole('heading', { name: /5 de 5/ })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Jugar el desafío' })).toBeNull();
    expect(screen.getByText(/Racha: 2 días seguidos/)).toBeTruthy();
    expect(screen.getByText('Ver las respuestas de hoy')).toBeTruthy();
  });

  it('al otro día se juega de nuevo y la racha se ve antes de empezar', () => {
    const ayer = { v: 1, racha: 3, ultimo: '2026-12-09', resultado: { fecha: '2026-12-09', aciertos: [true, true, true, true, false], segundos: 90 } };
    window.localStorage.setItem(DESAFIO_KEY, JSON.stringify(ayer));
    pagina();
    expect(screen.getByText(/Tu racha: 3 días seguidos/)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Jugar el desafío' }).hasAttribute('disabled')).toBe(false);
  });

  it('las preguntas frecuentes se ven en la página, también en el HTML prerenderizado', () => {
    const html = renderToString(
      <RouterProvider>
        <DesafioPage />
      </RouterProvider>,
    );
    for (const f of DESAFIO_FAQ) {
      expect(html).toContain(f.q);
      expect(html).toContain(f.a);
    }
  });

  it('si la partida cruza la medianoche, sigue con las preguntas del día en que empezó', () => {
    vi.setSystemTime(new Date('2026-12-11T02:59:30Z')); // 23:59:30 del 10/12 en Buenos Aires
    pagina();
    const preguntas = preguntasDelDia(HOY);
    fireEvent.click(screen.getByRole('button', { name: 'Jugar el desafío' }));
    vi.setSystemTime(new Date('2026-12-11T03:00:30Z')); // ya es 11/12
    preguntas.forEach((p, i) => {
      expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(p.texto);
      fireEvent.click(screen.getByRole('button', { name: p.opciones[p.correcta] }));
      fireEvent.click(screen.getByRole('button', { name: i < 4 ? 'Siguiente' : 'Ver mi resultado' }));
    });
    expect(leerEstado(window.localStorage.getItem(DESAFIO_KEY)).resultado?.fecha).toBe(HOY);
    expect(screen.getByRole('heading', { name: /5 de 5/ })).toBeTruthy();
  });
});
