// Imágenes para compartir un sello o la licencia (1080 × 1920, historias). Se baja recién al tocar «Compartir».
import { FORMAS, type Lugar } from './lugares';
import { esDorado, fechaCorta, type Sello } from './motor';

const AZUL = '#16336b';
const FRANJA = 'M0 1370H1080V1920H0Z';
const FUENTE = "Archivo, 'Segoe UI', system-ui, sans-serif";

async function abrirLienzo(): Promise<[HTMLCanvasElement, CanvasRenderingContext2D, (color: string, d: string) => void]> {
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
  c.lineJoin = 'round';
  c.lineCap = 'round';
  return [
    lienzo,
    c,
    (color, d) => {
      c.fillStyle = color;
      c.fill(new Path2D(d));
    },
  ];
}

function paisaje(pinta: (color: string, d: string) => void) {
  pinta('#9ed7ea', 'M0 0H1080V1920H0Z');
  pinta('#ffd25e', 'M760 330a110 110 0 1 0 220 0a110 110 0 1 0-220 0Z');
  pinta('#5fae5a', 'M0 900Q240 700 520 860T1080 780V1920H0Z');
  pinta('#4aa6c4', 'M0 1040H1080V1240H0Z');
  pinta('#3c8f4d', 'M0 1220H1080V1920H0Z');
  pinta(AZUL, FRANJA);
}

/** La franja de abajo: el juego, uno o dos renglones y la dirección. */
function pie(c: CanvasRenderingContext2D, renglones: readonly string[]) {
  c.textAlign = 'left';
  c.fillStyle = '#f2c65a';
  c.font = `900 104px ${FUENTE}`;
  c.fillText('Pasaporche', 80, 1490, 640);
  c.fillStyle = '#fff';
  c.font = `700 56px ${FUENTE}`;
  c.fillText(renglones[0]!, 80, renglones[1] ? 1560 : 1580, 920);
  c.font = `500 44px ${FUENTE}`;
  if (renglones[1]) c.fillText(renglones[1], 80, 1615, 920);
  c.fillText('chehagamos.com/juegos', 80, 1670);
}

const exportar = (lienzo: HTMLCanvasElement, tipo: string) =>
  new Promise<Blob>((ok, mal) => lienzo.toBlob((b) => (b ? ok(b) : mal(new Error('Sin imagen'))), tipo, 0.9));

/** El Pasaporche, la página de sellos o la licencia, copiados del dibujo que está en pantalla. Los textos se escriben aparte: un SVG suelto no puede usar la letra del sitio. */
export async function imagenDibujo(dibujo: SVGSVGElement, renglones: readonly string[]): Promise<Blob> {
  const [lienzo, c, pinta] = await abrirLienzo();
  const { x, y, width, height } = dibujo.viewBox.baseVal;
  const copia = dibujo.cloneNode(true) as SVGSVGElement;
  copia.querySelectorAll('text').forEach((t) => t.remove());
  // La textura de tinta vive en otro dibujo de la página: acá no existe.
  copia.querySelectorAll('[filter]').forEach((g) => g.removeAttribute('filter'));
  const aDibujo = dibujo.getScreenCTM()!.inverse();
  copia.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  const escala = Math.min(980 / width, 1080 / height);
  copia.setAttribute('width', String(width * escala));
  copia.setAttribute('height', String(height * escala));
  const img = new Image();
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(copia))}`;
  await img.decode();
  paisaje(pinta);
  c.save();
  c.translate(540, 680);
  c.rotate((-4 * Math.PI) / 180);
  c.scale(escala, escala);
  c.translate(-x - width / 2, -y - height / 2);
  c.drawImage(img, x, y, width, height);
  for (const t of dibujo.querySelectorAll('text')) {
    const n = (a: string) => Number(t.getAttribute(a) ?? 0);
    const estilo = getComputedStyle(t);
    c.font = `${estilo.fontWeight} ${parseFloat(estilo.fontSize)}px ${estilo.fontFamily}`;
    c.textAlign = t.getAttribute('text-anchor') === 'middle' ? 'center' : t.getAttribute('text-anchor') === 'end' ? 'right' : 'left';
    const texto = t.textContent ?? '';
    c.save();
    // Cada texto lleva los giros y escalas de donde está dibujado (los sellos van torcidos).
    const { a, b, c: k, d, e, f } = aDibujo.multiply(t.getScreenCTM()!);
    c.transform(a, b, k, d, e, f);
    c.fillStyle = estilo.fill;
    c.translate(n('x'), n('y'));
    if (n('textLength')) c.scale(n('textLength') / c.measureText(texto).width, 1);
    c.fillText(texto, 0, 0);
    c.restore();
  }
  c.restore();
  pie(c, renglones);
  return exportar(lienzo, 'image/png');
}

/** Con foto, la foto ocupa la imagen y el sello va encima. Todo se arma en el celular: acá no sale nada hacia ningún lado. */
export async function imagenSello(lugar: Lugar, sello: Sello, avance: string, foto?: Blob): Promise<Blob> {
  const [lienzo, c, pinta] = await abrirLienzo();
  const imagen = foto ? await createImageBitmap(foto, { imageOrientation: 'from-image' }) : null;
  if (imagen) {
    const escala = Math.max(1080 / imagen.width, 1370 / imagen.height);
    const [ancho, alto] = [imagen.width * escala, imagen.height * escala];
    c.drawImage(imagen, (1080 - ancho) / 2, (1370 - alto) / 2, ancho, alto);
    imagen.close();
    pinta(AZUL, FRANJA);
  } else paisaje(pinta);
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
  const corto = lugar.sello ?? lugar.nombre;
  c.font = `900 ${corto.length > 13 ? 17 : 20}px ${FUENTE}`;
  c.fillText(corto, 100, 149);
  c.font = `700 14px ${FUENTE}`;
  c.fillText(fechaCorta(sello.fecha), 100, 167);
  c.restore();
  c.restore();

  pie(c, imagen ? [lugar.nombre, avance] : [avance]);
  return exportar(lienzo, imagen ? 'image/jpeg' : 'image/png');
}
