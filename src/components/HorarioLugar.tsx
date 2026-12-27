import { useSyncExternalStore } from 'react';
import { DataTable } from './DataTable';
import { abiertoAhora, ahoraEnBA, esFeriado, horarioDe, horarioFilas } from '../places/horarios';

const VERIFIED_FMT = new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const noSubscribe = () => () => undefined;
const minuto = () => Math.floor(Date.now() / 60000);

/** En la caja de datos: el horario de hoy, sin bajar (dueño, 27/12/2026). En el HTML, sin día, solo el link a la tabla. */
export function HorarioDeHoy({ id }: { id: string }) {
  const min = useSyncExternalStore(noSubscribe, minuto, () => null);
  const h = horarioDe(id);
  if (!h) return null;
  const hoy = min === null ? null : ahoraEnBA(new Date(min * 60000));
  const franjas = hoy ? (h.dias[hoy.dia as 0] ?? []) : [];
  // Un feriado puede cambiar todo: sin que la fuente lo diga, no se da un horario.
  const texto = !hoy || esFeriado(hoy.fecha) ? null : franjas.length > 0 ? `Hoy de ${franjas.map((f) => `${f.desde} a ${f.hasta}`).join(' y de ')} h` : 'Hoy cierra';
  return (
    <>
      {texto && <>{texto} · </>}
      <a href="#horario-titulo">{texto ? 'Todos los días' : 'Confirmado en la fuente: ver abajo'}</a>
    </>
  );
}

/**
 * Horario de la ficha (dueño, 06/12/2026, recomendación 4): solo si está confirmado en la fuente oficial y vigente
 * (45 días). Se muestra tal cual lo dice la fuente, con link y fecha de lectura, y "Abierto ahora" / "Cerrado ahora"
 * con la hora de Buenos Aires (solo en el navegador: el HTML pre-armado no puede saber la hora de quien entra).
 */
export function HorarioLugar({ id }: { id: string }) {
  // El estado se calcula en el navegador; en el HTML pre-armado queda vacío.
  const min = useSyncExternalStore(noSubscribe, minuto, () => null);
  const h = horarioDe(id);
  if (!h) return null;
  const now = min === null ? null : new Date(min * 60000);
  const feriado = now ? esFeriado(ahoraEnBA(now).fecha) : false;
  const estado = now ? abiertoAhora(id, now, feriado) : null;
  return (
    <section className="detail-section horario" aria-labelledby="horario-titulo">
      <h2 id="horario-titulo">
        Horario{' '}
        {estado !== null && <span className={estado ? 'badge badge--free' : 'badge badge--category'}>{estado ? 'Abierto ahora' : 'Cerrado ahora'}</span>}
      </h2>
      {h.que && <p>{h.que}</p>}
      <DataTable caption="Días y horarios según la fuente oficial" head={['Días', 'Horario']} rows={horarioFilas(h).map((f) => ({ key: f.dias, cells: [f.dias, f.horas] }))} />
      <p className="agenda-source">
        {h.nota && <>{h.nota} </>}
        {feriado && h.feriados !== 'abre' && 'Hoy es feriado y la fuente no dice si abre. '}
        {h.feriados === 'abre' && 'La fuente dice que abre los feriados. '}
        Leído en <a href={h.fuente}>la fuente oficial</a> el {VERIFIED_FMT.format(new Date(`${h.verificado}T00:00:00Z`))}. Puede cambiar: confirmalo antes de ir.
      </p>
    </section>
  );
}
