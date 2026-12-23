import type { ReactNode } from 'react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { PageHeading } from '../components/PageHeading';
import { SelloLugares } from './SelloLugares';
import { PublicaEvento } from '../components/PublicaEvento';
import { CONTACT_EMAIL } from '../config/site';
import { DESTACAR_EVENTO_ACTIVO, PUBLICA_EVENTO_PATH, PUBLICA_EVENTO_TITULO } from '../events/publicaEvento';
import { Link } from '../router';

/**
 * /agenda/publica-tu-evento: subsección de la Agenda (dueño, 17/12/2026 noche: "tiene que ser una subsección dentro de
 * la agenda" y "necesito un diseñador senior que resuelva esta página"). Salas, artistas y productores de la Ciudad nos
 * confían su evento: la página tiene que dar confianza antes de pedir nada. Arriba, qué ganan y qué eventos entran;
 * después, el formulario con su tarjeta armándose en vivo al costado.
 */

const icono = (d: ReactNode) => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {d}
  </svg>
);

const PROMESAS: readonly { icono: ReactNode; titulo: string; texto: string }[] = [
  {
    icono: icono(<path d="M12 21s-7-4.4-7-10.2A4.3 4.3 0 0 1 12 8a4.3 4.3 0 0 1 7 2.8C19 16.6 12 21 12 21z" />),
    titulo: 'Gratis, siempre',
    texto: DESTACAR_EVENTO_ACTIVO
      ? 'Publicar en la agenda no cuesta nada. Destacarlo arriba, con la marca «Destacado», es opcional y pago.'
      : 'Publicar en la agenda no cuesta nada.',
  },
  {
    icono: icono(
      <>
        <circle cx="12" cy="8" r="3.5" />
        <path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5" />
      </>,
    ),
    titulo: 'Lo revisa una persona',
    texto: 'Leemos cada propuesta y la confirmamos en su fuente antes de publicarla.',
  },
  {
    icono: icono(
      <>
        <rect x="4" y="4" width="16" height="16" rx="4.5" />
        <circle cx="12" cy="12" r="3.6" />
        <path d="M16.6 7.4h.01" />
      </>,
    ),
    titulo: 'Los mejores, también en redes',
    texto: 'Si tu evento se destaca, puede salir en nuestras redes con tus fotos y su crédito.',
  },
];

const ENTRAN = [
  'Recitales, obras, stand-up, fiestas, ferias, festivales y muestras.',
  'En la Ciudad de Buenos Aires, con fecha, hora y lugar confirmados.',
  'Con buena convocatoria: de 100 personas para arriba.',
  'Con un link público, una descripción completa y tres fotos buenas.',
];
const NO_ENTRAN = [
  'Reuniones privadas, cumpleaños y eventos con invitación.',
  'Talleres y clases con pocos cupos.',
  'Eventos fuera de la Ciudad o sin un lugar confirmado.',
];

const tilde = (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);
const raya = (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
    <path d="M6 12h12" />
  </svg>
);

export function PublicaEventoPage() {
  return (
    <article className="pe-pagina">
      <Breadcrumbs trail={[['Agenda', '/agenda'], [PUBLICA_EVENTO_TITULO, PUBLICA_EVENTO_PATH]]} />
      <header className="pe-hero">
        <PageHeading title={PUBLICA_EVENTO_TITULO} className="pe-hero__titulo">
          Publicá tu evento <em>gratis</em>
        </PageHeading>
        <div className="pe-hero__texto">
          <p className="pe-hero__lead">
            ¿Tenés una sala, tocás o producís un evento en la Ciudad de Buenos Aires? Sumalo a la <Link to="/agenda">agenda</Link>, al lado
            de los grandes teatros, los festivales y las mejores salas, donde la gente busca qué hacer.
          </p>
          <a className="btn btn--primary pe-hero__cta" href="#formulario">
            Empezar
          </a>
          <p className="pe-hero__nota">Tené a mano una descripción del evento y tres fotos.</p>
        </div>
      </header>

      <ul className="pe-promesas">
        {PROMESAS.map((p) => (
          <li key={p.titulo}>
            <span className="pe-promesas__icono">{p.icono}</span>
            <strong>{p.titulo}</strong>
            <span>{p.texto}</span>
          </li>
        ))}
      </ul>

      <section className="pe-filtro" aria-labelledby="pe-filtro-titulo">
        <h2 id="pe-filtro-titulo">Qué eventos sumamos</h2>
        <p className="pe-filtro__lead">Elegimos planes que valgan la salida. Mandar el formulario no garantiza la publicación.</p>
        <div className="pe-filtro__cols">
          <div>
            <h3>Entran</h3>
            <ul className="pe-filtro__si">
              {ENTRAN.map((t) => (
                <li key={t}>
                  {tilde}
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3>Por ahora no</h3>
            <ul className="pe-filtro__no">
              {NO_ENTRAN.map((t) => (
                <li key={t}>
                  {raya}
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <div id="formulario" className="pe-ancla">
        <PublicaEvento />
      </div>

      <SelloLugares de="evento" />

      <p className="pe-privacidad">
        Tu nombre y tu mail los usamos solo para responderte sobre este evento: no los publicamos ni los compartimos (
        <Link to="/privacidad">política de privacidad</Link>). ¿Dudas? Escribinos a <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
      </p>
    </article>
  );
}
