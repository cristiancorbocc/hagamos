import { useEffect, useState } from 'react';
import { ESCAPADAS } from '../escapadas/escapadas';
import { ESCAPADA_PHOTOS } from '../escapadas/photos';
import { PageHeading } from '../components/PageHeading';
import { Link } from '../router';
import { PlaceCard } from '../components/PlaceCard';
import { PHOTO_CREDITS_ID, PLACES, PLACE_GROUPS, PLACE_ZONES, filterFromQuery, matchesFilter, placesIn, type PlaceFilter, type PlaceZone } from '../places/places';
import { PLACE_PHOTOS } from '../places/photos';
import { POOL_CREDITS } from '../photos/poolCredits';
import { postBySlug, postLang } from '../blog/posts';
import { BarrioLinks, PlaceOrBarrio, TypeLinks } from './PlaceDetailPages';

const ZONE_TITLE: Record<PlaceZone, string> = {
  Centro: 'Centro',
  'Palermo y Chacarita': 'Palermo y Chacarita',
  Norte: 'Zona Norte',
  Sur: 'Zona Sur',
  Oeste: 'Zona Oeste',
  Escapadas: 'Escapadas cerca',
};

const ZONE_HINT: Record<PlaceZone, string> = {
  Centro: 'San Nicolás, Monserrat, Retiro, Puerto Madero y Balvanera.',
  'Palermo y Chacarita': 'Palermo, Chacarita, Colegiales y Villa Crespo.',
  Norte: 'Recoleta, Belgrano, Núñez y Saavedra.',
  Sur: 'San Telmo, La Boca y Barracas.',
  Oeste: 'Caballito, Boedo, Flores, Mataderos y Villa Devoto.',
  Escapadas: 'Fuera de la ciudad, para ir y volver en el día.',
};

/** Chips de tipo: los grupos y dos atajos. */
export const FILTER_CHIPS: readonly { id: PlaceFilter; label: string }[] = [...PLACE_GROUPS, { id: 'chicos', label: 'Con chicos' }, { id: 'gratis', label: 'Gratis' }];

const slug = (z: PlaceZone) => z.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, '-');

