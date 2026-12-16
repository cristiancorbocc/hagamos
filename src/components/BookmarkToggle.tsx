import { isBookmarked, type BookmarkKind } from '../storage/guestStorage';
import { useBookmarks } from '../state/AppState';
import { LISTA_AYUDA, ListaBotonContenido, listaClase } from './ListaBotonContenido';

/** "Agregar a mi lista" (antes "Guardar"; dueño, 15/12/2026) para una actividad de la agenda o un lugar, sin cuenta. */
export function BookmarkToggle({ kind, id, title, small = false, icon = false }: { kind: BookmarkKind; id: string; title: string; small?: boolean; icon?: boolean }) {
  const ctx = useBookmarks();
  if (!ctx) return null;
  const { guest, toggleBookmark } = ctx;
  const saved = isBookmarked(guest, kind, id);
  return (
    <button type="button" className={listaClase(icon, small, saved)} aria-pressed={saved} title={LISTA_AYUDA} onClick={() => toggleBookmark(kind, id)}>
      <ListaBotonContenido inside={saved} icon={icon} title={title} />
    </button>
  );
}
