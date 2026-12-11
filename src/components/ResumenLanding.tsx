import { Fragment } from 'react';
import type { AgendaEvent } from '../events/importer';
import type { Landing } from '../events/landings';
import { fechaSummary } from '../events/fechaSummary';
import { landingSummary } from '../events/landingSummary';
import { agendaSummary, categoriaSummary } from '../events/agendaSummary';
import type { Category } from '../events/importer';
import type { FechaEspecial } from '../events/fechas';
import { mensajeFecha, mensajeFinde } from '../events/mensajeFinde';

/**
 * Respuesta directa (arriba) y preguntas frecuentes (abajo) de las páginas de hoy, el finde y las fechas especiales:
 * las mismas que el JSON-LD de la página. Se baja aparte, solo en esas páginas (SEO-01, 09/12/2026: presupuesto de
 * 150 kB de la primera visita); el pre-render la registra en `ssrComponents` y `preloadRoute` la trae antes de montar,
 * así el primer render ya la tiene.
 */
export function ResumenLanding({ landing, events, today, parte }: { landing: Landing; events: readonly AgendaEvent[]; today: string; parte: 'resumen' | 'preguntas' | 'compartir' }) {
  if (parte === 'compartir') {
    // Mandar al grupo: el finde y el día de cada fecha especial (no si ya pasó: no hay a qué invitar).
    const esFinde = landing.path === '/agenda/este-finde';
    if (!esFinde && (!landing.fecha || landing.pasada || !/^\d{4}-\d{2}-\d{2}(\.\.\d{4}-\d{2}-\d{2})?$/.test(landing.when))) return null;
    const msg = esFinde ? mensajeFinde(events, today) : mensajeFecha(events, today, landing.fecha as FechaEspecial, landing.when);
    if (!msg) return null;
    return (
      <p className="share-guide">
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
  const s = landing.fecha ? fechaSummary(landing, events, today) : landingSummary(landing, events, today);
  if (!s) return null;
  if (parte === 'resumen') return <p className="lead agenda-summary">{s.text}</p>;
  return (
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
  );
}

/** Lo mismo para /agenda y para cada categoría (/agenda/categoria/musica): respuesta directa arriba y preguntas abajo. */
export function ResumenAgenda({ categoria, events, today, parte }: { categoria?: Category; events: readonly AgendaEvent[]; today: string; parte: 'resumen' | 'preguntas' }) {
  const s = categoria ? categoriaSummary(categoria, events, today) : agendaSummary(events, today);
  if (!s) return null;
  if (parte === 'resumen') return <p className="lead agenda-summary">{s.text}</p>;
  return (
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
  );
}
