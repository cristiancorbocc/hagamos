import { CIVITATIS_AFILIADO, civitatisUrl, type Destacado } from './config';

export const ETIQUETA_AFILIADO = 'Enlace de afiliado';
export const ETIQUETA_DESTACADO = 'Destacado · patrocinado';

/** Link de Civitatis con su etiqueta visible. Con el afiliado apagado no dibuja nada. */
export function AfiliadoLink({ url, children, codigo = CIVITATIS_AFILIADO, id }: { url: string; children: string; codigo?: string; id?: string }) {
  const href = civitatisUrl(url, codigo);
  if (!href) return null;
  return (
    <span className="afiliado">
      <a href={href} target="_blank" rel="sponsored noopener noreferrer" data-ev="affiliate_click" data-ev-type="civitatis" data-ev-id={id}>
        {children}
      </a>{' '}
      <span className="badge badge--category">{ETIQUETA_AFILIADO}</span>
    </span>
  );
}

/** Ficha patrocinada, siempre marcada. Sin datos no se ve nada. */
export function DestacadoCard({ destacado }: { destacado?: Destacado | null }) {
  if (!destacado) return null;
  return (
    <aside className="card" aria-label={ETIQUETA_DESTACADO}>
      <span className="badge badge--category">{ETIQUETA_DESTACADO}</span>
      <h3>{destacado.nombre}</h3>
      <p>{destacado.texto}</p>
      <a className="btn btn--quiet" href={destacado.url} target="_blank" rel="sponsored noopener noreferrer" data-ev="affiliate_click" data-ev-type="destacado" data-ev-id={destacado.nombre}>
        Ver más
      </a>
    </aside>
  );
}
