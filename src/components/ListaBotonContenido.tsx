/**
 * "Mi lista" (dueño, 15/12/2026): el mismo botón en todas las tarjetas y fichas. Funciona como un carrito, pero es una
 * lista para compartir: se suman planes y después se manda toda junta por WhatsApp, con la fecha y el link de cada uno.
 * Este archivo es solo lo que se ve (ícono y texto); guardar lo hacen BookmarkToggle y SumarASalida.
 */

/** Lo que aparece al pasar el mouse por el botón (y lo que lee el lector de pantalla además del texto). */
export const LISTA_AYUDA = 'Sumalo a tu lista y después mandala entera por WhatsApp, con la fecha y el link de cada plan.';

export function listaClase(icon: boolean, small: boolean): string {
  // Los estilos de botón del sitio: marcado, btn--secondary ya pinta el fondo y pone su ✓.
  return `btn btn--secondary${icon || small ? ' btn--small' : ''}${icon ? ' lista-btn' : ''}`;
}

export function ListaBotonContenido({ inside, icon, title }: { inside: boolean; icon: boolean; title: string }) {
  return (
    <>
      {/* Marcado, btn--secondary ya trae su ✓ del CSS: dibujar otro lo duplicaba (dueño, 16/12/2026). */}
      {!inside && (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true" focusable="false">
          <path d="M12 5v14M5 12h14" />
        </svg>
      )}
      <span>{inside ? (icon ? 'En tu lista' : 'Está en tu lista') : icon ? 'Mi lista' : 'Agregar a mi lista'}</span>
      <span className="visually-hidden">: {title}</span>
    </>
  );
}
