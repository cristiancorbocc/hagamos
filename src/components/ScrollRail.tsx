import { useEffect, useRef, useState, type HTMLAttributes, type ReactNode, type RefObject } from 'react';

interface ScrollRailProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  /** Clase del contenedor (la tira en sí es `.rail-scroller`). */
  railClassName?: string;
  /** Referencia a la tira que se desplaza, si quien la usa necesita mover el scroll. */
  scrollerRef?: RefObject<HTMLDivElement | null>;
  /** Qué hay más allá del borde, para el nombre de las flechas: “días”, “categorías”. */
  moreLabel: string;
}

/**
 * Una sola fila que se desliza de costado y nunca se parte en renglones.
 * En el celular se arrastra con el dedo; con mouse aparecen flechas. Los bordes se desvanecen
 * del lado donde queda contenido, para que se note que hay más.
 * Las flechas son un atajo para el mouse: con teclado se recorre con Tab y cada elemento se trae a la vista solo.
 */
export function ScrollRail({ children, railClassName = '', scrollerRef, moreLabel, ...scrollerProps }: ScrollRailProps) {
  const own = useRef<HTMLDivElement>(null);
  const ref = scrollerRef ?? own;
  const [edges, setEdges] = useState({ start: false, end: false });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const start = el.scrollLeft > 4;
      const end = el.scrollLeft + el.clientWidth < el.scrollWidth - 4;
      setEdges((prev) => (prev.start === start && prev.end === end ? prev : { start, end }));
    };
    const frame = requestAnimationFrame(update);
    el.addEventListener('scroll', update, { passive: true });
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update);
    observer?.observe(el);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener('scroll', update);
      observer?.disconnect();
    };
  }, [ref]);

  const move = (direction: 1 | -1) => {
    const el = ref.current;
    if (!el || typeof el.scrollBy !== 'function') return;
    const calm = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({ left: direction * el.clientWidth * 0.8, behavior: calm ? 'auto' : 'smooth' });
  };

  const className = ['rail', railClassName, edges.start ? 'rail--start' : '', edges.end ? 'rail--end' : ''].filter(Boolean).join(' ');
  const arrow = (direction: 1 | -1) => (
    <button
      type="button"
      className={direction === 1 ? 'rail-arrow rail-arrow--next' : 'rail-arrow rail-arrow--prev'}
      hidden={direction === 1 ? !edges.end : !edges.start}
      tabIndex={-1}
      aria-label={direction === 1 ? `Ver más ${moreLabel}` : `Ver ${moreLabel} anteriores`}
      onClick={() => move(direction)}
    >
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
        <path d={direction === 1 ? 'M9 5l7 7-7 7' : 'M15 5l-7 7 7 7'} />
      </svg>
    </button>
  );

  return (
    <div className={className}>
      {arrow(-1)}
      <div ref={ref} className="rail-scroller" {...scrollerProps}>
        {children}
      </div>
      {arrow(1)}
    </div>
  );
}
