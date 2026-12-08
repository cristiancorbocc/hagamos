import { useEffect, useState } from 'react';
import { analyticsEnabled, esEquipo, esVisitaReal, installClickTracking, loadAnalytics, readConsent, saveConsent, trackPageview, type Consent } from '../analytics/analytics';
import { loadMetaPixel } from '../analytics/meta';
import { useRouter } from '../router';

const storage = () => {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null;
  }
};

/** Señales de una persona: tocar, hacer clic, mover la rueda o usar el teclado (desplazar con el dedo empieza con un toque). */
const INTERACCIONES = ['pointerdown', 'touchstart', 'keydown', 'wheel'] as const;

/** Carga GA (y el píxel de Meta, salvo en dispositivos del equipo) y los clics medidos. */
function cargarMedicion(equipo: boolean): void {
  loadAnalytics(undefined, undefined, { equipo });
  if (!equipo) loadMetaPixel();
  installClickTracking();
}

/**
 * Medición de visitas (decisión del dueño, 01/12/2026): Google Analytics se carga sola, sin aviso que interrumpa,
 * salvo que la persona la haya desactivado en Cómo funciona. En la Unión Europea, Reino Unido y Suiza se cuenta sin
 * cookies (modo de consentimiento de Google, ver analytics.ts). No muestra nada en pantalla.
 * Desde el 08/12/2026 (dueño) se mide solo a quien interactúa: GA y el píxel se cargan con el primer toque, clic,
 * rueda o tecla. Los lectores de links de Meta, Lighthouse y los robots abren la página y se van sin tocar nada.
 */
export function ConsentBar() {
  const { path } = useRouter();
  const [on] = useState(() => analyticsEnabled() && esVisitaReal() && readConsent(storage()) !== 'denied');
  const [equipo] = useState(() => on && esEquipo(undefined, storage()));
  const [activa, setActiva] = useState(false);

  useEffect(() => {
    if (!on) return;
    const opts = { capture: true, passive: true } as const;
    const alInteractuar = () => {
      for (const ev of INTERACCIONES) window.removeEventListener(ev, alInteractuar, opts);
      cargarMedicion(equipo);
      setActiva(true);
    };
    for (const ev of INTERACCIONES) window.addEventListener(ev, alInteractuar, opts);
    return () => {
      for (const ev of INTERACCIONES) window.removeEventListener(ev, alInteractuar, opts);
    };
  }, [on, equipo]);

  useEffect(() => {
    if (activa) trackPageview(path, document.title);
  }, [path, activa]);

  return null;
}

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
    else if (esVisitaReal()) cargarMedicion(equipo);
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
