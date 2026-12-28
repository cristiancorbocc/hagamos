import { ToursCivitatis } from '../monetizacion/Afiliado';
import { CIVITATIS_POR_ESCAPADA } from '../monetizacion/config';
import { Fragment, useEffect, useRef, useState } from 'react';
import { useMedirFiltros } from '../analytics/useMedirFiltros';
import './EscapadasPage.css';
import { DataTable } from '../components/DataTable';
import { PageHeading } from '../components/PageHeading';
import { useChipALaVista } from '../components/useChipALaVista';
import { PedirFoto } from '../components/PedirFoto';
import { QuickActions } from '../components/QuickActions';
import { guideShareUrl } from '../components/ShareGuide';
import { ShareMenu } from '../components/ShareMenu';
import {
  DURACION_LABEL,
  ESCAPADAS,
  ESCAPADAS_PATH,
  escapadaBySlug,
  escapadaFaq,
  escapadaPath,
  escapadasPorDistancia,
  sinAuto,
  tiempoLabel,
  type Duracion,
  type Escapada,
  type Transporte,
} from '../escapadas/escapadas';
import { fotoEscapada, fotoIlustrativa, gancho } from '../escapadas/foto';
import { PHOTO_CREDITS_HREF } from '../photos/eventPhoto';
import { PLACES } from '../places/places';
import { placePath } from '../places/paths';
import { EspacioEnLista, EspacioPublicitario } from '../monetizacion/Anuncio';
import { BackLink, Link, escribirDireccion, useEstadoDeLaDireccion } from '../router';
import { NotFoundPage } from './NotFoundPage';
import { useCardImage } from '../components/PhotoScope';
import { SumarASalida } from '../components/SumarASalida';
import { ResumenAlPasar } from '../components/ResumenAlPasar';
import { CardIconActions } from '../components/CardIconActions';
import { AgendarEscapada } from '../components/AgendarEscapada';
import { PLACA_NOTA } from '../components/BrandPlaca';
import { CategoryIcon } from '../components/CategoryIcon';
import { EscapadasAvion, EscapadasTabs } from './EscapadasAvion';

type Filtro = 'todas' | Duracion | 'agua' | 'sin-auto';

const FILTROS: readonly { id: Filtro; label: string }[] = [
  { id: 'todas', label: 'Todas' },
  { id: 'dia', label: 'Para el día' },
  { id: 'finde', label: 'Para el finde' },
  { id: 'finde-largo', label: 'Finde largo' },
  { id: 'agua', label: 'Con laguna o río' },
  { id: 'sin-auto', label: 'Sin auto (tren, micro o bondi)' },
];

export const pasaFiltro = (e: Escapada, f: Filtro) => (f === 'todas' ? true : f === 'agua' ? Boolean(e.agua) : f === 'sin-auto' ? sinAuto(e).length > 0 : e.duracion.includes(f));

/** El filtro del link (?tipo=agua), solo si es uno de los chips; en la ficha de una escapada no se lee. */
const enEscapadas = () => typeof window !== 'undefined' && window.location.pathname === ESCAPADAS_PATH;
const filtroDe = (search: string): Filtro => FILTROS.find((f) => f.id === new URLSearchParams(search).get('tipo'))?.id ?? 'todas';

const TRANSPORTE: Record<Transporte, string> = { tren: 'En tren', micro: 'En micro', colectivo: 'En colectivo', lancha: 'En lancha' };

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

export { fotoDe, fotoEscapada } from '../escapadas/foto';

const ETIQUETA: Record<Duracion, string> = { dia: 'Día', finde: 'Finde', 'finde-largo': 'Finde largo' };
const etiquetas = (e: Escapada) => [...e.duracion.map((d) => ETIQUETA[d]), ...(e.agua ? [e.agua === 'laguna' ? 'Laguna' : 'Río'] : []), ...sinAuto(e).slice(0, 1).map((t) => TRANSPORTE[t])];

/** Distancia aproximada en línea recta entre dos escapadas (para sugerir las vecinas). */
const lejania = (a: Escapada, b: Escapada) => Math.hypot(a.coords[0] - b.coords[0], (a.coords[1] - b.coords[1]) * Math.cos((a.coords[0] * Math.PI) / 180));
export const vecinas = (e: Escapada, n = 3) => ESCAPADAS.filter((x) => x.slug !== e.slug).sort((a, b) => lejania(e, a) - lejania(e, b)).slice(0, n);

const PLACA_TONOS = ['amarillo', 'carbon', 'crema'] as const;

