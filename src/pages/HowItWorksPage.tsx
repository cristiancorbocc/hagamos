import { ClearData } from '../components/ClearData';
import { PageHeading } from '../components/PageHeading';
import { Link } from '../router';
import { FAQ } from '../seo/faq';
import { useAppState } from '../state/AppState';

export function HowItWorksPage() {
  const { includesDrafts } = useAppState();
  return (
    <div className="prose">
      <PageHeading title="Cómo funciona" />
      <p className="lead">
        HAGAMOS les propone hasta tres ideas para hacer en pareja, con amigos o en grupo, según el
        tiempo, el presupuesto, la energía y si se quedan o salen. No hace falta registrarse.
      </p>

      <h2>Cómo elegimos las ideas</h2>
      <ul>
        <li>
          Las ideas salen de una biblioteca escrita y revisada por personas. No usamos inteligencia
          artificial para generarlas ni consultamos servicios externos.
        </li>
        <li>
          <strong>Tiempo, presupuesto y lugar se respetan siempre.</strong> Si eligen “Sin gastar”,
          nunca les mostramos algo que obligue a pagar.
        </li>
        <li>
          Si no hay ideas con todas sus preferencias, podemos dejar de lado “adentro/afuera” o la
          energía, y se lo avisamos.
        </li>
        <li>
          Buscamos variedad entre las tres ideas y no repetimos las que ya vieron en esta visita.
        </li>
        <li>Los tiempos y costos son aproximados. Pueden adaptar o pasar cualquier idea.</li>
      </ul>

      <h2>Qué se guarda y dónde</h2>
      <ul>
        <li>
          En este navegador (almacenamiento local): las ideas que guardan o marcan como hechas, la
          fecha en que lo hicieron, su respuesta opcional sobre cómo les fue y sus últimas
          respuestas a los filtros.
        </li>
        <li>
          Mientras la pestaña esté abierta: qué ideas ya vieron, para no repetirlas.
        </li>
        <li>
          No pedimos nombre, email, ubicación ni datos de la relación. No hay cuentas, cookies de
          seguimiento ni analítica. Nada se envía a un servidor.
        </li>
        <li>
          Al compartir una idea se comparte solo esa idea y su enlace, nunca sus respuestas ni su
          lista.
        </li>
      </ul>

      <h2>Preguntas frecuentes</h2>
      <dl className="faq">
        {FAQ.map((f) => (
          <div key={f.question} className="faq-item">
            <dt>{f.question}</dt>
            <dd>{f.answer}</dd>
          </div>
        ))}
      </dl>

      <h2>Nombre y estado del proyecto</h2>
      <p>
        HAGAMOS es un nombre de trabajo provisional. Esta es una versión de prueba
        {includesDrafts ? ' que muestra ideas en borrador, todavía sin revisión editorial final' : ''}.
      </p>

      <ClearData />

      <p>
        <Link to="/ideas">Ir a las ideas</Link>
      </p>
    </div>
  );
}
