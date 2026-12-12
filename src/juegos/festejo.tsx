/**
 * "Jugo" de los juegos (dueño, 11/12/2026: "le falta gamification, pienso en Duolingo"): confeti, carteles de acierto y
 * de rebote, puntos que suben contando, racha y sonidos cortos. Todo decorativo: va con `aria-hidden` y los textos de los
 * carteles viven en atributos (`data-t`, `data-p`) que el CSS dibuja, así el lector de pantalla solo oye el
 * `role="status"` de siempre. Las animaciones se apagan con `prefers-reduced-motion` (ver JuegosPage.css).
 */
import { createContext, useContext, useEffect, useRef, useState } from 'react';
import type { Jugada } from './famosoPorBarrio';
import { Albus } from '../components/Albus';

/** Sin movimiento: tests (jsdom), pre-render o quien pidió menos animación. */
export function sinMovimiento(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return true;
  if (/jsdom/i.test(navigator.userAgent)) return true;
  return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
}

/** Racha de cada equipo: aciertos seguidos entre sus jugadas (lo anulado no cuenta; un 0 o negativo la corta). */
export function rachas(historial: Pick<Jugada, 'equipo' | 'puntos' | 'tipo' | 'anulada'>[], equipos: number): number[] {
  const r: number[] = Array.from({ length: equipos }, () => 0);
  for (const j of historial) {
    if (j.anulada || (j.tipo !== 'juego' && j.tipo !== 'falta') || j.equipo >= equipos) continue;
    r[j.equipo] = j.puntos > 0 && j.tipo === 'juego' ? r[j.equipo]! + 1 : 0;
  }
  return r;
}

// ───────────────────────── Sonido (solo con la música encendida) ─────────────────────────

/** La página dice si la música está encendida; sin eso no suena nada. */
export const SonidoEncendido = createContext(false);

let ctxAudio: AudioContext | null = null;
function tono(notas: { f: number; t: number; d: number }[], tipo: OscillatorType) {
  if (sinMovimiento() || typeof AudioContext === 'undefined') return;
  try {
    ctxAudio ??= new AudioContext();
    const c = ctxAudio;
    if (c.state === 'suspended') void c.resume();
    for (const n of notas) {
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = tipo;
      o.frequency.value = n.f;
      const ini = c.currentTime + n.t;
      g.gain.setValueAtTime(0.0001, ini);
      g.gain.exponentialRampToValueAtTime(0.08, ini + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ini + n.d);
      o.connect(g).connect(c.destination);
      o.start(ini);
      o.stop(ini + n.d + 0.02);
    }
  } catch {
    /* sin audio: no pasa nada */
  }
}
export const ding = () =>
  tono(
    [
      { f: 880, t: 0, d: 0.14 },
      { f: 1320, t: 0.09, d: 0.22 },
    ],
    'sine',
  );
export const bup = () =>
  tono(
    [
      { f: 220, t: 0, d: 0.16 },
      { f: 165, t: 0.12, d: 0.24 },
    ],
    'triangle',
  );

// ───────────────────────── Confeti y carteles ─────────────────────────

