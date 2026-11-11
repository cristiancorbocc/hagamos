import { useEffect, useRef, type FormEvent } from 'react';
import { ChoiceGroup, type Choice } from '../components/ChoiceGroup';
import { MissionCard } from '../components/MissionCard';
import { PageHeading } from '../components/PageHeading';
import { ENVIRONMENT_LABEL, RELAXED_LABEL, SETTING_LABEL, listToText } from '../domain/labels';
import { SURPRISE_PREFERENCES } from '../domain/recommender';
import type { Mission, SelectorPreferences } from '../domain/types';
import { useAppState } from '../state/AppState';

const DURATION_CHOICES: Choice<SelectorPreferences['duration']>[] = [
  { value: 'short', label: 'Un rato', hint: 'Entre 30 y 60 minutos' },
  { value: 'medium', label: 'Una tarde corta', hint: 'Entre 1 y 2 horas' },
  { value: 'long', label: 'Sin apuro', hint: 'Más de 2 horas' },
  { value: 'any', label: 'Lo que surja', hint: 'Cualquier duración' },
];

const BUDGET_CHOICES: Choice<SelectorPreferences['budget']>[] = [
  { value: 'free_required', label: 'Sin gastar', hint: 'Nada que haya que pagar' },
  { value: 'low_optional_cost', label: 'Algo chico, opcional', hint: 'Puede haber un gasto menor, nunca obligatorio' },
  { value: 'flexible', label: 'Flexible', hint: 'Pueden aparecer planes con gasto' },
];

const ENERGY_CHOICES: Choice<SelectorPreferences['energy']>[] = [
  { value: 'calm', label: 'Tranqui' },
  { value: 'active', label: 'Con movimiento' },
  { value: 'any', label: 'Da igual' },
];

const SETTING_CHOICES: Choice<SelectorPreferences['setting']>[] = [
  { value: 'home', label: 'Nos quedamos en casa' },
  { value: 'out', label: 'Salimos' },
  { value: 'either', label: 'Cualquiera de las dos' },
];

const ENVIRONMENT_CHOICES: Choice<SelectorPreferences['environment']>[] = [
  { value: 'indoors', label: 'Bajo techo' },
  { value: 'outdoors', label: 'Al aire libre' },
  { value: 'both', label: 'Da igual' },
];

const TOTAL_STEPS = 4;

function focusPageHeading() {
  document.querySelector<HTMLElement>('[data-page-heading]')?.focus();
}

function prefsSummary(p: SelectorPreferences): string {
  const parts = [
    DURATION_CHOICES.find((c) => c.value === p.duration)?.hint ?? '',
    BUDGET_CHOICES.find((c) => c.value === p.budget)?.label ?? '',
    p.energy === 'any' ? 'Cualquier energía' : (ENERGY_CHOICES.find((c) => c.value === p.energy)?.label ?? ''),
    p.setting === 'either' ? 'En casa o afuera' : SETTING_LABEL[p.setting],
  ];
  if (p.environment !== 'both') parts.push(ENVIRONMENT_LABEL[p.environment]);
  return parts.filter(Boolean).join(' · ');
}

export function IdeasPage() {
  const { phase } = useAppState();
  return phase === 'results' ? <ResultsView /> : <SelectorView />;
}

