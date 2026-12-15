/**
 * Placa del resultado del Desafío del día para historias de Instagram, Facebook, TikTok o WhatsApp (dueño, 15/12/2026:
 * "dar la posibilidad de compartir por redes sociales los resultados" y "más Albus en las visuales"). Se dibuja en el
 * navegador, en un canvas de 1080 × 1920, con Albus en vector (el mismo dibujo del sitio, nítido a cualquier tamaño).
 * Nunca lleva las respuestas: solo aciertos, racha, tiempo y la fecha. El texto queda dentro de la zona segura de las
 * historias (sin nada en los 250 px de arriba ni en los 340 px de abajo).
 * Se baja recién al tocar el botón (import dinámico): no pesa en la carga de la página.
 */
import { PREGUNTAS_DESAFIO, aciertosDe, fechaLarga, tiempoTexto, type ResultadoDesafio } from './desafio';

export const ANCHO = 1080;
export const ALTO = 1920;
const NARANJA = '#ff4a1c';
const TINTA = '#121212';
const PAPEL = '#f6f5f2';
const FUENTE = "Archivo, 'Segoe UI', system-ui, -apple-system, sans-serif";

/** Lo que dice la placa, armado aparte para poder probarlo sin canvas. */
export function textosPlaca(r: ResultadoDesafio, racha: number, frase: string) {
  const n = aciertosDe(r);
  return {
    eyebrow: 'DESAFÍO DEL DÍA',
    fecha: fechaLarga(r.fecha),
    puntaje: `${n} de ${PREGUNTAS_DESAFIO}`,
    frase,
    detalle: racha > 1 ? `Racha de ${racha} días · ${tiempoTexto(r.segundos)}` : `En ${tiempoTexto(r.segundos)}`,
    reto: '¿Me ganás?',
    web: 'chehagamos.com/juegos/desafio',
  };
}

function cargar(src: string): Promise<HTMLImageElement> {
  return new Promise((ok, mal) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = () => mal(new Error('No cargó la imagen'));
    img.src = src;
  });
}

/** El SVG de Albus (ya dibujado en la página) como imagen del tamaño pedido. */
function albusComoImagen(svg: SVGSVGElement, ancho: number): Promise<HTMLImageElement> {
  const copia = svg.cloneNode(true) as SVGSVGElement;
  const [, , w, h] = (copia.getAttribute('viewBox') ?? '0 0 340 364').split(/\s+/).map(Number);
  copia.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  copia.setAttribute('width', String(ancho));
  copia.setAttribute('height', String(Math.round((ancho * (h ?? 364)) / (w ?? 340))));
  copia.removeAttribute('class');
  const xml = new XMLSerializer().serializeToString(copia);
  return cargar(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(xml)}`);
}

function redondeado(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Dibuja la placa y la devuelve como PNG. */
export async function placaResultado(r: ResultadoDesafio, racha: number, frase: string, albus: SVGSVGElement): Promise<Blob> {
  const t = textosPlaca(r, racha, frase);
  try {
    await Promise.all([document.fonts.load(`800 100px Archivo`), document.fonts.load(`400 40px Archivo`)]);
  } catch {
    /* sin Archivo: queda la del sistema */
  }
  const lienzo = document.createElement('canvas');
  lienzo.width = ANCHO;
  lienzo.height = ALTO;
  const ctx = lienzo.getContext('2d');
  if (!ctx) throw new Error('Sin canvas');
  const centro = ANCHO / 2;

  // Fondo naranja de marca con una tarjeta clara donde se para Albus.
  ctx.fillStyle = NARANJA;
  ctx.fillRect(0, 0, ANCHO, ALTO);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = TINTA;
  ctx.font = `800 46px ${FUENTE}`;
  ctx.fillText('che, hagamos', centro, 300);
  ctx.font = `800 40px ${FUENTE}`;
  ctx.fillText(t.eyebrow, centro, 380);
  ctx.font = `400 40px ${FUENTE}`;
  ctx.fillText(t.fecha, centro, 436);

  redondeado(ctx, 90, 800, ANCHO - 180, 740, 56);
  ctx.fillStyle = PAPEL;
  ctx.fill();

  // Albus parado arriba de la tarjeta, festejando (o con el guiño, si fue un día flojo).
  const gato = await albusComoImagen(albus, 340);
  ctx.drawImage(gato, centro - gato.width / 2, 844 - gato.height, gato.width, gato.height);

  // Los 5 cuadros: lleno = acierto, contorno = error (como en el texto que se comparte).
  const lado = 120;
  const sep = 28;
  const x0 = centro - (PREGUNTAS_DESAFIO * lado + (PREGUNTAS_DESAFIO - 1) * sep) / 2;
  r.aciertos.forEach((ok, k) => {
    const x = x0 + k * (lado + sep);
    redondeado(ctx, x, 880, lado, lado, 24);
    if (ok) {
      ctx.fillStyle = NARANJA;
      ctx.fill();
    } else {
      ctx.lineWidth = 8;
      ctx.strokeStyle = TINTA;
      ctx.stroke();
    }
  });

  ctx.fillStyle = TINTA;
  ctx.font = `800 170px ${FUENTE}`;
  ctx.fillText(t.puntaje, centro, 1170);
  ctx.font = `800 56px ${FUENTE}`;
  ctx.fillText(t.frase, centro, 1255, ANCHO - 260);
  ctx.font = `400 44px ${FUENTE}`;
  ctx.fillText(t.detalle, centro, 1325, ANCHO - 260);

  ctx.font = `800 72px ${FUENTE}`;
  ctx.fillText(t.reto, centro, 1440);
  ctx.font = `400 44px ${FUENTE}`;
  ctx.fillText(t.web, centro, 1500);

  return new Promise((ok, mal) => lienzo.toBlob((b) => (b ? ok(b) : mal(new Error('Sin imagen'))), 'image/png'));
}
