/**
 * Albus en "Famoso por barrio" (dueño, 12/12/2026): se asoma desde atrás de la tarjeta de la pregunta y reacciona a la
 * jugada. Mientras pensás chusmea; si aciertan salta con corazoncitos; si le erran o se acaba el tiempo cierra los ojos y
 * se esconde; con racha de 3 o más se cuelga de la tarjeta; al final levanta el cartel para compartir el resultado.
 * Siempre apoyado en un borde que se ve y sin pisar texto, reloj ni botones: si no hay lugar, no aparece.
 * Decorativo (`aria-hidden`); solo se mueve con transform, y con menos movimiento queda quieto.
 */
import '../albus/companero.css';
import './albusJuego.css';
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { AlbusDibujo, type BocaAlbus, type OjosAlbus, type PataAlbus } from '../albus/AlbusDibujo';
import { intersecta, type Rect } from '../albus/escenas';
import { trackEvent } from '../analytics/analytics';

export type ReaccionAlbus = 'bien' | 'racha' | 'mal';

/** La tarjeta de la pregunta: la placa grande, la primera pista o las placas chicas del intruso. */
const ANCLAS = ['.juego-placa:not(.juego-placa--chica)', '.juego-pistas > li', '.juego-placa--chica'];
/** Al final, sobre el primer botón de compartir el resultado (WhatsApp en Famoso por barrio, la placa en el Desafío). */
const ANCLA_FINAL = '.juego-compartir > :first-child';
/** Lo que nunca tapa, además de todo texto visible (las cajas enteras: botones, campos, reloj, chips y carteles). */
const OBSTACULOS = 'button, a, input, select, label, img, svg, [role="timer"], .juego-reloj, .juego-turno, .juego-cartel, .juego-chip, .juego-papel, .juego-placa--chica';
/** Lo que sube al festejar (saltito y corazones): la caja reserva ese aire arriba para no pisar nada al saltar. */
const AIRE_ARRIBA = 14;

const POSE: Record<string, { ojos: OjosAlbus; boca: BocaAlbus; pata?: PataAlbus }> = {
  piensa: { ojos: 'abierto', boca: 'sonrisa' },
  bien: { ojos: 'feliz', boca: 'abierta', pata: 'saluda' },
  racha: { ojos: 'feliz', boca: 'abierta' },
  mal: { ojos: 'cerrado', boca: 'o' },
  final: { ojos: 'feliz', boca: 'abierta', pata: 'saluda' },
};

/** Tocar a Albus o su cartel hace lo mismo que el botón de abajo (el primero de compartir). */
function abrirCompartir() {
  document.querySelector<HTMLElement>(ANCLA_FINAL)?.click();
  trackEvent('albus', { label: 'toque', item_id: 'juego-compartir' });
}

function escala(): number {
  const w = window.innerWidth;
  return w >= 1024 ? 1.4 : w >= 768 ? 1.2 : 1;
}

/**
 * Cada renglón de texto visible dentro de `raiz`, medido por lo que ocupan sus letras (no todo el ancho de la caja).
 * Así cuenta cualquier texto: nombres de famosos, etiquetas, números, pistas, avisos (dueño, 13/12/2026: "Albus está
 * arriba de palabras en algunos juegos").
 */
function textos(raiz: Element): DOMRect[] {
  const out: DOMRect[] = [];
  const andar = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
  const rango = document.createRange();
  for (let n = andar.nextNode(); n; n = andar.nextNode()) {
    if (!n.textContent?.trim() || n.parentElement?.closest('.aj')) continue;
    rango.selectNodeContents(n);
    for (const r of rango.getClientRects()) if (r.width > 0 && r.height > 0) out.push(r);
  }
  return out;
}

type Lugar = { x: number; y: number; k: number };

/** Dónde se asoma: arriba de la tarjeta (o colgado abajo), del lado derecho, sin pisar nada de la pantalla. */
function buscarLugar(raiz: HTMLElement, abajo: boolean, ancho: number, alto: number, final: boolean): Lugar | null {
  const pantalla = raiz.querySelector('.juego-pantalla');
  if (!pantalla) return null;
  // La primera tarjeta que se ve y tiene lugar libre arriba (en el final, el escalón más bajo del podio).
  const anclas = (final ? [ANCLA_FINAL] : ANCLAS).flatMap((s) => [...pantalla.querySelectorAll(s)]).filter((e) => e.getBoundingClientRect().width > (final ? 60 : 120));
  for (const ancla of anclas) {
    const l = lugarEn(raiz, pantalla, ancla, abajo, ancho, alto);
    if (l) return l;
  }
  return null;
}

