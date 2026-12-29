import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Tapa } from './dibujos';

export type Hoja = { id: string; nombre: string; avance?: string; contenido: ReactNode; /** Lo que se puede hacer desde esta hoja: va abajo del librito. */ accion: ReactNode };

/**
 * El Pasaporche es un librito: tapa y hojas que giran desde la costura, con el dedo o con las flechas. Sin pestañas (dueño, 29/12/2026:
 * «cada hoja debería moverse como si fuera un librito»). `actual`: 0 es la tapa cerrada; 1, la primera hoja.
 */
export function Librito({ hojas, actual, alPasar }: { hojas: readonly Hoja[]; actual: number; alPasar: (n: number) => void }) {
  const [corrido, setCorrido] = useState(0);
  const dedo = useRef<{ x: number; y: number } | null>(null);
  const arrastro = useRef(false);
  const pasar = useRef(alPasar);
  useEffect(() => {
    pasar.current = alPasar;
  });
  // Llega cerrado y se abre solo. Si después la persona lo cierra, queda cerrado.
  const cerrado = useRef(actual === 0);
  useEffect(() => {
    if (!cerrado.current) return;
    const reloj = window.setTimeout(() => pasar.current(1), 650);
    return () => window.clearTimeout(reloj);
  }, []);

  const total = hojas.length + 1;
  const ultima = total - 1;
  const h = hojas[actual - 1];
  const giro = (i: number) => {
    if (corrido < 0 && i === actual && actual < ultima) return Math.max(-1, corrido) * 180;
    if (corrido > 0 && i === actual - 1) return Math.min(1, corrido) * 180 - 180;
    return i < actual ? -180 : 0;
  };
  const soltar = () => {
    if (corrido < -0.18 && actual < ultima) alPasar(actual + 1);
    if (corrido > 0.18 && actual > 0) alPasar(actual - 1);
    dedo.current = null;
    setCorrido(0);
  };
  return (
    <>
      <ul
        className="pas-librito"
        aria-label="Tu Pasaporche"
        onPointerDown={(e) => {
          arrastro.current = false;
          dedo.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerMove={(e) => {
          if (!dedo.current) return;
          const x = e.clientX - dedo.current.x;
          if (!arrastro.current) {
            if (Math.abs(x) < 8 || Math.abs(x) < Math.abs(e.clientY - dedo.current.y)) return;
            arrastro.current = true;
            e.currentTarget.setPointerCapture?.(e.pointerId);
          }
          setCorrido(x / e.currentTarget.clientWidth);
        }}
        onPointerUp={soltar}
        onPointerCancel={() => {
          dedo.current = null;
          setCorrido(0);
        }}
        onPointerLeave={() => {
          if (!arrastro.current) dedo.current = null;
        }}
        onClickCapture={(e) => {
          // Pasar la hoja no es tocar el sello que quedó abajo del dedo.
          if (arrastro.current) e.stopPropagation();
        }}
      >
        {[<Tapa key="tapa" />, ...hojas.map((x) => x.contenido)].map((contenido, i) => {
          const g = giro(i);
          const quieta = i !== actual;
          return (
            <li
              key={i ? hojas[i - 1]!.id : 'tapa'}
              className={`pas-hoja${i ? '' : ' pas-hoja--tapa'}${corrido ? ' pas-hoja--dedo' : ''}`}
              style={{ transform: `rotateY(${g}deg)`, zIndex: g < -90 ? i + 1 : total - i }}
              aria-hidden={quieta || undefined}
              inert={quieta}
            >
              <div className="pas-cara">{contenido}</div>
              <div className="pas-dorso" />
            </li>
          );
        })}
      </ul>
      <div className="pas-pasar">
        <button type="button" aria-label={actual === 1 ? 'Cerrar mi Pasaporche' : 'Hoja anterior'} disabled={actual === 0} onClick={() => alPasar(actual - 1)}>
          <span aria-hidden="true">‹</span>
        </button>
        <p role="status">
          <strong>{h ? h.nombre : 'Pasaporche'}</strong>
          {h ? h.avance : 'Tocá la flecha para abrirlo'}
        </p>
        <button type="button" aria-label={actual ? 'Hoja siguiente' : 'Abrir mi Pasaporche'} disabled={actual === ultima} onClick={() => alPasar(actual + 1)}>
          <span aria-hidden="true">›</span>
        </button>
      </div>
      {h?.accion}
    </>
  );
}
