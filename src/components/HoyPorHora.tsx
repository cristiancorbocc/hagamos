import './PlanesPorHora.css';
import { useSyncExternalStore, type ReactNode } from 'react';
import { Link } from '../router';
import { agendaPath, displayTitle, filterEvents, formatDates, formatDayFrom } from '../events/agenda';
import { addDays, type AgendaEvent } from '../events/importer';
import { diaPorHora, yaEmpezo } from '../events/hoyPorHora';
import { minutosBA } from '../events/pronto';

/** Cuántos se ven sin tocar nada: la lista entera en el celular taparía las tarjetas. */
const A_LA_VISTA = 6;

const cadaMinuto = (cb: () => void) => {
  const id = window.setInterval(cb, 60_000);
  return () => window.clearInterval(id);
};
const minutosAhora = () => minutosBA(new Date());

function Fila({ event: e, hora, detalle }: { event: AgendaEvent; hora?: string; detalle?: string | null }) {
  const titulo = displayTitle(e.title);
  const lugar = [detalle, e.venue && !titulo.toLowerCase().includes(e.venue.toLowerCase()) ? e.venue : '', e.barrio, e.free === true ? 'Gratis' : ''].filter(Boolean).join(' · ');
  return (
    <li>
      <Link to={agendaPath(e.id)} data-ev="select_content" data-ev-type="event" data-ev-id={e.id} data-ev-label="por_hora">
        {hora && (
          <time className="por-hora-hora" dateTime={hora}>
            {hora}
          </time>
        )}
        <span>
          <strong>{titulo}</strong>
          {lugar && <span className="por-hora-lugar">{lugar}</span>}
        </span>
      </Link>
    </li>
  );
}

function Lista({ filas, max = A_LA_VISTA }: { filas: ReactNode[]; max?: number }) {
  const n = filas.length <= max + 1 ? filas.length : max;
  return (
    <>
      <ul>{filas.slice(0, n)}</ul>
      {filas.length > n && (
        <details>
          <summary>Ver {filas.length - n} más</summary>
          <ul>{filas.slice(n)}</ul>
        </details>
      )}
    </>
  );
}

/**
 * /agenda/hoy (dueño, 25/12/2026): las funciones de hoy por hora, lo que sigue en cartel y un adelanto de mañana.
 * `hoy` llega ya filtrado (barrio, gratis, momento); `todos`, con los mismos filtros, para mañana.
 */
export function HoyPorHora({ hoy, todos, today }: { hoy: readonly AgendaEvent[]; todos: readonly AgendaEvent[]; today: string }) {
  // En el HTML no hay hora (vale todo el día); en el navegador, lo que ya empezó baja a su propio desplegable.
  const minutos = useSyncExternalStore(cadaMinuto, minutosAhora, () => null);
  const { conHora, enCartel, sinHora } = diaPorHora(hoy, today);
  const empezaron = minutos === null ? [] : conHora.filter((x) => yaEmpezo(x, minutos));
  const quedan = conHora.filter((x) => !empezaron.includes(x));
  const manana = addDays(today, 1);
  const delDiaSiguiente = filterEvents(todos, manana, today);
  const adelanto = diaPorHora(delDiaSiguiente, manana).conHora;
  const fila = (x: { event: AgendaEvent; hora: string }) => <Fila key={x.event.id} event={x.event} hora={x.hora} />;
  return (
    <>
      {conHora.length + sinHora.length > 0 && (
        <section className="agenda-section por-hora" aria-labelledby="hoy-por-hora">
          <h2 id="hoy-por-hora" className="section-title">
            Hoy, por horario
          </h2>
          {quedan.length > 0 ? <Lista filas={quedan.map(fila)} /> : conHora.length > 0 && <p>Las funciones con hora publicada de hoy ya empezaron. Abajo, lo que sigue en cartel y lo de mañana.</p>}
          {empezaron.length > 0 && (
            <details>
              <summary>Ya empezaron ({empezaron.length})</summary>
              <ul>{empezaron.map(fila)}</ul>
            </details>
          )}
          {sinHora.length > 0 && (
            <details>
              <summary>Hoy, con hora a confirmar en la fuente ({sinHora.length})</summary>
              <ul>
                {sinHora.map((e) => (
                  <Fila key={e.id} event={e} />
                ))}
              </ul>
            </details>
          )}
        </section>
      )}
      {enCartel.length > 0 && (
        <section className="agenda-section por-hora" aria-labelledby="hoy-en-cartel">
          <h2 id="hoy-en-cartel" className="section-title">
            Siguen en cartel hoy
          </h2>
          <Lista
            max={4}
            filas={enCartel.map(({ event: e, horario }) => (
              <Fila key={e.id} event={e} detalle={[horario, e.end === today ? 'Termina hoy' : e.days ? formatDates(e, today) : `Hasta el ${formatDayFrom(e.end, today)}`].filter(Boolean).join(' · ')} />
            ))}
          />
        </section>
      )}
      {delDiaSiguiente.length > 0 && (
        <section className="agenda-section por-hora" aria-labelledby="hoy-manana">
          <h2 id="hoy-manana" className="section-title">
            Mañana
          </h2>
          {adelanto.length > 0 && <ul>{adelanto.slice(0, 4).map(fila)}</ul>}
          <p>
            <Link to={`/agenda?fecha=${manana}`} className="section-link" data-ev="explore" data-ev-id="manana" data-ev-label="hoy">
              {delDiaSiguiente.length === 1 ? 'Ver el plan de mañana' : `Ver los ${delDiaSiguiente.length} planes de mañana`}
            </Link>
          </p>
        </section>
      )}
    </>
  );
}
