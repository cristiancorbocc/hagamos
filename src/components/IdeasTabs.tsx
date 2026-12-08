import { useEffect, useRef } from 'react';
import { IDEAS_SECCIONES, seccionIdeasDe } from '../ideas/secciones';
import { Link, useRouter } from '../router';

/** Pestañas comunes de Ideas: en el celular se deslizan de costado; la actual queda marcada y a la vista. */
export function IdeasTabs() {
  const { path } = useRouter();
  const actual = seccionIdeasDe(path);
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const nav = ref.current;
    const activa = nav?.querySelector<HTMLElement>('[aria-current="page"]');
    if (nav && activa && activa.offsetLeft + activa.offsetWidth > nav.clientWidth) nav.scrollLeft = activa.offsetLeft - 16;
  }, [path]);
  return (
    <nav ref={ref} className="chip-row ideas-tabs" aria-label="Secciones de Ideas">
      {IDEAS_SECCIONES.map((s) => (
        <Link key={s.to} to={s.to} className="btn btn--chip" aria-current={actual?.to === s.to ? 'page' : undefined}>
          {s.label}
        </Link>
      ))}
    </nav>
  );
}
