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
          Versión de prueba: las ideas marcadas como <strong>Borrador</strong> todavía están en
          revisión.
        </p>
      )}
      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" className="brand-link" aria-label="HAGAMOS, ir al inicio">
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
              Este navegador no nos deja guardar datos (por ejemplo, en modo privado). Pueden usar
              HAGAMOS igual, pero lo que guarden se pierde al cerrar la pestaña.
            </p>
          )}
          {storageHealth === 'failed' && (
            <p className="notice notice--warn" role="alert">
              No pudimos guardar el último cambio en este dispositivo (puede estar lleno o
              bloqueado). Sigue disponible mientras esta pestaña esté abierta.
            </p>
          )}
          {recoveredNotice && (
            <div className="notice notice--info" role="note">
              <p>
                Encontramos datos guardados que no pudimos leer completos y conservamos lo que
                estaba sano.
              </p>
              <button type="button" className="btn btn--quiet btn--small" onClick={dismissRecoveredNotice}>
                Entendido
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
            HAGAMOS es un nombre de trabajo provisional. Sin cuentas ni seguimiento: lo que guardan
            queda en este dispositivo.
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
