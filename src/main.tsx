import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { App } from './App';
import { listenForInstallPrompt, registerServiceWorker } from './pwa';
import { reloadOnce } from './staleChunk';
import { preloadRoute } from './preloadRoute';
import { loadCatalogExtra } from './content/catalogExtra';
import { iniciarMonitoreo } from './monitoreo/errores';
import './styles/app.css';

// Si un trozo de JS es de una versión anterior que ya no existe, Vite avisa con este evento: se recarga una vez.
window.addEventListener('vite:preloadError', (event) => {
  if (reloadOnce()) event.preventDefault();
});

// Errores reales del sitio (Sentry): solo producción, se baja aparte cuando la página ya cargó.
iniciarMonitoreo();

// Uso sin conexión (solo en producción).
registerServiceWorker(import.meta.env.PROD);
listenForInstallPrompt();

const root = document.getElementById('root');
if (root) {
  // La agenda viaja en su propio trozo (crece todos los días): se carga en paralelo con el resto y la página se
  // monta cuando llega. Mientras tanto se ve el HTML pre-renderizado, que ya trae todo el contenido.
  // La página de esta ruta, si se baja aparte, también se trae antes de montar (sin "Cargando…" ni salto: ver preloadRoute).
  void Promise.allSettled([import('./events/agendaData'), loadCatalogExtra(), preloadRoute(window.location.pathname)]).finally(() => {
    const app = (
      <StrictMode>
        <App />
      </StrictMode>
    );
    // Hidratación (07/12/2026, recomendación 5): React reusa el HTML pre-armado en vez de rehacerlo, así el celular
    // trabaja menos al abrir. Si algo no coincide (lo guardado en este navegador, una fecha que cambió desde el build),
    // React arma esa parte de cero como antes: la página se ve igual y queda la marca para qa-flujos.
    if (root.hasChildNodes()) {
      hydrateRoot(root, app, {
        onRecoverableError: (error) => {
          document.documentElement.dataset.hidratacion = 'recuperada';
          if (import.meta.env.DEV) console.warn('Hidratación recuperada:', error);
        },
      });
    } else {
      createRoot(root).render(app);
    }
  });
}
