// Monetización APAGADA por defecto (decisión del dueño, 11/12/2026: "Monetización: las 3 decisiones").
// Para prender los links de Civitatis: pegá el código de afiliado entre las comillas de CIVITATIS_AFILIADO.
// Vacío = no se ve ningún link de afiliado ni etiqueta en el sitio.
export const CIVITATIS_AFILIADO = '';

/**
 * Nombre del parámetro con el que Civitatis identifica al afiliado.
 * A CONFIRMAR con el panel de afiliados del dueño (no se pudo verificar en una página pública).
 */
export const CIVITATIS_PARAM = 'aid';

const CIVITATIS_HOSTS = ['civitatis.com', 'www.civitatis.com'];

export const afiliadoActivo = (codigo: string = CIVITATIS_AFILIADO): boolean => codigo.trim() !== '';

/**
 * Devuelve el link de Civitatis etiquetado con el código de afiliado, o null si está apagado
 * o la URL no es de Civitatis (https). Nunca arma links hacia otros dominios.
 */
export function civitatisUrl(url: string, codigo: string = CIVITATIS_AFILIADO, param: string = CIVITATIS_PARAM): string | null {
  const c = codigo.trim();
  if (!c) return null;
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  if (u.protocol !== 'https:' || !CIVITATIS_HOSTS.includes(u.hostname)) return null;
  u.searchParams.set(param, c);
  return u.toString();
}

/** Ficha “Destacado”: datos de una sala o lugar que pagó. Vacía = no se muestra nada. */
export interface Destacado {
  nombre: string;
  texto: string;
  url: string;
}
export const DESTACADOS: readonly Destacado[] = [];
