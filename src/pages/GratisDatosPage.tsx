import { Breadcrumbs } from '../components/Breadcrumbs';
import { DataTable } from '../components/DataTable';
import { PageHeading } from '../components/PageHeading';
import { AGENDA_EVENTS, formatDay } from '../events/agenda';
import { fromIso, todayInBuenosAires } from '../events/importer';
import { barrioSlug } from '../events/zones';
import { BARRIO_INTROS } from '../places/details';
import { barrioPath } from '../places/paths';
import { GRATIS_DATOS_PATH, GRATIS_DATOS_TITULO, GRATIS_DIAS, GRATIS_METODO, gratisDatos, gratisResumen } from '../planes/gratisDatos';
import { PLANES_PATH, planFromSlug, planPath, type PlanSet } from '../planes/planes';
import { Link } from '../router';

const FECHA = new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

/** /planes/gratis-por-barrio: datos propios que se cuentan solos en cada publicación. Va en el trozo de /planes. */
export function GratisDatosPage({ all }: { all: readonly PlanSet[] }) {
  const today = todayInBuenosAires();
  const d = gratisDatos(AGENDA_EVENTS, today);
  const conLista = new Set(all.filter((s) => s.intencion === 'gratis').map((s) => barrioSlug(s.barrio)));
  const enlace = (barrio: string) => {
    const slug = barrioSlug(barrio);
    if (conLista.has(slug) && planFromSlug(`${slug}-gratis`)) return <Link to={planPath(barrio, 'gratis')}>{barrio}</Link>;
    return BARRIO_INTROS[barrio] ? <Link to={barrioPath(slug)}>{barrio}</Link> : barrio;
  };
  return (
    <article className="place-detail">
      <Breadcrumbs trail={[['Planes por barrio', PLANES_PATH], [GRATIS_DATOS_TITULO, GRATIS_DATOS_PATH]]} />
      <PageHeading title={GRATIS_DATOS_TITULO} />
      <p className="lead">{gratisResumen(d)}</p>
      <p>
        Contado el {FECHA.format(fromIso(today))}. Se vuelve a contar solo todos los días.
      </p>
      <section className="detail-section" aria-labelledby="gratis-barrios">
        <h2 id="gratis-barrios">En qué barrio hay más para hacer gratis</h2>
        <DataTable
          caption={`Planes gratis por barrio: lugares y actividades de los próximos ${GRATIS_DIAS} días`}
          head={['Barrio', 'Lugares', 'Actividades', 'Total']}
          rows={d.barrios.map((b) => ({ key: b.barrio, cells: [enlace(b.barrio), b.lugares, b.actividades, b.total] }))}
        />
        {d.sinBarrio > 0 && (
          <p>
            {d.sinBarrio === 1 ? 'Hay 1 actividad gratis más' : `Hay ${d.sinBarrio} actividades gratis más`} sin barrio informado por la fuente: no {d.sinBarrio === 1 ? 'entra' : 'entran'} en la tabla.
          </p>
        )}
      </section>
      <section className="detail-section" aria-labelledby="gratis-findes">
        <h2 id="gratis-findes">Cuántas actividades gratis hay cada finde</h2>
        <DataTable
          caption="Actividades gratis de los próximos findes"
          head={['Finde', 'Gratis', 'Todas']}
          rows={d.findes.map((f, i) => ({
            key: f.hasta,
            cells: [
              i === 0 ? <Link to="/agenda/este-finde">Este finde</Link> : `${formatDay(f.desde)} y ${formatDay(f.hasta)}`,
              f.gratis,
              f.todas,
            ],
          }))}
        />
      </section>
      <section className="detail-section" aria-labelledby="gratis-metodo">
        <h2 id="gratis-metodo">Cómo lo contamos</h2>
        <ul>
          {GRATIS_METODO.map((m) => (
            <li key={m}>{m}</li>
          ))}
        </ul>
        <p>
          Podés usar estos números citando a Che, hagamos con el link a esta página. También están en{' '}
          <a href="/api/gratis.json">un archivo de datos (JSON)</a>.
        </p>
      </section>
      <p className="map-cta">
        <Link to="/agenda/gratis" className="btn btn--primary">
          Ver la agenda gratis
        </Link>{' '}
        <Link to={PLANES_PATH} className="btn btn--chip">
          Planes por barrio
        </Link>
      </p>
    </article>
  );
}