function SelectorView() {
  const { step, setStep, draftPrefs, setDraftPrefs, runRecommendation } = useAppState();
  const stepRef = useRef<HTMLParagraphElement>(null);
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      // Si se llegó desde resultados, el botón pulsado desapareció: no dejar el foco perdido.
      if (!document.activeElement || document.activeElement === document.body) focusPageHeading();
      return;
    }
    stepRef.current?.focus();
  }, [step]);

  const update = <K extends keyof SelectorPreferences>(key: K, value: SelectorPreferences[K]) =>
    setDraftPrefs({ ...draftPrefs, [key]: value });

  const isLast = step === TOTAL_STEPS - 1;

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (isLast) runRecommendation(draftPrefs);
    else setStep(step + 1);
  };

  return (
    <div className="selector">
      <PageHeading title="¿Qué hacemos hoy?" />
      <p ref={stepRef} tabIndex={-1} className="step-count">
        Paso {step + 1} de {TOTAL_STEPS}
      </p>
      <div className="progress" aria-hidden="true">
        <span className={`progress-bar progress-bar--${step + 1}`} />
      </div>

      <form onSubmit={onSubmit} className="selector-form" noValidate>
        {step === 0 && (
          <ChoiceGroup
            legend="¿Cuánto tiempo tienen?"
            name="duration"
            value={draftPrefs.duration}
            choices={DURATION_CHOICES}
            onChange={(v) => update('duration', v)}
            description="Los tiempos son aproximados."
          />
        )}
        {step === 1 && (
          <ChoiceGroup
            legend="¿Qué presupuesto les queda cómodo?"
            name="budget"
            value={draftPrefs.budget}
            choices={BUDGET_CHOICES}
            onChange={(v) => update('budget', v)}
            description="Con las dos primeras opciones nunca les vamos a proponer algo que obligue a gastar."
          />
        )}
        {step === 2 && (
          <ChoiceGroup
            legend="¿Hoy pinta tranqui o con movimiento?"
            name="energy"
            value={draftPrefs.energy}
            choices={ENERGY_CHOICES}
            onChange={(v) => update('energy', v)}
          />
        )}
        {step === 3 && (
          <>
            <ChoiceGroup
              legend="¿Se quedan o salen?"
              name="setting"
              value={draftPrefs.setting}
              choices={SETTING_CHOICES}
              onChange={(v) => update('setting', v)}
            />
            <ChoiceGroup
              legend="¿Bajo techo o al aire libre? (opcional)"
              legendClassName="choice-legend choice-legend--secondary"
              name="environment"
              value={draftPrefs.environment}
              choices={ENVIRONMENT_CHOICES}
              onChange={(v) => update('environment', v)}
            />
          </>
        )}

        <div className="selector-nav">
          {step > 0 && (
            <button type="button" className="btn btn--secondary" onClick={() => setStep(step - 1)}>
              Atrás
            </button>
          )}
          <button type="submit" className="btn btn--primary">
            {isLast ? 'Ver ideas' : 'Siguiente'}
          </button>
        </div>
      </form>

      <div className="selector-surprise">
        <p>¿Sin ganas de elegir?</p>
        <button
          type="button"
          className="btn btn--quiet"
          onClick={() => runRecommendation(SURPRISE_PREFERENCES)}
        >
          Sorpréndannos
        </button>
      </div>
    </div>
  );
}

function ResultsView() {
  const { session, catalog, runRecommendation, seeAgain, setPhase, setStep } = useAppState();
  const result = session.result;

  // Cada tanda nueva lleva el foco al título para que se anuncie el resultado.
  useEffect(() => {
    focusPageHeading();
  }, [result]);

  if (!result) {
    // Estado imposible en la práctica; salida clara igualmente.
    return (
      <div>
        <PageHeading title="¿Qué hacemos hoy?" />
        <button type="button" className="btn btn--primary" onClick={() => setPhase('selector')}>
          Empezar
        </button>
      </div>
    );
  }

  const missions = result.ids
    .map((id) => catalog.find((m) => m.id === id))
    .filter((m): m is Mission => m !== undefined);
  const n = missions.length;

  const change = () => {
    setStep(0);
    setPhase('selector');
  };

  let title: string;
  if (catalog.length === 0) title = 'Todavía no hay ideas publicadas';
  else if (n === 0 && result.allSeen) title = 'Ya vieron todas las ideas para estas respuestas';
  else if (n === 0) title = 'No encontramos ideas con estos filtros';
  else if (n === 3) title = 'Tres ideas para ustedes.';
  else title = `Encontramos ${n} ${n === 1 ? 'idea' : 'ideas'} con estos filtros`;

  return (
    <div className="results">
      <PageHeading title={title} />
      <p className="results-summary">
        <span className="visually-hidden">Sus respuestas: </span>
        {prefsSummary(result.prefs)}
      </p>

      {catalog.length === 0 && (
        <p className="notice notice--info">
          El catálogo está en revisión editorial y esta versión todavía no tiene ideas aprobadas.
        </p>
      )}

      {result.relaxed.length > 0 && n > 0 && (
        <p className="notice notice--info">
          No había ideas con todas sus preferencias, así que no tuvimos en cuenta{' '}
          {listToText(result.relaxed.map((d) => RELAXED_LABEL[d]))}. Tiempo, presupuesto y lugar
          se respetaron.
        </p>
      )}

      {n === 0 && catalog.length > 0 && !result.allSeen && (
        <p className="notice notice--info">
          Ninguna idea respeta a la vez el tiempo, el presupuesto y el lugar que eligieron. Prueben
          cambiar alguna respuesta.
        </p>
      )}

      {n > 0 && (
        <>
          <p className="results-intro">Elijan una que les cope. Pueden adaptarla o pasar a otra.</p>
          <ul className="card-list">
            {missions.map((m) => (
              <li key={m.id}>
                <MissionCard mission={m} />
              </li>
            ))}
          </ul>
        </>
      )}

      <div className="button-row results-actions">
        {result.allSeen ? (
          <button type="button" className="btn btn--primary" onClick={seeAgain}>
            Verlas de nuevo
          </button>
        ) : (
          n > 0 && (
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => runRecommendation(result.prefs)}
            >
              Otra tanda
            </button>
          )
        )}
        <button type="button" className="btn btn--secondary" onClick={change}>
          Cambiar respuestas
        </button>
      </div>
    </div>
  );
}
