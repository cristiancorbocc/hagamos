import { CombineNearby } from '../components/CombineNearby';
import { VENUE_COORDS, venueKey } from '../events/venueCoords';
import type { AgendaEvent } from '../events/importer';
import { fichaDeSala } from '../photos/eventPhoto';

/** "Combinar con algo cerca" en la página de una actividad (con las coordenadas de la sala). Se carga aparte. */
export function EventNearby({ event: e }: { event: AgendaEvent }) {
  const from = e.lat !== null && e.lng !== null ? ([e.lat, e.lng] as const) : e.venue ? (VENUE_COORDS[venueKey(e.venue)] ?? null) : null;
  return <CombineNearby from={from} excludeId={fichaDeSala(e.venue)} name={e.venue ? e.venue.split(' · ')[0]! : 'la actividad'} />;
}
