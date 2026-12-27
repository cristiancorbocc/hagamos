import './ElegidosFinde.css';
import { AGENDA_EVENTS, agendaPath, displayTitle } from '../events/agenda';
import { elegidosDelFinde, type Elegido } from '../events/elegidos';
import type { AgendaEvent } from '../events/importer';
import { WHO_SLUG } from '../events/salidaUrl';
import { esDeTarde } from '../events/times';
import { eventPhoto } from '../photos/eventPhoto';
import { Link } from '../router';
import { CardPhoto } from './CardPhoto';
import { PhotoScope, useCardImage } from './PhotoScope';

/** Con menos que esto no es una selección. */
const MINIMO = 3;

/** Con el aviso de “Foto ilustrativa” si no es la del lugar. */
function Foto({ event: e, primera }: { event: AgendaEvent; primera: boolean }) {
  const f = useCardImage(e.id, e.category, eventPhoto(e, AGENDA_EVENTS));
  return f && <CardPhoto src={f.src} illustrative={f.illustrative} alt={f.illustrative ? '' : (e.venue ?? '')} credito={f.credito} priority={primera} />;
}

function salidaHref(x: Elegido): string {
  const q = new URLSearchParams({ cuando: 'finde' });
  if (esDeTarde(x.event, x.dia)) q.set('momento', 'tarde');
  if (x.tipo === 'chicos') q.set('con', WHO_SLUG.family);
  q.set('plan', `e-${x.id}`);
  return `/arma-tu-salida?${q.toString()}`;
}

/**
 * Arriba de la lista completa de /agenda/este-finde. Con foto y en una fila que se desliza (dueño, 27/12/2026): es la
 * mejor recomendación del sitio y se leía como una lista de texto.
 */
export function ElegidosFinde({ events, today }: { events: readonly AgendaEvent[]; today: string }) {
  const lista = elegidosDelFinde(events, today);
  if (lista.length < MINIMO) return null;
  return (
    <section className="agenda-section elegidos elegidos--finde" aria-labelledby="elegidos-title">
      <h2 id="elegidos-title" className="section-title">
        Nuestros {lista.length} elegidos
      </h2>
      <p className="elegidos__criterio">Los elige Che, hagamos: uno para cada forma de salir y con su fuente. Nadie paga por estar acá.</p>
      {/* Reparto de fotos propio: este bloque y la lista se hidratan en otro orden que en el HTML. */}
      <PhotoScope>
      <ol>
        {lista.map((x, i) => {
          const titulo = displayTitle(x.event.title);
          const donde = [x.event.venue && !titulo.toLowerCase().includes(x.event.venue.toLowerCase()) ? x.event.venue : '', x.event.barrio, x.event.free === true ? 'Gratis' : ''];
          return (
            <li key={x.id}>
              <Foto event={x.event} primera={i === 0} />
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
      </PhotoScope>
    </section>
  );
}
