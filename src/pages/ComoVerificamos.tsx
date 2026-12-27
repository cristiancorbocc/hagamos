import { CONTACT_EMAIL, contactLink } from '../config/site';
import { Link } from '../router';

/** /como-verificamos (dueño, 27/12/2026). Solo lo que hacemos de verdad: si cambia un control, cambia este texto. */
export function ComoVerificamos() {
  return (
    <>
      <p className="lead">
        Cada plan y cada lugar de Che, hagamos sale de una fuente que podés abrir. La búsqueda y los controles los hace una
        inteligencia artificial, con una persona responsable detrás. También nos equivocamos: por eso revisamos todos los días y
        podés avisarnos desde la ficha de cada actividad y de cada lugar.
      </p>
      <h2>¿De dónde sale cada dato?</h2>
      <p>
        De la página de la sala, del organizador, de la boletería o de la Ciudad. Es el link “Ver fuente oficial” o “Entradas” de
        cada ficha. Si dos fuentes no coinciden, vale la del organizador o la de la sala.
      </p>
      <h2>¿Cada cuánto se revisa?</h2>
      <ul>
        <li>
          <strong>Todos los días</strong> leemos las fuentes de la agenda, sacamos lo que terminó y lo que perdió su fuente, y
          juntamos lo repetido.
        </li>
        <li>
          <strong>Todos los días</strong> también volvemos a revisar un lote de lugares, ideas y guías, empezando por lo que
          hace más tiempo que no se mira.
        </li>
        <li>
          <strong>Todos los lunes</strong> tomamos 30 fichas al azar y las comparamos con su fuente, dato por dato. Es nuestro
          examen: muestra qué está fallando.
        </li>
      </ul>
      <h2>¿Qué hacemos cuando falta un dato?</h2>
      <p>Lo decimos. No lo completamos a ojo.</p>
      <ul>
        <li>
          <strong>Costo:</strong> dice “Gratis”, “A la gorra” o “Con entrada” solo si la fuente lo informa. Si no, “Sin
          confirmar”. No publicamos precios porque cambian seguido.
        </li>
        <li>
          <strong>Horario:</strong> si la fuente no publica la hora de inicio, la ficha avisa que está a confirmar. El horario de
          un lugar se muestra solo si lo leímos en su fuente oficial en los últimos 45 días.
        </li>
        <li>
          <strong>Fotos:</strong> son reales. Si no es la del lugar, dice “Foto ilustrativa”.
        </li>
      </ul>
      <h2>¿Alguien paga por aparecer?</h2>
      <p>
        No en lo que recomendamos: nadie paga por estar en “Nuestros elegidos”. Si algo es publicidad o tiene comisión, va
        marcado. Está explicado en <Link to="/como-nos-financiamos">Cómo nos financiamos</Link>.
      </p>
      <h2>¿Encontraste un error?</h2>
      <p>
        En la ficha, tocá “¿Algún dato está mal? Avisanos”. No hace falta escribir ni dejar tus datos, y esa ficha pasa al
        principio de la revisión. Si es otra cosa, escribinos a <a href={contactLink('Dato mal')}>{CONTACT_EMAIL}</a>.
      </p>
      <p>
        Antes de salir, confirmá siempre en la fuente: un show se puede suspender y un lugar puede cerrar sin aviso. Más sobre
        nosotros, en <Link to="/quienes-somos">Quiénes somos</Link>.
      </p>
      <p>Última actualización de esta página: 27 de diciembre de 2026.</p>
    </>
  );
}
