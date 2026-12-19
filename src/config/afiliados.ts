// Dónde van los links de Civitatis (12/12/2026). El código de afiliado vive en un solo lugar:
// CIVITATIS_AFILIADO en src/monetizacion/config.ts (vacío = no se ve ningún link ni el párrafo de /privacidad).
// Reglas en docs/AFILIADOS.md: marcados, rel="sponsored", nunca en lugar de la fuente oficial, sin precios, y se mide
// `affiliate_click` (programa, producto y página; nada de la persona).
import { CIVITATIS_AFILIADO, afiliadoActivo, civitatisUrl as urlConCodigo } from '../monetizacion/config';

/** Páginas de Civitatis que enlazamos (verificadas el 12/12/2026 en civitatis.com). */
export const CIVITATIS_PRODUCTOS = {
  /** Todos los tours y actividades de Buenos Aires, en español. */
  'buenos-aires': 'https://www.civitatis.com/es/buenos-aires/',
  /** "Barco a Tigre": paseo de día por el Delta desde la Ciudad. */
  'tigre-barco': 'https://www.civitatis.com/es/buenos-aires/excursion-tigre-barco/',
  /** Day trips from Buenos Aires, en inglés. */
  'day-trips-en': 'https://www.civitatis.com/en/buenos-aires/day-trips/',
} as const;

export type ProductoCivitatis = keyof typeof CIVITATIS_PRODUCTOS;

/** Escapadas que llevan link de Civitatis (slug de la escapada → producto). */
export const CIVITATIS_ESCAPADAS: Partial<Record<string, ProductoCivitatis>> = {
  tigre: 'tigre-barco',
};

/** ¿Hay código cargado? Sin código no se muestra nada. */
export const civitatisActivo = (codigo: string = CIVITATIS_AFILIADO) => afiliadoActivo(codigo);

/** URL del producto con el código de afiliado, o null si todavía no hay código. */
export const civitatisUrl = (producto: ProductoCivitatis, codigo: string = CIVITATIS_AFILIADO): string | null =>
  urlConCodigo(CIVITATIS_PRODUCTOS[producto], codigo);
