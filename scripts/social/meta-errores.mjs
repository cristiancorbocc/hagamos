// Errores de las API de Meta (Instagram, Facebook y Threads). El `message` de Meta suele ser genérico ("Application does
// not have permission for this action"); el motivo para personas viene aparte, en error_user_title y error_user_msg, y
// el caso exacto en error_subcode. 09/12/2026: los dos primeros reels de prueba volvieron solo con el texto genérico y el
// motivo real (la cuenta tenía 11 seguidores e Instagram pide 200) no quedó en ningún lado. Desde entonces van juntos.

/**
 * Motivo completo de un error de Meta: el texto, el detalle para personas (si viene) y los códigos (si hay subcódigo).
 * Sin objeto de error devuelve el estado HTTP. Sirve también para TikTok, que usa `error.code` con texto.
 * @param {any} error
 * @param {any} [status]
 */
export function motivoMeta(error, status = '') {
  if (!error || typeof error !== 'object') return String(status);
  const base = String(error.message || error.code || status);
  const detalle = [error.error_user_title, error.error_user_msg].filter(Boolean).join(': ');
  const conDetalle = detalle && !base.includes(detalle) ? `${base} (${detalle})` : base;
  return error.error_subcode ? `${conDetalle} [${error.code ?? '?'}/${error.error_subcode}]` : conDetalle;
}
