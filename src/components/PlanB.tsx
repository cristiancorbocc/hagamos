import { useEffect, useState } from 'react';
import { agendaPath, displayTitle, formatDates, sortByNext } from '../events/agenda';
import { esBajoTecho } from '../events/bajoTecho';
import type { AgendaEvent } from '../events/importer';
import { empiezanPronto } from '../events/pronto';
import { Link } from '../router';
import { loadAviso, type Aviso } from '../weather/clima';

/** El aviso de lluvia o calor fuerte del día o del finde; null mientras no llega o si está lindo. */
export function useAviso(desde: string, hasta: string): Aviso | null {
  const [aviso, setAviso] = useState<Aviso | null>(null);
  useEffect(() => {
    let vivo = true;
    let store: Storage | null = null;
    try {
      store = window.localStorage;
    } catch {
      store = null;
    }
    void loadAviso(window.fetch.bind(window), store, desde, hasta).then((a) => vivo && setAviso(a));
    return () => {
      vivo = false;
    };
  }, [desde, hasta]);
  return aviso;
}

const dato = (a: Aviso) => (a.tipo === 'lluvia' ? `${a.valor} % de probabilidad de lluvia` : `una máxima de ${a.valor}°`);

/** Segunda frase de la línea de arriba: con mal tiempo, lleva al plan B. Mismo largo, así la página no salta. */
export function FraseClima({ desde, hasta, normal }: { desde: string; hasta: string; normal: string }) {
  const a = useAviso(desde, hasta);
  if (!a) return <>{normal}</>;
  return <a href="#plan-b">{a.tipo === 'lluvia' ? 'Puede llover: mirá el plan B.' : 'Mucho calor: mirá el plan B.'}</a>;
}

const MAX = 6;

/** Lo que se hace en una sala, sin repetir más de dos del mismo tipo. Hoy, solo lo que todavía no empezó. */
function elegir(events: readonly AgendaEvent[], today: string, esHoy: boolean, now: Date): AgendaEvent[] {
  const techo = events.filter(esBajoTecho);
  const lista = esHoy
    ? [...empiezanPronto(techo, today, now, 1440, 40).map((p) => p.event), ...techo.filter((e) => e.category === 'Exposición')]
    : sortByNext(techo, today);
  const porTipo = new Map<string, number>();
  return lista
    .filter((e) => {
      const n = porTipo.get(e.category) ?? 0;
      porTipo.set(e.category, n + 1);
      return n < 2;
    })
    .slice(0, MAX);
}

/** Plan B por lluvia o calor (dueño, 27/12/2026): planes en salas, solo si el pronóstico lo pide. */
export function PlanB({ events, today, desde, hasta }: { events: readonly AgendaEvent[]; today: string; desde: string; hasta: string }) {
  const a = useAviso(desde, hasta);
  if (!a) return null;
  const esHoy = desde === today && hasta === today;
  const lista = elegir(events, today, esHoy, new Date());
  if (lista.length < 2) return null;
  return (
    <section className="agenda-section pronto" aria-labelledby="plan-b">
      <h2 id="plan-b" className="section-title">
        Plan B: en salas y museos
      </h2>
      <p className="section-hint">
        El pronóstico da {dato(a)} para {esHoy ? 'hoy' : 'este finde'} (<a href="https://open-meteo.com/">Open-Meteo</a>).{' '}
        <Link to="/lugares?tipo=techo" data-ev="weather_pick" data-ev-type="guide" data-ev-label={`${a.tipo}_techo`}>
          Lugares bajo techo
        </Link>
      </p>
      <ol className="pronto-list">
        {lista.map((e) => (
          <li key={e.id} data-cat={e.category}>
            <Link to={agendaPath(e.id)} className="pronto-item" data-ev="weather_pick" data-ev-type="event" data-ev-id={e.id} data-ev-label={a.tipo}>
              <span className="pronto-cuando">{formatDates(e, today)}</span>
              <span className="pronto-titulo">{displayTitle(e.title)}</span>
              {e.venue && <span className="pronto-donde">{e.venue}</span>}
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
