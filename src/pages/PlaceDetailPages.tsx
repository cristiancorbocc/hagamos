import { ToursCivitatis } from '../monetizacion/Afiliado';
import { CIVITATIS_POR_LUGAR } from '../monetizacion/config';
import { useRef } from 'react';
import { BLOG_TAGS, postPath, postText, visiblePosts, type Post } from '../blog/posts';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { BookmarkToggle } from '../components/BookmarkToggle';
import { PedirFoto } from '../components/PedirFoto';
import { MejorarFicha } from '../components/MejorarFicha';
import { PageHeading } from '../components/PageHeading';
import { PlaceCard, PlacePhoto } from '../components/PlaceCard';
import { PlanThumb } from '../components/PlanThumb';
import { AvisarDato } from '../components/AvisarDato';
import { Opinar } from '../opinion/Opinar';
import { QuickActions } from '../components/QuickActions';
import { AbiertoAhora } from '../components/AbiertoAhora';
import { HorarioDeHoy, HorarioLugar } from '../components/HorarioLugar';
import { horarioDe, horarioFilas } from '../places/horarios';
import { guideShareUrl } from '../components/ShareGuide';
import { ShareMenu } from '../components/ShareMenu';
import { AGENDA_EVENTS, agendaPath, displayTitle, filterEvents, formatDates, nextDate, sortByNext } from '../events/agenda';
import { agendaDeLugar } from '../events/agendaDeLugar';
import { todayInBuenosAires, type AgendaEvent } from '../events/importer';
import { lugarDeSala } from '../events/lugarDeSala';
import { eventTimeLine } from '../events/times';
import { barrioOf, barrioSlug } from '../events/zones';
import { BARRIO_INTROS, PLACE_DETAILS } from '../places/details';
import { esGastronomia, selloDeTarjeta, selloInfo, sellosDe } from '../places/gastronomia';
import { barriosVecinos, barrioCentro, barrioIntroDe, barrioPaginaDeSlug, km, kmTexto } from '../places/barrios';
import { PLACES, PLACES_PATH, barrioPath, placeMapUrl, placePath, type Place } from '../places/places';
import { EN_PLACE_SLUGS } from '../places/enIds';
import { placeImage } from '../places/paths';
import { tipoFaq, tipoRespuesta } from '../places/respuestas';
import { TYPE_PAGES, placesOfType, typeGroup, typePageBySlug, typePageOf, typePath, type TypePage } from '../places/typePages';
import { CombineNearby } from '../components/CombineNearby';
import { nearbyCombos, placeCoords } from '../places/nearby';
import { INTENCIONES, PLANES_PATH, planPath, planSets } from '../planes/planes';
import { EspacioPublicitario } from '../monetizacion/Anuncio';
import { Link } from '../router';
import { hoyPath, tieneHoy } from '../hoy/paths';
import { NotFoundPage } from './NotFoundPage';
import { PlaceGallery } from './PlaceGallery';
import { DatosRapidos, type Dato } from '../components/DatosRapidos';
import { MiniMapa, mapaZonaHref } from '../components/MiniMapa';

/** Solo tipos que son al aire libre siempre (no se deduce de más: un mercado o un parque temático pueden ser techados). */
const AIRE_LIBRE = new Set<Place['kind']>(['Parque', 'Paseo']);

/** Datos de un vistazo de un lugar, con lo que ya está en la guía. */
export function datosLugar(p: Place): Dato[] {
  return [
    // Tipo, “Gratis”, “Con chicos” y el barrio ya están junto al título: acá va lo que falta (27/12/2026).
    ...(AIRE_LIBRE.has(p.kind) ? [{ icono: 'aire' as const, texto: 'Al aire libre' }] : []),
    ...(horarioDe(p.id) ? [{ icono: 'hora' as const, texto: 'Horario verificado' }] : []),
  ];
}

const VERIFIED_FMT = new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const verifiedLabel = (iso: string) => VERIFIED_FMT.format(new Date(`${iso}T00:00:00Z`));
const zoneSlug = (z: string) => z.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, '-');

