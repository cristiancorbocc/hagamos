import { Fragment } from 'react';
import type { AgendaEvent } from '../events/importer';
import type { Landing } from '../events/landings';
import { fechaSummary } from '../events/fechaSummary';
import { landingSummary } from '../events/landingSummary';

/**
 * Respuesta directa (arriba) y preguntas frecuentes (abajo) de las páginas de hoy, el finde y las fechas especiales:
 * las mismas que el JSON-LD de la página. Se baja aparte, solo en esas páginas (SEO-01, 09/12/2026: presupuesto de
 * 150 kB de la primera visita); el pre-render la registra en `ssrComponents` y `preloadRoute` la trae antes de montar,
 * así el primer render ya la tiene.
 */
export function ResumenLanding({ landing, events, today, parte }: { landing: Landing; events: readonly AgendaEvent[]; today: string; parte: 'resumen' | 'preguntas' }) {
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
