import { Breadcrumbs } from '../components/Breadcrumbs';
import { DataTable } from '../components/DataTable';
import { ElegiPorMi } from '../components/ElegiPorMi';
import { PageHeading } from '../components/PageHeading';
import { PlaceCard } from '../components/PlaceCard';
import { AGENDA_EVENTS, agendaPath, displayTitle, formatDates } from '../events/agenda';
import { todayInBuenosAires } from '../events/importer';
import { barrioSlug } from '../events/zones';
import { BARRIO_INTROS } from '../places/details';
import { barrioPath, placePath } from '../places/paths';
import { INTENCIONES, INTENCION_IDS, PLANES_PATH, planCount, planFaq, planFromSlug, planPath, planSet, planSets, type PlanSet } from '../planes/planes';
import { Link } from '../router';
import { hoyPath, tieneHoy } from '../hoy/paths';
import { GRATIS_DATOS_PATH, GRATIS_DATOS_SLUG } from '../planes/gratisDatos';
import { GratisDatosPage } from './GratisDatosPage';
import { NotFoundPage } from './NotFoundPage';

function Faq({ items }: { items: Array<{ q: string; a: string }> }) {
  return (
    <section className="detail-section" aria-labelledby="faq-planes">
      <h2 id="faq-planes">Preguntas frecuentes</h2>
      <dl className="faq">
        {items.map((i) => (
          <div key={i.q} className="faq-item">
            <dt>{i.q}</dt>
            <dd>{i.a}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function PlanDetail({ set: s, all }: { set: PlanSet; all: PlanSet[] }) {
  const info = INTENCIONES[s.intencion];
  const today = todayInBuenosAires();
  const title = info.title(s.barrio);
  const sameBarrio = all.filter((x) => x.barrio === s.barrio && x.intencion !== s.intencion);
  const sameIntent = all.filter((x) => x.intencion === s.intencion && x.barrio !== s.barrio).slice(0, 12);
  const price = (free: boolean | null | undefined) => (free ? 'Gratis' : 'Ver fuente');
  return (
    <article className="place-detail">
      <Breadcrumbs trail={[['Planes por barrio', PLANES_PATH], [title, planPath(s.barrio, s.intencion)]]} />
      <PageHeading title={title} />
      <p className="lead">{info.lead(s.barrio, s.places.length, s.events.length)}</p>
      {planCount(s) === 0 ? (
        <p>
          Hoy no hay planes de este tipo en {s.barrio}. Mirá <Link to={barrioPath(barrioSlug(s.barrio))}>todo lo que hay en {s.barrio}</Link> o la{' '}
          <Link to="/agenda">agenda completa</Link>.
        </p>
      ) : (
        <DataTable
          caption={`${title}: ${planCount(s)} planes de un vistazo`}
          head={['Plan', 'Tipo', 'Cuándo', 'Precio']}
          rows={[
            ...s.places.map((p) => ({ key: p.id, cells: [<Link to={placePath(p.id)}>{p.name}</Link>, p.kind, 'Cuando quieras', price(p.free)] })),
            ...s.events.map((e) => ({ key: e.id, cells: [<Link to={agendaPath(e.id)}>{displayTitle(e.title)}</Link>, e.category, formatDates(e, today), price(e.free)] })),
          ]}
        />
      )}
      <ElegiPorMi key={`${s.barrio}-${s.intencion}`} barrio={s.barrio} gratis={s.intencion === 'gratis'} lluvia={s.intencion === 'lluvia'} audience={s.intencion === 'con-chicos' ? 'family' : 'any'} />
      {s.places.length > 0 && (
        <section className="detail-section" aria-labelledby="planes-lugares">
          <h2 id="planes-lugares">Lugares para ir en {s.barrio}</h2>
          <ul className="card-list">
            {s.places.map((p, i) => (
              <li key={p.id}>
                <PlaceCard place={p} priority={i === 0} />
              </li>
            ))}
          </ul>
        </section>
      )}
      {s.events.length > 0 && (
        <section className="detail-section" aria-labelledby="planes-agenda">
          <h2 id="planes-agenda">En la agenda de {s.barrio}, los próximos 30 días</h2>
          <ul className="link-list">
            {s.events.map((e) => (
              <li key={e.id}>
                <Link to={agendaPath(e.id)}>{displayTitle(e.title)}</Link>
                <span className="link-list-meta">
                  {' '}
                  · {formatDates(e, today)}
                  {e.venue ? ` · ${e.venue.split(' · ')[0]}` : ''}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
      <p className="agenda-source">
        Armado con los lugares verificados de nuestra guía y la agenda vigente. No publicamos precios ni horarios garantizados: confirmalos en la fuente de cada plan antes de ir.
        {BARRIO_INTROS[s.barrio] && (
          <>
            {' '}
            <Link to={barrioPath(barrioSlug(s.barrio))}>Todo sobre {s.barrio}</Link>.
          </>
        )}
        {tieneHoy(s.barrio) && (
          <>
            {' '}
            <Link to={hoyPath(s.barrio)}>Qué hacer hoy en {s.barrio}</Link>.
          </>
        )}
      </p>
      {sameBarrio.length > 0 && (
        <nav className="barrio-links" aria-labelledby="mas-barrio">
          <h2 id="mas-barrio" className="section-title">
            Más planes en {s.barrio}
          </h2>
          <ul className="chip-row">
            {sameBarrio.map((x) => (
              <li key={x.intencion}>
                <Link to={planPath(x.barrio, x.intencion)} className="btn btn--chip">
                  {INTENCIONES[x.intencion].label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
      {sameIntent.length > 0 && (
        <nav className="barrio-links" aria-labelledby="mas-intencion">
          <h2 id="mas-intencion" className="section-title">
            {info.label} en otros barrios
          </h2>
          <ul className="chip-row">
            {sameIntent.map((x) => (
              <li key={x.barrio}>
                <Link to={planPath(x.barrio, x.intencion)} className="btn btn--chip">
                  {x.barrio}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
      {s.intencion === 'gratis' && (
        <p>
          <Link to={GRATIS_DATOS_PATH} className="btn btn--chip">
            Cuántos planes gratis hay en cada barrio
          </Link>
        </p>
      )}
      <Faq items={planFaq(s)} />
    </article>
  );
}

function PlanesIndex({ all }: { all: PlanSet[] }) {
  const barrios = [...new Set(all.map((s) => s.barrio))];
  return (
    <article className="place-detail">
      <Breadcrumbs trail={[['Planes por barrio', PLANES_PATH]]} />
      <PageHeading title="Planes por barrio en Buenos Aires" />
      <p className="lead">
        Qué hacer gratis, si llueve, con chicos o de noche en {barrios.length} barrios de Buenos Aires, armado con los lugares de nuestra guía y la agenda vigente. Solo
        publicamos la combinación que tiene al menos cuatro planes.
      </p>
      <ElegiPorMi />
      <p>
        <Link to={GRATIS_DATOS_PATH} className="btn btn--chip">
          Cuántos planes gratis hay en cada barrio
        </Link>
      </p>
      <DataTable
        caption="Actividades por barrio y tipo de actividad"
        head={['Barrio', ...INTENCION_IDS.map((i) => INTENCIONES[i].label)]}
        rows={barrios.map((b) => ({
          key: b,
          cells: [
            b,
            ...INTENCION_IDS.map((i) => {
              const s = all.find((x) => x.barrio === b && x.intencion === i);
              return s ? <Link to={planPath(b, i)}>{planCount(s)} planes</Link> : '—';
            }),
          ],
        }))}
      />
    </article>
  );
}

/** /planes y /planes/:barrio-:intención */
export function PlanesPage({ slug }: { slug?: string }) {
  const all = planSets(AGENDA_EVENTS);
  if (!slug) return <PlanesIndex all={all} />;
  if (slug === GRATIS_DATOS_SLUG) return <GratisDatosPage all={all} />;
  const found = planFromSlug(slug);
  if (!found) return <NotFoundPage />;
  return <PlanDetail key={slug} set={planSet(found.barrio, found.intencion, AGENDA_EVENTS)} all={all} />;
}
