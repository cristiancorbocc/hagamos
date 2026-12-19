/**
 * Albus se asoma (dueño, 12/12/2026: "me gusta Albus jugando con las tarjetas, apareciendo detrás de la portada […]
 * no quiero que genere más espacio […] ni que sea siempre él en la misma posición […] al menos 2 veces en cada página").
 * Se asoma por el borde de arriba de una tarjeta o de la portada, como un gato detrás de un mueble, y a veces juega con
 * una mariposa, chusmea, come, camina por atrás o levanta un cartel para compartir la página.
 * Acá vive la lógica pura, para testearla: qué hace en cada página, dónde entra y que nunca tape nada.
 */
export type Accion = 'asoma' | 'chusmea' | 'mariposa' | 'come' | 'camina' | 'cartel' | 'cuelga';
/** Solo las tarjetas de un plan llevan el cartel "¡Compartila!" (dueño, 12/12: no en las de navegación). */
export const PLANES = 'main .event-card, main .place-card, main .mission-card, main .escapada-card, main .salida-card';

export type Rect = { left: number; top: number; right: number; bottom: number };

export const ACCIONES: readonly Accion[] = ['asoma', 'chusmea', 'mariposa', 'come', 'camina', 'cuelga'];
/** Probabilidad de que una de las apariciones de la página sea el cartel de "pasáselo a tu grupo". */
export const PROB_CARTEL = 0.6;

/** Lugar que ocupa cada acción por encima del borde (px): el gato mide 64 de ancho y asoma hasta 44 de alto. */
export const TAMANO: Record<Accion, { ancho: number; alto: number; dura: number }> = {
  asoma: { ancho: 84, alto: 44, dura: 8000 },
  chusmea: { ancho: 150, alto: 44, dura: 8500 },
  mariposa: { ancho: 124, alto: 44, dura: 9000 },
  come: { ancho: 120, alto: 44, dura: 8000 },
  camina: { ancho: 150, alto: 44, dura: 9000 },
  cartel: { ancho: 188, alto: 48, dura: 10000 },
  // Colgado cabeza abajo del borde de abajo, hamacándose (en páginas cargadas suele haber lugar abajo de las tarjetas).
  cuelga: { ancho: 84, alto: 44, dura: 8000 },
};

/** Segundos de calma entre una aparición y la siguiente (que acompañe, no que moleste). */
export const PAUSA_MIN = 2500;
export const PAUSA_EXTRA = 2500;

function mezclar<T>(xs: T[], r: () => number): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    const t = a[i] as T;
    a[i] = a[j] as T;
    a[j] = t;
  }
  return a;
}

/** Qué hace Albus en esta página: 2 o 3 cosas distintas, y a veces (no la primera) el cartel para compartir. */
export function planDePagina(r: () => number = Math.random): Accion[] {
  const n = r() < 0.4 ? 3 : 2;
  const plan = mezclar([...ACCIONES], r).slice(0, n);
  if (r() < PROB_CARTEL) plan[1] = 'cartel';
  return plan;
}

/** Posiciones posibles a lo largo del borde de arriba (izquierda, centro, derecha), lejos de las esquinas redondeadas. */
export function posicionesEnBorde(left: number, right: number, ancho: number, r: () => number = Math.random): number[] {
  const margen = 20;
  const libre = right - left - 2 * margen - ancho;
  if (libre < 0) return [];
  const xs = [left + margen, left + margen + libre / 2, left + margen + libre].map(Math.round);
  return mezclar([...new Set(xs)], r);
}

export function intersecta(a: Rect, b: Rect, margen = 4): boolean {
  return a.left < b.right + margen && a.right > b.left - margen && a.top < b.bottom + margen && a.bottom > b.top - margen;
}

/** Libre si entra en la ventana (debajo de la cabecera) y no pisa ninguno de los rectángulos ocupados. */
export function lugarLibre(r: Rect, ocupados: Rect[], vw: number, vh: number, arriba = 0): boolean {
  if (r.left < 0 || r.top < arriba || r.right > vw || r.bottom > vh) return false;
  return !ocupados.some((o) => intersecta(r, o, 2));
}

/** Detrás de qué se puede asomar: tarjetas, la portada, los recuadros de la home y, si no hay nada, el pie. */
export const OBJETIVOS =
  'main .card, main .escapada-card, main .salida-card, main .quiz-card, main .hero-art, main .who-options, main .choice-options, main .hero-stats, main figure, main .photo-tile, main .salida-panel, main .notice, main .blog-toc, main .blog-table-wrap, main .blog-home-cta, footer';

/** Más lugares (dueño, 12/12/2026: que aparezca también en páginas con pocas tarjetas, como Ideas): solo si tienen un
 * borde que se vea (fondo distinto, línea o foto), para que el gato quede cortado en algo real. */
export const OBJETIVOS_EXTRA =
  'main details, main fieldset, main aside, main blockquote, main table, main .btn--large, main img';

/** Lo que Albus nunca puede tapar: botones, links, campos, fotos, créditos y la cabecera (los textos se miden aparte, línea por línea). */
export const INTOCABLES =
  'a,button,input,select,textarea,summary,label,[role="button"],[tabindex]:not([tabindex="-1"]),.photo-credit,.ilustrativa,.badge,.to-top,.toast--visible,.anuncio,img,picture,video,iframe,svg,canvas,header,nav';

/**
 * Un solo Albus a la vista (dueño, 19/12/2026: «Albus aparece con dos colas… no quiero que vuelva a pasar»). Si en la
 * pantalla ya hay un Albus fijo (`img.albus`: portada, Armá tu salida, estados vacíos), el que se asoma espera a que
 * ese salga de la vista: dos gatos encimados se leían como uno con dos colas.
 */
export const ALBUS_FIJO = 'img.albus';

export function hayAlbusALaVista(doc: Pick<Document, 'querySelectorAll'>, alto: number, ancho: number): boolean {
  for (const el of doc.querySelectorAll(ALBUS_FIJO)) {
    if ((el as HTMLElement).hidden) continue;
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0 && r.bottom > 0 && r.right > 0 && r.top < alto && r.left < ancho) return true;
  }
  return false;
}

/** Link para el cartel: la página actual por WhatsApp, con UTM propia para medir cuánto comparte Albus. */
export function linkCartel(origen: string, path: string, titulo: string): string {
  const u = new URL(path, origen);
  u.search = '';
  u.hash = '';
  u.searchParams.set('utm_source', 'whatsapp');
  u.searchParams.set('utm_medium', 'share');
  u.searchParams.set('utm_campaign', 'albus');
  return `https://wa.me/?text=${encodeURIComponent(`Che, mirá esto: ${titulo}\n${u.toString()}`)}`;
}
