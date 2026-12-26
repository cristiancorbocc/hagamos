import { Fragment } from 'react';
import type { AgendaEvent } from '../events/importer';
import type { Landing } from '../events/landings';
import { fechaSummary } from '../events/fechaSummary';
import { landingSummary } from '../events/landingSummary';
import { agendaSummary, categoriaSummary } from '../events/agendaSummary';
import { categoryFromSlug } from '../events/categories';
import { useRouter } from '../router';
import type { FechaEspecial } from '../events/fechas';
import { ElegidosFinde } from './ElegidosFinde';
import { HoyPorHora } from './HoyPorHora';
import { PlanesPorHora } from './PlanesPorHora';
import { queAbre } from '../events/queAbre31';
import { mensajeFecha, mensajeFinde } from '../events/mensajeFinde';

/**
 * Respuesta directa (arriba) y preguntas frecuentes (abajo) de las páginas de hoy, el finde y las fechas especiales:
 * las mismas que el JSON-LD de la página. Se baja aparte, solo en esas páginas (SEO-01, 09/12/2026: presupuesto de
 * 150 kB de la primera visita); el pre-render la registra en `ssrComponents` y `preloadRoute` la trae antes de montar,
 * así el primer render ya la tiene.
 */
export function ResumenLanding({ landing, events, today, parte, hoy }: { landing?: Landing; events: readonly AgendaEvent[]; today: string; parte: 'resumen' | 'preguntas' | 'compartir' | 'por-hora' | 'hoy' | 'elegidos'; /** Con `parte="hoy"`: lo de hoy, ya filtrado. */ hoy?: readonly AgendaEvent[] }) {
  // /agenda/categoria/<slug>: la categoría sale de la dirección (así AgendaPage, que va en el JS de entrada, no la pasa).
  const slug = /^\/agenda\/categoria\/([a-z-]+)$/.exec(useRouter().path)?.[1];
  const categoria = slug ? categoryFromSlug(slug) : null;
  if (parte === 'hoy') return <HoyPorHora hoy={hoy ?? []} todos={events} today={today} />;
  if (parte === 'elegidos') return <ElegidosFinde events={events} today={today} />;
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
  if (!s) return null;
  if (parte === 'resumen') return <p className="lead agenda-summary">{s.text}</p>;
  const abre = landing ? queAbre(landing.when) : [];
  return (
    <>
    {abre.length > 0 && (
      <section className="agenda-faq" aria-labelledby="que-abre-title">
        <h2 id="que-abre-title">Qué abre y qué cierra ese día</h2>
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
            <dt>{f.q}</dt>
            <dd>{f.a}</dd>
          </Fragment>
        ))}
      </dl>
    </section>
    </>
  );
}
