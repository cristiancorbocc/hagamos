import type { AgendaEvent } from '../events/importer';
import { comoEsElLugar } from '../events/sala';
import { Link } from '../router';

/** "Cómo es el lugar" (UX-15, 22/12/2026): lo verificado de la sala, para decidir aunque la fuente no describa la obra. */
export function EventSala({ event: e }: { event: AgendaEvent }) {
  const sala = comoEsElLugar(e.venue);
  if (!sala) return null;
  return (
    <section className="ficha-sala" aria-labelledby="sala-titulo">
      <h2 id="sala-titulo">Cómo es el lugar</h2>
      <p>{sala.texto}</p>
      <p>
        {sala.ficha ? (
          <Link to={sala.ficha.to} data-ev="explore" data-ev-id={sala.ficha.to} data-ev-label="ficha_sala">
            Más sobre {sala.ficha.nombre}
          </Link>
        ) : (
          <a href={sala.fuente} target="_blank" rel="noopener noreferrer" data-ev="explore" data-ev-type="sala" data-ev-id={e.id} data-ev-label="ficha_sala_fuente">
            Fuente: {new URL(sala.fuente!).hostname.replace(/^www\./, '')}
            <span className="visually-hidden"> (se abre en otra pestaña)</span>
          </a>
        )}
      </p>
    </section>
  );
}
