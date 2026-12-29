import { Fragment } from 'react';
import type { AgendaEvent } from '../events/importer';
import type { Landing } from '../events/landings';
import { fechaSummary } from '../events/fechaSummary';
import { landingSummary } from '../events/landingSummary';
import { agendaSummary, categoriaSummary } from '../events/agendaSummary';
import { categoryFromSlug } from '../events/categories';
import { Link, useRouter } from '../router';
import { fechasCercanas, type FechaEspecial } from '../events/fechas';
import { CalendarSubscribe } from './CalendarSubscribe';
import { ElegidosFinde } from './ElegidosFinde';
import { ListaCompleta } from './ListaCompleta';
import { filterEvents, whenRange } from '../events/agenda';
import { FraseClima, PlanB } from './PlanB';
import { HoyPorHora } from './HoyPorHora';
import { PlanesPorHora } from './PlanesPorHora';
import { ACCESOS_DEL_DIA, preguntasDelDia, queAbre } from '../events/queAbre31';
import { mensajeFecha, mensajeFinde } from '../events/mensajeFinde';
import { PatrocinioJuegosCard } from '../monetizacion/Afiliado';
import { anuncioPara } from '../monetizacion/anuncios';
import { PATROCINIO_JUEGOS } from '../monetizacion/config';
import '../monetizacion/Patrocinio.css';

/** Las preguntas de esa noche llevan ancla: ahí caen los accesos de arriba. */
const ancla = (landing: Landing | undefined, q: string) => {
  const p = landing && preguntasDelDia(landing.when).find((x) => x.q === q);
  return p ? { id: p.id, tabIndex: -1 } : {};
};

/**
 * Accesos arriba de una fecha especial a las respuestas del final (M-2612, 26/12/2026: el 31 estaban solo abajo de la
 * agenda). Salen de los mismos datos con fuente; sin datos para ese día, nada. No tocan la dirección ni el historial.
 */
function Accesos({ day }: { day: string }) {
  const nombres = ACCESOS_DEL_DIA[day];
  const accesos = [
    ...(queAbre(day).length > 0 ? [{ id: 'que-abre-title', acceso: nombres?.abre ?? 'Qué abre y qué cierra' }] : []),
    ...(nombres ? [{ id: 'planes-del-dia', acceso: nombres.planes }] : []),
    ...preguntasDelDia(day),
  ];
  if (accesos.length === 0) return null;
  return (
    <nav className="fecha-accesos" aria-label={nombres ? 'Respuestas rápidas de ese día' : 'Respuestas rápidas de esa noche'}>
      {accesos.map(({ id, acceso }) => (
        <a
          key={id}
          className="btn btn--chip"
          href={`#${id}`}
          data-ev="explore"
          data-ev-id={id}
          data-ev-label="fecha-acceso"
          onClick={(ev) => {
            const destino = document.getElementById(id);
            if (!destino) return;
            ev.preventDefault();
            destino.focus({ preventScroll: true });
            destino.scrollIntoView();
          }}
        >
          {acceso}
        </a>
      ))}
    </nav>
  );
}

/**
 * En /agenda/hoy, si hoy es una fecha especial, el acceso a su página (M-2812, 28/12/2026: quien llega el 31/12 o el
 * 1/1 busca lo de esa fecha). Promete solo lo que la página tiene para ese día.
 */
function AccesoFecha({ today }: { today: string }) {
  const [hoy] = fechasCercanas(today, 0);
  if (!hoy) return null;
  const { slug, name } = hoy.fecha;
  const que = preguntasDelDia(today).length > 0 ? 'qué abre, fuegos y cómo volver' : queAbre(today).length > 0 ? 'qué abre y qué planes hay' : 'los planes de la fecha';
  return (
    <p>
      <Link to={`/agenda/${slug}`} className="btn btn--primary" data-ev="explore" data-ev-id={`fecha-${slug}`} data-ev-label="hoy-es">
        Hoy es {name.replace(/^el (?=\d)/, '')}: {que} →
      </Link>
    </p>
  );
}

/**
 * Respuesta directa (arriba) y preguntas frecuentes (abajo) de las páginas de hoy, el finde y las fechas especiales:
 * las mismas que el JSON-LD de la página. Se baja aparte, solo en esas páginas (SEO-01, 09/12/2026: presupuesto de
 * 150 kB de la primera visita); el pre-render la registra en `ssrComponents` y `preloadRoute` la trae antes de montar,
 * así el primer render ya la tiene.
 */
