import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { useRouter } from '../router';
import { ABRIR_SALIDA } from '../salida/miSalida';
import { useMiSalida } from '../salida/useMiSalida';

const LazyPanel = lazy(() => import('./MiSalidaPanel').then((m) => ({ default: m.MiSalidaPanel })));

/**
 * Acceso a las guardadas (antes "Mi salida"): aparece solo cuando hay al menos una. En el celular flota arriba de las pestañas (y
 * arriba de la barra fija de las fichas cuando está, ver app.css); en la compu queda abajo a la derecha.
 * En /guardadas no se muestra: la página ya es esa lista y el botón tapaba sus acciones. El panel con
 * el itinerario se baja recién al abrirlo.
 */
export function MiSalidaAcceso() {
  const stops = useMiSalida();
  const { path } = useRouter();
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  // "Seguir con tu salida" de la portada (y cualquier otro botón) abre el mismo panel.
  useEffect(() => {
    const abrir = () => setOpen(true);
    window.addEventListener(ABRIR_SALIDA, abrir);
    return () => window.removeEventListener(ABRIR_SALIDA, abrir);
  }, []);
  // Si algo de la lista es hoy, termina o cambió, el botón lo dice (27/12/2026). Se mira aparte: no suma a la primera visita.
  const [avisos, setAvisos] = useState(0);
  useEffect(() => {
    const ids = stops.filter((s) => s.k === 'evento').map((s) => s.id);
    let vivo = true;
    if (ids.length) void import('../salida/novedades').then((n) => vivo && setAvisos(n.contarNovedades(ids)));
    return () => {
      vivo = false;
    };
  }, [stops, path]);
  if (!stops.length && !open) return null;
  return (
    <>
      {stops.length > 0 && path !== '/guardadas' && (
        <button ref={opener} type="button" className="salida-fab" aria-haspopup="dialog" onClick={() => setOpen(true)} data-ev="salida_open" data-ev-label={String(stops.length)}>
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
            <path d="M12 21s-6-5.3-6-10a6 6 0 0 1 12 0c0 4.7-6 10-6 10z" />
            <circle cx="12" cy="11" r="2.2" />
          </svg>
          {avisos && stops.some((s) => s.k === 'evento') ? `Mi lista · ${avisos} para ver` : 'Mi lista'}
          <span className="salida-fab__n">
            {stops.length}
            <span className="visually-hidden"> {stops.length === 1 ? 'plan' : 'planes'}</span>
          </span>
        </button>
      )}
      {open && (
        <Suspense fallback={null}>
          <LazyPanel
            onClose={() => {
              setOpen(false);
              opener.current?.focus();
            }}
          />
        </Suspense>
      )}
    </>
  );
}
