import type { ReactNode } from 'react';
import { Link, useRouter } from '../router';
import { useAppState } from '../state/AppState';
import { Wordmark } from './Wordmark';
import { ToastRegion } from './ToastRegion';

const NAV = [
  { to: '/ideas', label: 'Ideas' },
  { to: '/agenda', label: 'Agenda' },
  { to: '/guardadas', label: 'Guardadas' },
  { to: '/como-funciona', label: 'Cómo funciona' },
];

export function Layout({ children }: { children: ReactNode }) {
  const { path } = useRouter();
  const { includesDrafts, guest, storageHealth, recoveredNotice, dismissRecoveredNotice, toast } =
    useAppState();
  const count = Object.keys(guest.items).length;

  return (
    <div className={toast ? 'shell shell--toast' : 'shell'}>
      <a className="skip-link" href="#contenido">
        Saltar al contenido
      </a>
      {includesDrafts && (
        <p className="draft-banner">
          Versión beta: los planes marcados como <strong>Borrador</strong> todavía están en
          revisión.
        </p>
      )}
      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" className="brand-link" aria-label="Che, hagamos: ir al inicio">
            <Wordmark />
          </Link>
          <nav aria-label="Principal">
            <ul className="nav-list">
              {NAV.map((item) => {
                const current = path === item.to || (item.to === '/ideas' && path.startsWith('/idea/'));
                return (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="nav-link"
                      aria-current={current ? 'page' : undefined}
                    >
                      {item.label}
                      {item.to === '/guardadas' && count > 0 && (
                        <span className="nav-count">
                          <span aria-hidden="true">{count}</span>
                          <span className="visually-hidden">, {count} en este dispositivo</span>
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      </header>

      {(storageHealth !== 'ok' || recoveredNotice) && (
        <div className="container">
          {storageHealth === 'unavailable' && (
            <p className="notice notice--warn" role="note">
              Tu navegador no nos deja guardar nada (¿modo incógnito?). Podés usar la app igual, pero lo que guardes se pierde al cerrar la pestaña.
            </p>
          )}
          {storageHealth === 'failed' && (
            <p className="notice notice--warn" role="alert">
              Uy, no pudimos guardar el último cambio (el almacenamiento puede estar lleno o bloqueado). Sigue ahí mientras no cierres la pestaña.
            </p>
          )}
          {recoveredNotice && (
            <div className="notice notice--info" role="note">
              <p>
                Encontramos datos guardados medio rotos: rescatamos lo que se podía.
              </p>
              <button type="button" className="btn btn--quiet btn--small" onClick={dismissRecoveredNotice}>
                Dale
              </button>
            </div>
          )}
        </div>
      )}

      <main id="contenido" className="container main" tabIndex={-1}>
        {children}
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <p>
            “Che, hagamos” es un nombre provisional. Sin cuentas ni rastreo: lo que guardás queda en tu dispositivo.
          </p>
          <p>
            <Link to="/como-funciona">Cómo funciona y qué se guarda</Link>
          </p>
        </div>
      </footer>
      <ToastRegion />
    </div>
  );
}
