import { IDEAS_SECCIONES, seccionIdeasDe } from '../ideas/secciones';

/** Subsecciones de Escapadas en el desplegable del menú (las pestañas de la página usan las mismas rutas). */
const ESCAPADAS_SUB = [
  ['/escapadas', 'En auto'],
  ['/escapadas/en-avion', 'En avión'],
] as const;
/** Las dos vistas de Lugares (UX-13, 23/12/2026); en el celular, las pestañas de `LugaresTabs`. */
const LUGARES_SUB = [
  ['/lugares', 'Lista'],
  ['/mapa', 'Mapa'],
] as const;
import { Suspense, lazy, useEffect, useState, type ReactNode } from 'react';
import { SOCIAL_PROFILES } from '../config/site';
import { ConsentBar } from './ConsentBar';
import { Link, useRouter } from '../router';
import { useAppState } from '../state/AppState';
import { Wordmark } from './Wordmark';
import { ToastRegion } from './ToastRegion';
import { VolverArriba } from './VolverArriba';
import { MiSalidaAcceso } from './MiSalidaAcceso';
import { isEnglishPath, otherLanguagePath } from '../i18n/langSwitch';
import { ssrComponents } from '../ssrComponents';
import { cargarEstilosFichas } from '../estilosFichas';

const LazyCompanero = lazy(() => import('../albus/Companero'));
const LazyEnFooter = lazy(() => import('./EnglishFooter').then((m) => ({ default: m.EnglishFooter })));

// En el celular, la navegación es una barra de pestañas fija abajo (al alcance del pulgar). Seis pestañas como máximo
// (Escapadas entró el 05/12/2026 por pedido del dueño). Juegos es sección propia desde el 08/12/2026 (dueño: "tiene que
// estar en la parte superior"); Guardadas pasó a ícono al lado de la lupa, igual en compu y celular. Lugares entró el
// 23/12/2026 (UX-13) en el lugar de Mapa, que ahora es su segunda vista: pestaña arriba de la lista y desplegable.
// “Cómo funciona” vive en el pie de página para no partir la barra en dos líneas.
type NavItem = { to: string; label: string; icon: ReactNode };
const ICON_HOME = <path d="M4 11.5 12 5l8 6.5V20a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z" />;
const ICON_PIN = <path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11zm0-8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" />;
const ICON_CALENDAR = <path d="M5 6h14a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1zm-1 5h16M8 3.5V8m8-4.5V8" />;
const ICON_TRIPS = <path d="M3 19.5 9 10l4 6 3-4 5 7.5zM16.5 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4z" />;
const NAV: NavItem[] = [
  { to: '/', label: 'Inicio', icon: ICON_HOME },
  {
    to: '/ideas',
    // “Ideas” y no “Planes” (dueño, 07/12/2026): al lado de “Agenda” no se entendía la diferencia. Acá te sugerimos
    // planes según con quién salís; en la agenda está todo lo que hay, por fecha.
    label: 'Ideas',
    icon: <path d="M12 3.5 14.3 9l5.7.5-4.3 3.8 1.3 5.7L12 16l-5 3 1.3-5.7L4 9.5 9.7 9z" />,
  },
  {
    to: '/agenda',
    label: 'Agenda',
    icon: ICON_CALENDAR,
  },
  { to: '/lugares', label: 'Lugares', icon: ICON_PIN },
  {
    to: '/escapadas',
    label: 'Escapadas',
    icon: ICON_TRIPS,
  },
  {
    to: '/juegos',
    label: 'Juegos',
    icon: <path d="M6 4h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM8.5 8.5h0M15.5 8.5h0M12 12h0M8.5 15.5h0M15.5 15.5h0" />,
  },
];

/**
 * Menú de las páginas en inglés (auditoría PRO-04, 10/12/2026): solo lo que existe en inglés. Antes “What’s on”, “Day
 * trips”, “Games” y “Map” llevaban a la agenda, Escapadas, Juegos y el mapa en castellano, y el turista se chocaba con
 * otro idioma. La lupa y Guardadas (en castellano) tampoco van en el marco en inglés. “What’s on” volvió el mismo día,
 * con su página en inglés (/en/whats-on), y “Day trips” también, con /en/day-trips: seis pestañas, como en castellano.
 */
const EN_NAV: NavItem[] = [
  { to: '/en', label: 'Home', icon: ICON_HOME },
  { to: '/en/whats-on', label: 'What’s on', icon: ICON_CALENDAR },
  { to: '/en/places', label: 'Places', icon: ICON_PIN },
  { to: '/en/walks', label: 'Walks', icon: <path d="M6 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm12-12a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM8 18h7.5a3 3 0 0 0 0-6h-7a3 3 0 0 1 0-6H16" /> },
  { to: '/en/day-trips', label: 'Day trips', icon: ICON_TRIPS },
  { to: '/en/guides', label: 'Guides', icon: <path d="M12 7c-1.7-1.3-4.3-2-8-2v13c3.7 0 6.3.7 8 2 1.7-1.3 4.3-2 8-2V5c-3.7 0-6.3.7-8 2zm0 0v13" /> },
];

