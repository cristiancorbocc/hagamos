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
        “Che, hagamos” te propone hasta tres planes para hacer en pareja, con amigos o en grupo, según el tiempo, la plata, la energía y si se quedan o salen. Sin registrarte.
      </p>

      <h2>Cómo elegimos las ideas</h2>
      <ul>
        <li>
          Los planes salen de una biblioteca escrita y revisada por personas, más la agenda de fuentes oficiales. No usamos inteligencia artificial para generarlos.
        </li>
        <li>
          <strong>Tiempo, presupuesto y lugar se respetan siempre.</strong> Si elegís “Sin gastar”, nunca te mostramos algo que obligue a pagar.
        </li>
        <li>
          Si no hay planes con todo lo que pediste, podemos dejar de lado “adentro/afuera” o la energía, y te avisamos.
        </li>
        <li>
          Buscamos variedad entre los tres planes y no repetimos los que ya viste en esta visita.
        </li>
        <li>Los tiempos y costos son aproximados. Podés adaptar o pasar cualquier plan.</li>
      </ul>

      <h2>Qué se guarda y dónde</h2>
      <ul>
        <li>
          En este navegador (almacenamiento local): los planes que guardás o marcás como hechos, la fecha, tu respuesta opcional sobre cómo estuvo y tu última búsqueda.
        </li>
        <li>
          Mientras la pestaña esté abierta: qué planes ya viste, para no repetirlos.
        </li>
        <li>
          No pedimos nombre, email, ubicación ni datos de la relación. No hay cuentas, cookies de
          seguimiento ni analítica. Nada se envía a un servidor.
        </li>
        <li>
          Al compartir un plan se comparte solo ese plan y su link, nunca tu búsqueda ni tu lista.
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
        “Che, hagamos” es un nombre provisional. Esta es una versión beta
        {includesDrafts ? ' que muestra ideas en borrador, todavía sin revisión editorial final' : ''}.
      </p>

      <ClearData />

      <p>
        <Link to="/ideas">Buscar un plan</Link>
      </p>
    </div>
  );
}
