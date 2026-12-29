import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import './Opinar.css';
import { medicionLista, trackEvent } from '../analytics/analytics';
import { MAX_COMENTARIO, NOTAS, OPINION_API, anotarOpinion, promedioDe, rutaOpinada, yaOpino, type Nota, type TipoOpinado } from './opinion';

const ahora = () => Date.now();

/**
 * Puntaje de 1 a 5 y, si la persona quiere, un comentario (dueño, 27/12/2026). El puntaje sale con un toque; el
 * comentario se escribe después y nunca es obligatorio. Con `corto` (en Mi lista) va sin el promedio.
 */
export function Opinar({ tipo, id, nombre, corto = false }: { tipo: TipoOpinado; id: string; nombre: string; corto?: boolean }) {
  const uid = useId();
  const juego = tipo === 'juego'; // cada partida se puede opinar otra vez, y sin promedio a la vista
  const [nota, setNota] = useState<Nota | null>(null);
  const [comentario, setComentario] = useState('');
  const [envio, setEnvio] = useState<'no' | 'enviando' | 'listo' | 'error'>('no');
  const [antes, setAntes] = useState(false);
  const desde = useRef(0);
  // Se lee después de montar: el HTML pre-armado no sabe qué opinó cada persona.
  useEffect(() => {
    desde.current = ahora();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setAntes(tipo !== 'juego' && yaOpino(tipo, id));
  }, [tipo, id]);
  const media = corto || juego ? null : promedioDe(tipo, id);

  const mandar = async (n: Nota, texto: string) => {
    const cuerpo = new FormData();
    for (const [k, v] of Object.entries({ ruta: rutaOpinada(tipo, id), nota: String(n), comentario: texto, web: '', t: String(ahora() - desde.current) })) cuerpo.append(k, v);
    const res = await fetch(OPINION_API, { method: 'POST', body: cuerpo });
    if (!res.ok) throw new Error(String(res.status));
  };

  const puntuar = (n: Nota) => {
    if (nota !== null) return;
    setNota(n);
    anotarOpinion(tipo, id);
    // La página de la ficha, aunque se opine desde Mi lista: así el robot suma cada nota donde va.
    if (medicionLista()) trackEvent(`opinion_${n}`, { content_type: tipo, item_id: id, page_location: `${window.location.origin}${rutaOpinada(tipo, id)}` });
    // Medición apagada: el puntaje va por el mismo camino que los comentarios, así el «gracias» es cierto.
    else mandar(n, '').catch(() => undefined);
  };

  const comentar = async (ev: FormEvent) => {
    ev.preventDefault();
    if (nota === null || !comentario.trim() || envio === 'enviando') return;
    setEnvio('enviando');
    try {
      await mandar(nota, comentario.trim());
      setEnvio('listo');
    } catch {
      setEnvio('error');
    }
  };

  return (
    <section className="opinar" aria-labelledby={`${uid}-t`}>
      <h2 id={`${uid}-t`} className="opinar__titulo">
        {juego ? '¿Qué te pareció el juego?' : corto ? `¿Qué tal estuvo ${nombre}?` : '¿Fuiste? ¿Valió la pena?'}
      </h2>
      {media && (
        <p className="opinar__media">
          <strong>{media.promedio} de 5</strong> según {media.total} personas que lo puntuaron acá.
        </p>
      )}
      {antes && nota === null ? (
        <p>Ya lo puntuaste. ¡Gracias!</p>
      ) : nota === null ? (
        <div className="opinar__notas" role="group" aria-label={`Puntaje para ${nombre}`}>
          {NOTAS.map(([n, texto]) => (
            <button key={n} type="button" className="opinar__nota" onClick={() => puntuar(n)}>
              <b>{n}</b>
              <span>{texto}</span>
            </button>
          ))}
        </div>
      ) : (
        <>
          <p role="status">
            ¡Gracias! Le pusiste {nota} de 5: {NOTAS[nota - 1]![1].toLowerCase()}.
          </p>
          {envio === 'listo' ? (
            <p role="status">Recibimos tu comentario. Lo leemos nosotros; no se publica solo.</p>
          ) : (
            <form className="opinar__form" onSubmit={(ev) => void comentar(ev)}>
              <label htmlFor={`${uid}-c`}>{juego ? '¿Qué le cambiarías o qué le sumarías? (opcional)' : '¿Querés contarnos por qué? (opcional)'}</label>
              <textarea id={`${uid}-c`} rows={3} maxLength={MAX_COMENTARIO} value={comentario} onChange={(ev) => setComentario(ev.target.value)} aria-describedby={`${uid}-a`} />
              <p id={`${uid}-a`} className="opinar__aviso">
                Sin nombres, teléfonos ni mails. Lo leemos nosotros para mejorar {juego ? 'el juego' : 'la guía'}.
              </p>
              {envio === 'error' && <p role="alert">No se pudo mandar el comentario. Probá de nuevo en un rato.</p>}
              <button type="submit" className="btn btn--secondary" disabled={!comentario.trim() || envio === 'enviando'}>
                {envio === 'enviando' ? 'Mandando…' : 'Mandar comentario'}
              </button>
            </form>
          )}
        </>
      )}
    </section>
  );
}
