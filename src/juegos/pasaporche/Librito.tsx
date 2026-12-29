import { useRef, useState, type ReactNode } from 'react';

/** El pasaporte abierto: una hoja por licencia, que se pasan con el dedo o con las solapas (dueño, 28/12/2026). */
export function Librito({ hojas }: { hojas: readonly { nombre: string; /** «3 de 10», debajo del nombre: se ve cómo va cada barrio a la vez */ avance?: string; contenido: ReactNode }[] }) {
  const lista = useRef<HTMLUListElement>(null);
  const [actual, setActual] = useState(0);
  const paso = () => {
    const [a, b] = lista.current?.children ?? [];
    return a instanceof HTMLElement && b instanceof HTMLElement ? b.offsetLeft - a.offsetLeft : 1;
  };
  return (
    <div className="pas-librito">
      <div className="pas-solapas" role="group" aria-label="Hojas del pasaporte">
        {hojas.map((h, i) => (
          <button key={h.nombre} type="button" aria-pressed={i === actual} onClick={() => lista.current?.scrollTo?.({ left: i * paso(), behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })}>
            {h.nombre}
            {h.avance ? <small>{h.avance}</small> : null}
          </button>
        ))}
      </div>
      <ul
        ref={lista}
        className="pas-hojas"
        onScroll={(e) => {
          const { scrollLeft, scrollWidth, clientWidth } = e.currentTarget;
          setActual(scrollLeft + clientWidth >= scrollWidth - 4 ? hojas.length - 1 : Math.round(scrollLeft / paso()));
        }}
      >
        {hojas.map((h) => (
          <li key={h.nombre} className="pas-hoja" aria-label={h.nombre}>
            {h.contenido}
          </li>
        ))}
      </ul>
    </div>
  );
}
