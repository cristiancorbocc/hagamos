// Resumen de fuentes del robot de la agenda: lo que decide el último paso de agenda-diaria.yml (scripts/resumen-fuentes.mjs).
// Recibe lo que dejó el importador por fuente (importer-report.json) y el catálogo de los curadores
// (content/fuentes-curaduria.json) y devuelve qué línea sale para cada una y si la corrida queda en rojo.
//
// Por qué no alcanza con "algo no se leyó = rojo" (09 y 10/12/2026): Palacio Libertad y el Complejo Teatral le respondieron
// 403 al robot desde GitHub. Las dos corridas importaron, pasaron pruebas y build, publicaron y subieron el sitio; lo único
// rojo era este paso. La alarma de robots (scripts/lib/alarma.mjs) abre UN aviso por robot caído y lo actualiza sin mandar
// otro mail, así que una corrida roja de todos los días tapa cualquier falla nueva del mismo robot (un build roto, un push
// que no sale). Para que el rojo siga sirviendo para lo nuevo, lo que ya se conoce y está anotado pasa a aviso amarillo.
//
// Regla:
// - Una fuente que RECHAZA al robot (401, 403, 429 o robots.txt que no la deja leer: no está caída, no lo deja pasar) y ya figura en el catálogo con
//   `importador` = su id y `estado: "bloquea"` sale como `::warning::` y no pone la corrida en rojo.
// - Todo lo demás que no se pudo leer (404, 5xx, tiempo agotado, formato roto) y toda fuente que rechaza sin estar anotada
//   sigue en rojo: la primera vez es la alarma; después se anota (docs/PROTOCOLO_CURADURIA.md) y deja de repetirse.
// - Si una fuente anotada como "bloquea" vuelve a leerse, avisa para pasarla a "ok".
// Que no se lea no queda escondido: el parte del orquestador cuenta los días sin leer cada fuente y se pone amarillo desde
// 1 día y rojo desde 3 (evaluarFuentesAgenda en scripts/lib/orquestador.mjs).

/**
 * Cómo contesta una fuente que rechaza al robot. Es el texto que arma `fetchHtml` en scripts/import-events.ts: "respondió 403"
 * a secas o, desde el plan B (navegador propio primero, 19/12/2026), "respondió 403 y el navegador propio …" / "… y esa fuente
 * ya se leyó hoy por Firecrawl". Sigue siendo un rechazo: el 19/12 Palacio Libertad, anotada como "bloquea", puso la corrida
 * en rojo solo porque el texto traía esa cola.
 * Un robots.txt que prohíbe la ruta también es un rechazo; uno que no contestó ("robots.txt no se pudo leer") no lo es.
 */
export const RECHAZO_AL_ROBOT = /^(?:respondió (?:401|403|429)(?:$| y )|robots\.txt no deja leerla$)/;

/** Una sola línea: un salto dentro del mensaje cortaría el comando `::error::` de GitHub Actions. */
const unaLinea = (texto) => String(texto ?? '').replace(/\s+/g, ' ').trim();

/**
 * @param {Array<{ id: string, name: string, ok: boolean, stale?: boolean, error?: string }>} fuentes `sources` de importer-report.json.
 * @param {Array<{ id: string, estado?: string, importador?: string }>} catalogo `fuentes` de content/fuentes-curaduria.json.
 * @returns {{ lineas: string[], rojo: boolean }} Las líneas para el log de Actions y si la corrida tiene que fallar.
 */
export function resumirFuentes(fuentes, catalogo = []) {
  const anotadas = Array.isArray(catalogo) ? catalogo : [];
  const lineas = [];
  let rojo = false;
  for (const fuente of Array.isArray(fuentes) ? fuentes : []) {
    const anotada = anotadas.find((c) => c.importador === fuente.id);
    const bloquea = anotada?.estado === 'bloquea';
    if (!fuente.ok) {
      const error = unaLinea(fuente.error) || 'sin detalle';
      if (RECHAZO_AL_ROBOT.test(error) && bloquea) {
        lineas.push(
          `::warning::${fuente.name}: ${error}. Ya figura como "bloquea" en content/fuentes-curaduria.json (${anotada.id}): el robot no la lee y sus planes nuevos los trae el curador. No deja la corrida en rojo.`,
        );
      } else if (RECHAZO_AL_ROBOT.test(error)) {
        rojo = true;
        lineas.push(
          `::error::${fuente.name}: ${error}. La fuente rechaza al robot: anotala con estado "bloquea" y "importador": "${fuente.id}" en content/fuentes-curaduria.json (docs/PROTOCOLO_CURADURIA.md) y deja de marcar rojo.`,
        );
      } else {
        rojo = true;
        lineas.push(`::error::${fuente.name}: ${error}`);
      }
      continue;
    }
    if (fuente.stale) lineas.push(`::notice::${fuente.name} no publicó la semana actual; no se sumaron actividades nuevas de esa fuente.`);
    if (bloquea) lineas.push(`::notice::${fuente.name} volvió a leerse: pasá "${anotada.id}" a estado "ok" en content/fuentes-curaduria.json.`);
  }
  return { lineas, rojo };
}
