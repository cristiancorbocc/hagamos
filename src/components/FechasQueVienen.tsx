import { AGENDA_EVENTS, filterEvents, filterRange, formatDay } from '../events/agenda';
import { FECHAS, conDia, fechaChip, fechasCercanas, fechasQueSiguen, findesEntre, findesListados, proximaFecha } from '../events/fechas';
import { Link } from '../router';
import { CalendarSubscribe } from './CalendarSubscribe';

/**
 * Fechas que vienen (SEO-01, 09/12/2026: Navidad y Año Nuevo tenían un solo link interno cada una): Nochebuena,
 * Navidad, el 31, Año Nuevo, Reyes y los feriados que tocan en los próximos 45 días, cada una a su página. En la página
 * de una fecha, las otras ("Lo que sigue" si ya pasó). Se baja aparte para no sumar peso a la primera visita.
 *   - fila: una línea de botones sin título (arriba de la agenda);
 *   - bloque: con título (portada y páginas de fecha).
 * Al final de una fecha (`donde="fecha"`) y de este finde (`donde="finde"`) van los motivos para volver (tanda 3 SEO,
 * 22/12/2026): el finde que toca y, en las fechas, el calendario que se actualiza solo (en este finde ya está arriba).
 */
export function FechasQueVienen({ today, excluir, titulo = 'Fechas que vienen', donde, fila = false }: { today: string; excluir?: string; titulo?: string; donde: string; fila?: boolean }) {
  // Los findes solo se enlazan con planes de sobra (los mismos que entran al sitemap), los cuatro más cercanos (un mes; 22/12/2026).
  const cuenta = (cuando: string) => filterEvents(AGENDA_EVENTS, cuando, today).length;
  const cercanos = findesListados(today, cuenta)
    .filter((x) => x.fecha.slug !== excluir && (donde !== 'finde' || x.date > filterRange('weekend', today)[1]))
    .slice(0, 4);
  // Si la fecha de la página cae lunes (Carnaval), el finde de antes es parte del mismo descanso: va primero.
  const actual = FECHAS.find((f) => f.slug === excluir && f.feriado && !f.finde);
  const dia = actual ? proximaFecha(actual, today) : null;
  const pegado =
    dia && new Date(`${dia}T12:00:00Z`).getUTCDay() === 1
      ? findesEntre(new Date(Date.parse(`${dia}T12:00:00Z`) - 2 * 86_400_000).toISOString().slice(0, 10), dia, today, cuenta)
      : [];
  const findes = [...pegado, ...cercanos.filter((x) => !pegado.some((p) => p.fecha.slug === x.fecha.slug))];
  const fechas = excluir ? fechasQueSiguen(today, excluir) : fechasCercanas(today);
  const items = donde === 'finde' ? [...findes, ...fechas] : [...fechas, ...findes];
  // Sin agenda cargada (o sin fechas cerca) no se muestra nada: nunca una fila vacía.
  if (items.length === 0 || AGENDA_EVENTS.length === 0) return null;
  const chips = items.map(({ fecha, date }) => (
    <Link key={fecha.slug} to={`/agenda/${fecha.slug}`} className="btn btn--chip" data-ev="explore" data-ev-id={`fecha-${fecha.slug}`} data-ev-label={donde}>
      {fechaChip(fecha)}
      {fecha.finde ? '' : ` · ${conDia(fecha) ? formatDay(date).split(',')[0] : formatDay(date)}`}
    </Link>
  ));
  if (fila)
    return (
      <nav className="when-links chip-row fechas-fila" aria-label={titulo}>
        {chips}
      </nav>
    );
  return (
    <nav className="barrio-links" aria-labelledby={`fechas-${donde}`}>
      <h2 id={`fechas-${donde}`} className="section-title">
        {titulo}
      </h2>
      <ul className="chip-row">
        {chips.map((c) => (
          <li key={c.key}>{c}</li>
        ))}
      </ul>
      {/* Como botón (11/12/2026): un link de texto suelto medía menos de 24 px en el celular y frenaba qa:flujos. */}
      {donde === 'fecha' && (
        <p>
          <Link to="/agenda/este-finde" className="btn btn--chip" data-ev="explore" data-ev-id="este-finde" data-ev-label={donde}>
            Qué hacer este finde
          </Link>{' '}
          <Link to="/agenda/hoy" className="btn btn--chip" data-ev="explore" data-ev-id="hoy" data-ev-label={donde}>
            Qué hacer hoy
          </Link>
        </p>
      )}
      <p>
        <Link to="/agenda/findes-largos" className="btn btn--chip" data-ev="explore" data-ev-id="findes-largos" data-ev-label={donde}>
          Todos los fines de semana largos
        </Link>
      </p>
      {donde === 'fecha' && <CalendarSubscribe />}
    </nav>
  );
}
