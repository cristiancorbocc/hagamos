import './ElegidosFinde.css';
import { agendaPath, displayTitle, filterEvents } from '../events/agenda';
import { elegidosDelFinde, type Elegido } from '../events/elegidos';
import type { AgendaEvent } from '../events/importer';
import { WHO_SLUG } from '../events/salidaUrl';
import { esDeTarde } from '../pages/HomeDestacados';
import { Link } from '../router';

/** Con menos que esto no es una selección. */
const MINIMO = 3;

function salidaHref(x: Elegido): string {
  const q = new URLSearchParams({ cuando: 'finde' });
  if (esDeTarde(x.event, x.dia)) q.set('momento', 'tarde');
  if (x.tipo === 'chicos') q.set('con', WHO_SLUG.family);
  q.set('plan', `e-${x.id}`);
  return `/arma-tu-salida?${q.toString()}`;
}

/**
 * Arriba de la lista completa de /agenda/este-finde. Sin fotos a propósito: los mismos planes están más abajo con la
 * suya, y una foto no se repite en la misma pantalla.
 */
export function ElegidosFinde({ events, today }: { events: readonly AgendaEvent[]; today: string }) {
  const lista = elegidosDelFinde(events, today);
  if (lista.length < MINIMO) return null;
  const total = filterEvents(events, 'weekend', today).length;
  return (
    <section className="agenda-section elegidos" aria-labelledby="elegidos-title">
      <h2 id="elegidos-title" className="section-title">
        Nuestros {lista.length} elegidos
      </h2>
      <p className="elegidos__criterio">Los elige Che, hagamos: uno para cada forma de salir y con su fuente. Nadie paga por estar acá.</p>
      {/* En el celular la lista completa queda varias pantallas abajo: quien ya sabe qué busca, salta. */}
      <a href="#todo-el-finde" className="elegidos__salida">
        Ir a los {total} planes del finde
      </a>
      <ol>
        {lista.map((x) => {
          const titulo = displayTitle(x.event.title);
          const donde = [x.event.venue && !titulo.toLowerCase().includes(x.event.venue.toLowerCase()) ? x.event.venue : '', x.event.barrio, x.event.free === true ? 'Gratis' : ''];
          return (
            <li key={x.id}>
              <p className="elegidos__para">{x.para}</p>
              <Link to={agendaPath(x.id)} className="elegidos__titulo" data-ev="select_content" data-ev-type="event" data-ev-id={x.id} data-ev-label="elegido_finde">
                {titulo}
              </Link>
              <p className="elegidos__dato">{[x.cuando, ...donde].filter(Boolean).join(' · ')}</p>
              <p>{x.motivo}</p>
              <Link to={salidaHref(x)} className="elegidos__salida" data-ev="explore" data-ev-id="salida-elegido" data-ev-label={x.tipo}>
                Armá la salida con esto<span className="visually-hidden">: {titulo}</span>
              </Link>
            </li>
          );
        })}
      </ol>
      <span id="todo-el-finde" />
    </section>
  );
}
