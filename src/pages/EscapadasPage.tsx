import { useState } from 'react';
import './EscapadasPage.css';
import { PageHeading } from '../components/PageHeading';
import { guideShareUrl } from '../components/ShareGuide';
import {
  DURACION_LABEL,
  ESCAPADAS,
  ESCAPADAS_PATH,
  escapadaBySlug,
  escapadaFaq,
  escapadaPath,
  escapadasPorDistancia,
  tiempoLabel,
  type Duracion,
  type Escapada,
} from '../escapadas/escapadas';
import { PLACES } from '../places/places';
import { placePath, placePhotoSrc } from '../places/paths';
import { Link } from '../router';
import { NotFoundPage } from './NotFoundPage';

type Filtro = 'todas' | Duracion | 'agua';

const FILTROS: readonly { id: Filtro; label: string }[] = [
  { id: 'todas', label: 'Todas' },
  { id: 'dia', label: 'Para el día' },
  { id: 'finde', label: 'Para el finde' },
  { id: 'finde-largo', label: 'Finde largo' },
  { id: 'agua', label: 'Con laguna o río' },
];

export const pasaFiltro = (e: Escapada, f: Filtro) => (f === 'todas' ? true : f === 'agua' ? Boolean(e.agua) : e.duracion.includes(f));

/** Cómo llegar en auto desde donde esté la persona (Google Maps decide el origen). */
export const comoLlegarUrl = (e: Escapada) => {
  const u = new URL('https://www.google.com/maps/dir/');
  u.searchParams.set('api', '1');
  u.searchParams.set('destination', `${e.coords[0]},${e.coords[1]}`);
  u.searchParams.set('travelmode', 'driving');
  return u.toString();
};

export const escapadaWhatsapp = (e: Escapada) =>
  `Che, ¿nos hacemos una escapada a ${e.nombre}? Queda a ${tiempoLabel(e.minutos)} en auto.\n${guideShareUrl(escapadaPath(e.slug), 'whatsapp')}`;

/** Foto de un lugar del sitio que queda ahí (fotos con licencia y crédito en /lugares); si no hay, va sin foto. */
export const fotoDe = (e: Escapada) => (e.lugares ?? []).map((id) => PLACES.find((p) => p.id === id)).find((p) => p && p.photo !== false);

const PLACA_TONOS = ['amarillo', 'carbon', 'crema'] as const;

const fecha = (iso: string) => new Date(`${iso}T12:00:00-03:00`).toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric' });
const host = (url: string) => new URL(url).hostname.replace(/^www\./, '');

