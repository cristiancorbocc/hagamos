import { useState, useSyncExternalStore } from 'react';
import { canInstall, isIosSafariNotInstalled, onInstallAvailabilityChange, promptInstall } from '../pwa';
import { useAnnounce } from '../state/AppState';
import { trackEvent } from '../analytics/analytics';

/**
 * “Sumala a tu inicio”: en Android/Chrome usa el aviso nativo; en iPhone explica cómo hacerlo.
 * No se muestra si ya está instalada o si el navegador no lo permite.
 */
export function InstallApp() {
  const announce = useAnnounce();
  // Suscripción al aviso nativo de instalación (se dispara fuera de React).
  const available = useSyncExternalStore(onInstallAvailabilityChange, canInstall, () => false);
  const [ios] = useState(() => isIosSafariNotInstalled());

  if (available) {
    return (
      <div className="install-app">
        <p className="install-title">Tené el sitio a mano</p>
        <p>Sumá un acceso directo a Che, hagamos en tu pantalla de inicio: entrás con un toque y lo que guardaste se ve aunque no tengas conexión.</p>
        <button
          type="button"
          className="btn btn--primary"
          onClick={async () => {
            if (await promptInstall()) {
              trackEvent('install_app');
              announce('¡Listo! Ya tenés el acceso directo en tu pantalla de inicio.');
            }
          }}
        >
          Agregar a la pantalla de inicio
        </button>
      </div>
    );
  }

  if (ios) {
    return (
      <div className="install-app">
        <p className="install-title">Tené el sitio a mano</p>
        <p>
          En el iPhone: tocá <strong>Compartir</strong> y después <strong>Agregar a inicio</strong>. Entrás con un toque y lo
          que guardaste se ve aunque no tengas conexión.
        </p>
      </div>
    );
  }

  return null;
}
