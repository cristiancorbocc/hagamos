import { useAppState } from '../state/AppState';

/**
 * Región viva siempre montada (para que los lectores de pantalla anuncien cambios).
 * Sin autocierre: el aviso queda hasta la próxima acción o hasta cerrarlo (WCAG 2.2.1).
 */
export function ToastRegion() {
  const { toast, dismissToast } = useAppState();
  return (
    <div className={toast ? 'toast toast--visible' : 'toast'}>
      <p role="status" aria-live="polite" aria-atomic="true" className="toast-message">
        {toast?.message ?? ''}
      </p>
      {toast && (
        <div className="toast-actions">
          {toast.action && (
            <button
              type="button"
              className="btn btn--secondary btn--small"
              onClick={() => {
                const action = toast.action;
                dismissToast();
                action?.run();
              }}
            >
              {toast.action.label}
            </button>
          )}
          <button type="button" className="btn btn--quiet btn--small" onClick={dismissToast}>
            Cerrar aviso
          </button>
        </div>
      )}
    </div>
  );
}
