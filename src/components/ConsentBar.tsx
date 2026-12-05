import { useEffect, useState } from 'react';
import { analyticsEnabled, esVisitaReal, installClickTracking, loadAnalytics, readConsent, saveConsent, trackPageview, type Consent } from '../analytics/analytics';
import { loadMetaPixel } from '../analytics/meta';
import { useRouter } from '../router';

const storage = () => {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null;
  }
};

/**
 * Medición de visitas (decisión del dueño, 01/12/2026): Google Analytics se carga solo, sin aviso que interrumpa,
 * salvo que la persona la haya desactivado en Cómo funciona. En la Unión Europea, Reino Unido y Suiza se cuenta sin
 * cookies (modo de consentimiento de Google, ver analytics.ts). No muestra nada en pantalla.
 */
export function ConsentBar() {
  const { path } = useRouter();
  const [on] = useState(() => analyticsEnabled() && esVisitaReal() && readConsent(storage()) !== 'denied');

  useEffect(() => {
    if (!on) return;
    loadAnalytics();
    loadMetaPixel();
    installClickTracking();
  }, [on]);

  useEffect(() => {
    if (on) trackPageview(path, document.title);
  }, [path, on]);

  return null;
}

/** En Cómo funciona: ver y cambiar la elección. */
export function ConsentSetting() {
  const [consent, setConsent] = useState<Consent>(() => (readConsent(storage()) === 'denied' ? 'denied' : 'granted'));
  if (!analyticsEnabled()) return null;
  const toggle = () => {
    const next: Consent = consent === 'granted' ? 'denied' : 'granted';
    saveConsent(storage(), next);
    setConsent(next);
    // Apagar la medición ya cargada exige recargar la página.
    if (next === 'denied' && typeof window !== 'undefined') window.location.reload();
    else if (esVisitaReal()) {
      loadAnalytics();
      loadMetaPixel();
      installClickTracking();
    }
  };
  return (
    <p>
      Medición de visitas en este navegador: <strong>{consent === 'granted' ? 'activada' : 'desactivada'}</strong>.{' '}
      <button type="button" className="link-button" onClick={toggle}>
        {consent === 'granted' ? 'Desactivar' : 'Activar'}
      </button>
    </p>
  );
}