function lugarEn(raiz: HTMLElement, pantalla: Element, ancla: Element, abajo: boolean, ancho: number, alto: number): Lugar | null {
  const k = escala();
  const an = ancho * k;
  const al = alto * k;
  const R = raiz.getBoundingClientRect();
  const r = ancla.getBoundingClientRect();
  // El marcador queda fijo arriba: Albus se asoma por encima de su línea, sin pisar lo que dice, y se va si la tarjeta
  // pasa por debajo del marcador al bajar.
  const marcador = raiz.querySelector('.juego-marcador');
  const techo = marcador?.getBoundingClientRect().bottom ?? 0;
  if (!abajo && r.top < techo + 8) return null;
  const ocupados = [
    ...[...pantalla.querySelectorAll(OBSTACULOS), ...(marcador?.querySelectorAll('button, a') ?? [])]
      .filter((e) => !e.contains(ancla) && !ancla.contains(e))
      .map((e) => e.getBoundingClientRect()),
    ...textos(pantalla),
    ...(marcador ? textos(marcador) : []),
  ].filter((o) => o.width > 0 && o.height > 0);
  const y = abajo ? r.bottom : r.top - al;
  // Primero a la derecha (lejos del texto, que arranca a la izquierda), después al medio y a la izquierda.
  // El gato siempre sobre la tarjeta; el cartel del final puede sobresalir hacia el costado, sin salirse de la pantalla.
  const gato = 84 * k;
  for (const x of [r.right - an - 24, r.left + (r.width - an) / 2, r.left + 24, r.right - gato - 8]) {
    if (x < r.left || x + gato > r.right || x + an > window.innerWidth - 4) continue;
    // La cola asoma un poco a la izquierda de la caja.
    const caja: Rect = { left: x - 16 * k, top: abajo ? y : y - AIRE_ARRIBA * k, right: x + an, bottom: abajo ? y + al + AIRE_ARRIBA * k : y + al };
    if (!ocupados.some((o) => intersecta(caja, o, 0))) return { x: x - R.left, y: (abajo ? r.bottom : r.top - alto) - R.top, k };
  }
  return null;
}

export function AlbusJuego({ reaccion, final }: { reaccion: { tipo: ReaccionAlbus; n: number } | null; final?: boolean }) {
  const yo = useRef<HTMLDivElement>(null);
  const [lugar, setLugar] = useState<Lugar | null>(null);
  const [mimos, setMimos] = useState(0);
  // "Mal" dura un ratito: se esconde y vuelve a asomarse (en el rebote sigue mirando).
  const [volvio, setVolvio] = useState(0);
  useEffect(() => {
    if (reaccion?.tipo !== 'mal') return;
    const t = window.setTimeout(() => setVolvio(reaccion.n), 1600);
    return () => window.clearTimeout(t);
  }, [reaccion]);
  const escondido = reaccion?.tipo === 'mal' && volvio !== reaccion.n;
  const estado = final ? 'final' : escondido ? 'mal' : reaccion && reaccion.tipo !== 'mal' ? reaccion.tipo : 'piensa';
  const abajo = estado === 'racha';
  const ancho = final ? 164 : 84;
  const alto = 44;

  // La pantalla cambia de alto (cartel de acierto, rebote, opciones tachadas): se vuelve a ubicar cada vez.
  useLayoutEffect(() => {
    const raiz = yo.current?.parentElement;
    if (!raiz || typeof ResizeObserver === 'undefined') return;
    const ubicar = () => setLugar(buscarLugar(raiz, abajo, ancho, alto, Boolean(final)));
    ubicar();
    const ro = new ResizeObserver(ubicar);
    ro.observe(raiz);
    window.addEventListener('resize', ubicar);
    window.addEventListener('scroll', ubicar, { passive: true });
    // La tarjeta entra animada: se mide de nuevo cuando termina de entrar.
    raiz.addEventListener('animationend', ubicar);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', ubicar);
      window.removeEventListener('scroll', ubicar);
      raiz.removeEventListener('animationend', ubicar);
    };
  }, [abajo, ancho, final]);

  const caja = lugar ? ({ left: lugar.x, top: lugar.y, width: ancho, height: alto, '--k': lugar.k } as CSSProperties) : { display: 'none' };
  const pose = mimos && estado === 'piensa' ? POSE.bien! : POSE[estado]!;
  return (
    <div ref={yo} className={`acomp ap aj aj--${estado}`} style={caja} aria-hidden="true">
      <div className="ap-ventana">
        <span className="ap-gato">
          {final && (
            <button type="button" className="ap-cartel" tabIndex={-1} onClick={abrirCompartir}>
              ¡Compartilo!
            </button>
          )}
          <button
            type="button"
            className="acomp-gato"
            tabIndex={-1}
            onClick={() => {
              if (final) return abrirCompartir();
              setMimos((m) => m + 1);
              trackEvent('albus', { label: 'toque', item_id: `juego-${estado}` });
            }}
          >
            <AlbusDibujo {...pose} />
          </button>
          <span className="ap-patas">
            <i />
            <i />
          </span>
        </span>
      </div>
      {(estado === 'bien' || estado === 'racha' || mimos > 0) && (
        <span className="acomp-corazones" key={`${reaccion?.n ?? 0}-${mimos}`}>
          <i />
          <i />
          <i />
        </span>
      )}
    </div>
  );
}