/** Foto de la escapada (la suya o la de un lugar de ahí); si no hay, una de referencia de campo, laguna o pueblo. */
function useEscapadaImage(e: Escapada) {
  const own = fotoEscapada(e);
  return useCardImage(e.slug, 'Escapada', own ? { src: own, illustrative: fotoIlustrativa(e) } : null);
}

const idealPara = (e: Escapada) => e.duracion.map((d) => DURACION_LABEL[d].replace('Para el ', '')).join(', ');

/** Tabla comparativa con datos duros (distancia y tiempo por ruta desde el Obelisco, OpenStreetMap). Sin precios ni horarios. */
function Comparativa({ lista, caption }: { lista: readonly Escapada[]; caption: string }) {
  return (
    <DataTable
      caption={caption}
      head={['Destino', 'Partido', 'Distancia', 'En auto', 'Ideal para', 'Con chicos', 'Agua']}
      rows={lista.map((e) => ({
        key: e.slug,
        cells: [<Link to={escapadaPath(e.slug)}>{e.nombre}</Link>, e.partido, `${e.km} km`, tiempoLabel(e.minutos), idealPara(e), e.chicos ? 'Sí' : '—', e.agua ? (e.agua === 'laguna' ? 'Laguna' : 'Río') : '—'],
      }))}
    />
  );
}

const fecha = (iso: string) => new Date(`${iso}T12:00:00-03:00`).toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric' });
const host = (url: string) => new URL(url).hostname.replace(/^www\./, '');

function Tarjeta({ e, titulo = 'h2' }: { e: Escapada; titulo?: 'h2' | 'h3' }) {
  const img = useEscapadaImage(e);
  const Titulo = titulo;
  return (
    <li className="escapada-card">
      <div className="escapada-card__media">
        {img ? (
          <img src={img.src} alt="" width={640} height={400} loading="lazy" decoding="async" />
        ) : (
          <span className={`brand-placa brand-placa--${PLACA_TONOS[ESCAPADAS.indexOf(e) % PLACA_TONOS.length]} escapada-card__placa`} aria-hidden="true">
            <CategoryIcon category="Paseo" bare />
            <span className="brand-placa__kind">{e.nombre}</span>
            <span className="brand-placa__where">{e.partido}</span>
            <b className="ilustrativa placa-nota">{PLACA_NOTA}</b>
          </span>
        )}
        {img?.illustrative && <span className="escapada-card__ilustrativa">Foto ilustrativa</span>}
        <span className="escapada-card__tiempo">{tiempoLabel(e.minutos)} en auto</span>
      </div>
      <div className="escapada-card__body">
        <Titulo className="escapada-card__title">
          <Link to={escapadaPath(e.slug)} className="escapada-card__link">
            {e.nombre}
          </Link>
        </Titulo>
        <p className="escapada-card__gancho">{gancho(e)}</p>
        <ul className="escapada-tags" aria-label="Ideal para">
          {etiquetas(e).map((t) => (
            <li key={t}>{t}</li>
          ))}
          <li>{e.km} km</li>
        </ul>
        <CardIconActions path={escapadaPath(e.slug)} title={`Escapada a ${e.nombre}`} type="escapada" id={e.slug} campaign="escapada">
          <SumarASalida kind="escapada" id={e.slug} title={e.nombre} icon />
        </CardIconActions>
      </div>
      <ResumenAlPasar obtener={() => e.lead} />
    </li>
  );
}

