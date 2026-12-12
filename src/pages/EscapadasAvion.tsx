import { useRef } from 'react';
import { PageHeading } from '../components/PageHeading';
import { useCardImage } from '../components/PhotoScope';
import { ShareMenu } from '../components/ShareMenu';
import { guideShareUrl } from '../components/ShareGuide';
import { AVION_PATH, ESCAPADAS_AVION, avionBySlug, avionFaq, avionPath, avionPorVuelo, diasLabel, vueloLabel, type EscapadaAvion } from '../escapadas/avion';
import { AVION_PHOTOS } from '../escapadas/avionPhotos';
import { ESCAPADAS, ESCAPADAS_PATH } from '../escapadas/escapadas';
import { PHOTO_CREDITS_HREF } from '../photos/eventPhoto';
import { BackLink, Link } from '../router';
import { NotFoundPage } from './NotFoundPage';

/** Pestañas de Escapadas (dueño, 11/12/2026): "En auto" (a menos de 4 horas) y "En avión" (hasta 4 días en Argentina). */
export function EscapadasTabs({ actual }: { actual: 'auto' | 'avion' }) {
  return (
    <nav className="chip-row escapadas-tabs" aria-label="Tipos de escapada">
      <Link to={ESCAPADAS_PATH} className="btn btn--chip" aria-current={actual === 'auto' ? 'page' : undefined}>
        En auto <span className="escapada-filtros__n">{ESCAPADAS.length}</span>
      </Link>
      <Link to={AVION_PATH} className="btn btn--chip" aria-current={actual === 'avion' ? 'page' : undefined}>
        En avión <span className="escapada-filtros__n">{ESCAPADAS_AVION.length}</span>
      </Link>
    </nav>
  );
}

const fotoAvion = (e: EscapadaAvion) => (AVION_PHOTOS[e.slug] ? `/escapadas/avion/${e.slug}.webp` : null);

function useAvionImage(e: EscapadaAvion) {
  const own = fotoAvion(e);
  return useCardImage(`avion-${e.slug}`, 'Escapada', own ? { src: own, illustrative: false } : null);
}

const gancho = (e: EscapadaAvion) => `${e.lead.split('. ')[0]!.replace(/\.$/, '')}.`;
const fecha = (iso: string) => new Date(`${iso}T12:00:00-03:00`).toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric' });
const host = (url: string) => new URL(url).hostname.replace(/^www\./, '');
export const avionWhatsapp = (e: EscapadaAvion) =>
  `Che, ¿nos escapamos a ${e.nombre}? Son ${vueloLabel(e.vueloMin)} y con ${diasLabel(e.dias)} alcanza.\n${guideShareUrl(avionPath(e.slug), 'whatsapp')}`;

function Tarjeta({ e, titulo = 'h2' }: { e: EscapadaAvion; titulo?: 'h2' | 'h3' }) {
  const img = useAvionImage(e);
  const Titulo = titulo;
  return (
    <li className="escapada-card">
      <div className="escapada-card__media">
        {img && <img src={img.src} alt="" width={640} height={400} loading="lazy" decoding="async" />}
        {img?.illustrative && <span className="escapada-card__ilustrativa">Foto ilustrativa</span>}
        <span className="escapada-card__tiempo">{vueloLabel(e.vueloMin)}</span>
      </div>
      <div className="escapada-card__body">
        <Titulo className="escapada-card__title">
          <Link to={avionPath(e.slug)} className="escapada-card__link">
            {e.nombre}
          </Link>
        </Titulo>
        <p className="escapada-card__gancho">{gancho(e)}</p>
        <ul className="escapada-tags" aria-label="Datos">
          <li>{diasLabel(e.dias)}</li>
          <li>{e.provincia}</li>
        </ul>
      </div>
    </li>
  );
}