/** Barrios con página propia (dos o más lugares en la guía y una introducción escrita). */
export const BARRIOS_WITH_PAGE = Object.keys(BARRIO_INTROS);
export const barrioFromSlug = barrioPaginaDeSlug;

/** Lo que hay en la agenda en un barrio en los próximos 30 días (lo más cercano primero). */
function agendaIn(barrio: string, limit = 5, sinLugar?: string) {
  const today = todayInBuenosAires();
  const end = new Date(Date.UTC(+today.slice(0, 4), +today.slice(5, 7) - 1, +today.slice(8, 10) + 30)).toISOString().slice(0, 10);
  const soon = filterEvents(AGENDA_EVENTS, 'all', today).filter((e) => barrioOf(e) === barrio && e.start <= end && (!sinLugar || lugarDeSala(e.venue)?.id !== sinLugar));
  return { today, list: sortByNext(soon, today).slice(0, limit) };
}

/** Guías del blog (en español: estas páginas son en español) que citan el lugar (por id) o hablan del barrio. */
function guidesAbout(test: (p: Post) => boolean, limit = 3) {
  return visiblePosts(false).filter(test).slice(0, limit);
}

/** Cuántas funciones propias se ven sin tocar nada. */
const PROPIAS_A_LA_VISTA = 6;

/**
 * La agenda de la propia sala en su ficha (dueño, 25/12/2026): antes la ficha de un club de jazz con 60 fechas mostraba
 * solo lo del barrio. La sala se reconoce por su nombre exacto (lugarDeSala), nunca por parecido.
 */
function AgendaPropia({ lugar }: { lugar: Place }) {
  const { today, list } = agendaDeLugar(lugar.id);
  if (list.length === 0) return null;
  const fila = (e: AgendaEvent) => {
    const hora = eventTimeLine({ ...e, end: e.start }, nextDate(e, today), today);
    return (
      <li key={e.id}>
        <Link to={agendaPath(e.id)} data-ev="select_content" data-ev-type="event" data-ev-id={e.id} data-ev-label="agenda_sala">
          {displayTitle(e.title)}
        </Link>
        <span className="link-list-meta">
          {' '}
          · {formatDates(e, today)}
          {hora ? ` · ${hora}` : ''}
          {e.free === true ? ' · Gratis' : ''}
        </span>
      </li>
    );
  };
  const n = list.length <= PROPIAS_A_LA_VISTA + 1 ? list.length : PROPIAS_A_LA_VISTA;
  return (
    <section data-vivo="" className="detail-section" aria-labelledby="agenda-propia">
      <h2 id="agenda-propia">Lo que viene en {lugar.name}</h2>
      <ul className="link-list">{list.slice(0, n).map(fila)}</ul>
      {list.length > n && (
        <details className="faq-mas">
          <summary>Ver {list.length - n} más</summary>
          <ul className="link-list">{list.slice(n).map(fila)}</ul>
        </details>
      )}
      <p className="agenda-source">Se actualiza todos los días. Confirmá día, horario y entradas en la fuente de cada actividad.</p>
    </section>
  );
}

/** `vivo`: en la ficha de un lugar es un bloque que cambia solo todos los días; no cuenta como cambio de la ficha (lastmod.ts). */
function AgendaList({ barrio, vivo = false, sinLugar }: { barrio: string; vivo?: boolean; /** Lugar que ya tiene su propia agenda arriba: no se repite. */ sinLugar?: string }) {
  const marca = vivo ? { 'data-vivo': '' } : {};
  const { today, list } = agendaIn(barrio, 5, sinLugar);
  if (list.length === 0) return <AgendaCerca barrio={barrio} today={today} marca={marca} />;
  return (
    <section {...marca} className="detail-section" aria-labelledby="agenda-cerca">
      <h2 id="agenda-cerca">Qué hay en {barrio} los próximos días</h2>
      <ul className="link-list">
        {list.map((e) => (
          <li key={e.id}>
            <Link to={agendaPath(e.id)}>{displayTitle(e.title)}</Link>
            <span className="link-list-meta">
              {' '}
              · {formatDates(e, today)}
              {e.venue ? ` · ${e.venue}` : ''}
            </span>
          </li>
        ))}
      </ul>
      <p>
        <Link to={`/agenda?barrio=${barrioSlug(barrio)}&cuando=todo`} className="section-link">
          Ver toda la agenda de {barrio}
        </Link>
      </p>
    </section>
  );
}

