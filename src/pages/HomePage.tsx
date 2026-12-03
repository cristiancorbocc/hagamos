import { ExploreTiles } from '../components/ExploreTiles';
import { InstallApp } from '../components/InstallApp';
import { HomeWeather } from './HomeWeather';
import { lazy, Suspense } from 'react';
import { ssrComponents } from '../ssrComponents';
import { PHOTO_CREDITS_HREF, eventPhoto, poolSrc } from '../photos/eventPhoto';
import { PageHeading } from '../components/PageHeading';
import { AUDIENCE_HINT, AUDIENCE_LABEL } from '../domain/labels';
import { SURPRISE_PREFERENCES } from '../domain/recommender';
import { AGENDA_EVENTS, agendaPath, displayTitle, formatDates, highlights } from '../events/agenda';
import { addDays, todayInBuenosAires } from '../events/importer';
import { MONTHS, monthPath } from '../events/month';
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
const LazyGuides = lazy(() => import('./HomeGuides').then((m) => ({ default: m.HomeGuides })));

export function HomePage() {
  const { guest, runRecommendation, setPhase } = useAppState();
  const { navigate } = useRouter();
  const savedCount = Object.keys(guest.items).length;
  const today = todayInBuenosAires(new Date());
  const cityPicks = highlights(AGENDA_EVENTS, today);

  // Un toque: con quién salen → ideas al instante (defaults neutros, sin gasto obligatorio).
  const go = (audience: Audience) => {
    runRecommendation({ ...SURPRISE_PREFERENCES, audience });
    navigate('/ideas');
  };

  const Guides = ssrComponents.Guides ?? LazyGuides;
  return (
    <div className="home">
      <section className="hero">
        <div className="hero-top">
          <div>
            <p className="eyebrow">Planes en Buenos Aires</p>
            <PageHeading title="Che, ¿qué hacemos hoy?" className="display" />
            <p className="lead">Decime con quién salís y te tiro tres planes al toque. Sin registrarte, sin vueltas.</p>
          </div>
          {/* Imagen de marca: un chat de grupo (scripts/hero-image.mjs). En el celular, una franja más baja. */}
          <picture className="hero-art">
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

        <p className="hero-more">
          <Link to="/arma-tu-salida" className="btn btn--secondary">
            Armá tu salida completa
          </Link>{' '}
          <Link to="/ideas" onClick={() => setPhase('selector')}>
            Quiero elegir tiempo y presupuesto
          </Link>{' '}
          · <Link to="/que-plan-va-con-vos">¿Qué plan va con vos? Hacé el test</Link>
        </p>
        {savedCount > 0 && (
          <p className="hero-saved">
            <Link to="/guardadas">
              Tu lista: {savedCount} {savedCount === 1 ? 'plan' : 'planes'}
            </Link>
          </p>
        )}
      </section>

      <ExploreTiles today={today} where="portada" />

      <HomeWeather />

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
          <nav className="when-links" aria-label="¿Cuándo querés salir?">
            <Link to="/agenda/hoy" className="btn btn--chip">
              Hoy
            </Link>
            <Link to={`/agenda?fecha=${addDays(today, 1)}`} className="btn btn--chip">
              Mañana
            </Link>
            <Link to="/agenda/este-finde" className="btn btn--chip">
              Este finde
            </Link>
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
                  {eventPhoto(e, AGENDA_EVENTS) && (
                    <img className="city-thumb" src={eventPhoto(e, AGENDA_EVENTS)!.src} alt="" width={160} height={100} loading="lazy" decoding="async" />
                  )}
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
      <p className="photo-note">
        <a href={PHOTO_CREDITS_HREF}>Fotos: Wikimedia Commons</a>
      </p>

      <Suspense fallback={null}>
        <Guides />
      </Suspense>

      <section className="home-how" aria-labelledby="how-title">
        <h2 id="how-title" className="section-title">
          Cómo funciona
        </h2>
        <ol className="how-list">
          <li>
            <strong>Elegí con quién salís.</strong> Si querés, afinás tiempo y presupuesto.
          </li>
          <li>
            <strong>Te tiramos hasta tres planes</strong> con duración y costo a la vista.
          </li>
          <li>
            <strong>Lo mandás al grupo</strong>, lo guardás para después o pedís otros.
          </li>
        </ol>
        <p>
          <Link to="/como-funciona">Más sobre cómo elegimos y qué se guarda</Link>
        </p>
      </section>

      <InstallApp />
    </div>
  );
}
