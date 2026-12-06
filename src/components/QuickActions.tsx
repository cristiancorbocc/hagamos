import { useEffect, useState, type RefObject } from 'react';

/**
 * Barra fija del celular (dueño, 06/12/2026): “Mandar al grupo” y “Cómo llegar” siempre a mano en la ficha.
 * Solo aparece cuando los botones principales (`watch`) no están en pantalla, así nunca se ven repetidos;
 * en la compu no se muestra (CSS). Arranca oculta: en el HTML pre-renderizado no está y no mueve la página.
 */
export function QuickActions({ watch, whatsappHref, mapsHref, title, type, id }: { watch: RefObject<HTMLElement | null>; whatsappHref: string; mapsHref: string; title: string; type: string; id: string }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    // Se mira el primer botón (mandar al grupo) y cuenta como visto solo si está entero por encima de las pestañas
    // de abajo (64 px + aire): tapado por ellas, la barra sigue.
    const el = watch.current?.querySelector('a') ?? watch.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([entry]) => setShow(entry!.intersectionRatio < 1), { rootMargin: '0px 0px -80px 0px', threshold: 1 });
    io.observe(el);
    return () => io.disconnect();
  }, [watch]);
  const external = ' (se abre en otra pestaña)';
  return (
    <div className="quick-actions" role="group" aria-label="Acciones rápidas" hidden={!show}>
      <a className="btn btn--primary" href={whatsappHref} target="_blank" rel="noopener noreferrer" data-ev="share" data-ev-type={type} data-ev-id={id} data-ev-label="whatsapp_barra">
        Mandar al grupo<span className="visually-hidden">: “{title}” por WhatsApp{external}</span>
      </a>
      <a className="btn btn--secondary" href={mapsHref} target="_blank" rel="noopener noreferrer" data-ev="directions_click" data-ev-type={type} data-ev-id={id} data-ev-label="barra">
        Cómo llegar<span className="visually-hidden">: {title} en Google Maps{external}</span>
      </a>
    </div>
  );
}
