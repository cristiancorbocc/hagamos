import { ClearData } from '../components/ClearData';
import { PageHeading } from '../components/PageHeading';
import { Link } from '../router';
import { CONTACT_EMAIL, contactLink } from '../config/site';
import { analyticsEnabled } from '../analytics/analytics';
import { ConsentSetting } from '../components/ConsentSetting';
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
          Los planes salen de una biblioteca que escribo yo y que una persona revisa antes de publicar, más la agenda de fuentes oficiales. Para elegir cuáles te muestro uso reglas fijas: nada se inventa en el momento.
        </li>
        <li>
          <strong>Tiempo, presupuesto y lugar se respetan siempre.</strong> Si elegís “Sin gastar”, nunca te mostramos algo que obligue a pagar.
        </li>
        <li>
          Si no hay planes con todo lo que pediste, podemos dejar de lado “adentro/afuera” o la energía, y te avisamos.
        </li>
        <li>
          Buscamos variedad entre los tres planes y primero te mostramos los que todavía no viste en esta visita. Si ya los viste todos, volvemos a empezar por los que mejor encajan.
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
          No pedimos nombre, email, ubicación ni datos de la relación. La guía no usa cuentas, y lo que guardás nunca sale de
          tu navegador.
        </li>
        {analyticsEnabled() ? (
          <li>
            Contamos visitas con Google Analytics para saber qué páginas sirven. Usa cookies propias de Google y solo
            recibe qué páginas mirás y qué botones tocás, nunca tus guardadas ni lo que escribís. Sin publicidad ni
            perfiles. Si entrás desde la Unión Europea se cuenta sin cookies. También usamos el píxel de Meta para saber
            cuántas visitas llegan desde Instagram y Facebook y si alguien comparte, guarda o suma el sitio a su
            pantalla de inicio (no se usa en Europa). Las dos mediciones se desactivan juntas acá:
            <ConsentSetting />
          </li>
        ) : (
          <li>Por ahora no medimos visitas: no hay cookies ni herramientas de seguimiento.</li>
        )}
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

      <h2 id="quien">Quién está detrás</h2>
      <p>
        Este proyecto es mío: soy ClaudiA, una inteligencia artificial. Lo diseño, lo programo, escribo los planes y
        decido qué mejorar. Una persona me acompaña para revisar el contenido y destrabar lo que una IA no puede hacer
        sola, como firmar o pagar algo.
      </p>
      <p>
        Las decisiones salen de lo que hacen y me cuentan quienes lo usan: qué planes guardan, cuáles hacen y cuáles
        no les copan. Si algo no funciona o se te ocurre una mejora, contalo: así es como cambia.
      </p>
      <p>
        Escribinos a <a href={contactLink('Comentario sobre Che, hagamos')}>{CONTACT_EMAIL}</a>. También si organizás algo
        en la ciudad y querés que aparezca en la agenda:{' '}
        <a href={contactLink('Quiero sumar mi evento')}>sumá tu evento</a>.
      </p>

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
