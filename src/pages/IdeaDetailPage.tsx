import { useRef } from 'react';
import { DraftBadge, MissionMeta } from '../components/MissionMeta';
import { PageHeading } from '../components/PageHeading';
import { SaveToggle } from '../components/SaveToggle';
import { ShareMenu } from '../components/ShareMenu';
import { ideaPath } from '../domain/share';
import { WhatsAppButton } from '../components/WhatsAppButton';
import { STYLE_LABEL, VARIANT_LABEL, prepLabel } from '../domain/labels';
import type { MissionVariants } from '../domain/types';
import { BackLink, Link } from '../router';
import { useAppState } from '../state/AppState';
import type { Feedback } from '../storage/guestStorage';

const FEEDBACK_OPTIONS: Array<{ value: Feedback; label: string }> = [
  { value: 'liked', label: '¡Un golazo!' },
  { value: 'meh', label: 'Zafó' },
  { value: 'not-for-us', label: 'Ni ahí' },
];

const VARIANT_ORDER: Array<keyof MissionVariants> = ['home', 'outdoors', 'rain', 'lowEnergy'];

export function IdeaDetailPage({ id }: { id: string }) {
  const { catalog, guest, markDone, backToLater, setFeedback } = useAppState();
  const stepsRef = useRef<HTMLHeadingElement>(null);
  const mission = catalog.find((m) => m.id === id);
  // Volver a donde estabas (resultados, guardadas, inicio); si entraste directo, a buscar planes.

  if (!mission) {
    return (
      <div className="detail">
        <PageHeading title="Este plan no está disponible" />
        <p>
          Puede que el link esté incompleto o que el plan ya no esté en el catálogo.
        </p>
        <div className="button-row">
          <Link to="/ideas" className="btn btn--primary">
            Buscar otros planes
          </Link>
          <Link to="/guardadas" className="btn btn--secondary">
            Ver guardadas
          </Link>
        </div>
      </div>
    );
  }

  const item = guest.items[mission.id];
  const done = item?.status === 'done';
  const variants = VARIANT_ORDER.filter((k) => mission.variants[k]);

  return (
    <article className="detail">
      <p className="detail-back">
        <BackLink fallback="/ideas" accept={(p) => !p.startsWith('/idea/')}>
          ← Volver
        </BackLink>
      </p>
      <div className="card-top">
        <DraftBadge mission={mission} />
        <span className="styles-line">{mission.styles.map((s) => STYLE_LABEL[s]).join(' · ')}</span>
      </div>
      <PageHeading title={mission.title} className="detail-title" />
      <p className="lead">{mission.hook}</p>
      <MissionMeta mission={mission} />
      <p className="detail-prep">{prepLabel(mission.prepMinutes)}</p>

      {!done && (
        <div className="button-row">
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => {
              stepsRef.current?.scrollIntoView?.({ block: 'start' });
              stepsRef.current?.focus();
            }}
          >
            ¡Hagamos esta!
          </button>
          <SaveToggle mission={mission} />
          <WhatsAppButton mission={mission} />
          <ShareMenu path={ideaPath(mission.id)} text={mission.title} type="plan" id={mission.id} />
        </div>
      )}

      <section className="detail-section" aria-labelledby="steps-h">
        <h2 id="steps-h" ref={stepsRef} tabIndex={-1}>
          Paso a paso
        </h2>
        <ol className="steps">
          {mission.steps.map((s, i) => (
            <li key={i}>{s}</li>
          ))}
        </ol>
        <p className="adapt-note">Adaptala como quieran: nada de esto es obligatorio.</p>
      </section>

      {(mission.materialsOptional.length > 0 || mission.optionalCosts.length > 0 || mission.requiredCost) && (
        <section className="detail-section" aria-labelledby="needs-h">
          <h2 id="needs-h">Qué hace falta</h2>
          {mission.requiredCost && (
            <p>
              <strong>Este plan implica un gasto.</strong> Acuerden antes cuánto les queda cómodo.
            </p>
          )}
          {mission.materialsOptional.length > 0 && (
            <>
              <h3>Materiales opcionales</h3>
              <ul>
                {mission.materialsOptional.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </>
          )}
          {mission.optionalCosts.length > 0 && (
            <>
              <h3>Gastos opcionales</h3>
              <ul>
                {mission.optionalCosts.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </>
          )}
        </section>
      )}

      {variants.length > 0 && (
        <section className="detail-section" aria-labelledby="variants-h">
          <h2 id="variants-h">Variantes</h2>
          <dl className="variants">
            {variants.map((k) => (
              <div key={k} className="variant">
                <dt>{VARIANT_LABEL[k]}</dt>
                <dd>{mission.variants[k]}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {(mission.safetyNotes.length > 0 || mission.accessibilityNotes.length > 0) && (
        <section className="detail-section" aria-labelledby="care-h">
          <h2 id="care-h">Para tener en cuenta</h2>
          <ul>
            {[...mission.safetyNotes, ...mission.accessibilityNotes].map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </section>
      )}

      <section className="detail-section detail-done" aria-labelledby="done-h">
        {!done ? (
          <>
            <h2 id="done-h">¿Ya la hicieron?</h2>
            <p>Si la marcás como hecha, queda en “Hechas”.</p>
            <div className="button-row">
              <button type="button" className="btn btn--primary" onClick={() => markDone(mission.id)}>
                ¡La hicimos!
              </button>
              <Link to="/ideas" className="btn btn--secondary">
                Otro plan
              </Link>
            </div>
          </>
        ) : (
          <>
            <h2 id="done-h">¿Qué tal estuvo?</h2>
            <p className="choice-description">Opcional. La respuesta queda solo en este dispositivo.</p>
            <div className="button-row" role="group" aria-labelledby="done-h">
              {FEEDBACK_OPTIONS.map((o) => (
                <button
                  key={o.value}
                  type="button"
                  className="btn btn--chip"
                  aria-pressed={item?.feedback === o.value}
                  onClick={() => setFeedback(mission.id, o.value)}
                >
                  {o.label}
                </button>
              ))}
            </div>
            <div className="button-row">
              <WhatsAppButton mission={mission} />
              <ShareMenu path={ideaPath(mission.id)} text={mission.title} type="plan" id={mission.id} />
              <button type="button" className="btn btn--quiet" onClick={() => backToLater(mission.id)}>
                Volver a “Para después”
              </button>
              <Link to="/ideas" className="btn btn--secondary">
                Buscar otro plan
              </Link>
            </div>
          </>
        )}
      </section>
    </article>
  );
}
