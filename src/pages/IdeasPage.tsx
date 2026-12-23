import { Fragment, useEffect, useRef, type FormEvent } from 'react';
import { ChoiceGroup, type Choice } from '../components/ChoiceGroup';
import { ExploreTiles } from '../components/ExploreTiles';
import { todayInBuenosAires } from '../events/importer';
import { MissionCard } from '../components/MissionCard';
import { EspacioEnLista, EspacioPublicitario } from '../monetizacion/Anuncio';
import { PageHeading } from '../components/PageHeading';
import { IdeasTabs } from '../components/IdeasTabs';
import {
  AGE_BANDS,
  AGE_LABEL,
  AUDIENCE_HINT,
  AUDIENCE_LABEL,
  ENVIRONMENT_LABEL,
  RELAXED_LABEL,
  SETTING_LABEL,
  listToText,
} from '../domain/labels';
import type { Audience, Mission, SelectorPreferences } from '../domain/types';
import { ideaPath } from '../domain/share';
import { salidaConPath, WHO_SLUG } from '../events/salidaUrl';
import { Link } from '../router';
import { useAppState } from '../state/AppState';

const AUDIENCES: Audience[] = ['couple', 'friends', 'group', 'family'];

const AUDIENCE_CHOICES: Choice<Audience>[] = AUDIENCES.map((a) => ({
  value: a,
  label: AUDIENCE_LABEL[a],
  hint: AUDIENCE_HINT[a],
}));

const AGE_CHOICES: Choice<SelectorPreferences['ages']>[] = [
  ...AGE_BANDS.map((a) => ({ value: a, label: AGE_LABEL[a] })),
  { value: 'any' as const, label: 'Todas las edades' },
];

const DURATION_CHOICES: Choice<SelectorPreferences['duration']>[] = [
  { value: 'short', label: '30 a 60 min' },
  { value: 'medium', label: '1 a 2 h' },
  { value: 'long', label: 'Más de 2 h' },
  { value: 'any', label: 'Lo que surja' },
];

const BUDGET_CHOICES: Choice<SelectorPreferences['budget']>[] = [
  { value: 'free_required', label: 'Sin gastar' },
  { value: 'low_optional_cost', label: 'Algo chico, opcional' },
  { value: 'flexible', label: 'Flexible' },
];

const ENERGY_CHOICES: Choice<SelectorPreferences['energy']>[] = [
  { value: 'calm', label: 'Tranqui' },
  { value: 'active', label: 'Con movimiento' },
  { value: 'any', label: 'Da igual' },
];

const SETTING_CHOICES: Choice<SelectorPreferences['setting']>[] = [
  { value: 'home', label: 'En casa' },
  { value: 'out', label: 'Salir' },
  { value: 'either', label: 'Cualquiera' },
];

const ENVIRONMENT_CHOICES: Choice<SelectorPreferences['environment']>[] = [
  { value: 'indoors', label: 'Bajo techo' },
  { value: 'outdoors', label: 'Al aire libre' },
  { value: 'both', label: 'Da igual' },
];

function focusPageHeading() {
  document.querySelector<HTMLElement>('[data-page-heading]')?.focus();
}

function prefsSummary(p: SelectorPreferences): string {
  const parts = [
    AUDIENCE_LABEL[p.audience],
    p.audience === 'family' && p.ages !== 'any' ? AGE_LABEL[p.ages] : '',
    p.duration === 'any' ? 'Cualquier duración' : (DURATION_CHOICES.find((c) => c.value === p.duration)?.label ?? ''),
    BUDGET_CHOICES.find((c) => c.value === p.budget)?.label ?? '',
  ];
  if (p.energy !== 'any') parts.push(ENERGY_CHOICES.find((c) => c.value === p.energy)?.label ?? '');
  if (p.setting !== 'either') parts.push(SETTING_LABEL[p.setting]);
  if (p.environment !== 'both') parts.push(ENVIRONMENT_LABEL[p.environment]);
  return parts.filter(Boolean).join(' · ');
}

export function IdeasPage() {
  const { phase } = useAppState();
  return phase === 'results' ? <ResultsView /> : <SelectorView />;
}

