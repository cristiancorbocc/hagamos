// El nivel del pasaporte: sale solo de cuántos sellos hay, sin puntos aparte (dueño: «sellos en vez de puntos»).
export const NIVELES = [
  { sellos: 0, nombre: 'Sin estrenar' },
  { sellos: 1, nombre: 'Primeros pasos' },
  { sellos: 3, nombre: 'Con calle' },
  { sellos: 6, nombre: 'Con barrio' },
  { sellos: 10, nombre: 'Con cancha' },
  { sellos: 20, nombre: 'Con chapa' },
  { sellos: 30, nombre: 'Leyenda porteña' },
] as const;

export const nivel = (sellos: number) => NIVELES.filter((n) => sellos >= n.sellos).at(-1)!;
export const nivelSiguiente = (sellos: number) => NIVELES.find((n) => n.sellos > sellos) ?? null;

/** «te queda 1 lugar», «te quedan 7 lugares». */
export const teQuedan = (n: number) => (n === 1 ? 'Te queda 1 lugar' : `Te quedan ${n} lugares`);

/** Qué se le dice al sellar: siempre cuánto falta para la licencia (dueño, 28/12/2026). */
export function festejo(hechos: number, total: number, barrio: string): string {
  const faltan = total - hechos;
  if (!faltan) return 'Completaste todos los lugares.';
  if (faltan === 1) return `Te queda 1 lugar para completar la Licencia ${barrio}. ¡Uno solo!`;
  return `${teQuedan(faltan)} para completar la Licencia ${barrio}.${hechos * 2 === total ? ' ¡Vas por la mitad!' : ''}`;
}
