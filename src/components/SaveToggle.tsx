import type { Mission } from '../domain/types';
import { useAppState } from '../state/AppState';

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
      {saved ? 'Guardada' : 'Guardar'}
      {' '}<span className="visually-hidden">“{mission.title}” para después</span>
    </button>
  );
}
