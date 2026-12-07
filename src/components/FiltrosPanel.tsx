import { useEffect, useId, useRef, type ReactNode } from 'react';

/**
 * Patrón único de filtros (dueño, 07/12/2026): en agenda, lugares y mapa, a la vista solo lo más usado y el resto
 * detrás de "Filtros · n". En el celular el panel sube desde abajo; en la compu, se abre al costado. Es un <dialog>
 * nativo: Esc lo cierra, el foco queda adentro y vuelve al botón. Los cambios se aplican al toque y el botón de abajo
 * dice cuántos resultados quedan. Su CSS se baja aparte (app.css está al límite y el panel arranca cerrado).
 */
export function FiltrosPanel({
  activos,
  resultados,
  unidad,
  onLimpiar,
  children,
}: {
  /** Cuántos filtros del panel están puestos. */
  activos: number;
  resultados: number;
  /** "actividades", "lugares", "puntos". */
  unidad: string;
  onLimpiar: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    void import('./FiltrosPanel.css');
  }, []);
  const abrir = () => {
    const d = ref.current;
    if (!d) return;
    if (typeof d.showModal === 'function') d.showModal();
    else d.setAttribute('open', '');
  };
  const cerrar = () => {
    const d = ref.current;
    if (!d) return;
    if (typeof d.close === 'function') d.close();
    else d.removeAttribute('open');
  };
  return (
    <>
      <button
        type="button"
        className={activos > 0 ? 'btn btn--chip filtros-btn filtros-btn--on' : 'btn btn--chip filtros-btn'}
        aria-haspopup="dialog"
        aria-controls={id}
        onClick={abrir}
      >
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" focusable="false">
          <path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0" />
          <circle cx="16" cy="6" r="2" />
          <circle cx="10" cy="12" r="2" />
          <circle cx="18" cy="18" r="2" />
        </svg>
        Filtros{activos > 0 ? ` · ${activos}` : ''}
      </button>
      <dialog ref={ref} id={id} className="filtros-panel" aria-labelledby={`${id}-t`}>
        <div className="filtros-panel__cabeza">
          <h2 id={`${id}-t`}>Filtros</h2>
          <button type="button" className="filtros-panel__cerrar" onClick={cerrar}>
            <span aria-hidden="true">×</span>
            <span className="visually-hidden">Cerrar los filtros</span>
          </button>
        </div>
        <div className="filtros-panel__cuerpo">{children}</div>
        <div className="filtros-panel__pie">
          {activos > 0 && (
            <button type="button" className="link-button" onClick={onLimpiar}>
              Limpiar ({activos})
            </button>
          )}
          <button type="button" className="btn btn--primary" onClick={cerrar}>
            Ver {resultados} {unidad}
          </button>
        </div>
      </dialog>
    </>
  );
}

/** Un grupo del panel con su título a la vista (Zona, Momento, Tipo). */
export function FiltroGrupo({ titulo, children }: { titulo: string; children: ReactNode }) {
  const id = useId();
  return (
    <div className="filtros-grupo" role="group" aria-labelledby={id}>
      <h3 id={id}>{titulo}</h3>
      <div className="filtros-grupo__opciones">{children}</div>
    </div>
  );
}
