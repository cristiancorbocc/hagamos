// Achica la foto en el celular antes de mandarla. Al volver a dibujarla se pierden los datos escondidos (dónde y cuándo se sacó).
import { FOTO_BYTES, FOTO_LADO } from './reglasCuenta';

export async function achicar(archivo: File): Promise<Blob> {
  const mal = new Error('No pudimos leer esa foto. Probá con otra.');
  const imagen = await createImageBitmap(archivo, { imageOrientation: 'from-image' }).catch(() => {
    throw mal;
  });
  const escala = Math.min(1, FOTO_LADO / Math.max(imagen.width, imagen.height));
  const lienzo = document.createElement('canvas');
  lienzo.width = Math.round(imagen.width * escala);
  lienzo.height = Math.round(imagen.height * escala);
  lienzo.getContext('2d')?.drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
  imagen.close();
  for (const calidad of [0.82, 0.65, 0.45]) {
    const b = await new Promise<Blob | null>((ok) => lienzo.toBlob(ok, 'image/jpeg', calidad));
    if (!b) throw mal;
    if (b.size <= FOTO_BYTES) return b;
  }
  throw mal;
}
