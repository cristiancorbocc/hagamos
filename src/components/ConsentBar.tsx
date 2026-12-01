import { useEffect, useState } from 'react';
import { analyticsEnabled, installClickTracking, loadAnalytics, readConsent, saveConsent, trackPageview, type Consent } from '../analytics/analytics';
import { Link, useRouter } from '../router';

const storage = () => {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null;
  }
};

/**
 * Aviso de medición: aparece una sola vez, abajo, sin tapar el contenido. Si la persona acepta, se carga
 * Google Analytics y se cuenta cada página que mira; si no, no se carga nada. Se puede cambiar en Cómo funciona.
 */
export function ConsentBar() {
  const { path } = useRouter();
  const [consent, setConsent] = useState<Consent | null>(() => (analyticsEnabled() ? readConsent(storage()) : 'denied'));

  useEffect(() => {
    if (consent === 'granted') {
      loadAnalytics();
      installClickTracking();
    }
  }, [consent]);

  useEffect(() => {
    if (consent === 'granted') trackPageview(path, document.title);
  }, [path, consent]);

  if (consent !== null) return null;

  const choose = (c: Consent) => {
    saveConsent(storage(), c);
    setConsent(c);
  };

  return (
    <div className="consent-bar" role="region" aria-label="Medición de visitas">
      <p>
        ¿Nos dejás contar tus visitas con Google Analytics? Nos sirve para saber qué páginas funcionan. No vemos tus
        guardadas ni lo que buscás. <Link to="/como-funciona">Más info</Link>
      </p>
      <div className="consent-actions">
        <button type="button" className="btn btn--secondary btn--small" onClick={() => choose('denied')}>
          No, gracias
        </button>
        <button type="button" className="btn btn--primary btn--small" onClick={() => choose('granted')}>
          Dale
        </button>
      </div>
    </div>
  );
}

/** En Cómo funciona: ver y cambiar la elección. */
export function ConsentSetting() {
  const [consent, setConsent] = useState<Consent | null>(() => readConsent(storage()));
  if (!analyticsEnabled()) return null;
  const toggle = () => {
    const next: Consent = consent === 'granted' ? 'denied' : 'granted';
    saveConsent(storage(), next);
    setConsent(next);
    // Apagar la medición ya cargada exige recargar la página.
    if (next === 'denied' && typeof window !== 'undefined') window.location.reload();
    else {
      loadAnalytics();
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
