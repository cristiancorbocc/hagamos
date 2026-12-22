// Lectura de robots.txt para los robots de la agenda que leen sitios privados solo para hechos (dueño, 12/12/2026).
// Antes de pedir una página, el importador mira el robots.txt del sitio: si no deja, no se pide. Sigue la norma
// RFC 9309: grupo del propio robot o, si no hay, el de `*`; gana la regla más larga y, a igual largo, Allow.

export const ROBOT_TOKEN = 'hagamos-bot';

interface Regla {
  permite: boolean;
  patron: string;
}

/** Grupos del robots.txt: agentes que nombra cada uno y sus reglas. */
function grupos(txt: string): Array<{ agentes: string[]; reglas: Regla[] }> {
  const out: Array<{ agentes: string[]; reglas: Regla[] }> = [];
  let actual: { agentes: string[]; reglas: Regla[] } | null = null;
  let leyendoAgentes = false;
  for (const linea of txt.split(/\r?\n/)) {
    const limpia = linea.replace(/#.*$/, '').trim();
    const m = /^([a-z-]+)\s*:\s*(.*)$/i.exec(limpia);
    if (!m) continue;
    const campo = m[1]!.toLowerCase();
    const valor = m[2]!.trim();
    if (campo === 'user-agent') {
      if (!actual || !leyendoAgentes) {
        actual = { agentes: [], reglas: [] };
        out.push(actual);
      }
      actual.agentes.push(valor.toLowerCase());
      leyendoAgentes = true;
    } else if ((campo === 'allow' || campo === 'disallow') && actual) {
      leyendoAgentes = false;
      if (campo === 'disallow' && valor === '') continue; // "Disallow:" vacío = todo permitido
      actual.reglas.push({ permite: campo === 'allow', patron: valor });
    } else {
      leyendoAgentes = false;
    }
  }
  return out;
}

/** Si un patrón de robots.txt (con * y $) cubre la ruta. */
function cubre(patron: string, ruta: string): boolean {
  const anclado = patron.endsWith('$');
  const cuerpo = (anclado ? patron.slice(0, -1) : patron).split('*').map((p) => p.replace(/[.+?^${}()|[\]\\]/g, '\\$&'));
  return new RegExp(`^${cuerpo.join('.*')}${anclado ? '$' : ''}`).test(ruta);
}

/**
 * ¿El robots.txt deja pedir esta ruta (con su query)? Sin grupo que aplique, se permite.
 * @param ruta camino desde la raíz del sitio, p. ej. `/obras/todas?x=1`.
 */
export function robotsPermite(txt: string, ruta: string, agente: string = ROBOT_TOKEN): boolean {
  const gs = grupos(txt);
  const propio = gs.filter((g) => g.agentes.some((a) => a !== '*' && agente.toLowerCase().includes(a)));
  const aplican = propio.length > 0 ? propio : gs.filter((g) => g.agentes.includes('*'));
  let mejor: Regla | null = null;
  for (const r of aplican.flatMap((g) => g.reglas)) {
    if (!cubre(r.patron, ruta)) continue;
    const largo = r.patron.length;
    if (!mejor || largo > mejor.patron.length || (largo === mejor.patron.length && r.permite)) mejor = r;
  }
  return mejor ? mejor.permite : true;
}

/** Espera antes del único reintento cuando el robots.txt no contesta. */
export const ESPERA_ROBOTS_MS = 10_000;

export type LecturaRobots = { txt: string } | { falla: string };

/**
 * Baja un robots.txt. Un 4xx = sin reglas (todo permitido). Un 5xx o sin respuesta = hoy no se lee nada del sitio
 * (RFC 9309), después de un reintento; y se informa como lo que es, no como una prohibición (22/12/2026: Bebop Club no
 * contestó a las 03:30 y el parte decía "robots.txt no deja leerla", con un robots.txt que permite todo).
 */
export async function leerRobots(
  pedir: () => Promise<{ ok: boolean; status: number; text(): Promise<string> }>,
  esperar: () => Promise<unknown>,
): Promise<LecturaRobots> {
  let falla = '';
  for (let intento = 0; intento < 2; intento++) {
    if (intento > 0) await esperar();
    try {
      const r = await pedir();
      if (r.ok) return { txt: await r.text() };
      if (r.status >= 400 && r.status < 500) return { txt: '' };
      falla = `respondió ${r.status}`;
    } catch (error) {
      falla = error instanceof Error ? error.message : String(error);
    }
  }
  return { falla };
}
