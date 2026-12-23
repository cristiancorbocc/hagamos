import { useEffect, useMemo, useState } from 'react';
import '../components/MiSalida.css';
import './SalidaPage.css';
import { PageHeading } from '../components/PageHeading';
import { Albus } from '../components/Albus';
import { ElegiPorMi } from '../components/ElegiPorMi';
import { IdeasTabs } from '../components/IdeasTabs';
import { PhotoScope, ReservarFotos, useCardImage } from '../components/PhotoScope';
import { SITE_URL } from '../config/site';
import { whatsappHref } from '../domain/shareLinks';
import type { Audience } from '../domain/types';
import { AGENDA_EVENTS, formatLongDay } from '../events/agenda';
import { todayInBuenosAires, type AgendaEvent } from '../events/importer';
import { SALIDA_PATH, SALIDA_FAQ } from '../events/salidaPage';
import { SALIDA_WHEN, SALIDA_WHO, salidaFromQuery, salidaQuery, type SalidaWhen } from '../events/salida';
import { ZONES, type Zone } from '../events/zones';
import { QUIZ_PATH } from '../domain/quiz';
import { addStops, sameStop } from '../salida/miSalida';
import { FRANJAS, FRANJA_LABEL, MOMENTO_LABEL, buildPlanes, cambiarPaso, planElegido, planFromQuery, planQueryExtra, type Fijos, type Franja, type Momento, type Plan, type PlanInput } from '../salida/plan';
import { cuandoFrase, opcionesWhatsappText, planWhatsappText, totalAPie } from '../salida/planTexto';
import { legLabel, legs, resolveStop, WALK_LIMIT_MIN, type ResolvedStop } from '../salida/resolve';
import { Link, escribirDireccion, useEstadoDeLaDireccion } from '../router';
import { useAnnounce } from '../state/AppState';
import { classify, loadClima } from '../weather/clima';

const onSalidaUrl = () => typeof window !== 'undefined' && window.location.pathname.startsWith(SALIDA_PATH);
const WHENS = Object.keys(SALIDA_WHEN) as SalidaWhen[];
const WHOS = Object.keys(SALIDA_WHO) as Audience[];
const MOMENTOS = Object.keys(MOMENTO_LABEL) as Momento[];

/** Lo que vive en la dirección: los filtros, la opción elegida y, si alguien cambió un paso o mandó el link, los pasos. */
interface Estado {
  input: PlanInput;
  opcion: number;
  fijos: Fijos | null;
}

const estadoFromQuery = (search: string): Estado => planFromQuery(search, salidaFromQuery(search));

/** ?cuando=…&con=…&zona=…&gratis=1 (salidaQuery) + lo propio del plan (momento, techo, opción o pasos fijados). */
function planQuery(e: Estado, plan: Plan | null): string {
  const base = salidaQuery(e.input).replace(/^\?/, '');
  const parts = [base, ...planQueryExtra(e.input, e.opcion, plan, e.fijos !== null)].filter(Boolean);
  return parts.length ? `?${parts.join('&')}` : '';
}

/** Los pasos de un plan, tal cual, para fijarlos en el link. */
const fijosDe = (plan: Plan): Fijos => Object.fromEntries(plan.pasos.map((p) => [p.franja, p.stop]));

/** El link que reproduce ese plan entero (con sus pasos fijados): para mandarlo al grupo. */
const planUrl = (input: PlanInput, plan: Plan) => `${SITE_URL}${SALIDA_PATH}${planQuery({ input, opcion: 0, fijos: fijosDe(plan) }, plan)}`;

function Chips<T extends string>({ label, options, value, onChange, names }: { label: string; options: readonly T[]; value: T; onChange: (v: T) => void; names: (v: T) => string }) {
  return (
    <fieldset className="salida-chips">
      <legend>{label}</legend>
      {options.map((o) => (
        <button key={o} type="button" className="btn btn--chip" aria-pressed={o === value} onClick={() => onChange(o)}>
          {names(o)}
        </button>
      ))}
    </fieldset>
  );
}

/** Un paso del plan: franja, foto chica (exacta o de referencia, con su aviso), qué es, dónde, cuándo y "Cambiar este paso". */
function Paso({ r, franja, n, onCambiar }: { r: ResolvedStop; franja: Franja; n: number; onCambiar: (() => void) | null }) {
  const img = useCardImage(`${r.stop.k}-${r.stop.id}`, r.clave, r.photo);
  return (
    <div className="salida-parada itinerario__parada salida-paso">
      <span className="salida-parada__n" aria-hidden="true">
        {n}
      </span>
      <div className="salida-parada__body">
        <span className="salida-paso__franja">{FRANJA_LABEL[franja]}</span>
        <Link to={r.path} className="salida-parada__title">
          {r.title}
        </Link>
        <span className="salida-parada__meta">
          {r.kind} · {r.where}
          {r.free && ' · Gratis'}
        </span>
        {r.when && <span className="salida-parada__meta">{r.when}</span>}
        {onCambiar && (
          <button type="button" className="link-button salida-paso__cambiar" onClick={onCambiar} data-ev="filtro" data-ev-type="salida" data-ev-label={`cambiar_${franja}`}>
            Cambiar este paso<span className="visually-hidden">: {r.title}</span>
          </button>
        )}
      </div>
      {img && (
        <span className="itinerario__foto">
          <img src={img.src} alt="" width={72} height={72} loading="lazy" decoding="async" />
          {img.illustrative && <b className="ilustrativa">Ilustrativa</b>}
        </span>
      )}
    </div>
  );
}

