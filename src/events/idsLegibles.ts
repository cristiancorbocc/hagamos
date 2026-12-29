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

/**
 * Los `leidos` con la dirección que ya tenían en `guardados` o, si son nuevos, una con el título. Un plan que faltó unos
 * días y vuelve (la cartelera semanal de Turismo BA) recupera la última dirección que tuvo (`retiradas`, de la más vieja
 * a la más nueva): antes salía con otra y la que Google conocía iba a "Este finde" (29/12/2026).
 */
export function conIdsLegibles(leidos: readonly AgendaEvent[], guardados: readonly Pick<AgendaEvent, 'id'>[], retiradas: readonly unknown[] = []): AgendaEvent[] {
  const ids = new Set(guardados.map((e) => e.id));
  const ultimas = retiradas.filter((id): id is string => typeof id === 'string').reverse();
  return leidos.map((e) => {
    const m = PARTES.exec(e.id);
    if (!m || ids.has(e.id) || e.id.startsWith('cur-')) return e;
    const [, fuente, codigo] = m as unknown as [string, string, string];
    // El título pudo cambiar una coma desde ayer: manda el código, no el título.
    const previo = guardados.find((g) => g.id.startsWith(`${fuente}-`) && g.id.endsWith(`-${codigo}`));
    if (previo) return { ...e, id: previo.id };
    const anterior = ultimas.find((id) => id === e.id || (id.startsWith(`${fuente}-`) && id.endsWith(`-${codigo}`)));
    if (anterior) return { ...e, id: anterior };
    const titulo = tituloEnRuta(e.title);
    return titulo ? { ...e, id: `${fuente}-${titulo}-${codigo}` } : e;
  });
}

/** Dirección vieja sin título, "<fuente>-<código>": el código que arman los lectores tiene 5 caracteres o más. */
const VIEJA = /^([a-z0-9-]+)-([a-z0-9]{5,8})$/;

/**
 * La dirección de hoy de un plan que cambió a una con título: `tba-1thf661` → `tba-la-boca-5-0-1thf661` (29/12/2026).
 * undefined si ese plan no tiene ficha hoy. Lo curado (`cur-`) no lleva código.
 */
export function direccionDeHoy(vieja: string, vivas: readonly string[]): string | undefined {
  const m = VIEJA.exec(vieja);
  if (!m || vieja.startsWith('cur-')) return undefined;
  return vivas.find((id) => id !== vieja && id.startsWith(`${m[1]}-`) && id.endsWith(`-${m[2]}`));
}
