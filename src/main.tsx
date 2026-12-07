import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { listenForInstallPrompt, registerServiceWorker } from './pwa';
import { reloadOnce } from './staleChunk';
import { preloadRoute } from './preloadRoute';
import './styles/app.css';

// Si un trozo de JS es de una versión anterior que ya no existe, Vite avisa con este evento: se recarga una vez.
window.addEventListener('vite:preloadError', (event) => {
  if (reloadOnce()) event.preventDefault();
});

// Uso sin conexión (solo en producción).
registerServiceWorker(import.meta.env.PROD);
listenForInstallPrompt();

const root = document.getElementById('root');
if (root) {
  // La agenda viaja en su propio trozo (crece todos los días): se carga en paralelo con el resto y la página se
  // monta cuando llega. Mientras tanto se ve el HTML pre-renderizado, que ya trae todo el contenido.
  // La página de esta ruta, si se baja aparte, también se trae antes de montar (sin "Cargando…" ni salto: ver preloadRoute).
  void Promise.allSettled([import('./events/agendaData'), preloadRoute(window.location.pathname)]).finally(() => {
    createRoot(root).render(
      <StrictMode>
        <App />
      </StrictMode>,
    );
  });
}
