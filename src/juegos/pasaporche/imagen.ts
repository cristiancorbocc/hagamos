// Imagen para compartir un sello (1080 × 1920, historias). Se baja recién al tocar «Compartir».
import { FORMAS, type Lugar } from './lugares';
import { esDorado, fechaCorta, type Sello } from './motor';

const FUENTE = "Archivo, 'Segoe UI', system-ui, sans-serif";

/** Con foto, la foto ocupa la imagen y el sello va encima. Todo se arma en el celular: acá no sale nada hacia ningún lado. */
export async function imagenSello(lugar: Lugar, sello: Sello, avance: string, foto?: Blob): Promise<Blob> {
  try {
    await document.fonts.load('900 90px Archivo');
  } catch {
    /* queda la letra del sistema */
  }
  const lienzo = document.createElement('canvas');
  lienzo.width = 1080;
  lienzo.height = 1920;
  const c = lienzo.getContext('2d');
  if (!c) throw new Error('Sin canvas');
  const imagen = foto ? await createImageBitmap(foto, { imageOrientation: 'from-image' }) : null;
  const pinta = (color: string, d: string) => {
    c.fillStyle = color;
    c.fill(new Path2D(d));
  };
  if (imagen) {
    const escala = Math.max(1080 / imagen.width, 1370 / imagen.height);
    const [ancho, alto] = [imagen.width * escala, imagen.height * escala];
    c.drawImage(imagen, (1080 - ancho) / 2, (1370 - alto) / 2, ancho, alto);
    imagen.close();
    pinta('#16336b', 'M0 1370H1080V1920H0Z');
  } else {
    pinta('#9ed7ea', 'M0 0H1080V1920H0Z');
    pinta('#ffd25e', 'M760 330a110 110 0 1 0 220 0a110 110 0 1 0-220 0Z');
    pinta('#5fae5a', 'M0 900Q240 700 520 860T1080 780V1920H0Z');
    pinta('#4aa6c4', 'M0 1040H1080V1240H0Z');
    pinta('#3c8f4d', 'M0 1220H1080V1920H0Z');
  }
  c.lineJoin = 'round';
  c.lineCap = 'round';
  c.save();
  // Con foto, el sello va más chico, abajo a la derecha, sin tapar el centro.
  if (imagen) {
    c.translate(810, 1200);
    c.scale(0.56, 0.56);
    c.translate(-540, -860);
  }
  c.strokeStyle = '#121212';
  c.lineWidth = 14;
  const papel = new Path2D('M130 860a410 410 0 1 0 820 0a410 410 0 1 0-820 0Z');
  c.fillStyle = '#f6f5f2';
  c.fill(papel);
  c.stroke(papel);

  const oro = esDorado(sello);
  const color = oro ? '#a87209' : '#5c6876';
  c.save();
  c.translate(540, 860);
  c.rotate((-6 * Math.PI) / 180);
  c.scale(2.95, 2.95);
  c.translate(-100, -100);
  const borde = new Path2D(FORMAS[lugar.forma]);
  c.strokeStyle = color;
  c.lineWidth = 6;
  c.stroke(borde);
  c.save();
  c.clip(borde);
  c.lineWidth = 4;
  for (const d of lugar.piezas) {
    const p = new Path2D(d);
    if (oro) {
      c.globalAlpha = 0.34;
      c.fillStyle = color;
      c.fill(p);
      c.globalAlpha = 1;
    }
    c.stroke(p);
  }
  c.stroke(new Path2D(lugar.linea));
  c.fillStyle = color;
  if (oro) c.fillRect(0, 127, 200, 48);
  else {
    c.fillRect(0, 126, 200, 3);
    c.fillRect(0, 174, 200, 3);
  }
  c.restore();
  c.textAlign = 'center';
  c.fillStyle = oro ? '#fffbe9' : color;
  c.font = `900 ${lugar.nombre.length > 13 ? 17 : 20}px ${FUENTE}`;
  c.fillText(lugar.nombre, 100, 149);
  c.font = `700 14px ${FUENTE}`;
  c.fillText(fechaCorta(sello.fecha), 100, 167);
  c.restore();
  c.restore();

  if (!imagen) pinta('#16336b', 'M0 1370H1080V1920H0Z');
  c.textAlign = 'left';
  c.fillStyle = '#f2c65a';
  c.font = `900 104px ${FUENTE}`;
  c.fillText('Pasaporche', 80, 1490, 640);
  c.fillStyle = '#fff';
  c.font = `700 56px ${FUENTE}`;
  c.fillText(imagen ? lugar.nombre : avance, 80, imagen ? 1560 : 1580, 920);
  c.font = `500 44px ${FUENTE}`;
  if (imagen) c.fillText(avance, 80, 1615, 920);
  c.fillText('chehagamos.com/juegos', 80, 1670);
  return new Promise((ok, mal) => lienzo.toBlob((b) => (b ? ok(b) : mal(new Error('Sin imagen'))), imagen ? 'image/jpeg' : 'image/png', 0.9));
}
