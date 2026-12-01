import { useId, useRef, useState } from 'react';
import { SITE_URL } from '../config/site';
import { buildShareData, shareIdea, shareText } from '../domain/share';
import type { Mission } from '../domain/types';
import { trackEvent } from '../analytics/analytics';
import { useAppState } from '../state/AppState';

interface ShareButtonProps {
  mission: Mission;
  className?: string;
}

/** Comparte solo la idea (título, gancho y enlace). Nunca preferencias ni historial. */
export function ShareButton({ mission, className = 'btn btn--secondary' }: ShareButtonProps) {
  const { announce } = useAppState();
  const [manualText, setManualText] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const fieldId = useId();
  const fieldRef = useRef<HTMLTextAreaElement>(null);

  const onShare = async () => {
    if (busy) return;
    setBusy(true);
    // Siempre el link público único (también desde previews o localhost).
    const data = buildShareData(mission, SITE_URL);
    const outcome = await shareIdea(data);
    trackEvent('share', { content_type: 'plan', item_id: mission.id, label: outcome });
    setBusy(false);
    if (outcome === 'copied') announce('Copiado. Pegalo donde quieras.');
    if (outcome === 'manual') {
      setManualText(shareText(data));
      announce('No pudimos copiarlo solo: te dejamos el texto seleccionado para que lo copies.');
      requestAnimationFrame(() => {
        fieldRef.current?.focus();
        fieldRef.current?.select();
      });
    }
  };

  return (
    <>
      <button
        type="button"
        className={className}
        onClick={() => void onShare()}
        aria-disabled={busy || undefined}
      >
        Compartir{' '}<span className="visually-hidden">“{mission.title}”</span>
      </button>
      {manualText !== null && (
        <div className="manual-share">
          <label htmlFor={fieldId}>Texto para compartir</label>
          <textarea
            id={fieldId}
            ref={fieldRef}
            readOnly
            rows={3}
            value={manualText}
            onFocus={(e) => e.currentTarget.select()}
          />
          <button type="button" className="btn btn--quiet btn--small" onClick={() => setManualText(null)}>
            Listo
          </button>
        </div>
      )}
    </>
  );
}
