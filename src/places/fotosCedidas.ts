// Fotos cedidas por los propios lugares (restaurantes, bares, cafés) con autorización escrita para usarlas en el sitio
// y en las redes. Lo escribe scripts/fotos-cedidas.mjs: no editar a mano. Sin mails ni nombres de personas (repo público).
// Un lugar acá cuenta con foto EXACTA (gana sobre la de Commons): principal en /lugares/<id>.webp y las extra en
// /lugares/galeria/<id>-<n>.webp (n = 1 a fotos - 1).
export interface FotoCedida {
  /** Día en que llegó la autorización (aaaa-mm-dd). */
  fecha: string;
  /** Cantidad total de fotos: la principal más las de la galería (3 a 5). */
  fotos: number;
}

export const FOTOS_CEDIDAS: Readonly<Record<string, FotoCedida>> = {
  "don-zoilo": {"fecha":"2026-12-24","fotos":5},
  "kronopios-cantobar": {"fecha":"2026-12-30","fotos":3},
  "la-brigada": {"fecha":"2026-12-19","fotos":5},
};

/** Fotos extra de la galería de un lugar con foto cedida (vacío si no tiene). */
export const galeriaCedida = (id: string): string[] =>
  Array.from({ length: Math.max(0, (FOTOS_CEDIDAS[id]?.fotos ?? 1) - 1) }, (_, i) => `/lugares/galeria/${id}-${i + 1}.webp`);
