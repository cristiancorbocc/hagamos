import { isBookmarked, type BookmarkKind } from '../storage/guestStorage';
import { useBookmarks } from '../state/AppState';

/** Guardar una actividad de la agenda o un lugar en "Mi finde" (Guardadas), en este dispositivo y sin cuenta. */
export function BookmarkToggle({ kind, id, title, small = false }: { kind: BookmarkKind; id: string; title: string; small?: boolean }) {
  const ctx = useBookmarks();
  if (!ctx) return null;
  const { guest, toggleBookmark } = ctx;
  const saved = isBookmarked(guest, kind, id);
  return (
    <button
      type="button"
      className={`btn btn--secondary${small ? ' btn--small' : ''}`}
      aria-pressed={saved}
      onClick={() => toggleBookmark(kind, id)}
    >
      {saved ? 'Guardado' : 'Guardar'}
      <span className="visually-hidden"> “{title}” en Mi finde</span>
    </button>
  );
}
