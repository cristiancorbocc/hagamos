import { useEffect, useState } from 'react';
import { PageHeading } from '../components/PageHeading';
import { PlaceCard } from '../components/PlaceCard';
import { PHOTO_CREDITS_ID, PLACES, PLACE_ZONES, placesIn, type PlaceZone } from '../places/places';
import { PLACE_PHOTOS } from '../places/photos';
import { EXTRA_PHOTOS } from '../photos/credits';
import { BarrioLinks, PlaceOrBarrio } from './PlaceDetailPages';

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

const slug = (z: PlaceZone) => z.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, '-');

/** Guía de lugares para ir cuando quieras, por zona. */
export function PlacesPage() {
  const [zone, setZone] = useState<PlaceZone | 'all'>(() => {
    if (typeof window === 'undefined') return 'all';
    const z = new URLSearchParams(window.location.search).get('zona');
    return PLACE_ZONES.find((x) => slug(x) === z) ?? 'all';
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.location.pathname.startsWith('/lugares')) return;
    const query = zone === 'all' ? '' : `?zona=${slug(zone)}`;
    if (window.location.search !== query) window.history.replaceState(window.history.state, '', `/lugares${query}`);
  }, [zone]);

  const zones = zone === 'all' ? PLACE_ZONES : [zone];

  return (
    <div className="places">
      <PageHeading title="Lugares para ir en Buenos Aires" />
      <p className="lead lead--small">
        Museos, parques, ferias y paseos que valen la pena cualquier día, barrio por barrio, y escapadas cerca de la ciudad.
        Para lo que tiene fecha, mirá la agenda.
      </p>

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

      {zones.map((z) => {
        const list = placesIn({ zone: z });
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
              {list.map((p) => (
                <li key={p.id}>
                  <PlaceCard place={p} />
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
        <h3>Otras fotos del sitio (sedes y fotos ilustrativas de la agenda)</h3>
        <ul>
          {Object.values(EXTRA_PHOTOS).map((ph) => (
            <li key={ph.file}>
              {ph.file.replace(/.[a-z]+$/i, '')}: <a href={ph.page}>{ph.author}</a>,{' '}
              {ph.licenseUrl ? <a href={ph.licenseUrl}>{ph.license}</a> : ph.license}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

/** /lugares, /lugares/:id y /barrios/:slug (todo en el mismo archivo que se baja aparte). */
export function PlacesRoute({ id, barrio }: { id?: string; barrio?: string }) {
  return id || barrio ? <PlaceOrBarrio id={id} barrio={barrio} /> : <PlacesPage />;
}
