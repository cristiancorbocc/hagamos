import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { useAppState } from '../state/AppState';

/** Borrar datos locales con confirmación explícita y manejo de foco. */
export function ClearData() {
  const { clearAll } = useAppState();
  const [confirming, setConfirming] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const confirmRef = useRef<HTMLParagraphElement>(null);
  const restoreFocus = useRef(false);
  const titleId = useId();

  useEffect(() => {
    if (confirming) confirmRef.current?.focus();
    else if (restoreFocus.current) {
      restoreFocus.current = false;
      triggerRef.current?.focus();
    }
  }, [confirming]);

  const cancel = () => {
    restoreFocus.current = true;
    setConfirming(false);
  };

  // Escape cancela desde cualquiera de los dos botones de la confirmación.
  const onEscape = (event: KeyboardEvent) => {
    if (event.key === 'Escape') cancel();
  };

  return (
    <section className="clear-data" aria-labelledby={`${titleId}-h`}>
      <h2 id={`${titleId}-h`}>Datos en este dispositivo</h2>
      <p>
        Guardadas, hechas, sus últimas respuestas y comentarios quedan solo en este navegador. Si
        usan un dispositivo compartido, conviene borrarlos al terminar.
      </p>
      {!confirming ? (
        <button
          ref={triggerRef}
          type="button"
          className="btn btn--destructive-outline"
          onClick={() => setConfirming(true)}
        >
          Borrar mis datos de este dispositivo
        </button>
      ) : (
        <div className="confirm-panel" role="group" aria-labelledby={titleId}>
          <p id={titleId} ref={confirmRef} tabIndex={-1} className="confirm-title">
            ¿Borrar todo? Se eliminan guardadas, hechas, respuestas y preferencias de HAGAMOS en este
            navegador. No se puede deshacer.
          </p>
          <div className="button-row">
            <button
              type="button"
              className="btn btn--destructive"
              onKeyDown={onEscape}
              onClick={() => {
                setConfirming(false);
                clearAll();
              }}
            >
              Sí, borrar todo
            </button>
            <button type="button" className="btn btn--secondary" onKeyDown={onEscape} onClick={cancel}>
              Cancelar
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
