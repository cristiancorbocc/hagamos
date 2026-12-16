import { useState } from 'react';
import { CONTACT_EMAIL } from '../config/site';
import { Link } from '../router';
import {
  AVISO_VALIDACION,
  PARA_LUGARES_PATH,
  asuntoMejorarFicha,
  cuerpoMejorarFicha,
  mejorarFichaGmail,
  mejorarFichaMailto,
  mejorarFichaOutlook,
} from '../places/mejorarFicha';

type Paso = 'inicio' | 'abierto' | 'copiado' | 'sin-copiar';

/**
 * "¿Es tu lugar?" (dueño, 15/12/2026): en las fichas de comer y beber, el mail ya armado para que el dueño mande fotos
 * y datos. Tres caminos, porque en una compu sin programa de mail el mailto no abre nada (dueño, 15/12/2026): Gmail u
 * Outlook en la web, el programa de mail del celular o la compu, o copiar el texto. Al usar cualquiera se avisa cómo y
 * cuándo se valida (48 h), porque después del mail no vuelve al sitio.
 */
export function MejorarFicha({ lugar }: { lugar: { id: string; name: string } }) {
  const [paso, setPaso] = useState<Paso>('inicio');
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(`Para: ${CONTACT_EMAIL}\nAsunto: ${asuntoMejorarFicha(lugar.name)}\n\n${cuerpoMejorarFicha(lugar).replace(/\r\n/g, '\n')}`);
      setPaso('copiado');
    } catch {
      setPaso('sin-copiar');
    }
  };
  const ev = (canal: string) => ({ 'data-ev': 'mejorar_ficha', 'data-ev-type': 'place', 'data-ev-id': lugar.id, 'data-ev-label': canal });
  return (
    <section className="detail-section mejorar-ficha" aria-labelledby="mejorar-ficha-titulo">
      <h2 id="mejorar-ficha-titulo">¿Es tu lugar? Mejorá tu ficha gratis</h2>
      <p>
        Mandanos entre 3 y 5 fotos y corregí los datos de {lugar.name}. La ficha es gratis y queda pública. Elegí desde
        dónde escribir: el mail sale ya armado.
      </p>
      <div className="mejorar-ficha__botones">
        <a className="btn btn--secondary" href={mejorarFichaGmail(lugar)} target="_blank" rel="noopener noreferrer" onClick={() => setPaso('abierto')} {...ev('gmail')}>
          Escribir desde Gmail<span className="visually-hidden"> (se abre en otra pestaña)</span>
        </a>
        <a className="btn btn--secondary" href={mejorarFichaOutlook(lugar)} target="_blank" rel="noopener noreferrer" onClick={() => setPaso('abierto')} {...ev('outlook')}>
          Desde Outlook<span className="visually-hidden"> (se abre en otra pestaña)</span>
        </a>
        <a className="btn btn--quiet" href={mejorarFichaMailto(lugar)} onClick={() => setPaso('abierto')} {...ev('app_mail')}>
          Con mi programa de mail
        </a>
        <button type="button" className="btn btn--quiet" onClick={copiar} {...ev('copiar')}>
          Copiar el mail armado
        </button>
      </div>
      <p className="mejorar-ficha__aviso" role="status">
        {paso === 'abierto' && (
          <>
            <strong>Se abrió tu mail con todo armado.</strong> Completá nombre, apellido y email, adjuntá las fotos y
            envialo.{' '}
          </>
        )}
        {paso === 'copiado' && (
          <>
            <strong>Copiado.</strong> Pegalo en un mail nuevo a {CONTACT_EMAIL}, completá tus datos, adjuntá las fotos y
            envialo.{' '}
          </>
        )}
        {paso === 'sin-copiar' && (
          <>
            <strong>No se pudo copiar.</strong> Escribinos a {CONTACT_EMAIL} con el link de esta ficha, tu nombre, tu
            apellido, tu email y las fotos.{' '}
          </>
        )}
        {AVISO_VALIDACION} <Link to={PARA_LUGARES_PATH}>Cómo funciona</Link>.
      </p>
    </section>
  );
}
