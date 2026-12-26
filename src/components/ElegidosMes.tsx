import { Fragment } from 'react';
import './ElegidosFinde.css';
import { agendaPath, displayTitle } from '../events/agenda';
import { elegidosDelMes, soloMes } from '../events/elegidosMes';
import type { AgendaEvent } from '../events/importer';
import { Link } from '../router';

/** Arriba de la página del mes, antes de "Lo próximo". Sin fotos: los mismos planes están más abajo con la suya. */
export function ElegidosMes({ ym, events, today }: { ym: string; events: readonly AgendaEvent[]; today: string }) {
  const grupos = elegidosDelMes(events, ym, today);
  if (grupos.length === 0) return null;
  const mes = soloMes(ym);
  return (
    <section className="agenda-section elegidos" aria-labelledby="elegidos-mes-title">
      <h2 id="elegidos-mes-title" className="section-title">
        Los elegidos de {mes}
      </h2>
      <p className="elegidos__criterio">Los elige Che, hagamos, con su fuente. Nadie paga por estar acá.</p>
      <a href="#mes-pronto" className="elegidos__salida">
        Ver toda la agenda de {mes}
      </a>
      {grupos.map((g) => (
        <Fragment key={g.id}>
          <h3 className="elegidos__para">{g.titulo}</h3>
          <ul>
            {g.planes.map(({ event: e, cuando, motivo }) => {
              const titulo = displayTitle(e.title);
              return (
                <li key={e.id}>
                  <Link to={agendaPath(e.id)} className="elegidos__titulo" data-ev="select_content" data-ev-type="event" data-ev-id={e.id} data-ev-label="elegido_mes">
                    {titulo}
                  </Link>
                  <p className="elegidos__dato">{[cuando, titulo.includes(e.venue) ? '' : e.venue, e.barrio, e.free === true ? 'Gratis' : ''].filter(Boolean).join(' · ')}</p>
                  <p>{motivo}</p>
                </li>
              );
            })}
          </ul>
        </Fragment>
      ))}
    </section>
  );
}
