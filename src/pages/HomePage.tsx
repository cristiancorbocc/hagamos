import { ExploreTiles } from '../components/ExploreTiles';
import { InstallApp } from '../components/InstallApp';
import { HomeWeather } from './HomeWeather';
import { VolverASalida } from '../components/VolverASalida';
import { lazy, Suspense } from 'react';
import { ssrComponents } from '../ssrComponents';
import { PHOTO_CREDITS_HREF, eventPhoto, poolSrc } from '../photos/eventPhoto';
import { PlanThumb } from '../components/PlanThumb';
import { PageHeading } from '../components/PageHeading';
import { AUDIENCE_HINT, AUDIENCE_LABEL } from '../domain/labels';
import { SURPRISE_PREFERENCES } from '../domain/recommender';
import { AGENDA_EVENTS, agendaPath, displayTitle, filterEvents, formatDates, formatDay, highlights, ultimosDias } from '../events/agenda';
import { PLACES_COUNT } from '../places/count';
import { addDays, todayInBuenosAires } from '../events/importer';
import { MONTHS, monthPath } from '../events/month';
import { fechaChip, fechasCercanas } from '../events/fechas';
import type { Audience } from '../domain/types';
import { Link, useRouter } from '../router';
import { useAppState } from '../state/AppState';

const AUDIENCES: Audience[] = ['couple', 'friends', 'group', 'family'];

/** Un trazo por público (24×24), con la misma línea que los íconos de categoría. */
const AUDIENCE_ICON: Record<Audience, string> = {
  couple: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z',
  friends: 'M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2.5 20a5.5 5.5 0 0 1 11 0M10.5 20a5.5 5.5 0 0 1 11 0',
  group: 'M12 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM5 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM19 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM6.5 20a5.5 5.5 0 0 1 11 0M1 20a4 4 0 0 1 5-3.9M23 20a4 4 0 0 0-5-3.9',
  family: 'M9 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM17 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM3.5 21a5.5 5.5 0 0 1 11 0M13.5 21a3.5 3.5 0 0 1 7 0',
};

// Últimas guías del blog: se bajan aparte, sin sumar peso a la primera visita.
// "Elegí por mí": necesita lugares y agenda; se baja aparte para no sumar peso a la primera visita.
const LazyDecisor = lazy(() => import('../components/ElegiPorMi').then((m) => ({ default: m.ElegiPorMi })));
const LazyGuides = lazy(() => import('./HomeGuides').then((m) => ({ default: m.HomeGuides })));

