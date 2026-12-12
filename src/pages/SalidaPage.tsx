import { useEffect, useMemo } from 'react';
import { PageHeading } from '../components/PageHeading';
import { SITE_URL } from '../config/site';
import { whatsappHref } from '../domain/shareLinks';
import type { Audience } from '../domain/types';
import { AGENDA_EVENTS, agendaPath, displayTitle, formatDates } from '../events/agenda';
import { todayInBuenosAires, type AgendaEvent } from '../events/importer';
import { SALIDA_PATH, SALIDA_FAQ } from '../events/salidaPage';
import { SALIDA_WHEN, SALIDA_WHO, buildSalidas, salidaFromQuery, salidaQuery, type Salida, type SalidaInput, type SalidaWhen } from '../events/salida';
import { ZONES, type Zone } from '../events/zones';
import { placePath } from '../places/paths';
import { Link, escribirDireccion, useEstadoDeLaDireccion } from '../router';

const onSalidaUrl = () => typeof window !== 'undefined' && window.location.pathname.startsWith(SALIDA_PATH);
const WHENS = Object.keys(SALIDA_WHEN) as SalidaWhen[];
const WHOS = Object.keys(SALIDA_WHO) as Audience[];

function stepTitle(s: Salida['first']): string {
  return s.kind === 'event' ? displayTitle(s.event.title) : s.place.name;
}

/** Mensaje de WhatsApp con la salida entera y el link para verla en el sitio. */
export function salidaWhatsapp(s: Salida, input: SalidaInput, today: string): string {
  const first = s.first.kind === 'event' ? `${stepTitle(s.first)} (${formatDates(s.first.event, today)}${s.first.event.venue ? `, ${s.first.event.venue}` : ''})` : `${s.first.place.name} (${s.first.place.barrio})`;
  const then = s.then ? `\nDespués: ${s.then.name} (${s.then.barrio})` : '';
  const text = `Che, ¿hagamos esto? ${SALIDA_WHEN[input.when].toLowerCase()}:\nPrimero: ${first}${then}\n${SITE_URL}${SALIDA_PATH}${salidaQuery(input)}`;
  return whatsappHref(text, 'salida');
}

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

/** Sin resultado se afloja lo que más achica (zona y "gratis") y, si hace falta, se mira el finde: nunca una pantalla muerta. */
function salidaAlternativa(input: SalidaInput, events: readonly AgendaEvent[], today: string): { salida: Salida; input: SalidaInput } | null {
  const candidatas: SalidaInput[] = [{ ...input, zone: null, free: false }, { ...input, zone: null, free: false, when: 'finde' }];
  for (const cand of candidatas) {
    const salida = buildSalidas(cand, events, today, undefined, 1)[0];
    if (salida) return { salida, input: cand };
  }
  return null;
}

