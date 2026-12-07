import { useId, useState } from 'react';
import { escapadaGoogleUrl, escapadaIcs, proximoSabado } from '../escapadas/calendario';
import type { Escapada } from '../escapadas/escapadas';
import { todayInBuenosAires } from '../events/importer';
import { useAnnounce } from '../state/AppState';

/** “Agendar el día” de una escapada: elegís la fecha y va al calendario con la ida y la vuelta sugeridas. */
export function AgendarEscapada({ e }: { e: Escapada }) {
  const announce = useAnnounce();
  const id = useId();
  // Vacío en el HTML pre-armado (la fecha es la del navegador); al abrir el menú se completa con el próximo sábado.
  const [day, setDay] = useState('');
  const dia = day || proximoSabado(todayInBuenosAires());
  const bajar = () => {
    if (typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') return;
    const url = URL.createObjectURL(new Blob([escapadaIcs(e, dia)], { type: 'text/calendar;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `escapada-${e.slug}-${dia}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    announce('Listo: abrí el archivo para sumarla a tu calendario.');
  };
  return (
    <details className="cal-menu" onToggle={(ev) => ev.currentTarget.open && !day && setDay(proximoSabado(todayInBuenosAires()))}>
      <summary className="btn btn--secondary">
        Agendar el día<span className="visually-hidden">: escapada a {e.nombre}</span>
      </summary>
      <div className="cal-menu-list">
        <label htmlFor={id} className="cal-menu-fecha">
          ¿Qué día vas?
          <input id={id} type="date" value={day} min={todayInBuenosAires()} onChange={(ev) => setDay(ev.target.value)} />
        </label>
        <button type="button" className="btn btn--quiet" onClick={bajar} data-ev="add_to_calendar" data-ev-type="escapada" data-ev-id={e.slug} data-ev-label="ics">
          Calendario del celular (iPhone, Outlook)
        </button>
        <a className="btn btn--quiet" href={escapadaGoogleUrl(e, dia)} target="_blank" rel="noopener noreferrer" data-ev="add_to_calendar" data-ev-type="escapada" data-ev-id={e.slug} data-ev-label="google">
          Google Calendar<span className="visually-hidden"> (se abre en otra pestaña)</span>
        </a>
        <p className="cal-menu-nota">Salida sugerida 9 h y vuelta 18 h: después las podés cambiar en tu calendario.</p>
      </div>
    </details>
  );
}