function Detail({ e }: { e: Escapada }) {
  const lugares = (e.lugares ?? []).flatMap((id) => PLACES.filter((p) => p.id === id));
  return (
    <article className="places escapada">
      <PageHeading title={`Escapada a ${e.nombre}`} />
      <p className="lead lead--small">{e.lead}</p>
      <dl className="escapada-datos">
        <div>
          <dt>Distancia</dt>
          <dd>{e.km} km</dd>
        </div>
        <div>
          <dt>En auto</dt>
          <dd>{tiempoLabel(e.minutos)}</dd>
        </div>
        <div>
          <dt>Ideal</dt>
          <dd>{e.duracion.map((d) => DURACION_LABEL[d].replace('Para el ', '')).join(' · ')}</dd>
        </div>
      </dl>
      <p className="hero-more">
        <a
          className="btn btn--primary"
          href={`https://wa.me/?text=${encodeURIComponent(escapadaWhatsapp(e))}`}
          target="_blank"
          rel="noopener noreferrer"
          data-ev="share"
          data-ev-type="escapada"
          data-ev-id={e.slug}
          data-ev-label="whatsapp"
        >
          Mandarla por WhatsApp<span className="visually-hidden"> (se abre en otra pestaña)</span>
        </a>{' '}
        <a className="btn btn--secondary" href={comoLlegarUrl(e)} target="_blank" rel="noopener noreferrer" data-ev="directions_click" data-ev-type="escapada" data-ev-id={e.slug}>
          Cómo llegar<span className="visually-hidden"> (se abre en otra pestaña)</span>
        </a>
      </p>
      <h2 className="section-title">Qué hacer en {e.nombre}</h2>
      <ul>
        {e.actividades.map((a) => (
          <li key={a.titulo}>
            <strong>{a.titulo}.</strong> {a.texto}
          </li>
        ))}
      </ul>
      <h2 className="section-title">Dónde comer</h2>
      <p>{e.comer}</p>
      <h2 className="section-title">Cómo llegar</h2>
      <p>
        {e.llegar} Desde el Obelisco son unos {e.km} km: {tiempoLabel(e.minutos)} sin tránsito.
      </p>
      <h2 className="section-title">Antes de salir</h2>
      <ul>
        {e.tips.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
      {lugares.length > 0 && (
        <>
          <h2 className="section-title">En la guía</h2>
          <ul>
            {lugares.map((p) => (
              <li key={p.id}>
                <Link to={placePath(p.id)}>{p.name}</Link>: {p.why}
              </li>
            ))}
          </ul>
        </>
      )}
      <h2 className="section-title">Preguntas frecuentes</h2>
      {escapadaFaq(e).map((f) => (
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
        . No publicamos horarios ni precios porque cambian: confirmalos antes de salir. Distancia y tiempo: ruta desde el Obelisco según OpenStreetMap.{' '}
        <Link to={ESCAPADAS_PATH}>Otras escapadas</Link>
      </p>
    </article>
  );
}

/** /escapadas y /escapadas/:slug */
export function EscapadasPage({ slug }: { slug?: string }) {
  const [filtro, setFiltro] = useState<Filtro>('todas');
  if (slug) {
    const e = escapadaBySlug(slug);
    return e ? <Detail e={e} /> : <NotFoundPage />;
  }
  const lista = escapadasPorDistancia().filter((e) => pasaFiltro(e, filtro));
  return (
    <div className="places">
      <PageHeading title="Escapadas cerca de Buenos Aires" />
      <p className="lead lead--small">
        {ESCAPADAS.length} planes a menos de 4 horas en auto para el día, el finde o el finde largo: pueblos con asado y campo, lagunas, el Delta y lugares para hacer algo distinto. Ordenadas de la más cerca a la más lejos.
      </p>
      <div className="button-row escapada-filtros" role="group" aria-label="Filtrar escapadas">
        {FILTROS.map((f) => (
          <button key={f.id} type="button" className="day day--preset" aria-pressed={filtro === f.id} onClick={() => setFiltro(f.id)}>
            {f.label}
          </button>
        ))}
      </div>
      <ul className="city-list">
        {lista.map((e) => (
          <li key={e.slug}>
            <Link to={escapadaPath(e.slug)} className="city-item escapada-item">
              {fotoDe(e) ? (
                <img className="city-thumb" src={placePhotoSrc(fotoDe(e)!.id)} alt="" width={160} height={100} loading="lazy" decoding="async" />
              ) : (
                <span className={`city-thumb brand-placa escapada-placa brand-placa--${PLACA_TONOS[ESCAPADAS.indexOf(e) % PLACA_TONOS.length]}`} aria-hidden="true">
                  {e.km} km
                </span>
              )}
              <span className="city-when">
                {tiempoLabel(e.minutos)} · {e.km} km
              </span>
              <span className="city-title">{e.nombre}</span>
              <span className="city-where">{e.lead.split(': ')[0]!.split('. ')[0]}.</span>
            </Link>
          </li>
        ))}
      </ul>
      <h2 className="section-title">Preguntas frecuentes</h2>
      {ESCAPADAS_FAQ.map((f) => (
        <section key={f.q} className="escapada-faq">
          <h3>{f.q}</h3>
          <p>{f.a}</p>
        </section>
      ))}
      <p className="agenda-source">
        Sumamos escapadas nuevas todo el tiempo, cada una verificada en su fuente. <Link to="/recorridos">Recorridos a pie por la Ciudad</Link> · <Link to="/mapa">Mapa</Link>
      </p>
    </div>
  );
}

const cercana = () => escapadasPorDistancia()[0]!;
const conAgua = () => ESCAPADAS.filter((e) => e.agua === 'laguna').map((e) => e.nombre.replace(/ y su laguna$/, ''));

export const ESCAPADAS_FAQ: readonly { q: string; a: string }[] = [
  {
    q: '¿Cuál es la escapada más cerca de Buenos Aires?',
    a: `${cercana().nombre}, a unos ${cercana().km} km del Obelisco (${tiempoLabel(cercana().minutos)} en auto sin tránsito). ${cercana().lead.split('. ')[0]}.`,
  },
  {
    q: '¿Qué pueblos cerca de Buenos Aires tienen laguna?',
    a: `${conAgua().join(' y ')} tienen lagunas grandes con kayak, pesca y atardeceres, a menos de dos horas en auto.`,
  },
  {
    q: '¿Adónde ir a comer un asado de campo cerca de Buenos Aires?',
    a: 'Carlos Keen, Uribelarrea y Tomás Jofré son los pueblos clásicos para un asado largo de domingo, a una hora y media o menos. La mayoría de sus restaurantes abre de viernes a domingo.',
  },
];
