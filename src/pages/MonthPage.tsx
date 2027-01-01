import { ElegidosMes } from '../components/ElegidosMes';
import { PageHeading } from '../components/PageHeading';
import { AGENDA_EVENTS, agendaPath, displayTitle, filterEvents, formatDates, vigente } from '../events/agenda';
import { CATEGORY_INFO, categoryPath, groupByCategory } from '../events/categories';
import { todayInBuenosAires, type AgendaEvent } from '../events/importer';
import { FECHAS, fechasCercanas, findesListados } from '../events/fechas';
import { masAdelante, monthEvents, monthName, monthPath, monthsFor, monthSummary } from '../events/month';
import { eventPhoto } from '../photos/eventPhoto';
import { PlanThumb } from '../components/PlanThumb';
import { Link } from '../router';
import { NotFoundPage } from './NotFoundPage';

/** Cuántas actividades por tipo antes de mandar a la agenda completa. */
const PER_CATEGORY = 4;

function EventLink({ e, today }: { e: AgendaEvent; today: string }) {
  return (
    <Link to={agendaPath(e.id)} className="city-item">
      <PlanThumb id={e.id} clave={e.category} own={eventPhoto(e, AGENDA_EVENTS)} />
      <span className="city-when">{formatDates(e, today)}</span>
      <span className="city-title">{displayTitle(e.title)}</span>
      <span className="city-where">
        {e.category}
        {e.venue ? ` · ${e.venue}` : ''}
        {e.free === true ? ' · Gratis' : ''}
      </span>
    </Link>
  );
}