/** Selector en una sola pantalla: lo esencial visible, el resto opcional y plegado. */
function SelectorView() {
  const { draftPrefs, setDraftPrefs, runRecommendation } = useAppState();
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      // Si se llegó desde resultados, el botón pulsado desapareció: no dejar el foco perdido.
      if (!document.activeElement || document.activeElement === document.body) focusPageHeading();
    }
  }, []);

  const update = <K extends keyof SelectorPreferences>(key: K, value: SelectorPreferences[K]) =>
    setDraftPrefs({ ...draftPrefs, [key]: value });

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    runRecommendation(draftPrefs);
  };

  const extrasChanged =
    draftPrefs.energy !== 'any' || draftPrefs.setting !== 'either' || draftPrefs.environment !== 'both';

  return (
    <div className="selector">
      <IdeasTabs />
      <PageHeading title="Contanos cómo salen" />
      <p className="lead lead--small">Todo es opcional: si no tocás nada, igual te tiramos planes.</p>

      <form onSubmit={onSubmit} className="selector-form" noValidate>
        <ChoiceGroup
          variant="chips"
          legend="¿Quiénes van?"
          name="audience"
          value={draftPrefs.audience}
          choices={AUDIENCE_CHOICES}
          onChange={(v) => update('audience', v)}
        />
        {draftPrefs.audience === 'family' && (
          <ChoiceGroup
            variant="chips"
            legend="¿Qué edad tienen los chicos?"
            name="ages"
            value={draftPrefs.ages}
            choices={AGE_CHOICES}
            onChange={(v) => update('ages', v)}
            description="Solo te mostramos planes pensados para esa edad."
          />
        )}
        <ChoiceGroup
          variant="chips"
          legend="¿Cuánto tiempo tienen?"
          name="duration"
          value={draftPrefs.duration}
          choices={DURATION_CHOICES}
          onChange={(v) => update('duration', v)}
        />
        <ChoiceGroup
          variant="chips"
          legend="¿Cuánto quieren gastar?"
          name="budget"
          value={draftPrefs.budget}
          choices={BUDGET_CHOICES}
          onChange={(v) => update('budget', v)}
          description="Con las dos primeras nunca aparece algo que obligue a gastar."
        />

        <details className="more-filters" open={extrasChanged || undefined}>
          <summary>Más opciones: energía y lugar</summary>
          <ChoiceGroup
            variant="chips"
            legend="¿Tranqui o con movimiento?"
            name="energy"
            value={draftPrefs.energy}
            choices={ENERGY_CHOICES}
            onChange={(v) => update('energy', v)}
          />
          <ChoiceGroup
            variant="chips"
            legend="¿Se quedan o salen?"
            name="setting"
            value={draftPrefs.setting}
            choices={SETTING_CHOICES}
            onChange={(v) => update('setting', v)}
          />
          <ChoiceGroup
            variant="chips"
            legend="¿Bajo techo o al aire libre?"
            name="environment"
            value={draftPrefs.environment}
            choices={ENVIRONMENT_CHOICES}
            onChange={(v) => update('environment', v)}
          />
        </details>

        <div className="selector-nav">
          <button type="submit" className="btn btn--primary btn--large">
            Dale, mostrame
          </button>
        </div>
      </form>
      <ExploreTiles today={todayInBuenosAires(new Date())} where="planes" title="Más formas de armar el plan" />
      <AllIdeas />
    </div>
  );
}

/** Índice de todas las ideas (plegado): cada página de idea queda enlazada para los buscadores. */
function AllIdeas() {
  const { catalog } = useAppState();
  if (catalog.length === 0) return null;
  return (
    <details className="month-more">
      <summary>Ver las {catalog.length} ideas</summary>
      <ul className="link-list">
        {catalog.map((m) => (
          <li key={m.id}>
            <Link to={ideaPath(m.id)}>{m.title}</Link>
          </li>
        ))}
      </ul>
    </details>
  );
}

