import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { listenForInstallPrompt, registerServiceWorker } from './pwa';
import './styles/app.css';

// App instalable y uso sin conexión (solo en producción).
registerServiceWorker(import.meta.env.PROD);
listenForInstallPrompt();

const root = document.getElementById('root');
if (root) {
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
