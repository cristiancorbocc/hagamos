import { ExploreTiles } from '../components/ExploreTiles';
import { CuentaRegresiva } from '../components/CuentaRegresiva';
import { InstallApp } from '../components/InstallApp';
import { HomeWeather } from './HomeWeather';
import { VolverASalida } from '../components/VolverASalida';
import { Albus } from '../components/Albus';
import { HomeDestacados, destacadosDeHoy } from './HomeDestacados';
import { lazy, Suspense } from 'react';
import { ssrComponents } from '../ssrComponents';
import { PHOTO_CREDITS_HREF, eventPhoto } from '../photos/eventPhoto';
import { PlanThumb } from '../components/PlanThumb';
import { ReservarFotos } from '../components/PhotoScope';
import { placeImage } from '../places/paths';
import { CLIMA_PICKS } from '../weather/clima';
import { PageHeading } from '../components/PageHeading';
import { AUDIENCE_HINT, AUDIENCE_LABEL } from '../domain/labels';
import { AGENDA_EVENTS, agendaPath, displayTitle, filterEvents, formatDates, highlights, textoCierre, ultimosDias } from '../events/agenda';
import { ESCAPADAS_COUNT, PLACES_COUNT } from '../places/count';
import { addDays, todayInBuenosAires } from '../events/importer';
import { MONTHS, monthPath } from '../events/month';
import { fechaChip, fechasCercanas } from '../events/fechas';
import { WHO_SLUG, salidaConPath } from '../events/salidaUrl';
import type { Audience } from '../domain/types';
import { EspacioPublicitario } from '../monetizacion/Anuncio';
import { Link } from '../router';
import { useAppState } from '../state/AppState';

const CLIMA_DE_LA_PORTADA = Object.values(CLIMA_PICKS).flatMap((c) => c.places.map((p) => placeImage(p)));
const AUDIENCES: Audience[] = ['couple', 'friends', 'group', 'family'];

/**
 * Accesos compactos de la portada (sin fotos). Íconos de trazo, como los de "¿Con quién salís?". Seis: dos filas
 * parejas de a tres en la compu y tres de a dos en el celular. "¿Qué plan va con vos?" y "Elegí por mí" viven en Armá tu salida.
 */
const MAS_FORMAS: ReadonlyArray<{ id: string; to: string; titulo: string; hint: string; icon: string }> = [
  // Armá tu salida tiene su propia sección arriba desde el 18/12/2026: acá, los planes gratis.
  { id: 'gratis', to: '/agenda/gratis', titulo: 'Planes gratis', hint: 'Sin gastar', icon: 'M3 12V4h8l10 10-8 8zM7.5 7.5h.01' },
  { id: 'familia', to: '/familia', titulo: 'Con chicos', hint: 'Planes por edad', icon: 'M8 7a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM17 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM3 21v-4a5 5 0 0 1 10 0v4M13.5 21v-3a3.5 3.5 0 0 1 7 0v3' },
  { id: 'en-casa', to: '/ideas/en-casa', titulo: 'Planes caseros', hint: 'Para no salir', icon: 'M4 11.5 12 5l8 6.5V20a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z' },
  { id: 'equipos', to: '/ideas/equipos', titulo: 'Planes empresariales', hint: 'Team building', icon: 'M4 8h16v11H4zM9 8V5h6v3M4 13h16' },
  { id: 'lugares', to: '/lugares', titulo: 'Lugares', hint: 'Barrio por barrio', icon: 'M3 21h18M4 10h16M12 3l8 5H4zM6 10v9M10 10v9M14 10v9M18 10v9' },
  { id: 'visita', to: '/de-visita', titulo: 'De visita', hint: 'Si no conocés', icon: 'M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z' },
];

/** Un trazo por público (24×24), con la misma línea que los íconos de categoría. */
const AUDIENCE_ICON: Record<Audience, string> = {
  couple: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z',
  friends: 'M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2.5 20a5.5 5.5 0 0 1 11 0M10.5 20a5.5 5.5 0 0 1 11 0',
  group: 'M12 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM5 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM19 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM6.5 20a5.5 5.5 0 0 1 11 0M1 20a4 4 0 0 1 5-3.9M23 20a4 4 0 0 0-5-3.9',
  family: 'M9 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM17 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM3.5 21a5.5 5.5 0 0 1 11 0M13.5 21a3.5 3.5 0 0 1 7 0',
};

