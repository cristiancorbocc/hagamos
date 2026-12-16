import { useEffect, useRef, useState } from 'react';

/** Dos oraciones como mucho (dueño, 15/12/2026), y nunca más de `max` caracteres (se corta en una palabra, con "…"). */
export function dosOraciones(texto: string | null | undefined, max = 200): string | null {
  const limpio = (texto ?? '').replace(/\s+/g, ' ').trim();
  if (!limpio) return null;
  const oraciones = limpio.match(/[^.!?…]+(?:[.!?…]+["”»)]?|$)/g) ?? [limpio];
  const corto = oraciones.slice(0, 2).join('').trim();
  if (corto.length <= max) return corto;
  const cortado = corto.slice(0, max);
  return `${cortado.slice(0, Math.max(cortado.lastIndexOf(' '), max - 20)).replace(/[\s,;:·-]+$/, '')}…`;
}

const ESPERA_MS = 350;

/**
 * Resumen chico al pasar el mouse por una tarjeta (dueño, 15/12/2026): qué es el plan, en dos oraciones como mucho.
 * Va como hijo directo de la tarjeta y escucha a su tarjeta. Solo en la compu (mouse): en el celular no hay "pasar por
 * arriba" y la ficha ya lo cuenta. No sale en el HTML prerenderizado (no suma peso ni texto repetido para Google): el
 * texto se pide recién al pasar el mouse, así que puede venir de un módulo que se baja aparte.
 */
export function ResumenAlPasar({ obtener }: { obtener: () => string | null | undefined | Promise<string | null | undefined> }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [texto, setTexto] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const tarjeta = ref.current?.parentElement;
    if (!tarjeta || typeof window.matchMedia !== 'function' || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    let timer: number | undefined;
    let dentro = false;
    let vivo = true;
    const entrar = () => {
      dentro = true;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        // El estilo del globo se baja junto con el primer resumen: no suma peso a la primera carga.
        void Promise.all([obtener(), import('./ResumenAlPasar.css')])
          .then(([t]) => {
            const corto = dosOraciones(t);
            if (!vivo || !dentro || !corto) return;
            setTexto(corto);
            setVisible(true);
          })
          .catch(() => undefined);
      }, ESPERA_MS);
    };
    const salir = () => {
      dentro = false;
      window.clearTimeout(timer);
      setVisible(false);
    };
    tarjeta.addEventListener('mouseenter', entrar);
    tarjeta.addEventListener('mouseleave', salir);
    return () => {
      vivo = false;
      window.clearTimeout(timer);
      tarjeta.removeEventListener('mouseenter', entrar);
      tarjeta.removeEventListener('mouseleave', salir);
    };
  }, [obtener]);

  // aria-hidden: es un adelanto para el mouse; el mismo texto está en la ficha, a un toque.
  return (
    // hidden mientras no se ve: así no ocupa lugar en la grilla de la tarjeta (el estilo llega recién con el primer resumen).
    <span ref={ref} className="card-resumen" hidden={!visible} aria-hidden="true">
      {texto}
    </span>
  );
}
