import { isBookmarked, type BookmarkKind } from '../storage/guestStorage';
import { useBookmarks } from '../state/AppState';

/** Guardar una actividad de la agenda o un lugar en "Mi finde" (Guardadas), en este dispositivo y sin cuenta. */
export function BookmarkToggle({ kind, id, title, small = false, icon = false }: { kind: BookmarkKind; id: string; title: string; small?: boolean; icon?: boolean }) {
  const ctx = useBookmarks();
  if (!ctx) return null;
  const { guest, toggleBookmark } = ctx;
  const saved = isBookmarked(guest, kind, id);
  return (
    <button
      type="button"
      className={icon ? 'icon-btn' : `btn btn--secondary${small ? ' btn--small' : ''}`}
      aria-pressed={saved}
      onClick={() => toggleBookmark(kind, id)}
    >
      {/* Ícono (tarjetas de la lista, 07/12/2026): relleno cuando ya está guardada. */}
      {icon && (
        <svg viewBox="0 0 24 24" width="22" height="22" fill={saved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true" focusable="false">
          <path d="M6 3h12v18l-6-4-6 4z" />
        </svg>
      )}
      <span className={icon ? 'visually-hidden' : undefined}>{saved ? 'Guardado' : 'Guardar'}</span>
      <span className="visually-hidden"> “{title}” en Mi finde</span>
    </button>
  );
}