/** Guía de lugares para ir cuando quieras, por zona. */
export function PlacesPage() {
  const [zone, setZone] = useState<PlaceZone | 'all'>(() => {
    if (typeof window === 'undefined') return 'all';
    const z = new URLSearchParams(window.location.search).get('zona');
    return PLACE_ZONES.find((x) => slug(x) === z) ?? 'all';
  });
  const [tipo, setTipo] = useState<PlaceFilter>(() => (typeof window === 'undefined' ? 'all' : filterFromQuery(window.location.search)));

  useEffect(() => {
    if (typeof window === 'undefined' || !window.location.pathname.startsWith('/lugares')) return;
    const q = new URLSearchParams();
    if (zone !== 'all') q.set('zona', slug(zone));
    if (tipo !== 'all') q.set('tipo', tipo);
    const query = q.toString() ? `?${q.toString()}` : '';
    if (window.location.search !== query) window.history.replaceState(window.history.state, '', `/lugares${query}`);
  }, [zone, tipo]);

  const zones = zone === 'all' ? PLACE_ZONES : [zone];
  const total = zones.reduce((n, z) => n + placesIn({ zone: z }).filter((p) => matchesFilter(p, tipo)).length, 0);

  return (
    <div className="places">
      <PageHeading title="Lugares para ir en Buenos Aires" />
      <p className="lead lead--small">
        Museos, parques, parrillas, bodegones, pizzerías, bares, jazz, peñas, milongas y cosas para hacer que valen la pena cualquier día, barrio por barrio, y escapadas cerca de la ciudad.
        Para lo que tiene fecha, mirá la agenda, o seguí un <Link to="/recorridos">recorrido a pie</Link>.
      </p>
      <p className="map-cta">
        <Link to={tipo === 'all' ? '/mapa' : `/mapa?tipo=${tipo}`} className="btn btn--secondary" data-ev="explore" data-ev-id="mapa" data-ev-label="lugares">
          Ver los lugares en el mapa
        </Link>
      </p>

      <div className="quick-audience chip-row" role="group" aria-label="Qué buscás">
        <button type="button" className="btn btn--chip" aria-pressed={tipo === 'all'} onClick={() => setTipo('all')}>
          Todo
        </button>
        {FILTER_CHIPS.map((f) => (
          <button key={f.id} type="button" className="btn btn--chip" aria-pressed={tipo === f.id} onClick={() => setTipo(f.id)}>
            {f.label}
          </button>
        ))}
      </div>
      <div className="quick-audience chip-row" role="group" aria-label="Zona">
        <button type="button" className="btn btn--chip" aria-pressed={zone === 'all'} onClick={() => setZone('all')}>
          Todas
        </button>
        {PLACE_ZONES.map((z) => (
          <button key={z} type="button" className="btn btn--chip" aria-pressed={zone === z} onClick={() => setZone(z)}>
            {ZONE_TITLE[z]}
          </button>
        ))}
      </div>

      <div className="filter-result">
        <p className="results-summary" role="status">
          {total === 1 ? '1 lugar' : `${total} lugares`}
          {total === 0 && ' con esos filtros'}
        </p>
        {(zone !== 'all' || tipo !== 'all') && (
          <button
            type="button"
            className="link-button"
            onClick={() => {
              setZone('all');
              setTipo('all');
            }}
          >
            Limpiar filtros
          </button>
        )}
      </div>
      {total === 0 && (
        <div className="notice notice--info">
          <p>No hay lugares de ese tipo en {zone === 'all' ? 'la guía' : ZONE_TITLE[zone]}. Probá en toda la ciudad:</p>
          <button type="button" className="btn btn--secondary btn--small" onClick={() => setZone('all')}>
            Ver en todas las zonas
          </button>
        </div>
      )}

      {zones.map((z, zi) => {
        const list = placesIn({ zone: z }).filter((p) => matchesFilter(p, tipo));
        if (!list.length) return null;
        const id = `lugares-${slug(z)}`;
        return (
          <section key={z} className="agenda-section" aria-labelledby={id}>
            <div className="section-head">
              <h2 id={id} className="section-title">
                {ZONE_TITLE[z]} <span className="section-count">{list.length}</span>
              </h2>
            </div>
            <p className="section-hint">{ZONE_HINT[z]}</p>
            <ul className="card-list">
              {list.map((p, i) => (
                <li key={p.id}>
                  <PlaceCard place={p} priority={zi === 0 && i === 0} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}

      <p className="agenda-source">
        Lugares elegidos por Che, hagamos. No publicamos horarios ni precios porque cambian seguido: antes de ir, confirmá en
        el sitio oficial de cada lugar.
      </p>
      <TypeLinks />
      <BarrioLinks />

      <section className="photo-credits" id={PHOTO_CREDITS_ID} aria-labelledby="creditos-titulo">
        <h2 id="creditos-titulo">Créditos de las fotos</h2>
        <p>Todas las fotos son de Wikimedia Commons, con licencias libres. Gracias a sus autores.</p>
        <ul>
          {PLACES.map((p) => {
            const ph = PLACE_PHOTOS[p.id];
            if (!ph) return null;
            return (
              <li key={p.id}>
                {p.name}: <a href={ph.page}>{ph.author}</a>,{' '}
                {ph.licenseUrl ? <a href={ph.licenseUrl}>{ph.license}</a> : ph.license}
              </li>
            );
          })}
        </ul>
        <h3>Escapadas</h3>
        <ul>
          {ESCAPADAS.map((e) => {
            const ph = ESCAPADA_PHOTOS[e.slug];
            if (!ph) return null;
            return (
              <li key={e.slug}>
                {e.nombre}: <a href={ph.page}>{ph.author}</a>,{' '}
                {ph.licenseUrl ? <a href={ph.licenseUrl}>{ph.license}</a> : ph.license}
              </li>
            );
          })}
        </ul>
        <h3>Otras fotos del sitio (agenda, guías e inicio)</h3>
        <ul>
          {Object.entries(POOL_CREDITS).map(([id, ph]) => (
            <li key={ph.file}>
              {poolLabel(id)}: <a href={ph.page}>{ph.author}</a>,{' '}
              {ph.licenseUrl ? <a href={ph.licenseUrl}>{ph.license}</a> : ph.license}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

const POOL_NAMES: Record<string, string> = {
  'sala-palacio-libertad': 'Palacio Libertad',
  'sala-teatro-colon': 'Teatro Colón',
  'sala-san-martin': 'Teatro San Martín',
  'sala-usina': 'Usina del Arte',
  'sala-recoleta': 'Centro Cultural Recoleta',
  'sala-planetario': 'Planetario',
  'sala-moderno': 'Museo de Arte Moderno',
  'sala-movistar': 'Movistar Arena',
  teatro: 'Agenda: teatro',
  musica: 'Agenda: música',
  cine: 'Agenda: cine',
  danza: 'Agenda: danza',
  fiesta: 'Agenda: fiestas',
  infantil: 'Agenda: para chicos',
  exposicion: 'Agenda: muestras',
  feria: 'Agenda: ferias',
  gastronomia: 'Agenda: gastronomía',
  deporte: 'Agenda: deporte',
  paseo: 'Agenda: paseos',
  otros: 'Agenda: otros planes',
};

/**
 * Nombre en español de una foto del banco (“Teatro Colón, foto 2”, “Guía: Qué hacer en San Telmo, foto 1”). No se
 * muestra el nombre del archivo de Commons: casi siempre está en inglés y esta página es en español (dueño, 03/12/2026).
 */
export function poolLabel(id: string): string {
  const m = id.match(/^(.*)-(\d+)$/);
  const pool = m?.[1] ?? id;
  const n = m ? Number(m[2]) : 0;
  const slug = pool.startsWith('blog-') ? pool.slice(5) : '';
  const post = slug ? postBySlug(slug) : null;
  const name =
    POOL_NAMES[pool] ??
    (post ? (postLang(post) === 'es' ? `Guía: ${post.title}` : 'Guía para visitantes (en inglés)') : /^(home|hero)-/.test(pool) ? 'Inicio' : 'Otras');
  return n ? `${name}, foto ${n}` : name;
}

/** /lugares, /lugares/:id, /lugares/tipo/:slug y /barrios/:slug (todo en el mismo archivo que se baja aparte). */
export function PlacesRoute({ id, barrio, tipo }: { id?: string; barrio?: string; tipo?: string }) {
  return id || barrio || tipo ? <PlaceOrBarrio id={id} barrio={barrio} tipo={tipo} /> : <PlacesPage />;
}
