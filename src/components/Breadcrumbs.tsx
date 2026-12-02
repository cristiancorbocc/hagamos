import { Link } from '../router';

/** Migas de pan visibles (“Inicio › Lugares › Palermo”): ubican a la persona y a los buscadores. La última es la página actual. */
export function Breadcrumbs({ trail }: { trail: ReadonlyArray<readonly [label: string, to: string]> }) {
  return (
    <nav className="breadcrumbs" aria-label="Estás en">
      <ol>
        <li>
          <Link to="/">Inicio</Link>
        </li>
        {trail.map(([label, to], i) => (
          <li key={to}>
            {i === trail.length - 1 ? <span aria-current="page">{label}</span> : <Link to={to}>{label}</Link>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
