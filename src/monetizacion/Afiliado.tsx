import { useState } from "react";
import { CIVITATIS_AFILIADO, civitatisUrl, urlConUtm, type Destacado, type PatrocinioJuegos } from './config';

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

export const ETIQUETA_PATROCINADO = 'Patrocinado';

/**
 * Tercera tarjeta de /juegos (dueño, 15/12/2026): ocupa el ancho de las dos de arriba, con los colores del sitio.
 * Lo que manda es el cupón: se ve como un ticket y se copia con un toque. Sin patrocinio no dibuja nada.
 */
export function PatrocinioJuegosCard({ p }: { p: PatrocinioJuegos | null }) {
  const [copiado, setCopiado] = useState(false);
  if (!p) return null;
  const href = urlConUtm(p.url);
  if (!href) return null;
  const copiar = () => {
    void navigator.clipboard?.writeText(p.cupon).then(() => setCopiado(true), () => undefined);
  };
  return (
    <aside className="juegos-caja juegos-caja--patrocinio" aria-label={`${ETIQUETA_PATROCINADO}: ${p.marca}`}>
      <span className="juegos-caja-arriba">
        <span className="juegos-caja-tipo">
          {p.marca} · {p.rubro}
        </span>
        <span className="juegos-pronto">{ETIQUETA_PATROCINADO}</span>
      </span>
      <span className="juegos-patro-cuerpo">
        <span className="juegos-patro-texto">
          <span className="juegos-caja-titulo">{p.titulo}</span>
          <span className="juegos-caja-texto">
            Con el cupón <strong>{p.cupon}</strong> tenés {p.descuento} {p.texto}
          </span>
        </span>
        <button type="button" className="juegos-cupon" onClick={copiar} data-ev="cupon_copy" data-ev-type="patrocinio" data-ev-id={p.marca}>
          <span className="juegos-cupon-etiqueta">Tu cupón</span>
          <span className="juegos-cupon-codigo">{p.cupon}</span>
          <span className="juegos-cupon-accion" aria-live="polite">
            {copiado ? '¡Copiado!' : 'Tocá para copiar'}
          </span>
        </button>
      </span>
      <a
        className="juegos-caja-cta"
        href={href}
        target="_blank"
        rel="sponsored noopener noreferrer"
        data-ev="affiliate_click"
        data-ev-type="patrocinio"
        data-ev-id={p.marca}
      >
        {p.cta} →
      </a>
    </aside>
  );
}
