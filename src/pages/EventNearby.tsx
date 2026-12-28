import { ArmaLaNoche } from '../components/ArmaLaNoche';
import { CombineNearby } from '../components/CombineNearby';
import { lugarDeSala } from '../events/lugarDeSala';
import { VENUE_COORDS, venueKey } from '../events/venueCoords';
import { todayInBuenosAires, type AgendaEvent } from '../events/importer';
import { fichaDeSala } from '../photos/eventPhoto';
import { alrededorDe } from '../salida/plan';

/** Qué hacer alrededor de una actividad: la salida armada o, si cerca no hay con qué, "Combinar con algo cerca". */
export function EventNearby({ event: e, today = todayInBuenosAires() }: { event: AgendaEvent; today?: string }) {
  const excluir = [lugarDeSala(e.venue)?.id, fichaDeSala(e.venue)];
  const plan = alrededorDe(e, today, excluir);
  if (plan) return <ArmaLaNoche event={e} plan={plan} today={today} />;
  const from = e.lat !== null && e.lng !== null ? ([e.lat, e.lng] as const) : e.venue ? (VENUE_COORDS[venueKey(e.venue)] ?? null) : null;
  return <CombineNearby from={from} excludeId={excluir} name={e.venue ? e.venue.split(' · ')[0]! : 'la actividad'} />;
}
