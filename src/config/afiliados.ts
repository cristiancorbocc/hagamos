// Links de afiliado (dueño, 07/12 y 11/12/2026: "Sí, las 3"; Civitatis primero). Reglas en docs/AFILIADOS.md:
// marcados "Link de afiliado", rel="sponsored", nunca en lugar de la fuente oficial, sin precios, y se mide
// `affiliate_click` (programa, producto y página; nada de la persona).

/**
 * CÓDIGO DE AFILIADO DE CIVITATIS: el número "aid" que muestra el panel de afiliados de Civitatis (por ejemplo '123456').
 * Vacío = no se muestra ningún link de Civitatis en el sitio ni el párrafo de afiliados en /privacidad.
 * No es un secreto: va en la URL de cada link. Al cargarlo, cambiar también LEGAL_UPDATED en src/pages/LegalPages.tsx.
 */
export const CIVITATIS_AID = '';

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

const aidValido = (aid: string) => /^\d{1,10}$/.test(aid.trim());

/** ¿Hay código cargado? Sin código no se muestra nada. */
export const civitatisActivo = (aid: string = CIVITATIS_AID) => aidValido(aid);

/** URL con el código de afiliado, o null si todavía no hay código. */
export function civitatisUrl(producto: ProductoCivitatis, aid: string = CIVITATIS_AID): string | null {
  if (!aidValido(aid)) return null;
  const url = new URL(CIVITATIS_PRODUCTOS[producto]);
  url.searchParams.set('aid', aid.trim());
  return url.toString();
}