/** Barrio sin actividades con fecha en 30 días: los más cercanos de los barrios vecinos, con el barrio y la distancia. */
function AgendaCerca({ barrio, today, marca }: { barrio: string; today: string; marca: { 'data-vivo'?: string } }) {
  const c = barrioCentro(barrio);
  const end = new Date(Date.UTC(+today.slice(0, 4), +today.slice(5, 7) - 1, +today.slice(8, 10) + 30)).toISOString().slice(0, 10);
  const cerca = c
    ? filterEvents(AGENDA_EVENTS, 'all', today)
        .filter((e) => e.start <= end && barrioOf(e) && barrioOf(e) !== barrio)
        .flatMap((e) => {
          const cb = e.lat !== null && e.lng !== null ? ([e.lat, e.lng] as const) : barrioCentro(barrioOf(e));
          return cb ? [{ e, d: km(c, cb) }] : [];
        })
        .filter((x) => x.d <= 8)
        .sort((a, b) => a.d - b.d || a.e.start.localeCompare(b.e.start))
        .slice(0, 6)
    : [];
  return (
    <section {...marca} className="detail-section" aria-labelledby="agenda-cerca">
      <h2 id="agenda-cerca">Planes cerca de {barrio}</h2>
      {cerca.length > 0 ? (
        <>
          <p>Por ahora no hay actividades con fecha en {barrio}. Estos son los más cercanos, en los barrios de al lado:</p>
          <ul className="link-list">
            {cerca.map(({ e, d }) => (
              <li key={e.id}>
                <Link to={agendaPath(e.id)}>{displayTitle(e.title)}</Link>
                <span className="link-list-meta">
                  {' '}
                  · {formatDates(e, today)} · {barrioOf(e)}, {kmTexto(d)}
                </span>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p>Por ahora no hay actividades con fecha en {barrio} ni en los barrios de al lado. Mirá la agenda de toda la ciudad.</p>
      )}
      <p>
        <Link to="/agenda" className="section-link">
          Ver toda la agenda de Buenos Aires
        </Link>
      </p>
    </section>
  );
}

/** Barrios de al lado (con distancia): siempre una salida desde la página de un barrio. */
function BarriosVecinos({ barrio }: { barrio: string }) {
  const v = barriosVecinos(barrio, 6);
  if (v.length === 0) return null;
  return (
    <nav className="barrio-links" aria-labelledby="barrios-vecinos">
      <h2 id="barrios-vecinos" className="section-title">
        Barrios de al lado
      </h2>
      <ul className="chip-row">
        {v.map((x) => (
          <li key={x.barrio}>
            <Link to={barrioPath(barrioSlug(x.barrio))} className="btn btn--chip">
              {x.barrio} · {kmTexto(x.km)}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function GuidesList({ posts }: { posts: Post[] }) {
  if (posts.length === 0) return null;
  return (
    <section className="detail-section" aria-labelledby="guias-rel">
      <h2 id="guias-rel">Guías para leer antes de ir</h2>
      <ul className="link-list">
        {posts.map((p) => (
          <li key={p.slug}>
            <Link to={postPath(p.slug)}>{p.title}</Link>
            {p.tags?.[0] && <span className="link-list-meta"> · {BLOG_TAGS[p.tags[0]].label}</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}

const FAQ_VISIBLES = 2;

export function Faq({ items }: { items: Array<{ q: string; a: string }> }) {
  return (
    <section className="detail-section" aria-labelledby="faq-lugar">
      <h2 id="faq-lugar">Preguntas frecuentes</h2>
      {/* Páginas más cortas (07/12/2026): a la vista las dos primeras; el resto, plegado (sigue en el HTML y en el JSON-LD). */}
      <dl className="faq">
        {items.slice(0, FAQ_VISIBLES).map((i) => (
          <div key={i.q} className="faq-item">
            <dt>{i.q}</dt>
            <dd>{i.a}</dd>
          </div>
        ))}
      </dl>
      {items.length > FAQ_VISIBLES && (
        <details className="faq-mas">
          <summary>Ver {items.length - FAQ_VISIBLES === 1 ? '1 pregunta más' : `${items.length - FAQ_VISIBLES} preguntas más`}</summary>
          <dl className="faq">
            {items.slice(FAQ_VISIBLES).map((i) => (
              <div key={i.q} className="faq-item">
                <dt>{i.q}</dt>
                <dd>{i.a}</dd>
              </div>
            ))}
          </dl>
        </details>
      )}
    </section>
  );
}

/** Preguntas de un lugar armadas con sus datos (nada inventado). También van al JSON-LD. */
export function placeFaq(p: Place): Array<{ q: string; a: string }> {
  return [
    { q: `¿Dónde queda ${p.name}?`, a: `En ${p.barrio}, en la zona ${p.zone === 'Escapadas' ? 'de escapadas cerca de Buenos Aires' : `${p.zone} de Buenos Aires`}. En “Cómo llegar” tenés el recorrido desde donde estés.` },
    {
      q: `¿Hay que pagar entrada en ${p.name}?`,
      a: p.free
        ? 'No: es un espacio público abierto, sin entrada.'
        : 'Depende de la actividad o del día. No publicamos precios porque cambian: confirmalo en el sitio oficial antes de ir.',
    },
    ...(p.kids ? [{ q: `¿Se puede ir con chicos a ${p.name}?`, a: 'Sí: es uno de los lugares de nuestra guía pensados también para ir con chicos.' }] : []),
    ...selloFaq(p),
    ...horarioFaq(p),
  ];
}

/** Sellos con lista abierta (Guía Michelin, rankings, Restaurantes Icónicos, Bares Notables): respuesta directa para buscadores y asistentes. */
function selloFaq(p: Place): Array<{ q: string; a: string }> {
  const s = sellosDe(p);
  if (!s.length) return [];
  return [{ q: `¿Qué reconocimientos tiene ${p.name}?`, a: `${s.map((x) => x.detalle).join('; ')}. Salen de listas abiertas y con fecha, y los revisamos con cada edición.` }];
}

/** Pregunta de horario solo con horario confirmado y vigente (respuesta directa para buscadores y asistentes). */
function horarioFaq(p: Place): Array<{ q: string; a: string }> {
  const h = horarioDe(p.id);
  if (!h) return [];
  const filas = horarioFilas(h)
    .map((f) => `${f.dias.toLowerCase()}, ${f.horas === 'Cerrado' ? 'cerrado' : f.horas}`)
    .join('; ');
  return [
    {
      q: `¿Qué horario tiene ${p.name}?`,
      a: `Según su fuente oficial, leída el ${verifiedLabel(h.verificado)}${h.que ? ` (${h.que.toLowerCase()})` : ''}: ${filas}.${h.feriados === 'abre' ? ' Abre los feriados.' : ''} Puede cambiar: confirmalo en la fuente antes de ir.`,
    },
  ];
}

/**
 * Mensaje para mandar al grupo: nombre, barrio, precio (GRATIS solo en espacios públicos sin entrada) y horario.
 * No guardamos precios ni horarios de lugares (cambian seguido): el mensaje manda a confirmarlos en la fuente.
 */
export function placeWhatsappText(p: Place): string {
  return [
    `Che, ¿vamos a ${p.name} (${p.barrio})?`,
    `📍 ${p.barrio}${p.zone === 'Escapadas' ? '' : ', Buenos Aires'}`,
    `💸 ${p.free ? 'GRATIS (espacio público, sin entrada)' : 'Precio: confirmalo en el sitio oficial'}`,
    `🕒 Horario: confirmalo en el sitio oficial antes de ir`,
    guideShareUrl(placePath(p.id), 'whatsapp', 'lugar'),
  ].join('\n');
}

const nearbyCombosFor = (p: Place) => {
  const c = placeCoords(p.id);
  return c && p.zone !== 'Escapadas' ? nearbyCombos(c, { excludeId: p.id }) : [];
};

function PlaceDetail({ place: p }: { place: Place }) {
  const d = PLACE_DETAILS[p.id];
  const sellos = sellosDe(p);
  const sello = selloDeTarjeta(p);
  const actionsRef = useRef<HTMLParagraphElement>(null);
  const hasBarrioPage = BARRIOS_WITH_PAGE.includes(p.barrio);
  const type = typePageOf(p);
  const combos = new Set(nearbyCombosFor(p).map((c) => c.place.id));
  const near = (() => {
    const same = PLACES.filter((x) => x.id !== p.id && !combos.has(x.id) && x.barrio === p.barrio);
    const zone = PLACES.filter((x) => x.id !== p.id && !combos.has(x.id) && x.zone === p.zone && x.barrio !== p.barrio);
    return [...same, ...zone].slice(0, 3);
  })();
  const guides = guidesAbout((post) => post.blocks.some((b) => b.type === 'places' && b.ids.includes(p.id)) || postText(post).includes(p.name));
  const coords = placeCoords(p.id);
  return (
    <article className="place-detail ficha">
      <Breadcrumbs trail={[['Lugares', PLACES_PATH], [p.zone, `${PLACES_PATH}?zona=${zoneSlug(p.zone)}`], [p.name, placePath(p.id)]]} />
      <div className="card-top">
        <span className="badge badge--category">{p.kind}</span>
        {sello && <span className="badge badge--ticket">{sello}</span>}
        {p.free && <span className="badge badge--free">Gratis</span>}
        {p.kids && <span className="badge badge--ticket">Con chicos</span>}
        <AbiertoAhora id={p.id} />
      </div>
      <PageHeading title={p.name} />
      <p className="event-where">
        {hasBarrioPage ? <Link to={barrioPath(barrioSlug(p.barrio))}>{p.barrio}</Link> : p.barrio} · {p.zone}
      </p>
      {/* Fichas a dos columnas en la compu (dueño, 07/12/2026): a la derecha, fija, la caja con datos y acciones. */}
      <div className="ficha-grid">
      <div className="ficha-main">
      <div className="detail-photo">
        <PlacePhoto place={p} priority />
      </div>
      {(p.photo === false || p.photoIllustrative) && <PedirFoto nombre={p.name} />}
      <DatosRapidos datos={datosLugar(p)} />
      <p className="lead">{p.why}</p>
      </div>
      {/* Datos rápidos y acciones antes del texto largo, como en la ficha de una actividad (dueño, 07/12/2026). */}
      <aside className="ficha-caja" aria-label="Datos y acciones">
      <dl className="event-facts">
        <div>
          <dt>Entrada</dt>
          <dd>{p.free ? 'Gratis: espacio público sin entrada' : 'Confirmá precio en el sitio oficial'}</dd>
        </div>
        <div>
          <dt>Horario</dt>
          <dd>{horarioDe(p.id) ? <HorarioDeHoy id={p.id} /> : 'Confirmalo en el sitio oficial antes de ir'}</dd>
        </div>
        {p.kids && (
          <div>
            <dt>Con chicos</dt>
            <dd>Va bien para ir con chicos</dd>
          </div>
        )}
        {/* Sellos (09/12/2026): cada uno con su lista abierta, para que se pueda chequear. */}
        {sellos.length > 0 && (
          <div>
            <dt>{sellos.length === 1 ? 'Sello' : 'Sellos'}</dt>
            <dd>
              {sellos.map((x, i) => {
                const fuente = x.fuente ?? selloInfo(x.sello).fuente;
                return (
                  <span key={x.sello}>
                    {i > 0 && ' · '}
                    {fuente ? <a href={fuente}>{x.detalle}</a> : x.detalle}
                  </span>
                );
              })}
            </dd>
          </div>
        )}
      </dl>
      <div className="card-actions" ref={actionsRef}>
        <a
          className="btn btn--primary"
          href={`https://wa.me/?text=${encodeURIComponent(placeWhatsappText(p))}`}
          target="_blank"
          rel="noopener noreferrer"
          data-ev="share"
          data-ev-type="place"
          data-ev-id={p.id}
          data-ev-label="whatsapp"
        >
          Mandar al grupo por WhatsApp<span className="visually-hidden"> (se abre en otra pestaña)</span>
        </a>
        <ShareMenu path={placePath(p.id)} text={`${p.name}, en Buenos Aires`} type="place" id={p.id} campaign="lugar" />
        <a className="btn btn--secondary" href={placeMapUrl(p)} target="_blank" rel="noopener noreferrer" data-ev="directions_click" data-ev-type="place" data-ev-id={p.id}>
          Cómo llegar<span className="visually-hidden"> (se abre en otra pestaña)</span>
        </a>
        <BookmarkToggle kind="lugar" id={p.id} title={p.name} />
        {/* Turistas (08/12/2026): la ficha en inglés, si existe, a un toque. */}
        {EN_PLACE_SLUGS.includes(p.id) && (
          <Link to={`/en/places/${p.id}`} className="btn btn--quiet" hrefLang="en" lang="en">
            Read in English
          </Link>
        )}
      </div>
      {coords && <MiniMapa lat={coords[0]} lng={coords[1]} nombre={p.name} comoLlegar={placeMapUrl(p)} mapaHref={mapaZonaHref(p.zone)} evType="place" evId={p.id} />}
      </aside>
      <div className="ficha-resto">
      <HorarioLugar id={p.id} />
      {d && <p>{d.about}</p>}
      {d && (
        <p className="tip">
          <strong>Consejo:</strong> {d.tip}
        </p>
      )}
      {/* Galería de 2 o 3 fotos (dueño, 07/12/2026): exactas de Commons; si faltan, de referencia con "Foto ilustrativa". */}
      <PlaceGallery place={p} />
      <ToursCivitatis ubicacion={`lugar_${p.id}`} tour={CIVITATIS_POR_LUGAR[p.id]} />
      {/* ¿Es tu lugar? (dueño, 15/12/2026): fotos y datos por mail, validados por el mail publicado del lugar. */}
      {esGastronomia(p) && <MejorarFicha lugar={p} />}
      <QuickActions watch={actionsRef} whatsappHref={`https://wa.me/?text=${encodeURIComponent(placeWhatsappText(p))}`} mapsHref={placeMapUrl(p)} title={p.name} type="place" id={p.id} />
      <EspacioPublicitario espacio="ficha-banner" seccion="lugares" />
      <p className="agenda-source">
        {p.verified && d?.source && (
          <>
            Verificado el {verifiedLabel(p.verified)} con <a href={d.source}>esta fuente</a>.{' '}
          </>
        )}
        Antes de ir, confirmá días, horarios y precios en el sitio oficial del lugar: cambian seguido.
      </p>
      <Opinar tipo="place" id={p.id} nombre={p.name} />
      <AvisarDato tipo="place" id={p.id} nombre={p.name} />
      {type && (
        <p>
          Más para elegir: <Link to={typePath(type.slug)}>{type.title}</Link>.
        </p>
      )}
      <AgendaPropia lugar={p} />
      <CombineNearby from={p.zone === 'Escapadas' ? null : placeCoords(p.id)} excludeId={p.id} name={p.name} />
      <AgendaList barrio={p.barrio} vivo sinLugar={p.id} />
      {near.length > 0 && (
        <section className="detail-section" aria-labelledby="cerca">
          <h2 id="cerca">Cerca de {p.name}</h2>
          {/* Filas con miniatura (07/12/2026): lo de al lado se compara de un vistazo, sin tres tarjetas grandes. */}
          <ul className="city-list">
            {near.map((x) => (
              <li key={x.id}>
                <Link to={placePath(x.id)} className="city-item">
                  <PlanThumb id={x.id} clave={x.kind} own={placeImage(x)} />
                  <span className="city-when">{x.kind}</span>
                  <span className="city-title">{x.name}</span>
                  <span className="city-where">{x.barrio}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <GuidesList posts={guides} />
      <Faq items={placeFaq(p)} />
      <EspacioPublicitario espacio="ficha-final" seccion="lugares" />
      </div>
      </div>
    </article>
  );
}

/** Preguntas de un barrio armadas con la guía. */
export function barrioFaq(barrio: string): Array<{ q: string; a: string }> {
  const places = PLACES.filter((p) => p.barrio === barrio);
  const free = places.filter((p) => p.free);
  const kids = places.filter((p) => p.kids);
  return [
    { q: `¿Qué hacer en ${barrio}?`, a: places.length ? `${barrioIntroDe(barrio)} En nuestra guía: ${places.map((p) => p.name).join(', ')}.` : barrioIntroDe(barrio) },
    ...(free.length > 0 ? [{ q: `¿Qué hay gratis en ${barrio}?`, a: `${free.map((p) => p.name).join(', ')}: espacios públicos sin entrada. Además, la agenda marca las actividades gratis de cada semana.` }] : []),
    ...(kids.length > 0 ? [{ q: `¿Qué hacer con chicos en ${barrio}?`, a: `${kids.map((p) => p.name).join(', ')}.` }] : []),
  ];
}

/** Atajos a /planes/<barrio>-<intención> (solo los que existen en este build). */
function PlanLinks({ barrio }: { barrio: string }) {
  const sets = planSets(AGENDA_EVENTS).filter((s) => s.barrio === barrio);
  const hoy = tieneHoy(barrio);
  if (sets.length === 0 && !hoy) return null;
  return (
    <nav className="barrio-links" aria-labelledby="planes-barrio">
      <h2 id="planes-barrio" className="section-title">
        Planes en {barrio} según el día
      </h2>
      <ul className="chip-row">
        {hoy && (
          <li>
            <Link to={hoyPath(barrio)} className="btn btn--chip">
              Qué hacer hoy en {barrio}
            </Link>
          </li>
        )}
        {sets.map((s) => (
          <li key={s.intencion}>
            <Link to={planPath(barrio, s.intencion)} className="btn btn--chip">
              {INTENCIONES[s.intencion].title(barrio)}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

const BARRIO_CARDS = 12;

/** El resto de los lugares de un barrio, por tipo, en una lista plegable. */
function MasLugares({ places }: { places: Place[] }) {
  const byKind = new Map<string, Place[]>();
  for (const p of places) byKind.set(p.kind, [...(byKind.get(p.kind) ?? []), p]);
  const kinds = [...byKind].sort((x, y) => y[1].length - x[1].length || x[0].localeCompare(y[0], 'es'));
  return (
    <details className="mas-lugares">
      <summary className="btn btn--secondary">Ver {places.length} lugares más, por tipo</summary>
      {kinds.map(([kind, list]) => (
        <div key={kind}>
          <h3>
            {kind} <span className="section-count">{list.length}</span>
          </h3>
          <ul className="link-list">
            {list.map((p) => (
              <li key={p.id}>
                <Link to={placePath(p.id)}>{p.name}</Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </details>
  );
}

function BarrioPage({ barrio }: { barrio: string }) {
  const places = PLACES.filter((p) => p.barrio === barrio);
  const guides = guidesAbout((post) => postText(post).includes(barrio) || post.title.includes(barrio));
  return (
    <article className="place-detail">
      <Breadcrumbs trail={[['Lugares', PLACES_PATH], [barrio, barrioPath(barrioSlug(barrio))]]} />
      <PageHeading title={`Qué hacer en ${barrio}`} />
      <p className="lead">{barrioIntroDe(barrio)}</p>
      <section className="detail-section" aria-labelledby="lugares-barrio">
        <h2 id="lugares-barrio">Lugares para ir en {barrio}</h2>
        {places.length === 0 && (
          <p>
            Todavía no sumamos lugares de {barrio} a la guía: los vamos agregando con fuente abierta. Mientras tanto, mirá las actividades y los barrios de al lado, o <Link to={PLACES_PATH}>todos los lugares</Link>.
          </p>
        )}
        <ul className="card-list">
          {places.slice(0, BARRIO_CARDS).map((p, i) => (
            <li key={p.id}>
              <PlaceCard place={p} priority={i === 0} />
            </li>
          ))}
        </ul>
        {/* Páginas cortas (dueño, 07/12/2026): las primeras con tarjeta; el resto, un índice por tipo plegado (los links
            siguen en el HTML para buscadores e IAs). */}
        {places.length > BARRIO_CARDS && <MasLugares places={places.slice(BARRIO_CARDS)} />}
      </section>
      <AgendaList barrio={barrio} />
      <PlanLinks barrio={barrio} />
      <BarriosVecinos barrio={barrio} />
      <GuidesList posts={guides} />
      <Faq items={barrioFaq(barrio)} />
    </article>
  );
}

/** /lugares/tipo/:slug: una lista curada por tipo (pizzerías, bodegones, jazz…), con mapa y preguntas. */
function TypePageView({ t }: { t: TypePage }) {
  const places = placesOfType(t);
  const others = TYPE_PAGES.filter((x) => x.slug !== t.slug);
  return (
    <article className="place-detail">
      <Breadcrumbs trail={[['Lugares', PLACES_PATH], [t.short, typePath(t.slug)]]} />
      <PageHeading title={t.title} />
      <p className="lead agenda-summary">{tipoRespuesta(t)}</p>
      <p>{t.intro}</p>
      <p className="card-actions">
        <Link to={`/mapa?tipo=${typeGroup(t)}`} className="btn btn--secondary" data-ev="explore" data-ev-id="mapa" data-ev-label={`tipo-${t.slug}`}>
          Ver en el mapa
        </Link>
      </p>
      <section className="detail-section" aria-labelledby="lista-tipo">
        <h2 id="lista-tipo">
          {places.length} lugares elegidos por Che, hagamos
        </h2>
        <ul className="card-list">
          {places.map((p, i) => (
            <li key={p.id}>
              <PlaceCard place={p} priority={i === 0} />
            </li>
          ))}
        </ul>
      </section>
      <p className="agenda-source">No publicamos horarios ni precios porque cambian seguido: antes de ir, confirmá en el sitio oficial de cada lugar.</p>
      <Faq items={tipoFaq(t)} />
      <nav className="barrio-links" aria-labelledby="otros-tipos">
        <h2 id="otros-tipos" className="section-title">
          Más listas
        </h2>
        <ul className="chip-row">
          {others.map((x) => (
            <li key={x.slug}>
              <Link to={typePath(x.slug)} className="btn btn--chip">
                {x.short}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </article>
  );
}

/** Páginas por tipo, para enlazarlas desde /lugares. */
export function TypeLinks() {
  return (
    <nav className="barrio-links" aria-labelledby="tipos-titulo">
      <h2 id="tipos-titulo" className="section-title">
        Por tipo de plan
      </h2>
      <ul className="chip-row">
        {TYPE_PAGES.map((t) => (
          <li key={t.slug}>
            <Link to={typePath(t.slug)} className="btn btn--chip">
              {t.short}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Barrios con página, para enlazarlos desde /lugares. */
export function BarrioLinks() {
  return (
    <nav className="barrio-links" aria-labelledby="barrios-titulo">
      <h2 id="barrios-titulo" className="section-title">
        Barrio por barrio
      </h2>
      <p>
        <Link to={PLANES_PATH}>Planes por barrio: gratis, si llueve, con chicos o de noche</Link>
      </p>
      <ul className="chip-row">
        {BARRIOS_WITH_PAGE.map((b) => (
          <li key={b}>
            <Link to={barrioPath(barrioSlug(b))} className="btn btn--chip">
              {b}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** /lugares/:id, /lugares/tipo/:slug y /barrios/:slug. */
export function PlaceOrBarrio({ id, barrio, tipo }: { id?: string; barrio?: string; tipo?: string }) {
  if (tipo) {
    const t = typePageBySlug(tipo);
    return t ? <TypePageView t={t} /> : <NotFoundPage />;
  }
  if (id) {
    const place = PLACES.find((p) => p.id === id);
    return place ? <PlaceDetail place={place} /> : <NotFoundPage />;
  }
  const name = barrio ? barrioFromSlug(barrio) : null;
  return name ? <BarrioPage barrio={name} /> : <NotFoundPage />;
}
