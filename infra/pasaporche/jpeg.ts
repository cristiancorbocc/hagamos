// Las fotos de celular llevan escondido el punto exacto, la fecha y el modelo. La página ya las rehace antes de mandarlas;
// acá se vuelve a sacar todo eso, por si alguien manda el archivo por su cuenta.

/** Devuelve el JPEG sin datos escondidos ni nada pegado al final, o null si no es un JPEG entero. */
export function limpiarJpeg(b: Uint8Array): Uint8Array | null {
  if (b.length < 100 || b[0] !== 0xff || b[1] !== 0xd8) return null;
  const partes: Uint8Array[] = [b.subarray(0, 2)];
  let i = 2;
  for (;;) {
    if (i + 4 > b.length || b[i] !== 0xff) return null;
    const marca = b[i + 1]!;
    if (marca < 0xc0 || marca === 0xff || (marca >= 0xd0 && marca <= 0xd9)) return null;
    const fin = i + 2 + b[i + 2]! * 256 + b[i + 3]!;
    if (fin < i + 4 || fin > b.length) return null;
    if (marca === 0xda) break; // desde acá es la imagen
    // De las marcas APPn solo quedan APP0 (tamaño) y APP2 (color); los comentarios se van.
    const app = marca >= 0xe0 && marca <= 0xef;
    if (marca !== 0xfe && (!app || marca === 0xe0 || marca === 0xe2)) partes.push(b.subarray(i, fin));
    i = fin;
  }
  let cierre = -1;
  for (let j = i; j + 1 < b.length; j++) {
    if (b[j] === 0xff && b[j + 1] === 0xd9) {
      cierre = j + 2;
      break;
    }
  }
  if (cierre < 0) return null;
  partes.push(b.subarray(i, cierre));
  const limpio = new Uint8Array(partes.reduce((n, p) => n + p.length, 0));
  let n = 0;
  for (const p of partes) {
    limpio.set(p, n);
    n += p.length;
  }
  return limpio;
}
