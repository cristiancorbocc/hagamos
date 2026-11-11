/** Wordmark provisional (no es logo final; ver 02_MARCA.md). Dos tarjetas que convergen en una chispa. */
export function Wordmark() {
  return (
    <span className="wordmark">
      <svg
        className="wordmark-mark"
        viewBox="0 0 32 32"
        width="28"
        height="28"
        aria-hidden="true"
        focusable="false"
      >
        <rect x="4" y="8" width="13" height="18" rx="3" transform="rotate(-12 10 17)" className="mark-card mark-card--a" />
        <rect x="15" y="8" width="13" height="18" rx="3" transform="rotate(12 22 17)" className="mark-card mark-card--b" />
        <path d="M16 3.5l1.4 3.1 3.1 1.4-3.1 1.4L16 12.5l-1.4-3.1-3.1-1.4 3.1-1.4z" className="mark-spark" />
      </svg>
      <span className="wordmark-text">HAGAMOS</span>
    </span>
  );
}