function Detalle({ e }: { e: EscapadaAvion }) {
  const img = useAvionImage(e);
  const propia = Boolean(fotoAvion(e));
  const otras = avionPorVuelo().filter((x) => x.slug !== e.slug).slice(0, 3);
  const actionsRef = useRef<HTMLDivElement>(null);
  return (
    <article className="places escapada">
      <p className="escapada-volver">
        <BackLink fallback={AVION_PATH} accept={(p) => p === AVION_PATH}>
          ← Todas las escapadas en avión
        </BackLink>
      </p>
      <PageHeading title={`Escapada a ${e.nombre} en avión`} />
      {img && (
        <div className="escapada-hero">
          <img src={img.src} alt={propia ? `Vista de ${e.nombre}` : `Foto ilustrativa (no es ${e.nombre})`} width={640} height={400} fetchPriority="high" decoding="async" />
          {img.illustrative && <span className="escapada-card__ilustrativa">Foto ilustrativa</span>}
          <a className="photo-credit" href={PHOTO_CREDITS_HREF} title={img.illustrative ? 'Foto ilustrativa · Wikimedia Commons' : 'Foto: Wikimedia Commons'}>
            <span aria-hidden="true">©</span>
            <span className="visually-hidden">{img.illustrative ? 'Foto ilustrativa' : 'Foto'}: Wikimedia Commons (ver autor y licencia)</span>
          </a>
        </div>
      )}
      <p className="lead lead--small">{e.lead}</p>
      <dl className="escapada-datos">
        <div>
          <dt>Vuelo directo</dt>
          <dd>{vueloLabel(e.vueloMin).replace(' de vuelo', '')}</dd>
        </div>
        <div>
          <dt>Ideal</dt>
          <dd>{diasLabel(e.dias)}</dd>
        </div>
      </dl>
      <p>
        <strong>Cuándo ir:</strong> {e.temporada}.
      </p>
      <div className="hero-more" ref={actionsRef}>
        <a
          className="btn btn--primary"
          href={`https://wa.me/?text=${encodeURIComponent(avionWhatsapp(e))}`}
          target="_blank"
          rel="noopener noreferrer"
          data-ev="share"
          data-ev-type="escapada_avion"
          data-ev-id={e.slug}
          data-ev-label="whatsapp"
        >
          Mandarla por WhatsApp<span className="visually-hidden"> (se abre en otra pestaña)</span>
        </a>{' '}
        <ShareMenu path={avionPath(e.slug)} text={`Escapada a ${e.nombre}: ${gancho(e)}`} type="escapada_avion" id={e.slug} campaign="escapada" />
      </div>
      <h2 className="section-title">Top cosas para hacer en {e.nombre}</h2>
      <ol className="escapada-actividades">
        {e.top.map((a) => (
          <li key={a.titulo}>
            <h3>{a.titulo}</h3>
            <p>{a.texto}</p>
          </li>
        ))}
      </ol>
      <h2 className="section-title">Qué comer</h2>
      <p>{e.comer}</p>
      <h2 className="section-title">Cómo llegar y moverse</h2>
      <p>
        Vuelo directo desde Buenos Aires a {e.aeropuerto}: {vueloLabel(e.vueloMin)}, aproximado. {e.llegar}
      </p>
      <h2 className="section-title">Antes de viajar</h2>
      <ul>
        {e.tips.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
      <h2 className="section-title">Otras escapadas en avión</h2>
      <ul className="escapada-grid escapada-grid--vecinas">
        {otras.map((x) => (
          <Tarjeta key={x.slug} e={x} titulo="h3" />
        ))}
      </ul>
      <h2 className="section-title">Preguntas frecuentes</h2>
      {avionFaq(e).map((f) => (
        <section key={f.q} className="escapada-faq">
          <h3>{f.q}</h3>
          <p>{f.a}</p>
        </section>
      ))}
      <p className="agenda-source">
        Verificado el {fecha(e.verified)} en{' '}
        {e.fuentes.map((u, i) => (
          <span key={u}>
            {i > 0 && ' y '}
            <a href={u} target="_blank" rel="noopener noreferrer">
              {host(u)}
            </a>
          </span>
        ))}
        . No publicamos precios ni horarios de vuelos porque cambian todas las semanas: confirmalos en la aerolínea. <Link to={AVION_PATH}>Otras escapadas en avión</Link> ·{' '}
        <Link to={ESCAPADAS_PATH}>Escapadas en auto</Link>
      </p>
    </article>
  );
}

export const AVION_FAQ: readonly { q: string; a: string }[] = [
  {
    q: '¿Cuál es la escapada en avión más corta desde Buenos Aires?',
    a: `${avionPorVuelo()[0]?.nombre ?? 'Córdoba'}: ${vueloLabel(avionPorVuelo()[0]?.vueloMin ?? 90)} en vuelo directo. Alcanza un fin de semana largo.`,
  },
  {
    q: '¿Adónde ir 3 o 4 días en avión dentro de Argentina?',
    a: `${avionPorVuelo()
      .slice(0, 6)
      .map((e) => e.nombre)
      .join(', ')} tienen vuelo directo desde Buenos Aires y se disfrutan en 2 a 4 días.`,
  },
  {
    q: '¿Por qué no figuran precios de pasajes?',
    a: 'Porque cambian todas las semanas según la fecha y la aerolínea. Te contamos qué hacer y cuánto dura el vuelo; el precio, confirmalo en la aerolínea.',
  },
];

/** /escapadas/en-avion y /escapadas/en-avion/:slug */
export function EscapadasAvion({ slug }: { slug?: string }) {
  if (slug) {
    const e = avionBySlug(slug);
    return e ? <Detalle e={e} /> : <NotFoundPage />;
  }
  const lista = avionPorVuelo();
  return (
    <div className="places">
      <PageHeading title="Escapadas en avión desde Buenos Aires" albus="saluda" />
      <EscapadasTabs actual="avion" />
      <p className="lead lead--small">
        {lista.length} destinos de Argentina con vuelo directo para 2 a 4 días: montaña, cataratas, vino, glaciares y quebradas, con las cosas que no te podés perder en cada uno.
      </p>
      <p className="escapada-resultado">De menos a más vuelo. Sin precios ni horarios: cambian todas las semanas.</p>
      <ul className="escapada-grid">
        {lista.map((e) => (
          <Tarjeta key={e.slug} e={e} />
        ))}
      </ul>
      <h2 className="section-title">Preguntas frecuentes</h2>
      {AVION_FAQ.map((f) => (
        <section key={f.q} className="escapada-faq">
          <h3>{f.q}</h3>
          <p>{f.a}</p>
        </section>
      ))}
      <p className="agenda-source">
        Cada destino, verificado en su fuente oficial de turismo o de Parques Nacionales. Fotos de Wikimedia Commons (<a href={PHOTO_CREDITS_HREF}>autores y licencias</a>). <Link to={ESCAPADAS_PATH}>Escapadas en auto, a menos de 4 horas</Link>
      </p>
    </div>
  );
}
