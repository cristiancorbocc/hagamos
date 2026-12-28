import { useEffect, useMemo, useState } from 'react';
import '../components/MiSalida.css';
import './PlanificarPage.css';
import { trackEvent } from '../analytics/analytics';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { CardPhoto } from '../components/CardPhoto';
import { PageHeading } from '../components/PageHeading';
import { PhotoScope, useCardImage } from '../components/PhotoScope';
import { PlaceCard } from '../components/PlaceCard';
import { SITE_URL } from '../config/site';
import { whatsappHref } from '../domain/shareLinks';
import { AGENDA_EVENTS, agendaPath, displayTitle, formatLongDay } from '../events/agenda';
import { addDays, todayInBuenosAires, type AgendaEvent, type Category } from '../events/importer';
import { SALIDA_WHEN, type SalidaWhen } from '../events/salida';
import { CATEGORY_EN, barrioEn, dayEn } from '../events/whatsOnEn';
import { barrioOf } from '../events/zones';
import { useEnglish } from '../i18n/useEnglish';
import { eventPhoto } from '../photos/eventPhoto';
import { BARRIOS_TODOS, barrioCentro } from '../places/barrios';
import { EN_PLACES, enPlacePath } from '../places/en';
import { PLACES, placePath } from '../places/places';
import { recorridoPath } from '../places/recorridos';
import { walkOfRecorrido, walkPath } from '../places/walksEn';
import { Link, escribirDireccion, useEstadoDeLaDireccion } from '../router';
import { MAX_BARRIOS, MITAD_FAQ, MITAD_PATH, distanciaTexto, lugaresAMitad, mitadFromQuery, mitadToQuery, planesAMitad, type MitadInput } from '../salida/aMitad';
import { MAX_DIAS, MIS_DIAS_FAQ, MIS_DIAS_PATH, MY_DAYS_FAQ, MY_DAYS_PATH, cierraEseDia, misDias, misDiasFromQuery, misDiasToQuery, type Dia } from '../salida/misDias';
import { addStops } from '../salida/miSalida';
import { useAnnounce } from '../state/AppState';

/** Las dos páginas para planificar viajan en un solo trozo (dueño, 27/12/2026). */
export function PlanificarPage({ page }: { page: string }) {
  return <PhotoScope>{page === MITAD_PATH ? <NosQuedaBien /> : <MisDias en={page === MY_DAYS_PATH} />}</PhotoScope>;
}

const enRuta = (path: string) => () => window.location.pathname.replace(/\/+$/, '') === path;