/** Sin plan se afloja lo que más achica (zona, gratis, bajo techo) y, si hace falta, se mira el finde: nunca una pantalla muerta. */
function planAlternativo(input: PlanInput, events: readonly AgendaEvent[], today: string): { plan: Plan; input: PlanInput } | null {
  const suelto = { ...input, zone: null, free: false, techo: false };
  const candidatos: PlanInput[] = [suelto, { ...suelto, momento: input.momento === 'noche' ? 'tarde' : 'noche' }, { ...suelto, when: 'finde' }];
  for (const cand of candidatos) {
    const plan = buildPlanes(cand, events, today, undefined, 1)[0];
    if (plan) return { plan, input: cand };
  }
  return null;
}

/**
 * Armá tu salida (18/12/2026): cuándo, a qué hora, con quién y por dónde → la tarde o la noche resuelta, con algo antes,
 * el plan y algo después, todo cerca y con los minutos a pie. Cada paso se cambia solo, y el link reproduce el plan.
 */
export function SalidaPage({ events = AGENDA_EVENTS, now }: { events?: readonly AgendaEvent[]; now?: Date }) {
  const today = todayInBuenosAires(now ?? new Date());
  const announce = useAnnounce();
  // La elección viene de la dirección (?con=amigos: así llega desde "¿Con quién salís?" de la portada, PRO-01); en el
  // pre-render y al hidratar, la de por defecto, y ya montada, la del link (PRO-06: ver useEstadoDeLaDireccion).
  const [estado, setEstado, leida] = useEstadoDeLaDireccion<Estado>(estadoFromQuery, onSalidaUrl);
  const { input } = estado;
  const { plan, opciones } = useMemo(() => planElegido(input, estado.opcion, estado.fijos, events, today), [input, estado.opcion, estado.fijos, events, today]);
  const pasos = useMemo(() => {
    const at = now ?? new Date(`${today}T15:00:00Z`);
    return plan ? plan.pasos.map((p) => ({ paso: p, r: resolveStop(p.stop, at, events) })).filter((x): x is { paso: Plan['pasos'][number]; r: ResolvedStop } => x.r !== null) : [];
  }, [plan, events, now, today]);
  // El siguiente candidato de cada paso, ya calculado: "Cambiar este paso" solo aparece si hay otra opción.
  const siguientes = useMemo(() => {
    const out: Partial<Record<Franja, Plan>> = {};
    if (plan) for (const f of FRANJAS) if (plan.pasos.some((p) => p.franja === f)) out[f] = cambiarPaso(plan, f, input, events, today) ?? undefined;
    return out;
  }, [plan, input, events, today]);
  const alt = plan ? null : planAlternativo(input, events, today);

  // Filtros nuevos: plan nuevo (la opción y los pasos fijados se sueltan).
  const set = (patch: Partial<PlanInput>) => setEstado((v) => ({ input: { ...v.input, ...patch }, opcion: 0, fijos: null }));

  // La elección queda en la dirección: se puede compartir o volver a abrir tal cual.
  useEffect(() => {
    if (!leida) return;
    if (onSalidaUrl()) escribirDireccion(SALIDA_PATH, planQuery(estado, plan));
  }, [estado, plan, leida]);

  // Si el pronóstico de hoy da lluvia, se sugiere armarla bajo techo (lo decide la persona: así el link reproduce el plan).
  const [llueve, setLlueve] = useState(false);
  useEffect(() => {
    if (!leida || input.when !== 'hoy') return;
    let alive = true;
    let store: Storage | null = null;
    try {
      store = window.localStorage;
    } catch {
      store = null;
    }
    void loadClima(window.fetch.bind(window), store).then((c) => {
      if (alive && c) setLlueve(classify(c) === 'lluvia');
    });
    return () => {
      alive = false;
    };
  }, [leida, input.when]);

  const tramos = legs(pasos.map((x) => x.r));
  const aPie = totalAPie(
    tramos.map((t) => t.minutes),
    WALK_LIMIT_MIN,
  );
  const cuando = plan ? cuandoFrase(plan.day, today, input.momento) : '';
  const principal = plan?.pasos.find((p) => p.franja === 'principal');
  const guardar = () => {
    const r = addStops(pasos.map((x) => x.r.stop));
    if (!r) announce('Tu navegador no nos deja guardar (¿modo incógnito?).');
    else announce(r.sumadas ? 'Listo: el plan quedó en Mi lista.' : 'Este plan ya estaba en Mi lista.');
  };
  const opcionesTexto = () => {
    const items = opciones.flatMap((o) => {
      const main = o.pasos.find((p) => p.franja === 'principal')!;
      const r = resolveStop(main.stop, now ?? new Date(`${today}T15:00:00Z`), events);
      return r ? [{ title: r.title, where: r.where, url: planUrl(input, o) }] : [];
    });
    return opcionesWhatsappText(items, cuando);
  };

  const zoneOptions = ['todas', ...ZONES] as const;
  return (
    <div className="salida">
      <IdeasTabs />
      <header className="salida-hero">
        <div>
          <PageHeading title="Armá tu salida" />
          <p className="lead lead--small">Te armamos la tarde o la noche entera: algo antes, el plan y dónde comer o caminar después, todo cerca y a pie. Lista para mandar al grupo.</p>
          <ol className="salida-hero__pasos" aria-label="Cómo funciona">
            <li>Elegí cuándo y con quién</li>
            <li>Cambiá el paso que no te cierre</li>
            <li>Mandalo al grupo</li>
          </ol>
        </div>
        <Albus pose="guino" size={96} className="salida-hero__albus" />
      </header>

      {/* Las elecciones, plegadas en una línea (18/12/2026): en el celular el plan se ve sin bajar. Se abre con "Cambiar". */}
      <details className="salida-ajustes">
        <summary>
          <span className="salida-ajustes__resumen">
            {[SALIDA_WHEN[input.when], MOMENTO_LABEL[input.momento].toLowerCase(), SALIDA_WHO[input.who].toLowerCase(), input.zone ?? 'toda la ciudad', input.free && 'gratis', input.techo && 'bajo techo']
              .filter(Boolean)
              .join(' · ')}
          </span>
          <span className="salida-ajustes__cambiar" aria-hidden="true">
            Cambiar
          </span>
          <span className="salida-ajustes__listo" aria-hidden="true">
            Listo
          </span>
        </summary>
      <div className="salida-form">
        <Chips label="¿Cuándo?" options={WHENS} value={input.when} onChange={(when) => set({ when })} names={(w) => SALIDA_WHEN[w]} />
        <Chips label="¿A qué hora?" options={MOMENTOS} value={input.momento} onChange={(momento) => set({ momento })} names={(m) => MOMENTO_LABEL[m]} />
        <Chips label="¿Con quién?" options={WHOS} value={input.who} onChange={(who) => set({ who })} names={(w) => SALIDA_WHO[w]} />
        <Chips label="¿Por dónde?" options={zoneOptions} value={input.zone ?? 'todas'} onChange={(z) => set({ zone: z === 'todas' ? null : (z as Zone) })} names={(z) => (z === 'todas' ? 'Toda la ciudad' : z)} />
        <div className="salida-toggles">
          <label className="salida-free">
            <input type="checkbox" checked={input.free} onChange={(e) => set({ free: e.target.checked })} /> Solo planes gratis
          </label>
          <label className="salida-free">
            <input type="checkbox" checked={input.techo} onChange={(e) => set({ techo: e.target.checked })} /> Bajo techo
          </label>
        </div>
        {llueve && !input.techo && (
          <p className="salida-clima" role="status">
            El pronóstico de hoy da lluvia.{' '}
            <button type="button" className="link-button" onClick={() => set({ techo: true })} data-ev="weather_pick" data-ev-type="salida" data-ev-label="lluvia">
              Armarla bajo techo
            </button>
          </p>
        )}
      </div>
      </details>

      <section aria-live="polite" aria-labelledby="salida-results" className="salida-resultado">
        <h2 id="salida-results" className="section-title">
          {plan ? `Tu plan para ${cuando}` : 'No encontramos un plan con todo eso'}
        </h2>
        {opciones.length > 1 && (
          <div className="salida-opciones" role="group" aria-label="Opciones de plan">
            {opciones.map((o, i) => {
              const main = o.pasos.find((p) => p.franja === 'principal')!;
              const activa = principal ? sameStop(main.stop, principal.stop) : false;
              return (
                <button
                  key={`${main.stop.k}-${main.stop.id}`}
                  type="button"
                  className="btn btn--chip"
                  aria-pressed={activa}
                  onClick={() => setEstado((v) => ({ ...v, opcion: i, fijos: null }))}
                  data-ev="filtro"
                  data-ev-type="salida"
                  data-ev-label={`opcion_${i + 1}`}
                >
                  Opción {i + 1}
                </button>
              );
            })}
          </div>
        )}

        {plan && (
          <article className="salida-plan" aria-labelledby="salida-results">
            <p className="salida-zone">
              {plan.zone}
              {plan.feriado ? ' · Feriado' : ''}
            </p>
            {/* Fotos de referencia sin repetir dentro del plan; se reparten de nuevo con cada plan. */}
            <PhotoScope key={pasos.map(({ r }) => `${r.stop.k}-${r.stop.id}`).join('|')}>
              <ReservarFotos fotos={pasos.map(({ r }) => r.photo)} />
              <ol className="salida-lista itinerario salida-pasos" aria-label="Pasos del plan">
                {pasos.map(({ paso, r }, i) => {
                  const next = siguientes[paso.franja];
                  return (
                    <li key={paso.franja}>
                      {i > 0 && <p className="salida-tramo">{legLabel(tramos[i - 1]!)}</p>}
                      <Paso r={r} franja={paso.franja} n={i + 1} onCambiar={next ? () => setEstado((v) => ({ ...v, fijos: fijosDe(next) })) : null} />
                    </li>
                  );
                })}
              </ol>
            </PhotoScope>
            {aPie !== null && <p className="salida-total">Todo cerca: unos {aPie} minutos a pie entre una cosa y otra (aproximado).</p>}
            {plan.feriado && <p className="salida-aviso">El {formatLongDay(plan.day)} es feriado: muchos lugares cambian el horario.</p>}
            <p className="salida-aviso">Horarios y entradas: confirmalos en la fuente de cada uno antes de salir.</p>
            <div className="card-actions salida-plan__acciones">
              <a
                className="btn btn--primary"
                href={whatsappHref(planWhatsappText(plan, pasos.map((x) => x.r), cuando, planUrl(input, plan), aPie), 'salida')}
                target="_blank"
                rel="noopener noreferrer"
                data-ev="share"
                data-ev-type="salida"
                data-ev-label="salida_whatsapp"
              >
                Mandar al grupo<span className="visually-hidden"> por WhatsApp (se abre en otra pestaña)</span>
              </a>
              <button type="button" className="btn btn--secondary" onClick={guardar} data-ev="save_plan" data-ev-type="salida">
                Guardar en Mi lista
              </button>
            </div>
            {opciones.length > 1 && (
              <p className="salida-plan__opciones">
                ¿No se deciden?{' '}
                <a href={whatsappHref(opcionesTexto(), 'salida')} target="_blank" rel="noopener noreferrer" data-ev="share" data-ev-type="salida" data-ev-label="salida_opciones_whatsapp">
                  Mandá las {opciones.length} opciones al grupo para que elijan<span className="visually-hidden"> por WhatsApp (se abre en otra pestaña)</span>
                </a>
              </p>
            )}
          </article>
        )}

        {!plan && (
          <div className="salida-vacia">
            <p>Probá con otra zona, otra hora u otro día: la agenda cambia todos los días.</p>
            {alt && (
              <p>
                Mientras tanto, esto sí se puede ({alt.plan.zone}, {cuandoFrase(alt.plan.day, today, alt.input.momento)}).{' '}
                <button type="button" className="link-button" onClick={() => setEstado({ input: alt.input, opcion: 0, fijos: null })} data-ev="explore" data-ev-label="salida_alternativa">
                  Ver este plan
                </button>
              </p>
            )}
            <p>
              O mirá <Link to="/agenda">toda la agenda</Link>, <Link to="/lugares">los lugares</Link> o <Link to="/escapadas">las escapadas</Link>.
            </p>
          </div>
        )}
      </section>

      {/* Puerta única (UX-12, 22/12/2026): las otras formas de elegir son atajos acá adentro. Con quién y gratis ya están
          elegidos arriba; si cambian, se empieza de nuevo. */}
      <ElegiPorMi key={`${input.who}-${input.free}`} audience={input.who} gratis={input.free} sinPublico />
      <nav className="salida-atajos" aria-label="Otras formas de elegir">
        <Link to={QUIZ_PATH} data-ev="explore" data-ev-id="quiz" data-ev-label="salida_atajo">
          <strong>¿Qué plan va con vos?</strong>
          <span>Cuatro preguntas y un plan</span>
        </Link>
        <Link to="/ideas" data-ev="explore" data-ev-id="ideas" data-ev-label="salida_atajo">
          <strong>Todas las ideas</strong>
          <span>Por tiempo, plata y energía, también para casa</span>
        </Link>
      </nav>

      <section className="agenda-faq" aria-labelledby="salida-faq">
        <h2 id="salida-faq" className="section-title">
          Preguntas frecuentes
        </h2>
        <dl>
          {SALIDA_FAQ.map((f) => (
            <div key={f.q}>
              <dt>{f.q}</dt>
              <dd>{f.a}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