function Detail({ e }: { e: Escapada }) {
  const lugares = (e.lugares ?? []).flatMap((id) => PLACES.filter((p) => p.id === id));
  const img = useEscapadaImage(e);
  const foto = img?.src;
  const propia = Boolean(fotoEscapada(e));
  const actionsRef = useRef<HTMLDivElement>(null);
  return (
    <article className="places escapada">
      <p className="escapada-volver">
        <BackLink fallback={ESCAPADAS_PATH} accept={(p) => p === ESCAPADAS_PATH || p.startsWith(`${ESCAPADAS_PATH}?`)}>
          ← Todas las escapadas
        </BackLink>
      </p>
      <PageHeading title={`Escapada a ${e.nombre}`} />
      {foto && (
        <div className="escapada-hero">
          <img
            src={foto}
            alt={!propia ? `Foto ilustrativa (no es ${e.nombre})` : fotoIlustrativa(e) ? `Foto ilustrativa: un pueblo medieval de piedra parecido a ${e.nombre}` : `Vista de ${e.nombre}`}
            width={640}
            height={400}
            fetchPriority="high"
            decoding="async"
          />
          {img?.illustrative && <span className="escapada-card__ilustrativa">Foto ilustrativa</span>}
          <a className="photo-credit" href={PHOTO_CREDITS_HREF} title={img?.illustrative ? 'Foto ilustrativa · Wikimedia Commons' : 'Foto: Wikimedia Commons'}>
            <span aria-hidden="true">©</span>
            <span className="visually-hidden">{img?.illustrative ? 'Foto ilustrativa' : 'Foto'}: Wikimedia Commons (ver autor y licencia)</span>
          </a>
        </div>
      )}
      {propia && fotoIlustrativa(e) && <p className="escapada-hero__nota">No encontramos una foto libre de {e.nombre}: la de arriba es un pueblo medieval de piedra parecido, para que te hagas una idea.</p>}
      {(!propia || fotoIlustrativa(e)) && <PedirFoto nombre={e.nombre} />}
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
      <div className="hero-more" ref={actionsRef}>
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
        <ShareMenu path={escapadaPath(e.slug)} text={`Escapada a ${e.nombre}: ${gancho(e)}`} type="escapada" id={e.slug} campaign="escapada" />{' '}
        <a className="btn btn--secondary" href={comoLlegarUrl(e)} target="_blank" rel="noopener noreferrer" data-ev="directions_click" data-ev-type="escapada" data-ev-id={e.slug}>
          Cómo llegar<span className="visually-hidden"> (se abre en otra pestaña)</span>
        </a>{' '}
        <SumarASalida kind="escapada" id={e.slug} title={e.nombre} />{' '}
        <AgendarEscapada e={e} />
      </div>
      <QuickActions watch={actionsRef} whatsappHref={`https://wa.me/?text=${encodeURIComponent(escapadaWhatsapp(e))}`} mapsHref={comoLlegarUrl(e)} title={e.nombre} type="escapada" id={e.slug} />
      <EspacioPublicitario espacio="ficha-banner" seccion="escapadas" />
      <h2 className="section-title">Qué hacer en {e.nombre}</h2>
      <ol className="escapada-actividades">
        {e.actividades.map((a) => (
          <li key={a.titulo}>
            <h3>{a.titulo}</h3>
            <p>{a.texto}</p>
          </li>
        ))}
      </ol>
      <ToursCivitatis ubicacion={`escapada_${e.slug}`} tour={CIVITATIS_POR_ESCAPADA[e.slug]} />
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
      <h2 className="section-title">Cómo se compara con otras escapadas cerca</h2>
      <Comparativa lista={[e, ...vecinas(e)]} caption={`${e.nombre} y escapadas vecinas: distancia y tiempo desde el Obelisco`} />
      <h2 className="section-title">Otras escapadas cerca de {e.nombre}</h2>
      <ul className="escapada-grid escapada-grid--vecinas">
        {vecinas(e).map((x) => (
          <Tarjeta key={x.slug} e={x} titulo="h3" />
        ))}
      </ul>
      <h2 className="section-title">Preguntas frecuentes</h2>
      {escapadaFaq(e).map((f) => (
        <section key={f.q} className="escapada-faq">
          <h3>{f.q}</h3>
          <p>{f.a}</p>
        </section>
      ))}
      <EspacioPublicitario espacio="ficha-final" seccion="escapadas" />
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

/** Tarjetas de entrada y en cada "Mostrar más" (UX-16, 22/12/2026: las 48 juntas eran 16 pantallas en el celular). */
export const ESCAPADAS_DE_A = 12;
/** Cuántas dejó abiertas la persona: al volver de una ficha la lista sigue igual de larga. Solo en el navegador. */
let abiertas = { filtro: '', n: ESCAPADAS_DE_A };

/** /escapadas y /escapadas/:slug */
export function EscapadasPage({ slug, avion = false }: { slug?: string; avion?: boolean }) {
  // El filtro queda en la dirección (?tipo=dia): sobrevive a entrar a una escapada y volver, y se puede compartir. Al
  // hidratar arranca como el HTML pre-armado (sin "?…") y, ya montada la página, toma el del link (PRO-06).
  const [filtro, setFiltro, leida] = useEstadoDeLaDireccion(filtroDe, enEscapadas);
  useEffect(() => {
    if (!leida || slug || !enEscapadas()) return;
    const query = filtro === 'todas' ? '' : `?tipo=${filtro}`;
    escribirDireccion(ESCAPADAS_PATH, query);
  }, [filtro, slug, leida]);
  useMedirFiltros('escapadas', { tipo: filtro }, ESCAPADAS.filter((e) => pasaFiltro(e, filtro)).length, leida);
  const [mostradas, setMostradas] = useState(abiertas);
  const visibles = mostradas.filtro === filtro ? mostradas.n : ESCAPADAS_DE_A;
  // Con ?tipo=agua, el chip marcado queda a la vista en el celular (la fila se corre sola, la página no).
  const filaFiltros = useChipALaVista<HTMLDivElement>(filtro);
  if (avion) return <EscapadasAvion slug={slug} />;
  if (slug) {
    const e = escapadaBySlug(slug);
    return e ? <Detail e={e} /> : <NotFoundPage />;
  }
  const lista = escapadasPorDistancia().filter((e) => pasaFiltro(e, filtro));
  return (
    <div className="places">
      <PageHeading title="Escapadas cerca de Buenos Aires" />
      <EscapadasTabs actual="auto" />
      <p className="lead lead--small">
        {ESCAPADAS.length} planes a menos de 4 horas en auto para el día, el finde o el finde largo: pueblos con asado y campo, lagunas, el Delta y lugares para hacer algo distinto.
      </p>
      <p className="escapada-resumen">
        En resumen: la más cerca es {escapadasPorDistancia()[0]!.nombre} ({tiempoLabel(escapadasPorDistancia()[0]!.minutos)} en auto); {ESCAPADAS.filter((x) => x.duracion.includes('dia')).length} sirven para ir y volver en el día, {ESCAPADAS.filter((x) => x.agua).length} tienen laguna o río y{' '}
        {ESCAPADAS.filter((x) => x.chicos).length} van bien con chicos. Distancia y tiempo son por ruta desde el Obelisco, sin tránsito.
      </p>
      <div className="band">
        <div ref={filaFiltros} className="button-row chip-row escapada-filtros" role="group" aria-label="Filtrar escapadas">
          {FILTROS.map((f) => (
            <button key={f.id} type="button" className="day day--preset" aria-pressed={filtro === f.id} onClick={() => setFiltro(f.id)}>
              {f.label} <span className="escapada-filtros__n">{ESCAPADAS.filter((e) => pasaFiltro(e, f.id)).length}</span>
            </button>
          ))}
        </div>
        <p className="escapada-resultado" aria-live="polite">
          {lista.length === 1 ? '1 escapada' : `${lista.length} escapadas`}, de la más cerca a la más lejos
        </p>
      </div>
      {filtro === 'sin-auto' && (
        <p className="escapada-filtro-nota">
          Las que tienen tren, micro, colectivo o lancha según lo que verificamos en su fuente. Frecuencias y horarios cambian: confirmalos antes de salir.
        </p>
      )}
      <ul className="escapada-grid">
        {lista.slice(0, visibles).map((e, i) => (
          <Fragment key={e.slug}>
            <Tarjeta e={e} />
            {i === 2 && <EspacioEnLista espacio="listado-tarjeta" seccion="escapadas" />}
            {i === 11 && lista.length > 12 && <EspacioEnLista espacio="listado-banner" seccion="escapadas" />}
          </Fragment>
        ))}
      </ul>
      {visibles < lista.length && (
        <div className="load-more">
          <p className="results-summary">
            Viendo {visibles} de {lista.length}
          </p>
          <button
            type="button"
            className="btn btn--secondary"
            onClick={() => {
              abiertas = { filtro, n: visibles + ESCAPADAS_DE_A };
              setMostradas(abiertas);
            }}
            data-ev="load_more"
            data-ev-label="escapadas"
          >
            Mostrar más escapadas
          </button>
        </div>
      )}
      {/* Todas, a un toque y con su link en el HTML (buscadores). */}
      <details className="all-places">
        <summary>Todas las escapadas, de la más cerca a la más lejos</summary>
        <p>
          {escapadasPorDistancia().map((x, i) => (
            <span key={x.slug}>
              {i > 0 && ' · '}
              <Link to={escapadaPath(x.slug)}>{x.nombre}</Link>
            </span>
          ))}
        </p>
      </details>
      <EspacioPublicitario espacio="listado-final" seccion="escapadas" />
      <h2 className="section-title">Preguntas frecuentes</h2>
      {ESCAPADAS_FAQ.map((f) => (
        <section key={f.q} className="escapada-faq">
          <h3>{f.q}</h3>
          <p>{f.a}</p>
        </section>
      ))}
      <p className="agenda-source">
        Sumamos escapadas nuevas todo el tiempo, cada una verificada en su fuente. Fotos de Wikimedia Commons (<a href={PHOTO_CREDITS_HREF}>autores y licencias</a>). <Link to="/recorridos">Recorridos a pie por la Ciudad</Link> · <Link to="/mapa">Mapa</Link>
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
