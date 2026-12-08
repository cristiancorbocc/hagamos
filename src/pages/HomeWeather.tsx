import { useEffect, useRef, useState } from 'react';
import { placeImage, placePath } from '../places/paths';
import { Link } from '../router';
import { CLIMA_KINDS, CLIMA_PICKS, classify, climaLine, loadClima, seasonGuess, type ClimaKind } from '../weather/clima';
import { PlanThumb } from '../components/PlanThumb';

/**
 * Portada: el plan según el clima de hoy. Arranca con lo típico del mes y, si llega el pronóstico, se ajusta solo.
 * La persona siempre puede cambiar el tipo de día a mano.
 */
export function HomeWeather() {
  // En el HTML pre-armado sale “lindo día”: el navegador lo ajusta enseguida (mismo largo, la página no salta).
  const [kind, setKind] = useState<ClimaKind>('lindo');
  const [line, setLine] = useState<string | null>(null);
  // Mientras llega el pronóstico, la sugerencia se ve apagada (esqueleto) en vez de mostrar un “lindo día” que después
  // cambia (07/12/2026). Misma caja: la página no salta. Si tarda o falla, queda la sugerencia del mes.
  const [ready, setReady] = useState(false);
  // Si la persona eligió a mano, el pronóstico que llega después no se lo pisa.
  const touched = useRef(false);

  useEffect(() => {
    let alive = true;
    const month = Number(new Intl.DateTimeFormat('en', { month: 'numeric', timeZone: 'America/Argentina/Buenos_Aires' }).format(new Date()));
    if (!touched.current) setKind(seasonGuess(month));
    let store: Storage | null = null;
    try {
      store = window.localStorage;
    } catch {
      store = null;
    }
    const giveUp = window.setTimeout(() => setReady(true), 2500);
    void loadClima(window.fetch.bind(window), store).then((c) => {
      if (!alive) return;
      window.clearTimeout(giveUp);
      setReady(true);
      if (!c) return;
      setLine(climaLine(c));
      if (!touched.current) setKind(classify(c));
    });
    return () => {
      alive = false;
      window.clearTimeout(giveUp);
    };
  }, []);

  const pick = CLIMA_PICKS[kind];

  return (
    <section className={ready ? 'home-city home-weather' : 'home-city home-weather is-loading'} aria-labelledby="weather-title" aria-busy={!ready}>
      <div className="section-head">
        <h2 id="weather-title" className="section-title">
          El plan según el clima
        </h2>
        <Link to={pick.guide.to} className="section-link" data-ev="weather_pick" data-ev-type="guide" data-ev-label={kind}>
          Ver la guía<span className="visually-hidden">: {pick.guide.label}</span>
        </Link>
      </div>
      {/* Línea, chips y bajada en un solo bloque: en la compu comparte filas (título, controles, lista, pie) con
          "Esta semana", así las tarjetas de las dos columnas quedan a la misma altura. */}
      <div className="weather-controls">
        <p className="weather-line" aria-live="polite">
          {line ?? (ready ? '¿Cómo está el día? Elegí y te paso planes.' : 'Mirando el pronóstico de hoy…')}
        </p>
        <div className="when-links" role="group" aria-label="¿Cómo está el día?">
          {CLIMA_KINDS.map((k) => (
            <button
              key={k}
              type="button"
              className="btn btn--chip"
              aria-pressed={k === kind}
              data-ev="weather_pick"
              data-ev-type="chip"
              data-ev-label={k}
              onClick={() => {
                touched.current = true;
                setReady(true);
                setKind(k);
              }}
            >
              {CLIMA_PICKS[k].chip}
            </button>
          ))}
        </div>
        <p className="city-where">
          <strong>{pick.title}.</strong> {pick.text}
        </p>
      </div>
      <ul className="city-list">
        {pick.places.map((p) => (
          <li key={p.id}>
            <Link to={placePath(p.id)} className="city-item" data-ev="weather_pick" data-ev-type="place" data-ev-id={p.id} data-ev-label={kind}>
              <PlanThumb id={p.id} clave={p.kind} own={placeImage(p)} />
              <span className="city-when">{p.kind}</span>
              <span className="city-title">{p.name}</span>
              <span className="city-where">{p.barrio}</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="weather-source">
        <Link to={pick.guide.to}>{pick.guide.label}</Link> · <Link to="/agenda/hoy">Qué hay hoy en la agenda</Link>
        {/* Con lluvia o mucho calor, el plan B (07/12/2026): ideas para no salir. */}
        {(kind === 'lluvia' || kind === 'calor') && (
          <>
            {' · '}
            <Link to="/ideas/en-casa" data-ev="weather_pick" data-ev-type="guide" data-ev-label={`${kind}_en_casa`}>
              Planes en casa
            </Link>
          </>
        )}
        {line && (
          <>
            {' · '}Pronóstico: <a href="https://open-meteo.com/">Open-Meteo</a>
          </>
        )}
      </p>
    </section>
  );
}
