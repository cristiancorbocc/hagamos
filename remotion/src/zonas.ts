// Zonas seguras del video vertical (dueño, 08/12/2026: "que el contenido considere las zonas seguras de cada red").
// Los números salen de scripts/social/zonas-seguras.json, la misma fuente que usan las placas (render.mjs): la zona
// universal es la intersección de TikTok, Reels, Shorts, Reels de Facebook e historias. Nada de texto fuera de ZONA.
import datos from '../../scripts/social/zonas-seguras.json';

const u = datos.vertical.universal;
/** Márgenes libres en px del lienzo 1080×1920 y la caja que queda (x, y, ancho, alto, x2, y2). */
export const ZONA = {
  arriba: u.arriba,
  abajo: u.abajo,
  izq: u.izq,
  der: u.der,
  ancho: datos.vertical.lienzo.w - u.izq - u.der,
  alto: datos.vertical.lienzo.h - u.arriba - u.abajo,
  x2: datos.vertical.lienzo.w - u.der,
  y2: datos.vertical.lienzo.h - u.abajo,
};

/** Subtítulos de la voz: su franja abajo (o arriba) y cuánto sube el texto de la escena para dejarles lugar. */
export const SUBS = {
  abajo: datos.subtitulos.abajo,
  arriba: datos.subtitulos.arriba,
  /** Alto reservado de la franja (dos renglones de subtítulo) y aire entre la franja y el texto de la escena. */
  alto: datos.subtitulos.alto,
  aire: datos.subtitulos.aire,
  /** Fondo del texto de la escena (padding-bottom) cuando hay subtítulos abajo. */
  escenaConSubs: datos.subtitulos.abajo + datos.subtitulos.alto + datos.subtitulos.aire,
  /** Fondo del texto de la escena sin subtítulos abajo. */
  escena: u.abajo + 20,
};
