import { useState } from 'react';
import { analyticsEnabled, esEquipo, esVisitaReal, readConsent, saveConsent, type Consent } from '../analytics/analytics';
import { cargarMedicion, storage } from './ConsentBar';

// Aparte de ConsentBar (08/12/2026): solo lo usa Cómo funciona, así no pesa en la carga de todas las páginas.
/** En Cómo funciona: ver y cambiar la elección. */
export function ConsentSetting() {
  const [consent, setConsent] = useState<Consent>(() => (readConsent(storage()) === 'denied' ? 'denied' : 'granted'));
  const [equipo] = useState(() => esEquipo(undefined, storage()));
  if (!analyticsEnabled()) return null;
  const toggle = () => {
    const next: Consent = consent === 'granted' ? 'denied' : 'granted';
    saveConsent(storage(), next);
    setConsent(next);
    // Apagar la medición ya cargada exige recargar la página.
    if (next === 'denied' && typeof window !== 'undefined') window.location.reload();
    else if (!equipo && esVisitaReal()) cargarMedicion(false);
  };
  return (
    <p>
      Medición de visitas en este navegador: <strong>{consent === 'granted' ? 'activada' : 'desactivada'}</strong>.{' '}
      <button type="button" className="link-button" onClick={toggle}>
        {consent === 'granted' ? 'Desactivar' : 'Activar'}
      </button>
      {equipo ? ' Este navegador está marcado como del equipo: sus visitas no se cuentan.' : null}
    </p>
  );
}
