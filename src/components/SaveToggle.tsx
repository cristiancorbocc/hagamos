import type { Mission } from '../domain/types';
import { useAppState } from '../state/AppState';
import { ListaBotonContenido } from './ListaBotonContenido';

/** El mismo botón que actividades, lugares y escapadas: decía "Guardar" y la lista se llama "Mi lista" (UX-11, 22/12/2026). */
export function SaveToggle({ mission, className = 'btn btn--secondary' }: { mission: Mission; className?: string }) {
  const { guest, save, unsave } = useAppState();
  const item = guest.items[mission.id];

  if (item?.status === 'done') {
    return <span className="status-pill status-pill--done">Hecha</span>;
  }
  const saved = item?.status === 'saved';
  return (
    <button
      type="button"
      className={className}
      aria-pressed={saved}
      onClick={() => (saved ? unsave(mission.id) : save(mission.id))}
    >
      <ListaBotonContenido inside={saved} icon={false} title={mission.title} />
    </button>
  );
}