/** Número "al azar" pero fijo por posición (así el pre-render y el cliente dibujan lo mismo). */
const azar = (i: number, s: number) => {
  const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const TINTAS = ['var(--equipo)', 'var(--brand)', 'var(--sun)', 'var(--equipo)', 'var(--ink)'];

/** Estallido de papelitos. `largo`: el del podio, ~3 s. Hay que ponerlo dentro de un `.juego-c-<color>`. */
export function Confeti({ largo, n = 24 }: { largo?: boolean; n?: number }) {
  return (
    <span className={`juego-confeti${largo ? ' juego-confeti--largo' : ''}`} aria-hidden="true">
      {Array.from({ length: n }, (_, i) => (
        <span
          key={i}
          style={{
            '--dx': `${Math.round((azar(i, 1) - 0.5) * (largo ? 520 : 360))}px`,
            '--up': `${-Math.round(60 + azar(i, 2) * 120)}px`,
            '--fall': `${Math.round(60 + azar(i, 3) * (largo ? 360 : 160))}px`,
            '--rot': `${Math.round((azar(i, 4) - 0.5) * 900)}deg`,
            '--c': TINTAS[i % TINTAS.length],
            '--d': `${Math.round(azar(i, 5) * (largo ? 1500 : 160))}ms`,
          } as React.CSSProperties}
        />
      ))}
    </span>
  );
}

/** Avisa a Albus (AlbusJuego) cómo salió la jugada. Si está, el cartel no dibuja su propio Albus: reacciona el que se asoma. */
export const AvisarAlbus = createContext<((tipo: 'bien' | 'mal' | 'tiempo', equipo?: number) => void) | null>(null);

/** Cartel que entra rebotando. `bien`: tilde que salta; `mal`/`tiempo`: se sacude. */
export function Cartel({ tipo, texto, puntos, color, pasa, equipo }: { tipo: 'bien' | 'mal' | 'tiempo'; texto: string; puntos?: string; color: string; pasa?: boolean; equipo?: number }) {
  const sonar = useContext(SonidoEncendido);
  const avisar = useContext(AvisarAlbus);
  useEffect(() => {
    avisar?.(tipo, equipo);
  }, [avisar, tipo, equipo]);
  useEffect(() => {
    if (!sonar) return;
    if (tipo === 'bien') ding();
    else bup();
  }, [sonar, tipo]);
  return (
    <div className={`juego-cartel juego-cartel--${tipo} juego-c-${color}${pasa ? ' juego-cartel--pasa' : ''}`} aria-hidden="true" data-t={texto} data-p={puntos}>
      {!avisar && <Albus pose={tipo === 'bien' ? 'festeja' : 'sorpresa'} size={56} className="juego-albus" />}
      {tipo === 'bien' && <span className="juego-tilde" />}
      {tipo === 'bien' && <Confeti />}
    </div>
  );
}

/** Cartel de racha: "Racha ×N" con un fueguito dibujado. */
export function Racha({ n }: { n: number }) {
  if (n < 2) return null;
  return (
    <span className="juego-racha">
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
        <path d="M12 2c1 4-3 6-3 10a3 3 0 0 0 3 3c3 0 5-2 5-5 0-2-1-3-2-5 0 2-1 3-2 3 1-3 0-5-1-6z" fill="currentColor" />
      </svg>
      Racha ×{n}
    </span>
  );
}

// ───────────────────────── Puntos que suben contando ─────────────────────────

/** El número de puntos de un chip: cuando cambia sube contando (~600 ms), pulsa y flota un "+N". `desde`: arranca ahí. */
export function PuntosVivos({ valor, desde }: { valor: number; desde?: number }) {
  const quieto = sinMovimiento();
  const [mostrado, setMostrado] = useState(quieto ? valor : (desde ?? valor));
  const [previo, setPrevio] = useState(valor);
  const [pulso, setPulso] = useState(0);
  const [flota, setFlota] = useState<{ k: number; d: number } | null>(null);
  const visto = useRef(mostrado);
  if (valor !== previo) {
    setPrevio(valor);
    if (!quieto && valor > previo) {
      setPulso((x) => x + 1);
      setFlota({ k: pulso + 1, d: valor - previo });
    }
  }
  useEffect(() => {
    if (quieto || visto.current === valor) return;
    const ini = visto.current;
    const t0 = performance.now();
    let raf = 0;
    const paso = (t: number) => {
      const u = Math.min(1, (t - t0) / 600);
      const v = Math.round(ini + (valor - ini) * (1 - (1 - u) ** 3));
      visto.current = v;
      setMostrado(v);
      if (u < 1) raf = requestAnimationFrame(paso);
    };
    raf = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(raf);
  }, [valor, quieto]);
  return (
    <span className="juego-puntos-vivo">
      <strong key={pulso} className={`juego-chip-puntos${pulso ? ' juego-pulsa' : ''}`}>
        {quieto ? valor : mostrado}
      </strong>
      {flota && <span key={flota.k} className="juego-flota" aria-hidden="true" data-p={`+${flota.d}`} />}
    </span>
  );
}
