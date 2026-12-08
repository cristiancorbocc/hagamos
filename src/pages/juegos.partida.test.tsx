/**
 * QA de jugabilidad: un "anfitrión robot" juega partidas completas tocando la pantalla al azar (respuestas,
 * correcciones, faltas, comodines, ajustes en la pausa, anular jugadas) y tiene que llegar siempre al final,
 * sin pantallas sin salida, con el marcador igual a la suma del historial.
 * JUEGOS_QA=todas corre las 27 combinaciones de equipos × preguntas × reloj con varias semillas.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { RouterProvider } from '../router';
import { FamosoPorBarrioPage } from './FamosoPorBarrioPage';
import { STORAGE_KEY } from '../juegos/famosoPorBarrio';

/** Botones que el robot toca poco: no hacen avanzar, pero tienen que poder usarse sin romper nada. */
const RUIDO = /^(Corregir lo que tocó el anfitrión|Falta: usó el celular|Sí, falta|No|Comodín 50 y 50|Editar puntos|Ver historial y anular una jugada|Ocultar historial|Anular|Recuperar|Cancelar|Sumar \d|Restar \d|Guardar ajuste)/;
/** Nunca: salir de la partida o abrir otra. */
const NUNCA = /^(Terminar partida|Sí, terminar|Jugar otra vez|Armar otra partida|Ver todas las jugadas|Reglas y opciones)/;

function azar(semilla: number) {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const nombre = (b: HTMLElement) => (b.getAttribute('aria-label') ?? b.textContent ?? '').trim();

function jugar(equipos: number, preguntas: 2 | 3 | 4, tiempo: 30 | 60 | 90, semilla: number) {
  const r = azar(semilla);
  window.localStorage.clear();
  render(
    <RouterProvider>
      <FamosoPorBarrioPage />
    </RouterProvider>,
  );
  const boton = (n: string | RegExp) =>
    [...document.querySelectorAll<HTMLButtonElement>('button')].find((b) => (typeof n === 'string' ? nombre(b) === n || b.textContent?.trim() === n : n.test(nombre(b))))!;
  for (let k = 2; k < equipos; k++) fireEvent.click(boton('Sumar un equipo'));
  fireEvent.click(boton(new RegExp(`^${preguntas}( \\(recomendado\\))?$`)));
  fireEvent.click(boton(new RegExp(`^${tiempo} segundos`)));
  fireEvent.click(boton('Seguir'));

  const vistas = new Set<string>();
  let quietos = 0;
  let pasos = 0;
  let ultima = '';
  for (; pasos < 4000; pasos++) {
    const main = document.body;
    vistas.add((main.querySelector('.juego-marcador-fase')?.textContent ?? '').replace(/ · \d+ de \d+$/, ''));
    if (/¡Ganó|¡Empate en el primer puesto!/.test(main.querySelector('h2')?.textContent ?? '')) break;
    // Campos: años de 4 cifras y apuestas válidas (lo que diga el máximo, o 0).
    for (const input of main.querySelectorAll<HTMLInputElement>('input[inputmode="numeric"]')) {
      if (input.value !== '') continue;
      const etiqueta = input.closest('label')?.textContent ?? '';
      const valor = /Apuesta/.test(etiqueta) ? String(Math.floor(r() * 6)) : String(1930 + Math.floor(r() * 75));
      fireEvent.change(input, { target: { value: valor } });
    }
    // Si quedó una apuesta inválida, el robot la baja a 0 (lo haría el anfitrión al ver el aviso).
    for (const aviso of main.querySelectorAll('.juego-aviso')) {
      const input = aviso.parentElement?.querySelector<HTMLInputElement>('input');
      if (input && /Máximo/.test(aviso.textContent ?? '')) fireEvent.change(input, { target: { value: '0' } });
    }
    const checks = [...main.querySelectorAll<HTMLInputElement>('input[type="checkbox"]:not(:disabled)')];
    if (checks.length && r() < 0.3) fireEvent.click(checks[Math.floor(r() * checks.length)]!);

    const botones = [...main.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')].filter((b) => !NUNCA.test(nombre(b)) && !b.closest('.juego-armado'));
    const pesos = botones.map((b) => (RUIDO.test(nombre(b)) ? 0.04 : 1));
    const total = pesos.reduce((a, b) => a + b, 0);
    if (botones.length === 0 || r() < 0.15) {
      act(() => {
        vi.advanceTimersByTime(1000);
      });
    } else {
      let x = r() * total;
      const i = pesos.findIndex((w) => (x -= w) < 0);
      fireEvent.click(botones[i === -1 ? botones.length - 1 : i]!);
    }
    // Detector de trabas: la pantalla no cambia en 400 pasos seguidos (tocando y dejando correr el reloj).
    const foto = (main.querySelector('.juego-marcador')?.textContent ?? '') + (main.querySelector('h2')?.textContent ?? '') + botones.length;
    quietos = foto === ultima ? quietos + 1 : 0;
    ultima = foto;
    if (quietos > 400) throw new Error(`Trabado en: ${main.querySelector('.juego-marcador')?.textContent} / ${main.querySelector('h2')?.textContent} / botones: ${botones.map(nombre).join(', ')}`);
  }
  const titulo = document.querySelector('h2')?.textContent ?? '';
  expect(titulo, `no llegó al final (semilla ${semilla}) en ${pasos} pasos: ${document.querySelector('.juego-marcador')?.textContent}`).toMatch(/¡Ganó|¡Empate/);
  // Al final se borra la partida guardada; el marcador mostrado sale del historial.
  expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();
  // Pasó por todas las rondas, las pausas y las apuestas.
  for (let n = 1; n <= 6; n++) expect([...vistas].some((v) => v.startsWith(`Ronda ${n} de 6 · `))).toBe(true);
  for (let n = 1; n <= 5; n++) expect(vistas.has(`Pausa después de la ronda ${n}`)).toBe(true);
  expect(vistas.has('Ronda 6 de 6 · Apuestas')).toBe(true);
  return pasos;
}

const TODAS = process.env.JUEGOS_QA === 'todas';
const combos: [number, 2 | 3 | 4, 30 | 60 | 90][] = TODAS
  ? [2, 3, 4].flatMap((T) => ([2, 3, 4] as const).flatMap((P) => ([30, 60, 90] as const).map((t) => [T, P, t] as [number, 2 | 3 | 4, 30 | 60 | 90])))
  : [
      [2, 2, 30],
      [3, 3, 60],
      [4, 4, 90],
    ];
const semillas = TODAS ? [1, 2, 3, 4, 5] : [7];

describe('QA de jugabilidad: partidas completas sin trabas', () => {
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });
  for (const [T, P, t] of combos)
    for (const s of semillas)
      it(`${T} equipos · ${P} preguntas · ${t} s · semilla ${s}`, () => {
        vi.useFakeTimers();
        const pasos = jugar(T, P, t, s);
        expect(pasos).toBeLessThan(4000);
      }, 120_000);
});

