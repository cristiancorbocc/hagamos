import { useState } from 'react';
import { medicionLista, trackEvent } from '../analytics/analytics';
import { contactLink } from '../config/site';
import { Link } from '../router';

/** Un evento por motivo: GA4 los lee por página sin configurar nada (scripts/ga-report.mjs → revision-rotativa.mjs). */
const MOTIVOS = [
  ['reportar_horario', 'El día o el horario'],
  ['reportar_costo', 'El costo'],
  ['reportar_lugar', 'La dirección'],
  ['reportar_cerrado', 'Ya terminó o cerró'],
] as const;

/**
 * "¿Algún dato está mal?" (dueño, 27/12/2026): un toque avisa, sin escribir ni dejar datos. Lo avisado entra primero en
 * la revisión diaria contra la fuente. Si la medición está apagada el toque no llegaría a nadie: se ofrece el mail.
 */
export function AvisarDato({ tipo, id, nombre }: { tipo: 'event' | 'place'; id: string; nombre: string }) {
  const [estado, setEstado] = useState<'listo' | 'sin-medicion' | null>(null);
  const mail = <a href={contactLink(`Dato mal: ${nombre}`)}>Contanos por mail</a>;
  return (
    <details className="avisar-dato">
      <summary>¿Algún dato está mal? Avisanos</summary>
      {estado === null && (
        <div className="chip-row" role="group" aria-label="¿Qué está mal?">
          {MOTIVOS.map(([evento, texto]) => (
            <button
              key={evento}
              type="button"
              className="btn btn--chip"
              onClick={() => {
                const llega = medicionLista();
                if (llega) trackEvent(evento, { content_type: tipo, item_id: id });
                setEstado(llega ? 'listo' : 'sin-medicion');
              }}
            >
              {texto}
            </button>
          ))}
        </div>
      )}
      <p role="status">
        {estado === 'listo' && '¡Gracias! Lo revisamos contra la fuente. '}
        {estado === 'sin-medicion' && 'Tu navegador no nos deja recibir el aviso con un toque. '}
      </p>
      <p>
        ¿Es otra cosa? {mail}. También podés ver <Link to="/como-verificamos">cómo verificamos</Link>.
      </p>
    </details>
  );
}