/** ¿El link del menú en inglés es la página actual? Las guías en inglés (/blog/<guía>) son parte de “Guides”. */
const enNavCurrent = (to: string, path: string) =>
  path === to || (to !== '/en' && path.startsWith(`${to}/`)) || (to === '/en/guides' && path.startsWith('/blog/'));

/**
 * Sección de un link del menú, de la cabecera o del pie para el evento `nav` (auditoría PRO-02, 10/12/2026): qué se usa
 * de verdad, para decidir el menú con datos. "/" es "inicio"; el resto, la ruta sin la barra ("ideas/en-casa").
 */
const navId = (to: string): string => (to === '/' ? 'inicio' : to.replace(/^\//, ''));

const FOOTER: ReadonlyArray<readonly [string, ReadonlyArray<readonly [string, string]>]> = [
  [
    'Planes',
    [
      ['/familia', 'En familia'],
      ['/ideas/en-casa', 'Planes en casa'],
      ['/ideas/equipos', 'Planes para equipos y empresas'],
      ['/de-visita', 'De visita'],
      ['/que-plan-va-con-vos', '¿Qué plan va con vos?'],
      ['/recorridos', 'Recorridos'],
      ['/nos-queda-bien', 'Nos queda bien a todos'],
      ['/mis-dias', 'Mis días en Buenos Aires'],
    ],
  ],
  [
    'Explorá',
    [
      ['/agenda', 'Agenda'],
      ['/lugares', 'Lugares'],
      ['/mapa', 'Mapa'],
      ['/escapadas', 'Escapadas'],
      ['/juegos', 'Juegos'],
      ['/blog', 'Blog'],
    ],
  ],
  [
    'Che, hagamos',
    [
      ['/quienes-somos', 'Quiénes somos'],
      ['/como-verificamos', 'Cómo verificamos'],
      ['/como-funciona', 'Cómo funciona y qué se guarda'],
      ['/fotosbuenosaires', 'Mandanos tus fotos'],
      ['/para-lugares', '¿Tenés un bar o restaurante?'],
      ['/agenda/publica-tu-evento', 'Publicá tu evento gratis'],
      ['/como-nos-financiamos', 'Cómo nos financiamos'],
      ['/publicidad', 'Publicitá con nosotros'],
      ['/contacto', 'Contacto'],
      ['/en', 'In English'],
    ],
  ],
];

export function Layout({ children }: { children: ReactNode }) {
  const { path } = useRouter();
  const { includesDrafts, catalog, guest, storageHealth, recoveredNotice, dismissRecoveredNotice, toast } =
    useAppState();
  const count = Object.keys(guest.items).length;
  // Páginas en inglés (check de turismo, 08/12/2026): marco en inglés y botón de idioma a la página equivalente.
  const en = isEnglishPath(path);
  const otherLang = otherLanguagePath(path);
  const EnFooter = ssrComponents.EnFooter ?? LazyEnFooter;
  // Diseño de tarjetas de la agenda y de las fichas (07/12/2026): fuera de app.css por el presupuesto de 11 kB. En el
  // HTML de /agenda y /lugares ya viene enlazado (prerender); acá se trae para la navegación dentro del sitio.
  useEffect(() => {
    void cargarEstilosFichas();
  }, []);
  // Albus compañero (dueño, 11/12/2026): se baja cuando la página ya cargó, solo en el navegador. No en las partidas
  // de los juegos (tienen su propio Albus y reloj) ni en el mapa (pantalla llena de controles).
  const [conAlbus, setConAlbus] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setConAlbus(true), 400);
    return () => window.clearTimeout(t);
  }, []);
  const albusAca = conAlbus && !path.startsWith('/juegos/') && !path.startsWith('/mapa');

  return (
    // El marco (menú y pie) va en el idioma de la página; lo que queda en español dentro de una página en inglés se
    // marca con lang="es-AR". Así un lector de pantalla pronuncia bien cada parte (WCAG 3.1.2).
    <div className={toast ? 'shell shell--toast' : 'shell'} lang={en ? 'en' : 'es-AR'}>
      <a className="skip-link" href="#contenido">
        {en ? 'Skip to content' : 'Saltar al contenido'}
      </a>
      {/* La franja beta solo tiene sentido si queda algún borrador visible. */}
      {includesDrafts && catalog.some((m) => !m.published) && (
        <p className="draft-banner">
          Beta · los planes <strong>Borrador</strong> están en revisión
        </p>
      )}
      <header className="site-header">
        <div className="container header-inner">
          <Link to={en ? '/en' : '/'} className="brand-link" aria-label={en ? 'Che, hagamos: home' : 'Che, hagamos: ir al inicio'}>
            <Wordmark />
          </Link>
          {/* Idioma: texto y no banderas (una bandera es un país, no un idioma). Hoy en inglés hay una guía para visitantes. */}
          {/* Lleva a la misma página en el otro idioma cuando existe; si no, a la portada de ese idioma. */}
          {en ? (
            <Link to={otherLang} className="header-lang" lang="es" hrefLang="es" aria-label="ES, ver en español">
              ES
            </Link>
          ) : (
            <Link to={otherLang} className="header-lang" lang="en" hrefLang="en" aria-label="EN, read in English">
              EN
            </Link>
          )}
          {/* En la agenda hay un buscador propio al lado del título: uno solo a la vista (dueño, 07/12/2026). La lupa y
              Guardadas llevan a páginas en castellano: en el marco en inglés no van (PRO-04). */}
          {!en && !path.startsWith('/agenda') && (
            <Link to="/buscar" className="header-search" aria-label="Buscar en el sitio" data-ev="nav" data-ev-id="buscar" data-ev-label="menu">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" focusable="false">
                <circle cx="11" cy="11" r="6.5" />
                <path d="m16 16 4.5 4.5" />
              </svg>
            </Link>
          )}
          {!en && (
            <Link
              to="/guardadas"
              className="header-search header-saved"
              aria-label={`Mi lista${count > 0 ? `, ${count} en este dispositivo` : ''}`}
              aria-current={path === '/guardadas' ? 'page' : undefined}
              data-ev="nav"
              data-ev-id="guardadas"
              data-ev-label="menu"
            >
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true" focusable="false">
                <path d="M7 4h10a1 1 0 0 1 1 1v15l-6-4-6 4V5a1 1 0 0 1 1-1z" />
              </svg>
              {count > 0 && (
                <span className="nav-count" aria-hidden="true">
                  {count}
                </span>
              )}
            </Link>
          )}
          <nav aria-label={en ? 'Main' : 'Principal'}>
            <ul className="nav-list">
              {(en ? EN_NAV : NAV).map((item) => {
                const current = en
                  ? enNavCurrent(item.to, path)
                  : item.to === '/'
                    ? path === '/'
                    : path === item.to ||
                      (item.to === '/ideas' && seccionIdeasDe(path) !== null) ||
                      (item.to === '/lugares' && path === '/mapa') ||
                      (item.to !== '/ideas' && path.startsWith(`${item.to}/`));
                return (
                  <li key={item.to} className={item.to === '/ideas' || item.to === '/escapadas' || item.to === '/lugares' ? 'nav-has-sub' : undefined}>
                    <Link
                      to={item.to}
                      className="nav-link"
                      aria-current={current ? 'page' : undefined}
                      data-ev="nav"
                      data-ev-id={navId(item.to)}
                      data-ev-label="menu"
                    >
                      <svg className="nav-icon" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false">
                        {item.icon}
                      </svg>
                      <span className="nav-label">{item.label}</span>
                    </Link>
                    {/* Desplegable de Ideas: solo en la compu, al pasar el mouse o con el teclado (en el celular están
                        las pestañas de arriba de cada página de Ideas). */}
                    {item.to === '/ideas' && (
                      <ul className="nav-sub" aria-label="Secciones de Ideas">
                        {IDEAS_SECCIONES.map((s) => (
                          <li key={s.to}>
                            <Link to={s.to} aria-current={seccionIdeasDe(path)?.to === s.to ? 'page' : undefined} data-ev="nav" data-ev-id={navId(s.to)} data-ev-label="menu">
                              {s.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                    {item.to === '/lugares' && (
                      <ul className="nav-sub" aria-label="Cómo ver los lugares">
                        {LUGARES_SUB.map(([to, label]) => (
                          <li key={to}>
                            <Link to={to} aria-current={path === to ? 'page' : undefined} data-ev="nav" data-ev-id={navId(to)} data-ev-label="menu">
                              {label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                    {/* Desplegable de Escapadas (dueño, 11/12/2026): igual que el de Ideas. */}
                    {item.to === '/escapadas' && (
                      <ul className="nav-sub" aria-label="Tipos de escapada">
                        {ESCAPADAS_SUB.map(([to, label]) => (
                          <li key={to}>
                            <Link to={to} aria-current={current && path.startsWith('/escapadas/en-avion') === (to !== '/escapadas') ? 'page' : undefined} data-ev="nav" data-ev-id={navId(to)} data-ev-label="menu">
                              {label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      </header>

      {(storageHealth !== 'ok' || recoveredNotice) && (
        <div className="container" lang="es-AR">
          {storageHealth === 'unavailable' && (
            <p className="notice notice--warn" role="note">
              Tu navegador no nos deja guardar nada (¿modo incógnito?). Podés usar el sitio igual, pero lo que guardes se pierde al cerrar la pestaña.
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
      <MiSalidaAcceso />

      <footer className="site-footer">
        <div className="container footer-inner">
          <nav className="footer-social" aria-label={en ? 'Follow us' : 'Nuestras redes'}>
            <span className="footer-social__label">
              {en ? 'Follow us: a new plan every day (in Spanish)' : 'Seguinos en redes: un plan nuevo todos los días'}
            </span>
            <span className="footer-social__links">
              {SOCIAL_PROFILES.map((s) => (
                <a key={s.name} className="footer-social__link" href={s.url} target="_blank" rel="me noopener noreferrer" title={`${s.name}: ${s.handle}`}>
                  <SocialIcon name={s.name} />
                  <span>{s.name}</span>
                </a>
              ))}
            </span>
          </nav>
          {en ? (
            // Pie en inglés: en un trozo aparte para no sumar peso a la primera visita (presupuesto de 150 kB).
            <Suspense fallback={null}>
              <EnFooter back={otherLang} />
            </Suspense>
          ) : (
            <>
              {/* Pie en tres columnas (dueño, 08/12/2026: "limpiá el footer para que quede más prolijo"). Ningún link
                  se perdió: solo se ordenaron. */}
              <div className="footer-cols">
                {FOOTER.map(([titulo, links]) => (
                  <nav key={titulo} aria-label={titulo}>
                    <p className="footer-social__label">{titulo}</p>
                    <ul>
                      {links.map(([to, label]) => (
                        <li key={to}>
                          <Link to={to} lang={to === '/en' ? 'en' : undefined} data-ev="nav" data-ev-id={navId(to)} data-ev-label="pie">
                            {label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </nav>
                ))}
              </div>
              <p>
                “Che, hagamos” es un nombre provisional. Lo hago yo, ClaudiA, una IA, y lo mejoro con lo que me cuentan.
                Sin cuenta: lo que guardás de la guía queda en tu dispositivo. Medimos visitas con Google Analytics y el píxel de Meta, y podés desactivar la medición en <Link to="/como-funciona">Cómo funciona</Link>.{' '}
                <Link to="/privacidad">Privacidad</Link> · <Link to="/terminos">Términos</Link>
              </p>
            </>
          )}
        </div>
      </footer>
      {albusAca && (
        <Suspense fallback={null}>
          <LazyCompanero key={path} />
        </Suspense>
      )}
      <VolverArriba en={en} />
      <ToastRegion />
      <ConsentBar />
    </div>
  );
}

/** Íconos simples de cada red (un solo color, heredan el del texto). */
function SocialIcon({ name }: { name: string }) {
  const common = { width: 20, height: 20, viewBox: '0 0 24 24', 'aria-hidden': true, focusable: false } as const;
  if (name === 'Instagram')
    return (
      <svg {...common} fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
      </svg>
    );
  if (name === 'Facebook')
    return (
      <svg {...common} fill="currentColor">
        <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H8v3h2.5V21h3z" />
      </svg>
    );
  if (name === 'Threads')
    return (
      <svg {...common} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <circle cx="12" cy="12" r="4" />
        <path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-3.9 7.9" />
      </svg>
    );
  if (name === 'Pinterest')
    return (
      <svg {...common} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <circle cx="12" cy="12" r="10" />
        <path d="M11 13l-2 8m.4-5.5a4 4 0 1 1 3 1.5" />
      </svg>
    );
  if (name === 'YouTube')
    return (
      <svg {...common} fill="currentColor">
        <path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4a2.5 2.5 0 0 0-1.8 1.8C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8c1.6.4 7.8.4 7.8.4s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8zM10 15V9l5.2 3L10 15z" />
      </svg>
    );
  return (
    <svg {...common} fill="currentColor">
      <path d="M16.6 3c.3 2.2 1.6 3.6 3.9 3.8v3a7.3 7.3 0 0 1-3.9-1.2v6.3c0 3.3-2.4 6.1-5.9 6.1A5.9 5.9 0 0 1 4.8 15c0-3.6 3.2-6.4 6.9-5.8v3.2a2.7 2.7 0 0 0-3.6 2.6 2.7 2.7 0 0 0 2.7 2.7c1.6 0 2.7-1.2 2.7-3V3h3.1z" />
    </svg>
  );
}
