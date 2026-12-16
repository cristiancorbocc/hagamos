import { useState } from 'react';
import { CONTACT_EMAIL } from '../config/site';
import { Link } from '../router';
import { AVISO_VALIDACION, PARA_LUGARES_PATH, mejorarFichaMailto } from '../places/mejorarFicha';

/**
 * "¿Es tu lugar?" (dueño, 15/12/2026): en las fichas de comer y beber, abre un mail ya armado para que el dueño mande
 * fotos y datos. Al tocarlo se avisa cómo y cuándo se valida (48 h), porque después del mail no vuelve al sitio.
 */
export function MejorarFicha({ lugar }: { lugar: { id: string; name: string } }) {
  const [abierto, setAbierto] = useState(false);
  return (
    <section className="detail-section mejorar-ficha" aria-labelledby="mejorar-ficha-titulo">
      <h2 id="mejorar-ficha-titulo">¿Es tu lugar?</h2>
      <p>
        Mandanos entre 3 y 5 fotos y corregí los datos de {lugar.name}. La ficha es gratis y queda pública.
      </p>
      <p>
        <a
          className="btn btn--secondary"
          href={mejorarFichaMailto(lugar)}
          data-ev="mejorar_ficha"
          data-ev-type="place"
          data-ev-id={lugar.id}
          onClick={() => setAbierto(true)}
        >
          Mejorá tu ficha gratis
        </a>
      </p>
      <p className="mejorar-ficha__aviso" role="status">
        {abierto ? (
          <>
            <strong>Se abrió tu mail con todo armado.</strong> Completá nombre, apellido y email, adjuntá las fotos y
            envialo. {AVISO_VALIDACION} ¿No se abrió? Escribinos a <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>{' '}
            con el link de esta ficha.
          </>
        ) : (
          <>
            {AVISO_VALIDACION} <Link to={PARA_LUGARES_PATH}>Cómo funciona</Link>.
          </>
        )}
      </p>
    </section>
  );
}
