import { PageHeading } from '../components/PageHeading';
import { LinkCivitatis } from '../components/LinkCivitatis';
import { civitatisActivo } from '../config/afiliados';
import { AGENDA_EVENTS, agendaPath, displayTitle, formatDates, highlights } from '../events/agenda';
import { todayInBuenosAires, type AgendaEvent } from '../events/importer';
import { Link, useRouter } from '../router';
import { FINDES_LARGOS_PATH } from '../events/findesLargos';
import { FindesLargosPage } from './FindesLargosPage';
import { GLOSSARY, VISIT_FAQ, zoneSummaries } from '../visit/visit';

/** “De visita en Buenos Aires”: para quien llega y no conoce la ciudad. */
export function VisitPage({ events = AGENDA_EVENTS, now }: { events?: readonly AgendaEvent[]; now?: Date }) {
  // /agenda/findes-largos comparte este trozo (presupuesto de JS de la primera visita).
  const { path } = useRouter();
  if (path.replace(/\/+$/, '') === FINDES_LARGOS_PATH) return <FindesLargosPage events={events} now={now} />;
  const today = todayInBuenosAires(now ?? new Date());
  const zones = zoneSummaries(events, today);
  const picks = highlights(events, today, 3);

  return (
    <div className="visit">
      <PageHeading title="De visita en Buenos Aires" />
      <p className="blog-meta">
        <Link to="/en" hrefLang="en">
          Esta guía también está en inglés
        </Link>
      </p>
      <p className="lead lead--small">
        Tenés pocos días y no conocés los barrios: acá está lo que hay para hacer, cuándo, dónde queda y cómo llegar. Sin
        registrarte.
      </p>

      <nav className="when-links" aria-label="¿Cuándo querés salir?">
        <Link to="/agenda/hoy" className="btn btn--primary">
          Qué hay hoy
        </Link>
        <Link to="/agenda/este-finde" className="btn btn--chip">
          Este finde
        </Link>
        <Link to="/agenda/gratis" className="btn btn--chip">
          Gratis
        </Link>
        <Link to="/agenda?cuando=todo" className="btn btn--chip">
          Elegir fecha
        </Link>
      </nav>

      {picks.length > 0 && (
        <section className="home-city" aria-labelledby="visit-now">
          <div className="section-head">
            <h2 id="visit-now" className="section-title">
              Para arrancar
            </h2>
            <Link to="/agenda" className="section-link">
              Ver todo<span className="visually-hidden"> en la agenda</span>
            </Link>
          </div>
          <ul className="city-list">
            {picks.map((e) => (
              <li key={e.id}>
                <Link to={agendaPath(e.id)} className="city-item">
                  <span className="city-when">{formatDates(e, today)}</span>
                  <span className="city-title">{displayTitle(e.title)}</span>
                  <span className="city-where">{[e.venue, e.barrio].filter(Boolean).join(' · ')}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {zones.length > 0 && (
        <section className="home-city" aria-labelledby="visit-zones">
          <h2 id="visit-zones" className="section-title">
            La ciudad por zonas
          </h2>
          <p>
            Buenos Aires se ordena por barrios. Los agrupamos en zonas para que elijas cerca de donde parás. ¿Buscás qué conocer?{' '}
            <Link to="/lugares">Lugares para ir, barrio por barrio</Link>. Y una guía de{' '}
            <Link to="/blog/barrios-de-buenos-aires-para-turistas">qué hay en cada barrio</Link>.
          </p>
          <ul className="city-list city-list--pairs">
            {zones.map((z) => (
              <li key={z.zone}>
                <Link to={z.path} className="city-item">
                  <span className="city-when">
                    {z.count} {z.count === 1 ? 'actividad' : 'actividades'}
                  </span>
                  <span className="city-title">{z.zone}</span>
                  <span className="city-where">
                    {z.barrios}.{z.mostly ? ` Sobre todo ${z.mostly}.` : ''}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="home-city" aria-labelledby="visit-move">
        <h2 id="visit-move" className="section-title">
          Para moverte
        </h2>
        <ul className="visit-list">
          <li>
            Cada actividad tiene un botón <strong>Cómo llegar</strong> que abre el mapa con la sala o la dirección.
          </li>
          <li>
            Colectivos, subte y trenes se pagan con la tarjeta <strong>SUBE</strong>. Dónde conseguirla, tarifas y otros medios
            de pago cambian seguido: miralo en{' '}
            <a href="https://www.argentina.gob.ar/sube" target="_blank" rel="noopener noreferrer">
              el sitio oficial de SUBE<span className="visually-hidden"> (se abre en otra pestaña)</span>
            </a>
            .
          </li>
          <li>
            Información oficial para visitantes:{' '}
            <a href="https://turismo.buenosaires.gob.ar/es" target="_blank" rel="noopener noreferrer">
              Turismo de la Ciudad<span className="visually-hidden"> (se abre en otra pestaña)</span>
            </a>
            .
          </li>
          <li>
            Emergencias: <strong>911</strong>. Ambulancias (SAME): <strong>107</strong>.
          </li>
        </ul>
      </section>

      {civitatisActivo() && (
        <section className="home-city" aria-labelledby="visit-tours">
          <h2 id="visit-tours" className="section-title">
            Tours y excursiones
          </h2>
          <LinkCivitatis
            producto="buenos-aires"
            pagina="de-visita"
            intro="Si querés un tour guiado, una excursión de un día o un show de tango con la reserva hecha, Civitatis tiene opciones en Buenos Aires."
          >
            Ver tours y excursiones en Civitatis
          </LinkCivitatis>
        </section>
      )}

      <section className="home-city" aria-labelledby="visit-plans">
        <h2 id="visit-plans" className="section-title">
          Si no querés gastar
        </h2>
        <p>
          Además de la agenda tenemos planes propios que no obligan a gastar: para hacer en pareja, con amigos, en grupo o
          con chicos.
        </p>
        <div className="button-row">
          <Link to="/ideas" className="btn btn--secondary">
            Buscar un plan
          </Link>
          <Link to="/familia" className="btn btn--secondary">
            Con chicos
          </Link>
        </div>
      </section>

      <section className="home-city" aria-labelledby="visit-words">
        <h2 id="visit-words" className="section-title">
          Palabras que vas a escuchar
        </h2>
        <dl className="faq">
          {GLOSSARY.map((g) => (
            <div key={g.term} className="faq-item">
              <dt>{g.term}</dt>
              <dd>{g.meaning}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="home-city" aria-labelledby="visit-faq">
        <h2 id="visit-faq" className="section-title">
          Preguntas frecuentes
        </h2>
        <dl className="faq">
          {VISIT_FAQ.map((f) => (
            <div key={f.question} className="faq-item">
              <dt>{f.question}</dt>
              <dd>{f.answer}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Antes decía que el sitio estaba solo en español (auditoría PRO-04, 10/12/2026): hay una parte en inglés. */}
      <p className="agenda-source">
        ¿Te visita alguien que no habla castellano? Pasale la{' '}
        <Link to="/en" hrefLang="en">
          guía en inglés
        </Link>
        : barrios, lugares, recorridos a pie y guías. Si te sirve en otro idioma, <Link to="/como-funciona">contanos</Link>.
      </p>
    </div>
  );
}
