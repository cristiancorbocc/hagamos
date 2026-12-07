import { useState } from 'react';
import './MiSalida.css';
import type { Audience } from '../domain/types';
import { decidir, decisorBarrios, type Decision } from '../salida/decisor';
import { addStops, SALIDA_MAX } from '../salida/miSalida';
import { Link } from '../router';
import { useAnnounce } from '../state/AppState';
import { classify, loadClima, type ClimaKind } from '../weather/clima';

const AUDIENCES: Audience[] = ['couple', 'friends', 'group', 'family'];
/** Cortos a propósito: en la portada conviven con los botones grandes "En pareja", "Con amigos"… */
const CON_QUIEN: Record<Audience, string> = { couple: 'Pareja', friends: 'Amigos', group: 'Grupo', family: 'Familia' };

/**
 * "Elegí por mí" (dueño, 06/12/2026): un toque y arma una salida de 2 paradas cercanas con los filtros puestos
 * (con quién, gratis, barrio) y el clima de hoy. En /planes arranca con el barrio y la intención de la página.
 */
export function ElegiPorMi({ barrio: barrioInicial = null, gratis: gratisInicial = false, audience: audienceInicial = 'any', lluvia = false, sinPublico = false }: { barrio?: string | null; gratis?: boolean; audience?: Audience | 'any'; lluvia?: boolean; sinPublico?: boolean }) {
  const announce = useAnnounce();
  const [audience, setAudience] = useState<Audience | 'any'>(audienceInicial);
  const [gratis, setGratis] = useState(gratisInicial);
  const [barrio, setBarrio] = useState<string | null>(barrioInicial);
  const [seed, setSeed] = useState(0);
  const [res, setRes] = useState<{ d: Decision | null; clima: ClimaKind | null } | null>(null);
  const barrios = decisorBarrios();

  const elegir = async (nextSeed: number) => {
    let clima: ClimaKind | null = lluvia ? 'lluvia' : null;
    if (!clima) {
      let store: Storage | null = null;
      try {
        store = window.localStorage;
      } catch {
        store = null;
      }
      const c = await loadClima(window.fetch.bind(window), store);
      clima = c ? classify(c) : null;
    }
    setSeed(nextSeed);
    setRes({ d: decidir({ audience, gratis, barrio, clima, now: new Date(), seed: nextSeed }), clima });
  };

  const sumarLasDos = (d: Decision) => {
    const r = addStops(d.stops.map((s) => s.stop));
    if (!r) announce('Tu navegador no nos deja guardar la salida (¿modo incógnito?).');
    else announce(r.faltaron ? `Tu salida llegó a ${SALIDA_MAX} paradas: sumamos las que entraron.` : 'Sumamos las dos paradas a tu salida.');
  };

  return (
    <section className="decisor" aria-labelledby="decisor-titulo">
      <h2 id="decisor-titulo" className="section-title">
        ¿No te decidís? Elegimos por vos
      </h2>
      <p className="section-hint">Dos paradas cerca una de la otra, pensadas para hoy. Ajustá lo que quieras y tocá el botón.</p>
      {/* En la portada (`sinPublico`) no se repite “con quién”: ya lo preguntan las tarjetas de arriba (07/12/2026). */}
      {!sinPublico && (
        <div className="quick-audience chip-row" role="group" aria-label="Con quién salís">
          <button type="button" className="btn btn--chip" aria-pressed={audience === 'any'} onClick={() => setAudience('any')}>
            Con quien sea
          </button>
          {AUDIENCES.map((a) => (
            <button key={a} type="button" className="btn btn--chip" aria-pressed={audience === a} onClick={() => setAudience(a)}>
              {CON_QUIEN[a]}
            </button>
          ))}
        </div>
      )}
      <div className="decisor__fila">
        <button type="button" role="switch" aria-checked={gratis} className="switch-pill" onClick={() => setGratis(!gratis)}>
          <span className="switch-track" aria-hidden="true">
            <span className="switch-thumb" />
          </span>
          Solo gratis
        </button>
        <label className={barrio ? 'select-pill select-pill--on' : 'select-pill'}>
          <span className="visually-hidden">Barrio</span>
          <select value={barrio ?? ''} onChange={(ev) => setBarrio(ev.target.value || null)}>
            <option value="">Cualquier barrio</option>
            {(barrio && !barrios.includes(barrio) ? [barrio, ...barrios] : barrios).map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className="decisor__accion">
        <button type="button" className="btn btn--primary" onClick={() => void elegir(seed)} data-ev="decisor" data-ev-label={barrio ?? 'cualquiera'}>
          Elegí por mí
        </button>
      </p>
      <div aria-live="polite">
        {res && !res.d && (
          <div className="notice notice--info">
            <p>Con esos filtros no encontramos dos planes cerca para esta hora. Probá con otro barrio o sacá “Solo gratis”.</p>
            {barrio && (
              <button type="button" className="btn btn--secondary btn--small" onClick={() => setBarrio(null)}>
                Probar en cualquier barrio
              </button>
            )}
          </div>
        )}
        {res?.d && (
          <div className="decisor__resultado">
            <ol className="decisor__paradas">
              {res.d.stops.map((s, i) => (
                <li key={s.stop.id}>
                  <span className="salida-parada__n" aria-hidden="true">
                    {i + 1}
                  </span>
                  <span>
                    <Link to={s.path} className="salida-parada__title">
                      {s.title}
                    </Link>
                    <span className="salida-parada__meta">
                      {s.kind} · {s.where}
                    </span>
                    {s.when && s.stop.k === 'evento' && <span className="salida-parada__meta">{s.when}</span>}
                  </span>
                </li>
              ))}
            </ol>
            <p className="decisor__porque">
              <b>Por qué hoy:</b> {res.d.why} Confirmá horarios en la fuente de cada una.
            </p>
            <div className="card-actions">
              <button type="button" className="btn btn--primary btn--small" onClick={() => sumarLasDos(res.d!)} data-ev="decisor_sumar">
                Sumar las dos a mi salida
              </button>
              <button type="button" className="btn btn--secondary btn--small" onClick={() => void elegir(seed + 1)} data-ev="decisor_otra">
                Otra combinación
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
