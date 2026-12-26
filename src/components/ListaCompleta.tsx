import './PlanesPorHora.css';
import { agendaPath, displayTitle, formatDates, nextDate, sortByNext } from '../events/agenda';
import { groupByCategory, CATEGORY_INFO } from '../events/categories';
import { COSTO_LABEL, costoDe } from '../events/costo';
import type { AgendaEvent } from '../events/importer';
import { MONTHS } from '../events/month';
import { eventTimeLine } from '../events/times';
import { Link } from '../router';

/**
 * La lista entera de una página de la agenda (dueño, 26/12/2026): /agenda/este-finde anunciaba 332 planes y su HTML traía
 * 47, porque cada categoría muestra 4 tarjetas. Acá van todos, en texto y plegados: quien quiere mirar todo no salta de
 * página, y Google y las IAs leen lo mismo que se promete. Sin fotos, para que no pese.
 */
export function ListaCompleta({ events, today, desde, por, titulo }: { events: readonly AgendaEvent[]; today: string; /** Primer día que se mira. */ desde: string; por: 'categoria' | 'mes'; titulo: string }) {
  const orden = sortByNext(events, desde);
  // Si cada categoría ya entró entera en sus 4 tarjetas, la lista repetiría lo mismo.
  if (por === 'categoria' && !groupByCategory(orden).some((g) => g.events.length > 4)) return null;
  const grupos =
    por === 'categoria'
      ? groupByCategory(orden).map((g) => ({ id: CATEGORY_INFO[g.category].slug, nombre: CATEGORY_INFO[g.category].label, lista: g.events }))
      : [...new Set(orden.map((e) => nextDate(e, desde).slice(0, 7)))].map((ym) => ({
          id: ym,
          nombre: `${MONTHS[Number(ym.slice(5)) - 1]} de ${ym.slice(0, 4)}`.replace(/^./, (c) => c.toUpperCase()),
          lista: orden.filter((e) => nextDate(e, desde).startsWith(ym)),
        }));
  return (
    <section className="agenda-section por-hora" aria-labelledby="lista-completa">
      <h2 id="lista-completa" className="section-title">
        {titulo} <span className="section-count">{events.length}</span>
      </h2>
      {grupos.map(({ id, nombre, lista }) => (
        <details key={id}>
          <summary data-ev="explore" data-ev-id={id} data-ev-label="lista-completa">
            {nombre} ({lista.length})
          </summary>
          <ul>
            {lista.map((e) => {
              const hora = eventTimeLine(e, nextDate(e, desde), today);
              return (
                <li key={e.id}>
                  <Link to={agendaPath(e.id)} data-ev="select_content" data-ev-type="event" data-ev-id={e.id} data-ev-label="lista_completa">
                    <span>
                      <strong>{displayTitle(e.title)}</strong>
                      <span className="por-hora-lugar">
                        {[formatDates(e, today), hora, e.venue, e.barrio, COSTO_LABEL[costoDe(e)]].filter(Boolean).join(' · ')}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </details>
      ))}
    </section>
  );
}