function ResultsView() {
  const { session, catalog, runRecommendation, seeAgain, setPhase } = useAppState();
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

  let title: string;
  if (catalog.length === 0) title = 'Todavía no hay ideas publicadas';
  else if (n === 0 && result.allSeen) title = 'Ya viste todo lo que hay para esto';
  else if (n === 0) title = 'Con estos filtros no encontramos nada';
  else if (n === 3) title = 'Tres planes que pintan';
  else title = `Encontramos ${n} ${n === 1 ? 'plan' : 'planes'} con estos filtros`;

  return (
    <div className="results">
      {/* Las pestañas de Ideas también en los resultados (dueño, 08/12/2026: "A tu medida no tiene la barra"). */}
      <IdeasTabs />
      <PageHeading title={title} />

      <div className="quick-audience chip-row" role="group" aria-label="Cambiar quiénes van">
        {AUDIENCES.map((a) => (
          <button
            key={a}
            type="button"
            className="btn btn--chip"
            aria-pressed={result.prefs.audience === a}
            onClick={() => {
              if (result.prefs.audience !== a) runRecommendation({ ...result.prefs, audience: a });
            }}
          >
            {AUDIENCE_LABEL[a]}
          </button>
        ))}
      </div>

      {result.prefs.audience === 'family' && (
        <div className="quick-audience chip-row" role="group" aria-label="Edad de los chicos">
          {AGE_CHOICES.map((c) => (
            <button
              key={c.value}
              type="button"
              className="btn btn--chip"
              aria-pressed={result.prefs.ages === c.value}
              onClick={() => {
                if (result.prefs.ages !== c.value) runRecommendation({ ...result.prefs, ages: c.value });
              }}
            >
              {c.label}
            </button>
          ))}
        </div>
      )}

      <p className="results-summary">
        <span className="visually-hidden">Tu búsqueda: </span>
        {prefsSummary(result.prefs)} ·{' '}
        <button type="button" className="link-button" onClick={() => setPhase('selector')}>
          Ajustar filtros
        </button>
      </p>

      {catalog.length === 0 && (
        <p className="notice notice--info">
          El catálogo está en revisión editorial y esta versión todavía no tiene ideas aprobadas.
        </p>
      )}

      {result.recycled && n > 0 && (
        <p className="notice notice--info">
          Ya te mostramos todas las ideas para esta búsqueda. Acá van de nuevo los que mejor encajan.
        </p>
      )}

      {result.relaxed.length > 0 && n > 0 && (
        <p className="notice notice--info">
          No había planes con todo lo que pediste, así que no tuvimos en cuenta{' '}
          {listToText(result.relaxed.map((d) => RELAXED_LABEL[d]))}. Tiempo, presupuesto y lugar
          se respetaron.
        </p>
      )}

      {n === 0 && catalog.length > 0 && !result.allSeen && (
        <p className="notice notice--info">
          Ningún plan cumple todo lo que elegiste. Probá cambiar quiénes van, el tiempo o el presupuesto.
        </p>
      )}

      {n > 0 && (
        <>
          <p className="results-intro">Elegí el que más te cope. Lo podés adaptar o pasar a otro.</p>
          <ul className="card-list">
            {missions.map((m, i) => (
              <Fragment key={m.id}>
                <li>
                  <MissionCard mission={m} />
                </li>
                {i === 2 && <EspacioEnLista espacio="listado-tarjeta" seccion="ideas" />}
                {i === 11 && missions.length > 12 && <EspacioEnLista espacio="listado-banner" seccion="ideas" />}
              </Fragment>
            ))}
          </ul>
          <EspacioPublicitario espacio="listado-final" seccion="ideas" />
        </>
      )}

      {/* Una sola herramienta para decidir (PRO-03, 11/12/2026): para salir de verdad, Armá tu salida, ya con el público elegido. */}
      <p className="hero-more">
        <Link to={salidaConPath(result.prefs.audience)} className={n === 0 ? 'btn btn--primary' : undefined} data-ev="explore" data-ev-id={`salida-${WHO_SLUG[result.prefs.audience]}`} data-ev-label="ideas_resultados">
          {n === 0 ? 'Probá con Armá tu salida: planes reales de la agenda' : '¿Preferís salir? Armá tu salida con planes reales de la agenda'}
        </Link>
      </p>

      {result.prefs.audience === 'family' && (
        <p className="hero-more">
          <Link to="/familia">Ver todos los planes en familia, por edad</Link>
        </p>
      )}

      <div className="button-row results-actions">
        {result.allSeen ? (
          <button type="button" className="btn btn--primary" onClick={seeAgain}>
            Mostrámelos de nuevo
          </button>
        ) : (
          n > 0 && (
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => runRecommendation(result.prefs)}
            >
              Mostrame otros
            </button>
          )
        )}
      </div>
      <ExploreTiles today={todayInBuenosAires(new Date())} where="planes" title="Más formas de armar el plan" />
    </div>
  );
}