export function ResumenLanding({ landing, events, today, parte, hoy, desde }: { landing?: Landing; events: readonly AgendaEvent[]; today: string; parte: 'accesos' | 'corto' | 'resumen' | 'preguntas' | 'compartir' | 'por-hora' | 'hoy' | 'elegidos' | 'lista' | 'calendario' | 'patrocinio'; /** Con `parte="hoy"` y `parte="lista"`: lo que se muestra, ya filtrado. */ hoy?: readonly AgendaEvent[]; /** Con `parte="lista"`: primer día que se mira. */ desde?: string }) {
  // Patrocinio de rubro en Este finde (29/12/2026): va después del primer grupo de planes, lejos de "Nuestros elegidos".
  // Si ese lugar se vende (`listado-tarjeta`), la tarjeta se corre sola: nunca hay más de 3 anuncios en la página.
  if (parte === 'patrocinio') return anuncioPara('listado-tarjeta', 'agenda') ? null : <PatrocinioJuegosCard p={PATROCINIO_JUEGOS} ubicacion="este_finde" />;
  // /agenda/categoria/<slug>: la categoría sale de la dirección (así AgendaPage, que va en el JS de entrada, no la pasa).
  const slug = /^\/agenda\/categoria\/([a-z-]+)$/.exec(useRouter().path)?.[1];
  const categoria = slug ? categoryFromSlug(slug) : null;
  if (parte === 'hoy')
    return (
      <>
        <PlanB events={hoy ?? []} today={today} desde={today} hasta={today} />
        <HoyPorHora hoy={hoy ?? []} todos={events} today={today} />
      </>
    );
  if (parte === 'lista') {
    // El finde se mira desde el sábado (o desde hoy, si ya empezó), no desde el jueves en que se abre la página.
    const primero = landing?.when === 'weekend' ? [today, whenRange('weekend', today)[0]].sort()[1]! : landing ? (desde ?? today) : today;
    return <ListaCompleta events={hoy ?? []} today={today} desde={primero} por={landing ? 'categoria' : 'mes'} titulo={landing ? 'La lista completa' : 'Todo lo que viene'} />;
  }
  if (parte === 'calendario') return landing ? <CalendarSubscribe temas={['finde', 'gratis']} /> : categoria === 'Música' ? <CalendarSubscribe temas={['musica']} /> : categoria === 'Infantil' ? <CalendarSubscribe temas={['chicos']} /> : null;
  // El finde, desde hoy si ya empezó: el pronóstico de un sábado que pasó no sirve.
  const finde = whenRange('weekend', today);
  const desdeFinde = finde[0] > today ? finde[0] : today;
  if (parte === 'elegidos')
    return (
      <>
        <ElegidosFinde events={events} today={today} />
        <PlanB events={filterEvents(events, 'weekend', today)} today={today} desde={desdeFinde} hasta={finde[1]} />
      </>
    );
  if (parte === 'por-hora') return landing ? <PlanesPorHora events={events} day={landing.when} today={today} /> : null;
  if (parte === 'compartir') {
    if (!landing) return null;
    // Mandar al grupo: el finde y el día de cada fecha especial (no si ya pasó: no hay a qué invitar).
    const esFinde = landing.path === '/agenda/este-finde';
    if (!esFinde && (!landing.fecha || landing.pasada || !/^\d{4}-\d{2}-\d{2}(\.\.\d{4}-\d{2}-\d{2})?$/.test(landing.when))) return null;
    const msg = esFinde ? mensajeFinde(events, today) : mensajeFecha(events, today, landing.fecha as FechaEspecial, landing.when);
    if (!msg) return null;
    return (
      <p className="share-guide share-grupo">
        <a
          className="btn btn--secondary btn--small"
          href={`https://wa.me/?text=${encodeURIComponent(msg)}`}
          target="_blank"
          rel="noopener noreferrer"
          data-ev="share"
          data-ev-type={esFinde ? 'finde' : 'fecha'}
          data-ev-id={landing.path}
          data-ev-label="whatsapp"
        >
          Mandar al grupo
          <span className="visually-hidden"> (se abre WhatsApp en otra pestaña)</span>
        </a>
      </p>
    );
  }
  // Sin landing: /agenda (o una categoría): agendaSummary.ts (GEO, 11/12/2026).
  const s = !landing ? (categoria ? categoriaSummary(categoria, events, today) : agendaSummary(events, today)) : landing.fecha ? fechaSummary(landing, events, today) : landingSummary(landing, events, today);
  const acceso = parte === 'corto' && landing?.path === '/agenda/hoy' ? <AccesoFecha today={today} /> : null;
  if (!s) return acceso;
  if (parte === 'accesos') return landing && !landing.pasada ? <Accesos day={landing.when} /> : null;
  if (parte === 'corto')
    return (
      <>
        {acceso}
        {s.corto && (
          <p className="agenda-corto">
            {s.corto} <FraseClima normal="Cada uno, con su fuente." desde={landing?.when === 'weekend' ? desdeFinde : today} hasta={landing?.when === 'weekend' ? finde[1] : today} />
          </p>
        )}
      </>
    );
  if (parte === 'resumen') return <p className="lead agenda-summary">{s.text}</p>;
  const abre = landing ? queAbre(landing.when) : [];
  return (
    <>
    {abre.length > 0 && (
      <section className="agenda-faq" aria-labelledby="que-abre-title">
        <h2 id="que-abre-title" tabIndex={-1}>Qué abre y qué cierra ese día</h2>
        <dl>
          {abre.map((d) => (
            <Fragment key={d.que}>
              <dt>{d.que}</dt>
              <dd>
                {d.dato.charAt(0).toUpperCase() + d.dato.slice(1)}{' '}
                <a href={d.url} target="_blank" rel="noopener noreferrer">
                  Fuente: {d.fuente}
                  <span className="visually-hidden"> (se abre en otra pestaña)</span>
                </a>
              </dd>
            </Fragment>
          ))}
        </dl>
      </section>
    )}
    <section className="agenda-faq" aria-labelledby="agenda-faq-title">
      <h2 id="agenda-faq-title">Preguntas frecuentes</h2>
      <dl>
        {s.faq.map((f) => (
          <Fragment key={f.q}>
            <dt {...ancla(landing, f.q)}>{f.q}</dt>
            <dd>{f.a}</dd>
          </Fragment>
        ))}
      </dl>
    </section>
    </>
  );
}
