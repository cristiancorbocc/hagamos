import { WORDMARK_CHE, WORDMARK_HEIGHT, WORDMARK_REST, WORDMARK_WIDTH } from '../brand/wordmark';

/**
 * Logotipo “Che, hagamos” (nombre sujeto a búsqueda de marca en el INPI).
 * Globo de diálogo: el “che” es un llamado entre amigos; el acento naranja es el único color de marca.
 * La palabra es un dibujo fijo (Archivo ExtraBold convertida a trazos): se ve igual en cualquier dispositivo.
 * Decorativo: el link que lo contiene ya dice “Che, hagamos: ir al inicio”.
 */
export function Wordmark() {
  return (
    <span className="wordmark">
      <svg className="wordmark-mark" viewBox="0 0 32 32" width="30" height="30" aria-hidden="true" focusable="false">
        <path
          className="mark-bubble"
          d="M16 3C8.8 3 3 8.2 3 14.6c0 3.6 1.8 6.8 4.7 8.9L6.5 29l6.1-3.3c1.1.3 2.2.4 3.4.4 7.2 0 13-5.2 13-11.5S23.2 3 16 3z"
        />
        <circle className="mark-dot" cx="10.5" cy="14.8" r="2.1" />
        <circle className="mark-dot" cx="16" cy="14.8" r="2.1" />
        <circle className="mark-dot" cx="21.5" cy="14.8" r="2.1" />
      </svg>
      <svg
        className="wordmark-word"
        viewBox={`0 0 ${WORDMARK_WIDTH} ${WORDMARK_HEIGHT}`}
        width={Math.round((WORDMARK_WIDTH / WORDMARK_HEIGHT) * 24)}
        height="24"
        aria-hidden="true"
        focusable="false"
      >
        <path className="wordmark-che" d={WORDMARK_CHE} />
        <path className="wordmark-rest" d={WORDMARK_REST} />
      </svg>
    </span>
  );
}
