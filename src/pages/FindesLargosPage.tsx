import { Fragment } from 'react';
import { PageHeading } from '../components/PageHeading';
import { AGENDA_EVENTS, filterEvents } from '../events/agenda';
import { todayInBuenosAires, type AgendaEvent } from '../events/importer';
import { FINDES_LARGOS_TITLE, fechasDelFinde, findesLargos, plural, rangoLargo } from '../events/findesLargos';
import { actividadesDelFinde, findesLargosResumen } from '../events/findesLargosResumen';
import { fechaChip, findesEntre } from '../events/fechas';
import { Link } from '../router';

const MAX_VISIBLES = 8;

/** /agenda/findes-largos: los próximos fines de semana largos (calendario oficial de feriados) y qué hay en cada uno. */
export function FindesLargosPage({ events = AGENDA_EVENTS, now }: { events?: readonly AgendaEvent[]; now?: Date }) {
  const today = todayInBuenosAires(now ?? new Date());
  const lista = findesLargos(today).slice(0, MAX_VISIBLES);
  const resumen = findesLargosResumen(events, today);
  return (
    <div className="agenda">
      <p className="detail-back">
        <Link to="/agenda">← Toda la agenda</Link>
      </p>
      <PageHeading title={FINDES_LARGOS_TITLE} />
      {resumen ? <p className="lead agenda-summary">{resumen.text}</p> : <p className="lead">Todavía no hay fines de semana largos cargados en el calendario.</p>}
      <section aria-labelledby="proximos-findes">
        <h2 id="proximos-findes" className="section-title">
          Próximos fines de semana largos
        </h2>
        <ul className="card-list">
          {lista.map((f) => {
            const n = actividadesDelFinde(f, events, today);
            const findes = findesEntre(f.from, f.to, today, (cuando) => filterEvents(events, cuando, today).length);
            const fechas = [...findes.map((x) => x.fecha), ...fechasDelFinde(f, today)];
            return (
              <li key={f.from} className="detail-section">
                <h3>{rangoLargo(f)} de {f.to.slice(0, 4)}</h3>
                <p>
                  {f.dias} días libres seguidos, por {f.feriados.map((x) => x.nombre).join(' y ')}.
                  {f.noLaborable ? ' Incluye un día no laborable: el sector público no trabaja y el privado decide.' : ''}
                  {f.aConfirmar ? ' Fecha calculada con la ley, a confirmar cuando salga el decreto.' : ''}
                </p>
                {n !== null && n > 0 && <p>{plural(n, 'actividad', 'actividades')} en la agenda esos días.</p>}
                {n === null && <p>Todavía está fuera de la agenda (cubre los próximos 90 días): se va completando todos los días.</p>}
                {fechas.length > 0 && (
                  <p>
                    Qué hacer, día por día:{' '}
                    {fechas.map((x, i) => (
                      <Fragment key={x.slug}>
                        {i > 0 && ', '}
                        <Link to={`/agenda/${x.slug}`}>{fechaChip(x)}</Link>
                      </Fragment>
                    ))}
                    .
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      </section>
      <p className="map-cta">
        <Link to="/escapadas" className="btn btn--secondary">
          Escapadas a menos de 4 horas en auto
        </Link>{' '}
        <Link to="/agenda/gratis" className="btn btn--chip">
          Planes gratis
        </Link>
      </p>
      {resumen && (
        <section className="agenda-faq" aria-labelledby="agenda-faq-title">
          <h2 id="agenda-faq-title">Preguntas frecuentes</h2>
          <dl>
            {resumen.faq.map((f) => (
              <Fragment key={f.q}>
                <dt>{f.q}</dt>
                <dd>{f.a}</dd>
              </Fragment>
            ))}
          </dl>
        </section>
      )}
      <p className="agenda-source">Fechas del calendario oficial de feriados nacionales (argentina.gob.ar/feriados). Confirmá el horario de cada actividad en su fuente.</p>
    </div>
  );
}
