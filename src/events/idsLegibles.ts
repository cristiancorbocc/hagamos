// Direcciones legibles para las actividades nuevas (SA-06, 22/12/2026): /agenda/tba-concierto-de-navidad-en-la-floralis-16g6w8m
// en vez de /agenda/tba-16g6w8m. Lo que ya estaba guardado conserva su dirección, para no perder lo ganado en Google.
// Los lectores siguen armando "<fuente>-<código>"; esto corre después (scripts/import-events.ts). La fuente queda
// adelante (de ahí sale qué actividades son de cada una) y el código al final (así se reconoce la misma actividad).
import { titleKey, type AgendaEvent } from './importer.ts';

const MAX_TITULO = 60;
/** "<fuente>-<código>", como lo arman los lectores: el código es el último tramo. */
const PARTES = /^([a-z0-9-]+)-([a-z0-9]{1,8})$/;

/** Las palabras del título que entran en la dirección, sin cortar ninguna. */
export function tituloEnRuta(titulo: string): string {
  let ruta = '';
  for (const palabra of titleKey(titulo).split(' ').filter(Boolean)) {
    if (ruta.length + palabra.length + 1 > MAX_TITULO) break;
    ruta += (ruta ? '-' : '') + palabra;
  }
  return ruta;
}

/** Los `leidos` con la dirección que ya tenían en `guardados` o, si son nuevos, una con el título. */
export function conIdsLegibles(leidos: readonly AgendaEvent[], guardados: readonly Pick<AgendaEvent, 'id'>[]): AgendaEvent[] {
  const ids = new Set(guardados.map((e) => e.id));
  return leidos.map((e) => {
    const m = PARTES.exec(e.id);
    if (!m || ids.has(e.id) || e.id.startsWith('cur-')) return e;
    const [, fuente, codigo] = m as unknown as [string, string, string];
    // El título pudo cambiar una coma desde ayer: manda el código, no el título.
    const previo = guardados.find((g) => g.id.startsWith(`${fuente}-`) && g.id.endsWith(`-${codigo}`));
    if (previo) return { ...e, id: previo.id };
    const titulo = tituloEnRuta(e.title);
    return titulo ? { ...e, id: `${fuente}-${titulo}-${codigo}` } : e;
  });
}
