import { useSyncExternalStore } from 'react';
import { cuentaRegresiva } from '../events/fechas';
import { todayInBuenosAires } from '../events/importer';
import { Link } from '../router';

const sinSuscripcion = () => () => {};
const hoy = () => todayInBuenosAires(new Date());
const enElServidor = () => null;

/**
 * Cuenta regresiva de la portada (#22): "Faltan 14 días para Navidad" hasta el 1/1, con el link a la agenda de esa fecha.
 * El pre-render se arma otro día que la visita: por eso en el servidor y en la hidratación no dibuja nada (sin choque de
 * HTML) y recién en el navegador cuenta con la fecha de hoy. Va en un componente aparte para no sumar peso a la portada.
 */
export function CuentaRegresiva() {
  const today = useSyncExternalStore(sinSuscripcion, hoy, enElServidor);
  const cuenta = today ? cuentaRegresiva(today) : null;
  if (!cuenta) return null;
  return (
    <p className="cuenta-regresiva share-guide">
      <Link to={`/agenda/${cuenta.fecha.slug}`} className="btn btn--chip" data-ev="explore" data-ev-id={`cuenta-${cuenta.fecha.slug}`} data-ev-label="portada">
        {cuenta.texto} <span aria-hidden="true">→</span>
        <span className="visually-hidden"> (ver qué hacer)</span>
      </Link>
    </p>
  );
}