/** Armá tu salida: cuándo, con quién, zona y si tiene que ser gratis → una salida completa en la misma zona. */
export function SalidaPage({ events = AGENDA_EVENTS, now }: { events?: readonly AgendaEvent[]; now?: Date }) {
  const today = todayInBuenosAires(now ?? new Date());
  // La elección viene de la dirección (?con=amigos: así llega desde "¿Con quién salís?" de la portada, PRO-01); en el
  // pre-render y al hidratar, la de por defecto, y ya montada, la del link (PRO-06: ver useEstadoDeLaDireccion).
  const [input, setInput, leida] = useEstadoDeLaDireccion<SalidaInput>(salidaFromQuery, onSalidaUrl);
  const salidas = useMemo(() => buildSalidas(input, events, today), [input, events, today]);
  // Sin resultado, nunca una pantalla muerta: se afloja lo que más achica (zona y "gratis") y, si hace falta, se mira todo el mes.
  const alt = salidas.length ? null : salidaAlternativa(input, events, today);
  const set = (patch: Partial<SalidaInput>) => setInput((v) => ({ ...v, ...patch }));

  // La elección queda en la dirección: se puede compartir o volver a abrir tal cual.
  useEffect(() => {
    if (!leida) return;
    const query = salidaQuery(input);
    if (onSalidaUrl()) escribirDireccion(SALIDA_PATH, query);
  }, [input, leida]);

  const zoneOptions = ['todas', ...ZONES] as const;
  return (
    <div className="salida">
      <PageHeading title="Armá tu salida" />
      <p className="lead lead--small">
        Elegí cuándo, con quién y por dónde. Te armamos la salida completa: primero una actividad de la agenda y después dónde comer o tomar algo cerca, en la misma zona.
      </p>

      <div className="salida-form">
        <Chips label="¿Cuándo?" options={WHENS} value={input.when} onChange={(when) => set({ when })} names={(w) => SALIDA_WHEN[w]} />
        <Chips label="¿Con quién?" options={WHOS} value={input.who} onChange={(who) => set({ who })} names={(w) => SALIDA_WHO[w]} />
        <Chips label="¿Por dónde?" options={zoneOptions} value={input.zone ?? 'todas'} onChange={(z) => set({ zone: z === 'todas' ? null : (z as Zone) })} names={(z) => (z === 'todas' ? 'Toda la ciudad' : z)} />
        <label className="salida-free">
          <input type="checkbox" checked={input.free} onChange={(e) => set({ free: e.target.checked })} /> Solo planes gratis
        </label>
      </div>

      <section aria-live="polite" aria-labelledby="salida-results">
        <h2 id="salida-results" className="section-title">
          {salidas.length ? `${salidas.length === 1 ? 'Una salida' : `${salidas.length} salidas`} para ${SALIDA_WHEN[input.when].toLowerCase()}` : 'No encontramos una salida con todo eso'}
        </h2>
        {!salidas.length && (
          <div className="salida-vacia">
            <p>Probá con otra zona o con otro día: la agenda cambia todos los días.</p>
            {alt && (
              <p>
                Mientras tanto, esto sí se puede: <b>{stepTitle(alt.salida.first)}</b>
                {alt.salida.then ? ` y después ${alt.salida.then.name}` : ''} ({alt.salida.zone}).{' '}
                <button type="button" className="link-button" onClick={() => setInput(() => alt.input)} data-ev="explore" data-ev-label="salida_alternativa">
                  Ver esta salida
                </button>
              </p>
            )}
            <p>
              O mirá <Link to="/agenda">toda la agenda</Link>, <Link to="/lugares">los lugares</Link> o <Link to="/escapadas">las escapadas</Link>.
            </p>
          </div>
        )}
        <ol className="salida-list">
          {salidas.map((s, i) => (
            <li key={s.first.kind === 'event' ? s.first.event.id : s.first.place.id} className="salida-card">
              <p className="salida-zone">
                Salida {i + 1} · {s.zone}
              </p>
              <div className="salida-step">
                <span className="salida-label">Primero</span>
                {s.first.kind === 'event' ? (
                  <>
                    <Link to={agendaPath(s.first.event.id)} className="salida-title">
                      {stepTitle(s.first)}
                    </Link>
                    <span className="salida-meta">
                      {formatDates(s.first.event, today)}
                      {s.first.event.venue ? ` · ${s.first.event.venue}` : ''}
                      {s.first.event.free === true ? ' · Gratis' : ''}
                    </span>
                  </>
                ) : (
                  <>
                    <Link to={placePath(s.first.place.id)} className="salida-title">
                      {s.first.place.name}
                    </Link>
                    <span className="salida-meta">
                      {s.first.place.barrio} · {s.first.place.why}
                    </span>
                  </>
                )}
              </div>
              {s.then && (
                <div className="salida-step">
                  <span className="salida-label">Después</span>
                  <Link to={placePath(s.then.id)} className="salida-title">
                    {s.then.name}
                  </Link>
                  <span className="salida-meta">
                    {s.then.barrio} · {s.then.why}
                  </span>
                </div>
              )}
              <a className="btn btn--secondary btn--small" href={salidaWhatsapp(s, input, today)} target="_blank" rel="noopener noreferrer" data-ev="share" data-ev-type="salida" data-ev-label="whatsapp">
                Mandar por WhatsApp<span className="visually-hidden"> (se abre en otra pestaña)</span>
              </a>
            </li>
          ))}
        </ol>
      </section>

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