function Preguntas({ titulo, faq }: { titulo: string; faq: ReadonlyArray<{ q: string; a: string }> }) {
  return (
    <section aria-labelledby="planificar-faq">
      <h2 id="planificar-faq">{titulo}</h2>
      <dl className="faq planificar__faq">
        {faq.map((f) => (
          <div key={f.q}>
            <dt>{f.q}</dt>
            <dd>{f.a}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function Foto({ e, en = false }: { e: AgendaEvent; en?: boolean }) {
  const img = useCardImage(e.id, e.category, eventPhoto(e, AGENDA_EVENTS));
  return img ? <CardPhoto src={img.src} illustrative={img.illustrative} en={en} /> : null;
}

function NosQuedaBien() {
  const [input, setInput, leida] = useEstadoDeLaDireccion<MitadInput>(mitadFromQuery, enRuta(MITAD_PATH));
  const today = todayInBuenosAires();
  const query = mitadToQuery(input);
  useEffect(() => {
    if (leida) escribirDireccion(MITAD_PATH, query);
  }, [leida, query]);
  const { barrios } = input;
  const listo = barrios.length >= 2;
  const planes = useMemo(() => (input.barrios.length >= 2 ? planesAMitad(input, AGENDA_EVENTS, today) : []), [input, today]);
  const lugares = listo ? lugaresAMitad(barrios) : [];
  const poner = (cambio: Partial<MitadInput>) => {
    const nuevo = { ...input, ...cambio };
    setInput(nuevo);
    trackEvent('filtro', { content_type: 'nos_queda_bien', when: nuevo.when, free: nuevo.free, results: nuevo.barrios.length });
  };
  const texto = `Che, ¿dónde nos juntamos? Esto nos queda bien a todos (${barrios.join(', ')}):\n${planes
    .slice(0, 3)
    .map((x) => `• ${displayTitle(x.e.title)} (${formatLongDay(x.dia)}, ${barrioOf(x.e)})`)
    .join('\n')}\n${SITE_URL}${MITAD_PATH}${query}`;
  return (
    <>
      <Breadcrumbs trail={[['Nos queda bien a todos', MITAD_PATH]]} />
      <PageHeading title="Nos queda bien a todos" />
      <p className="lead">Marcá de qué barrio sale cada uno. Te mostramos primero los planes donde nadie viaja de más.</p>
      <section className="planificar" aria-label="Desde dónde sale cada uno">
        <label htmlFor="mitad-barrio">{barrios.length ? 'Sumá otro barrio' : '¿De qué barrio sale el primero?'}</label>
        <select
          id="mitad-barrio"
          value=""
          disabled={barrios.length >= MAX_BARRIOS}
          onChange={(ev) => {
            if (ev.target.value) poner({ barrios: [...barrios, ev.target.value] });
          }}
        >
          <option value="">{barrios.length >= MAX_BARRIOS ? `Hasta ${MAX_BARRIOS} barrios` : 'Elegí un barrio'}</option>
          {BARRIOS_TODOS.filter((b) => !barrios.includes(b) && barrioCentro(b)).map((b) => (
            <option key={b}>{b}</option>
          ))}
        </select>
        {barrios.length > 0 && (
          <ul className="planificar__chips" aria-label="Barrios elegidos">
            {barrios.map((b) => (
              <li key={b}>
                <button type="button" className="btn btn--chip" onClick={() => poner({ barrios: barrios.filter((x) => x !== b) })}>
                  {b} <span aria-hidden="true">✕</span>
                  <span className="visually-hidden">: quitar</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className="planificar__chips" role="group" aria-label="Cuándo">
          {(Object.keys(SALIDA_WHEN) as SalidaWhen[]).map((w) => (
            <button key={w} type="button" className="btn btn--chip" aria-pressed={input.when === w} onClick={() => poner({ when: w })}>
              {SALIDA_WHEN[w]}
            </button>
          ))}
          <button type="button" className="btn btn--chip" aria-pressed={input.free} onClick={() => poner({ free: !input.free })}>
            Solo gratis
          </button>
        </div>
      </section>
      <div aria-live="polite">
        {!listo && <p>{barrios.length === 1 ? `Ya está ${barrios[0]}. Sumá al menos un barrio más.` : 'Con dos barrios ya aparecen los planes.'}</p>}
        {listo && planes.length === 0 && (
          <p>
            No encontramos planes {input.free ? 'gratis ' : ''}para {SALIDA_WHEN[input.when].toLowerCase()}. Probá con otro día
            {input.free && ' o sin el filtro de gratis'}, o mirá los lugares de abajo.
          </p>
        )}
      </div>
      {planes.length > 0 && (
        <section aria-labelledby="mitad-planes">
          <h2 id="mitad-planes">Planes que les quedan bien</h2>
          <p>
            <a className="btn btn--primary" href={whatsappHref(texto, 'nos_queda_bien')} target="_blank" rel="noopener noreferrer" data-ev="share" data-ev-type="nos_queda_bien" data-ev-label="mitad_whatsapp">
              Mandar al grupo<span className="visually-hidden"> por WhatsApp (se abre en otra pestaña)</span>
            </a>
          </p>
          <ul className="card-list">
            {planes.map(({ e, dia, d }) => (
              <li key={e.id}>
                <article className="card event-card">
                  <Foto e={e} />
                  <div className="card-top">
                    <span className="badge badge--category">{e.category}</span>
                    {e.free === true && <span className="badge badge--free">Gratis</span>}
                  </div>
                  <h3 className="card-title">
                    <Link to={agendaPath(e.id)} className="card-link" data-ev="select_content" data-ev-type="event" data-ev-id={e.id} data-ev-label="nos_queda_bien">
                      {displayTitle(e.title)}
                    </Link>
                  </h3>
                  <p className="event-where">
                    {formatLongDay(dia)} · {[e.venue.split(' · ')[0], barrioOf(e)].filter(Boolean).join(', ')}
                  </p>
                  <p className="planificar__km">{distanciaTexto(d)}</p>
                </article>
              </li>
            ))}
          </ul>
        </section>
      )}
      {lugares.length > 0 && (
        <section aria-labelledby="mitad-lugares">
          <h2 id="mitad-lugares">Para comer o tomar algo a mitad de camino</h2>
          <ul className="card-list">
            {lugares.map(({ p, d }) => (
              <li key={p.id}>
                <PlaceCard place={p} why={distanciaTexto(d)} />
              </li>
            ))}
          </ul>
        </section>
      )}
      {listo && <p className="agenda-source">Distancias aproximadas, en línea recta y desde el centro de cada barrio. Confirmá día y horario en la fuente antes de ir.</p>}
      <Preguntas titulo="Preguntas frecuentes" faq={MITAD_FAQ} />
      <p>
        ¿Ya saben la zona? <Link to="/arma-tu-salida">Armá tu salida</Link> o mirá <Link to="/agenda/este-finde">qué hay este finde</Link>.
      </p>
    </>
  );
}

const TX = {
  es: { titulo: 'Mis días en Buenos Aires', lead: 'Decinos cuándo llegás y cuántos días te quedás. Cada día lleva un recorrido a pie y algo de la agenda para la noche.', llegada: '¿Qué día llegás?', cuantos: '¿Cuántos días?', noche: 'A la noche', otra: 'Cambiar por otra', sin: 'Todavía no hay nada cargado cerca para esa noche. La agenda se completa todos los días.', ver: 'Ver el recorrido con mapa', cierra: 'según su fuente, ese día no abre', grupo: 'Mandar por WhatsApp', lista: 'Guardar en Mi lista', guardado: 'Guardado en Mi lista', dia: 'Día', faq: 'Preguntas frecuentes', nota: 'Confirmá horarios y entradas en la fuente antes de ir.', intro: 'Che, armé mis días en Buenos Aires:' },
  en: { titulo: 'My days in Buenos Aires', lead: 'Tell us when you arrive and how many days you have. Each day gets a walk and something from the agenda for the night.', llegada: 'When do you arrive?', cuantos: 'How many days?', noche: 'At night', otra: 'Show another one', sin: 'Nothing listed nearby for that night yet. The agenda grows every day.', ver: 'See the walk with a map', cierra: 'closed that day, according to its source', grupo: 'Send on WhatsApp', lista: 'Save to my list', guardado: 'Saved to my list', dia: 'Day', faq: 'FAQ', nota: 'Check times and tickets with the source before you go. Event pages are in Spanish.', intro: 'My days in Buenos Aires:' },
} as const;

function Jornada({ d, n, i, en, onOtra }: { d: Dia; n: number; i: number; en: boolean; onOtra: () => void }) {
  const t = en ? TX.en : TX.es;
  const walk = en ? walkOfRecorrido(d.recorrido.slug) : null;
  const texto = walk ?? d.recorrido;
  const noche = d.noches[i];
  return (
    <section className="jornada" aria-labelledby={`dia-${n}`}>
      <p className="jornada__fecha">
        {t.dia} {n} · {en ? dayEn(d.fecha) : formatLongDay(d.fecha)}
      </p>
      <h2 id={`dia-${n}`}>{texto.title}</h2>
      <ol className="jornada__paradas">
        {texto.stops.map((s) => {
          const p = PLACES.find((x) => x.id === s.place)!;
          const enIngles = Boolean(EN_PLACES[p.id]);
          return (
            <li key={s.place}>
              <span className="jornada__cuando">{s.when}</span>
              <Link to={en && enIngles ? enPlacePath(p.id) : placePath(p.id)} hrefLang={en && !enIngles ? 'es' : undefined}>
                {p.name}
              </Link>
              {cierraEseDia(p.id, d.fecha) && <em> ({t.cierra})</em>}
            </li>
          );
        })}
      </ol>
      <p>
        <Link to={walk ? walkPath(walk.slug) : recorridoPath(d.recorrido.slug)} className="btn btn--quiet">
          {t.ver}
        </Link>
      </p>
      <div className="jornada__noche">
        <h3>{t.noche}</h3>
        {noche ? (
          <>
            <p>
              <Link to={agendaPath(noche.id)} hrefLang={en ? 'es' : undefined} data-ev="select_content" data-ev-type="event" data-ev-id={noche.id} data-ev-label="mis_dias">
                <strong lang="es">{displayTitle(noche.title)}</strong>
              </Link>
              <br />
              {en ? CATEGORY_EN[noche.category as Category] : noche.category} · <span lang="es">{[noche.venue.split(' · ')[0], en ? barrioEn(barrioOf(noche)) : barrioOf(noche)].filter(Boolean).join(', ')}</span>
              {noche.free === true && (en ? ' · Free' : ' · Gratis')}
            </p>
            {d.noches.length > 1 && (
              <button type="button" className="btn btn--quiet" onClick={onOtra}>
                {t.otra}
                <span className="visually-hidden">
                  {' '}
                  ({t.dia} {n})
                </span>
              </button>
            )}
          </>
        ) : (
          <p>{t.sin}</p>
        )}
      </div>
    </section>
  );
}

function EnIngles() {
  useEnglish();
  return null;
}

function MisDias({ en }: { en: boolean }) {
  const t = en ? TX.en : TX.es;
  const path = en ? MY_DAYS_PATH : MIS_DIAS_PATH;
  const today = todayInBuenosAires();
  const announce = useAnnounce();
  const [input, setInput, leida] = useEstadoDeLaDireccion((s) => misDiasFromQuery(s, today), enRuta(path));
  const [tocado, setTocado] = useState(false);
  const [otras, setOtras] = useState<Record<string, number>>({});
  const [guardado, setGuardado] = useState(false);
  const query = misDiasToQuery(input);
  useEffect(() => {
    if (leida && tocado) escribirDireccion(path, query);
  }, [leida, tocado, path, query]);
  const dias = useMemo(() => misDias(input, AGENDA_EVENTS), [input]);
  const indice = (d: Dia) => (d.noches.length ? (otras[d.fecha] ?? 0) % d.noches.length : 0);
  const poner = (cambio: Partial<typeof input>) => {
    setTocado(true);
    setGuardado(false);
    setInput({ ...input, ...cambio });
    trackEvent('filtro', { content_type: en ? 'my_days' : 'mis_dias', results: cambio.dias ?? input.dias });
  };
  const texto = `${t.intro}\n${dias
    .map((d, i) => {
      const noche = d.noches[indice(d)];
      return `${t.dia} ${i + 1}: ${(en ? walkOfRecorrido(d.recorrido.slug) : null)?.title ?? d.recorrido.title}${noche ? ` + ${displayTitle(noche.title)}` : ''}`;
    })
    .join('\n')}\n${SITE_URL}${path}${query}`;
  const guardar = () => {
    const stops = dias.flatMap((d) => {
      const noche = d.noches[indice(d)];
      return [{ k: 'lugar' as const, id: d.recorrido.stops[0]!.place }, ...(noche ? [{ k: 'evento' as const, id: noche.id }] : [])];
    });
    const r = addStops(stops);
    setGuardado(r !== null);
    announce(r ? (en ? 'Saved: the first stop and the event of each day are in your list.' : 'Listo: la primera parada y la actividad de cada día quedaron en Mi lista.') : en ? 'Your browser does not let us save your list (private mode?).' : 'Tu navegador no nos deja guardar la lista (¿modo incógnito?).');
  };
  return (
    <div lang={en ? 'en' : undefined}>
      {en && <EnIngles />}
      <Breadcrumbs en={en} trail={[[en ? 'My days' : 'Mis días en Buenos Aires', path]]} />
      <PageHeading title={t.titulo} />
      <p className="lead">{t.lead}</p>
      <section className="planificar" aria-label={t.titulo}>
        <label htmlFor="dias-desde">{t.llegada}</label>
        <input id="dias-desde" type="date" value={input.desde} min={today} max={addDays(today, 365)} onChange={(ev) => ev.target.value && poner({ desde: misDiasFromQuery(`?desde=${ev.target.value}`, today).desde })} />
        <div className="planificar__chips" role="group" aria-label={t.cuantos}>
          <span className="planificar__rotulo">{t.cuantos}</span>
          {Array.from({ length: MAX_DIAS }, (_, i) => i + 1).map((n) => (
            <button key={n} type="button" className="btn btn--chip" aria-pressed={input.dias === n} onClick={() => poner({ dias: n })}>
              {n}
            </button>
          ))}
        </div>
      </section>
      <div className="card-actions planificar__acciones">
        <a className="btn btn--primary" href={whatsappHref(texto, en ? 'my_days' : 'mis_dias')} target="_blank" rel="noopener noreferrer" data-ev="share" data-ev-type={en ? 'my_days' : 'mis_dias'} data-ev-label="mis_dias_whatsapp">
          {t.grupo}
        </a>
        <button type="button" className="btn btn--secondary" onClick={guardar} data-ev="save_plan" data-ev-type={en ? 'my_days' : 'mis_dias'}>
          {guardado ? t.guardado : t.lista}
        </button>
      </div>
      {dias.map((d, i) => (
        <Jornada key={`${d.fecha}-${d.recorrido.slug}`} d={d} n={i + 1} i={indice(d)} en={en} onOtra={() => setOtras((o) => ({ ...o, [d.fecha]: indice(d) + 1 }))} />
      ))}
      <p className="agenda-source">{t.nota}</p>
      <Preguntas titulo={t.faq} faq={en ? MY_DAYS_FAQ : MIS_DIAS_FAQ} />
      <p>
        {en ? (
          <>
            More: <Link to="/en/whats-on">what’s on this week</Link>, <Link to="/en/walks">all the walks</Link> and <Link to="/en/day-trips">day trips</Link>.
          </>
        ) : (
          <>
            Más: <Link to="/recorridos">todos los recorridos</Link>, <Link to="/de-visita">la guía para quien viene de visita</Link> y <Link to="/escapadas">escapadas</Link>.
          </>
        )}
      </p>
    </div>
  );
}
