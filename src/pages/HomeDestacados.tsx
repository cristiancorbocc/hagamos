import { pages } from '../../content/analytics/latest.json';
import interesArchivo from '../../content/agenda/interes.json';
import { PlanThumb } from '../components/PlanThumb';
import { destacadosDelDia, vistasPorEvento, type Destacado, type TipoDestacado } from '../events/destacados';
import { AGENDA_EVENTS, agendaPath, displayTitle } from '../events/agenda';
import type { AgendaEvent } from '../events/importer';
import { interesPorEvento, type InteresArchivo } from '../events/interes';
import { timeLabel, timeOn } from '../events/times';
import { eventPhoto } from '../photos/eventPhoto';
import { Link } from '../router';

/** Trazo de 24×24 por tipo: llama (esperado), etiqueta (gratis), chispa (distinto). */
const ICONO: Record<TipoDestacado, string> = {
  esperado: 'M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2.2 1-3.6 2.2-4.6.2 1.6 1 2.6 2 3 0-3.2.3-5.8.8-8.4z',
  gratis: 'M3 12V4h8l10 10-8 8zM7.5 7.5h.01',
  distinto: 'M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18',
};

/** ¿Es de tarde? Para que "Armá la salida con esto" arranque en el momento justo. */
export function esDeTarde(e: AgendaEvent, day: string): boolean {
  const info = timeOn(e, day);
  if (!info) return e.category === 'Infantil' || e.category === 'Exposición';
  return info.kind === 'range' ? info.from < '18:00' && info.to < '20:30' : info.times.every((t) => t < '19:00');
}

function salidaHref(d: Destacado, today: string): string {
  const q = new URLSearchParams();
  if (esDeTarde(d.event, today)) q.set('momento', 'tarde');
  if (d.tipo === 'gratis') q.set('gratis', '1');
  q.set('plan', `e-${d.event.id}`);
  return `/arma-tu-salida?${q.toString()}`;
}

/** Los tres de hoy con las señales del repo: interés en redes (robot de pistas) y vistas de la guía (GA4). */
export function destacadosDeHoy(today: string): Destacado[] {
  const ids = new Set(AGENDA_EVENTS.map((e) => e.id));
  return destacadosDelDia(AGENDA_EVENTS, today, {
    interes: interesPorEvento(interesArchivo as InteresArchivo, today),
    vistas: vistasPorEvento(pages, ids),
  });
}

/** Los tres de hoy (dueño, 18/12/2026), arriba de todo en la portada. */
export function HomeDestacados({ today, lista }: { today: string; lista: readonly Destacado[] }) {
  if (lista.length < 2) return null;
  return (
    <section className="destacados" aria-labelledby="destacados-title">
      <div className="section-head">
        <h2 id="destacados-title" className="section-title">
          Los 3 de hoy
        </h2>
        <Link to="/agenda/hoy" className="section-link">
          Todo lo de hoy
        </Link>
      </div>
      <p className="destacados-sub">El más esperado, uno gratis y algo distinto.</p>
      <ol className="destacados-lista">
        {lista.map((d) => {
          const info = timeOn(d.event, today);
          const donde = [d.event.venue, d.event.barrio].filter(Boolean).join(', ');
          return (
            <li key={d.event.id} className={`destacado destacado--${d.tipo}`}>
              <PlanThumb id={d.event.id} clave={d.event.category} own={eventPhoto(d.event, AGENDA_EVENTS)} />
              <span className="destacado-etiqueta">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
                  <path d={ICONO[d.tipo]} />
                </svg>
                {d.etiqueta}
              </span>
              <Link
                to={agendaPath(d.event.id)}
                className="destacado-title"
                data-ev="select_content"
                data-ev-type="event"
                data-ev-id={d.event.id}
                data-ev-label={`destacado_${d.tipo}`}
              >
                {displayTitle(d.event.title)}
              </Link>
              <span className="destacado-meta">
                {info ? `Hoy, ${timeLabel(info)}` : 'Hoy'}
                {donde ? ` · ${donde}` : ''}
              </span>
              <span className="destacado-razon">{d.razon}</span>
              <Link to={salidaHref(d, today)} className="destacado-salida" data-ev="explore" data-ev-id="salida-destacado" data-ev-label={d.tipo}>
                Armá la salida con esto
              </Link>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
