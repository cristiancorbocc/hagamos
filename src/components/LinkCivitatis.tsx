import type { ReactNode } from 'react';
import { civitatisUrl, type ProductoCivitatis } from '../config/afiliados';
import { CIVITATIS_AFILIADO } from '../monetizacion/config';
import { ETIQUETA_AFILIADO } from '../monetizacion/Afiliado';

type Props = {
  producto: ProductoCivitatis;
  /** Dónde está el link (va a GA4 como label de `affiliate_click`). */
  pagina: string;
  /** Texto antes del link. */
  intro?: ReactNode;
  children: ReactNode;
  lang?: 'es' | 'en';
  /** Solo para tests. */
  aid?: string;
};

/**
 * Link de afiliado de Civitatis, marcado y medido. Sin código cargado (`CIVITATIS_AFILIADO` vacío) no muestra nada.
 * Sin CSS nuevo a propósito (el presupuesto de CSS está al límite): usa `agenda-source` y `<small>`.
 */
export function LinkCivitatis({ producto, pagina, intro, children, lang = 'es', aid = CIVITATIS_AFILIADO }: Props) {
  const href = civitatisUrl(producto, aid);
  if (!href) return null;
  const en = lang === 'en';
  return (
    <p className="afiliado">
      {intro}
      {intro ? ' ' : null}
      <a
        href={href}
        target="_blank"
        rel="sponsored noopener noreferrer"
        data-ev="affiliate_click"
        data-ev-type="civitatis"
        data-ev-id={producto}
        data-ev-label={pagina}
      >
        {children}
        <span className="visually-hidden">{en ? ' (opens in a new tab)' : ' (se abre en otra pestaña)'}</span>
      </a>{' '}
      <small className="agenda-source">
        {en
          ? '· Affiliate link: if you book through it we earn a commission, at no extra cost to you.'
          : `· ${ETIQUETA_AFILIADO}: si reservás desde acá nos llevamos una comisión y a vos no te cuesta más.`}
      </small>
    </p>
  );
}
