import { useEffect, useState } from 'react';

/**
 * Volver arriba (dueño, 07/12/2026): aparece en listas largas, recién pasadas tres pantallas. Lleva al principio y deja
 * el foco en el contenido, así el teclado y el lector de pantalla también vuelven arriba. En las páginas en inglés
 * dice "Back to top" (auditoría PRO-04, 10/12/2026): el lector de pantalla del turista no cae en castellano.
 */
export function VolverArriba({ en = false }: { en?: boolean }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setShow(window.scrollY > window.innerHeight * 3));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);
  if (!show) return null;
  return (
    <button
      type="button"
      className="to-top"
      onClick={() => {
        const quiet = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: 0, behavior: quiet ? 'auto' : 'smooth' });
        document.getElementById('contenido')?.focus({ preventScroll: true });
      }}
    >
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
        <path d="M12 19V5M5 12l7-7 7 7" />
      </svg>
      <span className="visually-hidden">{en ? 'Back to top' : 'Volver arriba'}</span>
    </button>
  );
}