// Últimas guías del blog: se bajan aparte, sin sumar peso a la primera visita.
const LazyGuides = lazy(() => import('./HomeGuides').then((m) => ({ default: m.HomeGuides })));
// Fechas que vienen (SEO-01, 09/12/2026): Nochebuena, Navidad, el 31, Año Nuevo y Reyes enlazadas desde la portada.
const LazyFechas = lazy(() => import('../components/FechasQueVienen').then((m) => ({ default: m.FechasQueVienen })));

export function HomePage() {
  const { guest } = useAppState();
  const savedCount = Object.keys(guest.items).length;
  const today = todayInBuenosAires(new Date());
  // Los 3 de hoy (dueño, 18/12/2026) van primero; "Esta semana" no los repite.
  const destacados = destacadosDeHoy(today);
  const yaEstan = new Set(destacados.map((d) => d.event.id));
  const cityPicks = highlights(AGENDA_EVENTS.filter((e) => !yaEstan.has(e.id)), today);
  const ultimos = ultimosDias(AGENDA_EVENTS, today, 3, new Set([...yaEstan, ...cityPicks.map((e) => e.id)]));
  // Contador (dueño, 03/12/2026: "mostrar números siempre es indicio de confianza"): todo real, contado de lo publicado.
  // La próxima fecha especial (feriado, Navidad…) si toca en las próximas dos semanas.
  const fecha = fechasCercanas(today, 14)[0];
  const nToday = filterEvents(AGENDA_EVENTS, 'today', today).length;
  const nChicos = filterEvents(AGENDA_EVENTS, 'weekend', today).filter((e) => e.category === 'Infantil').length;
  const nWeek = filterEvents(AGENDA_EVENTS, 'week', today).length;
  // Agenda vigente + lugares + escapadas: todo lo que está en la guía (piso de 1000, dueño 14/12/2026).
  const nAll = filterEvents(AGENDA_EVENTS, 'all', today).length + PLACES_COUNT + ESCAPADAS_COUNT;
  const stats = [
    { n: nToday, label: nToday === 1 ? 'actividad hoy' : 'actividades hoy', to: '/agenda?cuando=hoy', ev: 'hoy' },
    { n: nWeek, label: 'esta semana', to: '/agenda?cuando=semana', ev: 'semana' },
    { n: nAll, label: 'en la guía', to: '/mapa', ev: 'total' },
  ];

  const Guides = ssrComponents.Guides ?? LazyGuides;
  const Fechas = ssrComponents.Fechas ?? LazyFechas;
  return (
    <div className="home">
      {/* Los lugares del clima van más abajo y con foto fija: ningún plan de arriba usa la misma. */}
      <ReservarFotos fotos={CLIMA_DE_LA_PORTADA} />
      <section className="hero">
        <div className="hero-top">
          <div>
            <PageHeading title="Che, ¿qué hacemos hoy?" className="display" />
            <p className="lead">Decinos cuándo y con quién. Te resolvemos la salida entera, con fuentes que podés chequear y sin registrarte.</p>
            {/* La promesa y su botón (dueño, 26/12/2026). Ocupa el lugar que tenía la cuenta regresiva: los 3 de hoy no bajan. */}
            <Link to="/arma-tu-salida" className="btn btn--primary" data-ev="explore" data-ev-id="salida" data-ev-label="portada_promesa">
              Armá tu salida
            </Link>
            <ul className="hero-stats" aria-label="Números de la guía">
              {stats.map((s) => (
                <li key={s.ev}>
                  <Link to={s.to} className="hero-stat" data-ev="explore" data-ev-id={`contador-${s.ev}`} data-ev-label="portada">
                    <strong>{s.n.toLocaleString('es-AR')}</strong> {s.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          {/* Imagen de marca: un chat de grupo (scripts/hero-image.mjs). En el celular, una franja más baja. */}
          <picture className="hero-art">
            {/* En el celular no se muestra ni se baja (dueño, 07/12/2026: empujaba los planes una pantalla más abajo). */}
            <source media="(max-width: 767px)" srcSet="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==" width={1} height={1} />
            <source media="(min-width: 768px)" srcSet="/marca/hero-ancho.webp" width={1120} height={700} />
            <img
              src="/marca/hero-franja.webp"
              width={1000}
              height={500}
              alt="Chat de amigos: «Che, ¿salimos?», dos propuestas con fotos de Buenos Aires y la respuesta «¡Dale! Voy»."
              fetchPriority="high"
              decoding="async"
            />
          </picture>
        </div>

        <VolverASalida />
        {savedCount > 0 && (
          <p className="hero-saved">
            <Link to="/guardadas">
              Tu lista: {savedCount} {savedCount === 1 ? 'plan' : 'planes'}
            </Link>
          </p>
        )}
      </section>

      <HomeDestacados today={today} lista={destacados} />
      <CuentaRegresiva />

      {/* Con chicos (24/12/2026): estaba recién en la quinta pantalla del celular. Va debajo de los 3 de hoy, sin
          empujarlos, y dice cuántas actividades para chicos hay este finde. */}
      <Link to="/familia" className="who-option home-chicos" data-ev="explore" data-ev-id="familia" data-ev-label="portada_arriba">
        <span className="who-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" focusable="false">
            <path d={AUDIENCE_ICON.family} />
          </svg>
        </span>
        <span className="who-text">
          <span className="who-title">¿Salís con chicos?</span>
          <span className="who-hint">{nChicos > 1 ? `Este finde hay ${nChicos} actividades` : 'Actividades y planes por edad'}</span>
        </span>
      </Link>

      {/* Armá tu salida (dueño, 18/12/2026: "no tiene visibilidad"): con nombre propio, debajo de los 3 de hoy. Primero
          la inspiración (tres planes); si ninguno convence, la salida entera a medida. */}
      <section className="home-salida" aria-labelledby="home-salida-title">
        <div className="home-salida__head">
          <Albus pose="senala" size={72} className="home-salida__albus" />
          <div>
            <h2 id="home-salida-title" className="section-title">
              <Link to="/arma-tu-salida" data-ev="explore" data-ev-id="salida" data-ev-label="portada_titulo">
                Armá tu salida
              </Link>
            </h2>
            <p className="home-salida__sub">Algo antes, el plan y dónde comer después, todo a pie. Lista para mandar al grupo.</p>
          </div>
        </div>
        <div className="who" role="group" aria-labelledby="who-label">
          <p id="who-label" className="who-label">
            ¿Con quién salís?
          </p>
          {/* Un toque: con quién salen → Armá tu salida con ese público: planes reales de hoy, con agenda y lugares
              (auditoría PRO-01, 10/12/2026). Antes llevaba a Ideas: ideas genéricas, 2 de cada 3 para hacer en casa. */}
          <div className="who-options">
            {AUDIENCES.map((a) => (
              <Link key={a} to={salidaConPath(a)} className="who-option" data-ev="explore" data-ev-id={`salida-${WHO_SLUG[a]}`} data-ev-label="portada">
                <span className="who-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" focusable="false">
                    <path d={AUDIENCE_ICON[a]} />
                  </svg>
                </span>
                <span className="who-text">
                  <span className="who-title">{AUDIENCE_LABEL[a]}</span>
                  <span className="who-hint">{AUDIENCE_HINT[a]}</span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* "Planes a menos de 2 km" vive en el Mapa desde el 15/12/2026 (dueño: "donde hace más sentido"). */}

      {/* Planes reales lo antes posible (dueño, 07/12/2026: antes aparecían en la cuarta pantalla del celular). */}
      {cityPicks.length > 0 && (
        <section className="home-city" aria-labelledby="city-title">
          <div className="section-head">
            <h2 id="city-title" className="section-title">
              Esta semana en la ciudad
            </h2>
            <Link to="/agenda" className="section-link">
              Ver todo<span className="visually-hidden"> en la agenda</span>
            </Link>
          </div>
          <nav className="when-links chip-row" aria-label="¿Cuándo querés salir?">
            <Link to="/agenda/hoy" className="btn btn--chip">
              Hoy
            </Link>
            {/* Hoy a la noche (07/12/2026): la agenda de hoy con el filtro “De noche” ya puesto. */}
            <Link to="/agenda?cuando=hoy&momento=noche" className="btn btn--chip">
              Hoy a la noche
            </Link>
            <Link to={`/agenda?fecha=${addDays(today, 1)}`} className="btn btn--chip">
              Mañana
            </Link>
            <Link to="/agenda/este-finde" className="btn btn--chip">
              Este finde
            </Link>
            {fecha && (
              <Link to={`/agenda/${fecha.fecha.slug}`} className="btn btn--chip">
                {fechaChip(fecha.fecha)}
              </Link>
            )}
            <Link to="/agenda/gratis" className="btn btn--chip">
              Gratis
            </Link>
            <Link to={monthPath(today.slice(0, 7))} className="btn btn--chip">
              {MONTHS[Number(today.slice(5, 7)) - 1]!.replace(/^./, (c) => c.toUpperCase())}
            </Link>
            <Link to="/agenda?cuando=todo" className="btn btn--chip">
              Elegir fecha
            </Link>
          </nav>
          <ul className="city-list">
            {cityPicks.map((e) => (
              <li key={e.id}>
                <Link to={agendaPath(e.id)} className="city-item">
                  <PlanThumb id={e.id} clave={e.category} own={eventPhoto(e, AGENDA_EVENTS)} />
                  <span className="city-when">{formatDates(e, today)}</span>
                  <span className="city-title">{displayTitle(e.title)}</span>
                  <span className="city-where">
                    {e.category}
                    {e.venue ? ` · ${e.venue}` : ''}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Últimos días (07/12/2026): desde el 26/12/2026, solo cierres que la fuente confirma, y con su título también en
          el celular (antes seguía a "Esta semana" sin decir qué era). */}
      {ultimos.length > 0 && (
        <section className="home-city home-ultimos" aria-labelledby="ultimos-title">
          <h2 id="ultimos-title" className="section-title">
            Últimos días
          </h2>
          <p className="destacados-sub">Cierran en las próximas dos semanas, según la fuente.</p>
          <ul className="city-list">
            {ultimos.map((e) => (
              <li key={e.id}>
                <Link to={agendaPath(e.id)} className="city-item" data-ev="select_content" data-ev-type="event" data-ev-id={e.id} data-ev-label="ultimos_dias">
                  <PlanThumb id={e.id} clave={e.category} own={eventPhoto(e, AGENDA_EVENTS)} />
                  <span className="city-when">{textoCierre(e, today)}</span>
                  <span className="city-title">{displayTitle(e.title)}</span>
                  <span className="city-where">
                    {e.category}
                    {e.venue ? ` · ${e.venue}` : ''}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <EspacioPublicitario espacio="home-medio" seccion="home" />

      <Suspense fallback={null}>
        <Fechas today={today} donde="portada" />
      </Suspense>

      <HomeWeather />

      {/* Una sola sección para explorar (UX-16, 22/12/2026): las baldosas y, abajo, los accesos compactos con ícono
          (dueño, 07/12/2026) que antes eran otra sección, "Más formas de buscar". */}
      <ExploreTiles today={today} where="portada">
        <div className="who-options mas-formas">
          {MAS_FORMAS.map((f) => (
            <Link key={f.to} to={f.to} className="who-option" data-ev="explore" data-ev-id={f.id} data-ev-label="portada">
              <span className="who-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" focusable="false">
                  <path d={f.icon} />
                </svg>
              </span>
              <span className="who-text">
                <span className="who-title">{f.titulo}</span>
                <span className="who-hint">{f.hint}</span>
              </span>
            </Link>
          ))}
        </div>
      </ExploreTiles>
      <p className="photo-note">
        <a href={PHOTO_CREDITS_HREF}>Créditos de las fotos</a>
      </p>

      <Suspense fallback={null}>
        <Guides />
      </Suspense>

      {/* “Cómo funciona” salió de la portada (07/12/2026: solo lo que suma); vive en el pie y en /como-funciona. */}
      <InstallApp />
    </div>
  );
}
