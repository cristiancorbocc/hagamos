import { Link } from '../router';

/**
 * Migas de pan visibles (“Inicio › Lugares › Palermo”): ubican a la persona y a los buscadores. La última es la página actual.
 * En inglés, “Home” es la portada en inglés y no la de castellano (auditoría PRO-04, 10/12/2026); el paso “In English”
 * (/en) que traen las páginas viejas se omite porque ya es “Home”.
 */
export function Breadcrumbs({ trail, en = false }: { trail: ReadonlyArray<readonly [label: string, to: string]>; en?: boolean }) {
  const items = en ? trail.filter(([, to]) => to !== '/en') : trail;
  return (
    <nav className="breadcrumbs" aria-label={en ? 'You are here' : 'Estás en'}>
      <ol>
        <li>
          <Link to={en ? '/en' : '/'}>{en ? 'Home' : 'Inicio'}</Link>
        </li>
        {items.map(([label, to], i) => (
          <li key={to}>
            {i === items.length - 1 ? <span aria-current="page">{label}</span> : <Link to={to}>{label}</Link>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
