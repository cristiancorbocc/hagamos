/**
 * Albus compañero (dueño, 11/12/2026: "que esté deambulando, moviéndose, yendo de acá para allá […] interactuando con
 * elementos del sitio […] no es el foco, es solamente un detalle"). Acá vive la lógica pura, para testearla:
 * qué escena toca, si un lugar está libre (nunca encima de un botón, un link, un crédito de foto o un campo) y si la
 * persona lo mandó a descansar.
 */
export type Escena = 'paseo' | 'pelota' | 'tarjeta' | 'come' | 'huellas';
export type Rect = { left: number; top: number; right: number; bottom: number };

/** Probabilidad de que Albus aparezca en una página: casi siempre, pero no siempre (que sorprenda). */
export const PROB_APARECE = 0.8;
/** Segundos quieto (sin tocar, mover ni scrollear) hasta que Albus se acurruca a dormir. */
export const SEG_SIESTA = 30;

/**
 * Escena para esta página. `r` en [0, 1). Con tarjetas a la vista, la mitad de las veces se sube a una (o come arriba);
 * si no, pasea, juega con la pelotita o deja huellitas.
 */
export function elegirEscena(r: number, hayTarjetas: boolean): Escena {
  if (hayTarjetas) {
    if (r < 0.32) return 'tarjeta';
    if (r < 0.5) return 'come';
    if (r < 0.72) return 'paseo';
    if (r < 0.88) return 'pelota';
    return 'huellas';
  }
  if (r < 0.45) return 'paseo';
  if (r < 0.75) return 'pelota';
  return 'huellas';
}

export function intersecta(a: Rect, b: Rect, margen = 4): boolean {
  return a.left < b.right + margen && a.right > b.left - margen && a.top < b.bottom + margen && a.bottom > b.top - margen;
}

/** Libre si no pisa ninguno de los rectángulos ocupados y entra en la ventana. */
export function lugarLibre(r: Rect, ocupados: Rect[], vw: number, vh: number): boolean {
  if (r.left < 0 || r.top < 0 || r.right > vw || r.bottom > vh) return false;
  return !ocupados.some((o) => intersecta(r, o));
}

/** Lo que Albus nunca puede tapar. */
export const INTOCABLES =
  'a,button,input,select,textarea,summary,label,[role="button"],[tabindex]:not([tabindex="-1"]),.photo-credit,.ilustrativa,.badge,figcaption,small,[class*="fecha"],.to-top,.toast--visible';
/** Un link o botón que envuelve una tarjeta entera no cuenta como "botón chico" que Albus deba esquivar. */
export const AREA_ENVOLTORIO = 40000;

export const CLAVE_DESCANSA = 'albus-descansa';
export const EVENTO_DESCANSA = 'albus:descansa';

export function descansa(): boolean {
  try {
    return localStorage.getItem(CLAVE_DESCANSA) === '1';
  } catch {
    return false;
  }
}

export function ponerADescansar(si: boolean): void {
  try {
    if (si) localStorage.setItem(CLAVE_DESCANSA, '1');
    else localStorage.removeItem(CLAVE_DESCANSA);
  } catch {
    /* sin almacenamiento: queda como está */
  }
  window.dispatchEvent(new Event(EVENTO_DESCANSA));
}