export function HomePage() {
  const { guest, runRecommendation, setPhase } = useAppState();
  const { navigate } = useRouter();
  const savedCount = Object.keys(guest.items).length;
  const today = todayInBuenosAires(new Date());
  const cityPicks = highlights(AGENDA_EVENTS, today);
  const ultimos = ultimosDias(AGENDA_EVENTS, today, 4, new Set(cityPicks.map((e) => e.id)));
  // Contador (dueño, 03/12/2026: "mostrar números siempre es indicio de confianza"): todo real, contado de lo publicado.
  // La próxima fecha especial (feriado, Navidad…) si toca en las próximas dos semanas.
  const fecha = fechasCercanas(today, 14)[0];
  const nToday = filterEvents(AGENDA_EVENTS, 'today', today).length;
  const nWeek = filterEvents(AGENDA_EVENTS, 'week', today).length;
  const nAll = filterEvents(AGENDA_EVENTS, 'all', today).length + PLACES_COUNT;
  const stats = [
    { n: nToday, label: nToday === 1 ? 'plan hoy' : 'planes hoy', to: '/agenda?cuando=hoy', ev: 'hoy' },
    { n: nWeek, label: 'esta semana', to: '/agenda?cuando=semana', ev: 'semana' },
    { n: nAll, label: 'en la guía', to: '/mapa', ev: 'total' },
  ];

  // Un toque: con quién salen → ideas al instante (defaults neutros, sin gasto obligatorio).
  const go = (audience: Audience) => {
    runRecommendation({ ...SURPRISE_PREFERENCES, audience });
    navigate('/ideas');
  };

  const Guides = ssrComponents.Guides ?? LazyGuides;
  const Decisor = ssrComponents.ElegiPorMi ?? LazyDecisor;
  return (
    <div className="home">
      <section className="hero">
        <div className="hero-top">
          <div>
            <p className="eyebrow">Planes en Buenos Aires</p>
            <PageHeading title="Che, ¿qué hacemos hoy?" className="display" />
            <p className="lead">Decime con quién salís y te tiro tres planes al toque. Sin registrarte, sin vueltas.</p>
            <ul className="hero-stats" aria-label="Planes en la guía">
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

        <div className="who" role="group" aria-labelledby="who-label">
          <p id="who-label" className="who-label">
            ¿Con quién salís?
          </p>
          <div className="who-options">
            {AUDIENCES.map((a) => (
              <button key={a} type="button" className="who-option" onClick={() => go(a)}>
                <span className="who-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" focusable="false">
                    <path d={AUDIENCE_ICON[a]} />
                  </svg>
                </span>
                <span className="who-text">
                  <span className="who-title">{AUDIENCE_LABEL[a]}</span>
                  <span className="who-hint">{AUDIENCE_HINT[a]}</span>
                </span>
              </button>
            ))}
          </div>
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

      {/* Últimos días (07/12/2026): lo que termina esta semana, lo que más apura. */}
      {ultimos.length > 0 && (
        <section className="home-city home-ultimos" aria-labelledby="ultimos-title">
          <h2 id="ultimos-title" className="section-title">
            Últimos días
          </h2>
          <ul className="city-list">
            {ultimos.map((e) => (
              <li key={e.id}>
                <Link to={agendaPath(e.id)} className="city-item">
                  <PlanThumb id={e.id} clave={e.category} own={eventPhoto(e, AGENDA_EVENTS)} />
                  <span className="city-when">{e.end === today ? 'Termina hoy' : `Hasta el ${formatDay(e.end)}`}</span>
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

      {/* Más formas de arrancar (dueño, 07/12/2026): debajo de los planes reales y junto a “Elegí por mí”, que ya no
          repite la pregunta de con quién salís (la portada la hace una sola vez, arriba). */}
      <section className="home-more" aria-label="Más formas de elegir">
        {/* Otras formas de arrancar: tarjetas a la vista, no links escondidos (dueño, 03/12/2026). */}
        <ul className="hero-actions" aria-label="Otras formas de armar el plan">
          <li>
            <Link to="/arma-tu-salida" className="hero-action">
              <span className="hero-action__title">Armá tu salida completa</span>
              <span className="hero-action__hint">La salida entera en una zona, según cuándo y con quién</span>
            </Link>
          </li>
          <li>
            <Link to="/ideas" className="hero-action" onClick={() => setPhase('selector')}>
              <span className="hero-action__title">Elegí tiempo y presupuesto</span>
              <span className="hero-action__hint">Cuántas horas tenés y cuánto querés gastar</span>
            </Link>
          </li>
          <li>
            <Link to="/que-plan-va-con-vos" className="hero-action">
              <span className="hero-action__title">¿Qué plan va con vos?</span>
              <span className="hero-action__hint">Cuatro preguntas y un plan a tu medida</span>
            </Link>
          </li>
        </ul>
        <Suspense fallback={null}>
          <Decisor sinPublico />
        </Suspense>
      </section>

      <ExploreTiles today={today} where="portada" />

      <HomeWeather />

      <div className="home-tiles">
        <Link to="/familia" className="family-banner photo-tile">
          <img src={poolSrc('home-familia', '01')} alt="" width={640} height={400} loading="lazy" decoding="async" />
          <span className="photo-tile-text">
            <strong>¿Salís con chicos?</strong>
            <span>Planes en familia separados por edad, desde bebés hasta 6 años o más.</span>
          </span>
        </Link>
        <Link to="/de-visita" className="family-banner visit-banner photo-tile">
          <img src={poolSrc('home-visita', '01')} alt="" width={640} height={400} loading="lazy" decoding="async" />
          <span className="photo-tile-text">
            <strong>¿Estás de visita en Baires?</strong>
            <span>Qué hay hoy, por zona y cómo llegar, para quien no conoce la ciudad.</span>
          </span>
        </Link>
        <Link to="/lugares" className="family-banner visit-banner photo-tile">
          <img src={poolSrc('home-lugares', '01')} alt="" width={640} height={400} loading="lazy" decoding="async" />
          <span className="photo-tile-text">
            <strong>Lugares para ir</strong>
            <span>Museos, parques, ferias y paseos barrio por barrio, y escapadas cerca. También en el mapa.</span>
          </span>
        </Link>
      </div>
      {/* Colecciones de Ideas a la vista (dueño, 07/12/2026: "no los veo en la home"). */}
      <div className="home-tiles home-tiles--dos">
        <Link to="/ideas/en-casa" className="family-banner visit-banner photo-tile" data-ev="explore" data-ev-id="en-casa" data-ev-label="portada">
          <img src={poolSrc('home-casa', '01')} alt="" width={640} height={400} loading="lazy" decoding="async" />
          <span className="photo-tile-text">
            <strong>Planes para hacer en casa</strong>
            <span>Misterios, juegos, catas a ciegas, cocina y planes con chicos, para no salir y pasarla bien igual.</span>
          </span>
        </Link>
        <Link to="/ideas/equipos" className="family-banner visit-banner photo-tile" data-ev="explore" data-ev-id="equipos" data-ev-label="portada">
          <img src={poolSrc('home-equipos', '01')} alt="" width={640} height={400} loading="lazy" decoding="async" />
          <span className="photo-tile-text">
            <strong>Team building con el equipo</strong>
            <span>Competir, moverse, crear o festejar con compañeros de trabajo, en la oficina o afuera.</span>
          </span>
        </Link>
      </div>
      <p className="photo-note">
        <a href={PHOTO_CREDITS_HREF}>Fotos: Wikimedia Commons</a>
      </p>

      <Suspense fallback={null}>
        <Guides />
      </Suspense>

      {/* “Cómo funciona” salió de la portada (07/12/2026: solo lo que suma); vive en el pie y en /como-funciona. */}
      <InstallApp />
    </div>
  );
}
