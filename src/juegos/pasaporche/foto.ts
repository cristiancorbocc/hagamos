// Achica la foto en el celular antes de mandarla. Al volver a dibujarla se pierden los datos escondidos (dónde y cuándo se sacó).
import { FOTO_BYTES, FOTO_LADO, RECUERDO_BYTES, RECUERDO_LADO } from './reglasCuenta';

const mal = new Error('No pudimos leer esa foto. Probá con otra.');

/** La foto y su copia chica de recuerdo, que queda en el Pasaporche. */
export async function achicar(archivo: File): Promise<{ foto: Blob; recuerdo: Blob }> {
  const imagen = await createImageBitmap(archivo, { imageOrientation: 'from-image' }).catch(() => {
    throw mal;
  });
  try {
    return { foto: await dibujar(imagen, FOTO_LADO, FOTO_BYTES), recuerdo: await dibujar(imagen, RECUERDO_LADO, RECUERDO_BYTES) };
  } finally {
    imagen.close();
  }
}

async function dibujar(imagen: ImageBitmap, lado: number, tope: number): Promise<Blob> {
  const escala = Math.min(1, lado / Math.max(imagen.width, imagen.height));
  const lienzo = document.createElement('canvas');
  lienzo.width = Math.round(imagen.width * escala);
  lienzo.height = Math.round(imagen.height * escala);
  lienzo.getContext('2d')?.drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
  for (const calidad of [0.82, 0.65, 0.45]) {
    const b = await new Promise<Blob | null>((ok) => lienzo.toBlob(ok, 'image/jpeg', calidad));
    if (!b) throw mal;
    if (b.size <= tope) return b;
  }
  throw mal;
}
