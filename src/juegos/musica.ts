/**
 * Música de fondo de los juegos (dueño, 08/12/2026: "estilo Kahoot!… no invasiva pero que rompa el silencio"; eligió
 * lo-fi y funk liviano, "rotarlas 1 y 1"). Música propia (MusicGen local, `banco-musical/`), nunca licenciada.
 *
 * - Suena mientras se juega; para en la pausa entre rondas y en el podio.
 * - Alterna las pistas: lo-fi, funk, lo-fi… (90 s cada una). La primera se sortea en cada partida.
 * - Las pistas ya vienen bajas (-24 dBFS): en el iPhone el sitio no puede cambiar el volumen.
 * - Botón para apagarla siempre a la vista; la elección queda en este navegador.
 */
import { useCallback, useEffect, useRef, useState } from 'react';

export const PISTAS = ['/juegos/musica/lofi.mp3', '/juegos/musica/funk.mp3'] as const;
export const MUSICA_KEY = 'hagamos:juego:musica';

/** La pista que sigue: alterna una y una. */
export const siguientePista = (i: number) => (i + 1) % PISTAS.length;

/** Lo mínimo del elemento de audio que usamos (así los tests pueden pasar uno de mentira). */
export interface Reproductor {
  src: string;
  preload: string;
  play(): Promise<void> | void;
  pause(): void;
  addEventListener(tipo: 'ended', fn: () => void): void;
}

// En los tests (jsdom) no hay audio de verdad: no se crea nada.
let fabrica: () => Reproductor | null = () =>
  typeof Audio === 'undefined' || /jsdom/i.test(navigator.userAgent) ? null : new Audio();

/** Solo para tests. */
export function usarFabrica(f: () => Reproductor | null) {
  fabrica = f;
}

function leerEncendida(): boolean {
  try {
    return window.localStorage.getItem(MUSICA_KEY) !== 'no';
  } catch {
    return true;
  }
}

/**
 * `sonar`: si la pantalla actual lleva música. Devuelve si está encendida, el botón para cambiarla y `arrancar`, que
 * hay que llamar dentro de un toque (Empezar / Retomar): el iPhone solo deja sonar audio que arrancó con un toque.
 */
export function useMusica(sonar: boolean) {
  const [encendida, setEncendida] = useState(() => (typeof window === 'undefined' ? true : leerEncendida()));
  const audio = useRef<Reproductor | null>(null);
  const pista = useRef(0);

  const obtener = useCallback(() => {
    if (!audio.current) {
      const a = fabrica();
      if (!a) return null;
      pista.current = Math.floor(Math.random() * PISTAS.length);
      a.preload = 'auto';
      a.src = PISTAS[pista.current]!;
      a.addEventListener('ended', () => {
        pista.current = siguientePista(pista.current);
        a.src = PISTAS[pista.current]!;
        void Promise.resolve(a.play()).catch(() => undefined);
      });
      audio.current = a;
    }
    return audio.current;
  }, []);

  const arrancar = useCallback(() => {
    if (!leerEncendida()) return;
    const a = obtener();
    if (a) void Promise.resolve(a.play()).catch(() => undefined);
  }, [obtener]);

  useEffect(() => {
    const a = sonar && encendida ? obtener() : audio.current;
    if (!a) return;
    if (sonar && encendida) void Promise.resolve(a.play()).catch(() => undefined);
    else a.pause();
  }, [sonar, encendida, obtener]);

  // Al salir de la página, silencio.
  useEffect(() => () => audio.current?.pause(), []);

  const alternar = useCallback(() => {
    setEncendida((v) => {
      try {
        window.localStorage.setItem(MUSICA_KEY, v ? 'no' : 'si');
      } catch {
        /* sin lugar: vale para esta visita */
      }
      return !v;
    });
  }, []);

  return { encendida, alternar, arrancar };
}