/** /agenda/diciembre-2026: qué hacer en el mes, con la agenda verificada (el actual, el siguiente y los que ya tienen planes de sobra). */
export function MonthPage({ ym, events = AGENDA_EVENTS, now }: { ym: string; events?: readonly AgendaEvent[]; now?: Date }) {
  const today = todayInBuenosAires(now ?? new Date());
  const meses = monthsFor(today, events);
  if (!meses.includes(ym)) return <NotFoundPage />;
  const name = monthName(ym);
  const list = monthEvents(events, ym, today);
  const summary = monthSummary(events, ym, today);
  const soon = list.slice(0, 6);
  const free = list.filter((e) => e.free === true).slice(0, 6);
  // Todas las categorías (también "Otros"): cada actividad del mes queda enlazada desde acá, así ninguna página
  // de actividad queda huérfana para los buscadores (scripts/check-seo.mjs lo controla).
  const groups = groupByCategory(list);
  // Las que ya tocaron este mes (el 8 de diciembre) siguen enlazadas: su página indexada, la que más trae, no queda huérfana.
  const fechas = [
    ...fechasCercanas(today).filter((x) => x.date.slice(0, 7) === ym),
    // Los findes de enero, solo los que tienen planes de sobra (los mismos que se indexan).
    ...findesListados(today, (cuando) => filterEvents(events, cuando, today).length).filter((x) => x.date.slice(0, 7) === ym),
    ...FECHAS.filter((f) => !f.finde && f.dates.some((d) => d.slice(0, 7) === ym && d < today) && !fechasCercanas(today).some((x) => x.fecha.slug === f.slug)).map((fecha) => ({ fecha })),
  ];
  // Las del mes que acaba de cerrarse (8 de diciembre, 01/01/2027): su página sigue indexada y el mes ya no tiene ruta;
  // sin este enlace desde el primer mes de la agenda quedaba huérfana (auditoría SEO 01/01/2027).
  const mesAnterior = new Date(Date.UTC(Number(ym.slice(0, 4)), Number(ym.slice(5, 7)) - 2, 1)).toISOString().slice(0, 7);
  const recientes =
    ym === meses[0]
      ? FECHAS.filter((f) => !f.finde && f.dates.some((d) => d.slice(0, 7) === mesAnterior && d < today) && !fechasCercanas(today).some((x) => x.fecha.slug === f.slug))
      : [];
  // Solo lo que tiene ficha (dentro de la ventana de la agenda): un show de mayo anunciado en diciembre no se linkea todavía.
  const adelante = ym === meses.at(-1) ? masAdelante(events, ym).filter((e) => vigente(e, today)) : [];

  return (
    <div className="agenda">
      <PageHeading title={`Qué hacer en ${name} en Buenos Aires`} />
      <p className="lead lead--small">
        {summary?.text ?? `Todavía no hay actividades cargadas para ${name}. La agenda se actualiza todos los días: volvé pronto o mirá lo que hay esta semana.`}
      </p>
      <nav className="when-links" aria-label="Atajos de la agenda">
        <Link to="/agenda/hoy" className="btn btn--chip">
          Hoy
        </Link>
        <Link to="/agenda/este-finde" className="btn btn--chip">
          Este finde
        </Link>
        <Link to="/agenda/gratis" className="btn btn--chip">
          Gratis
        </Link>
        {meses
          .filter((m) => m !== ym)
          .map((m) => (
            <Link key={m} to={monthPath(m)} className="btn btn--chip">
              {monthName(m).replace(/^./, (c) => c.toUpperCase())}
            </Link>
          ))}
      </nav>

      {/* Los elegidos del mes (dueño y UX, 26/12/2026): antes de la lista por fecha, que no ayuda a decidir. */}
      <ElegidosMes ym={ym} events={events} today={today} />

      {soon.length > 0 && (
        <section className="home-city" aria-labelledby="mes-pronto">
          <h2 id="mes-pronto" className="section-title">
            Lo próximo de {name}
          </h2>
          <ul className="city-list">
            {soon.map((e) => (
              <li key={e.id}>
                <EventLink e={e} today={today} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {free.length > 0 && (
        <section className="home-city" aria-labelledby="mes-gratis">
          <div className="section-head">
            <h2 id="mes-gratis" className="section-title">
              Gratis en {name}
            </h2>
            <Link to="/agenda/gratis" className="section-link">
              Ver todo lo gratis
            </Link>
          </div>
          <ul className="city-list city-list--row">
            {free.map((e) => (
              <li key={e.id}>
                <EventLink e={e} today={today} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {groups.map((g) => {
        const id = `mes-${CATEGORY_INFO[g.category]?.slug ?? 'otros'}`;
        return (
          <section key={g.category} className="home-city" aria-labelledby={id}>
            <div className="section-head">
              <h2 id={id} className="section-title">
                {CATEGORY_INFO[g.category]?.label ?? g.category} en {name}
              </h2>
              <Link to={categoryPath(g.category)} className="section-link">
                Ver {g.events.length}
              </Link>
            </div>
            <ul className="city-list city-list--row">
              {g.events.slice(0, PER_CATEGORY).map((e) => (
                <li key={e.id}>
                  <EventLink e={e} today={today} />
                </li>
              ))}
            </ul>
            {g.events.length > PER_CATEGORY && (
              <details className="month-more">
                <summary>
                  Ver {g.events.length - PER_CATEGORY} más de {(CATEGORY_INFO[g.category]?.label ?? g.category).toLowerCase()}
                </summary>
                <ul className="link-list">
                  {g.events.slice(PER_CATEGORY).map((e) => (
                    <li key={e.id}>
                      <Link to={agendaPath(e.id)}>{displayTitle(e.title)}</Link>
                      <span className="link-list-meta"> · {formatDates(e, today)}</span>
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </section>
        );
      })}

      {fechas.length > 0 && (
        <section className="home-city" aria-labelledby="mes-fechas">
          <h2 id="mes-fechas" className="section-title">
            Fechas especiales de {name}
          </h2>
          <ul>
            {fechas.map(({ fecha }) => (
              <li key={fecha.slug}>
                <Link to={`/agenda/${fecha.slug}`}>Qué hacer {fecha.name.startsWith('el ') ? fecha.name : `en ${fecha.name}`} en Buenos Aires</Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {recientes.length > 0 && (
        <section className="home-city" aria-labelledby="mes-recientes">
          <h2 id="mes-recientes" className="section-title">
            Fechas del mes pasado
          </h2>
          <ul>
            {recientes.map((fecha) => (
              <li key={fecha.slug}>
                <Link to={`/agenda/${fecha.slug}`}>Qué hacer {fecha.name.startsWith('el ') ? fecha.name : `en ${fecha.name}`} en Buenos Aires</Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {adelante.length > 0 && (
        <section className="home-city" aria-labelledby="mes-adelante">
          <h2 id="mes-adelante" className="section-title">
            Más adelante
          </h2>
          <ul>
            {adelante.map((e) => (
              <li key={e.id}>
                <Link to={agendaPath(e.id)}>{displayTitle(e.title)}</Link> · {formatDates(e, today)}
                {e.venue ? ` · ${e.venue}` : ''}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="home-city" aria-labelledby="mes-guias">
        <h2 id="mes-guias" className="section-title">
          Para armar el mes
        </h2>
        <ul>
          {ym.endsWith('-12') && (
            <li>
              <Link to="/blog/que-hacer-en-navidad-y-ano-nuevo-en-buenos-aires">Qué hacer en Navidad y Año Nuevo</Link>
            </li>
          )}
          {/^2027-0[123]$/.test(ym) && (
            <li>
              Recitales grandes, antes y después del show: <Link to="/blog/como-ir-a-un-recital-en-river">River</Link> y{' '}
              <Link to="/blog/como-ir-a-un-recital-en-el-movistar-arena">Movistar Arena</Link>
            </li>
          )}
          {/-(12|01|02)$/.test(ym) && (
            <li>
              <Link to="/blog/que-hacer-en-verano-en-buenos-aires">Qué hacer en verano si te quedás en la ciudad</Link>
            </li>
          )}
          {/-(11|12|01|02|03)$/.test(ym) && (
            <li>
              <Link to="/blog/piletas-en-buenos-aires-para-pasar-el-dia">Piletas para pasar el día: Parque Norte y la Ciudad</Link>
            </li>
          )}
          <li>
            <Link to="/blog/que-hacer-un-domingo-en-buenos-aires">Qué hacer un domingo: ferias, parques y planes</Link>
          </li>
          <li>
            <Link to="/blog/que-hacer-gratis-en-buenos-aires">Qué hacer gratis en Buenos Aires</Link>
          </li>
          <li>
            <Link to="/lugares">Lugares para ir cualquier día, barrio por barrio</Link>
          </li>
        </ul>
      </section>

      {summary && (
        <section className="home-city" aria-labelledby="mes-faq">
          <h2 id="mes-faq" className="section-title">
            Preguntas frecuentes
          </h2>
          <dl className="faq">
            {summary.faq.map((f) => (
              <div key={f.q} className="faq-item">
                <dt>{f.q}</dt>
                <dd>{f.a}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
      <p className="agenda-source">
        Actividades verificadas en sus fuentes oficiales. Fechas y horarios pueden cambiar: confirmá en la fuente antes de ir.
      </p>
    </div>
  );
}
