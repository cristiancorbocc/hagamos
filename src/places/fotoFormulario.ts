/**
 * Fotos del formulario "Mejorar mi ficha": se achican en el celular o la compu antes de mandarlas (lado largo 1600 px,
 * JPEG 85 %), así suben rápido con datos móviles y el mail no pesa. La vista previa es un data: chico (la CSP permite
 * data: en img-src, no blob:). Sin EXIF: el lienzo no copia los metadatos (ni la ubicación de la foto).
 */
export const LADO_MAX = 1600;
export const LADO_VISTA = 240;

export interface FotoLista {
  blob: Blob;
  vista: string;
}

/** Medidas finales manteniendo la proporción; nunca agranda. */
export function medidas(ancho: number, alto: number, max = LADO_MAX): { w: number; h: number } {
  const escala = Math.min(1, max / Math.max(ancho, alto));
  return { w: Math.max(1, Math.round(ancho * escala)), h: Math.max(1, Math.round(alto * escala)) };
}

function dibujar(img: ImageBitmap, max: number): HTMLCanvasElement {
  const { w, h } = medidas(img.width, img.height, max);
  const lienzo = document.createElement('canvas');
  lienzo.width = w;
  lienzo.height = h;
  const ctx = lienzo.getContext('2d');
  if (!ctx) throw new Error('sin lienzo');
  ctx.drawImage(img, 0, 0, w, h);
  return lienzo;
}

export async function achicarFoto(archivo: File): Promise<FotoLista> {
  const img = await createImageBitmap(archivo, { imageOrientation: 'from-image' });
  try {
    const grande = dibujar(img, LADO_MAX);
    const blob = await new Promise<Blob>((ok, mal) => grande.toBlob((b) => (b ? ok(b) : mal(new Error('sin foto'))), 'image/jpeg', 0.85));
    const vista = dibujar(img, LADO_VISTA).toDataURL('image/jpeg', 0.7);
    return { blob, vista };
  } finally {
    img.close();
  }
}
