// Interés en redes por actividad (dueño, 18/12/2026: "el más esperado: interacciones en redes sociales").
// Lo escribe cada noche `scripts/redes-pistas.mjs`: lee los últimos posts públicos de las cuentas de planes de Buenos
// Aires (Meta Business Discovery, gratis) con sus me gusta y comentarios, y guarda los que nombran una actividad de la
// agenda. Es una señal de interés, nunca una fuente: el plan ya está verificado en su web oficial.
// No se guardan textos ni fotos de terceros: solo el código del post, la cuenta, el día, las interacciones y los ids.

export interface PostInteres {
  handle: string;
  /** Día del post (YYYY-MM-DD, hora de Buenos Aires). */
  fecha: string;
  /** Me gusta + comentarios al momento de leerlo. */
  interacciones: number;
  /** Actividades de la agenda que nombra. */
  ids: string[];
}

export interface InteresArchivo {
  actualizado: string;
  ventanaDias: number;
  /** Por código del post. */
  posts: Record<string, PostInteres>;
}

export interface InteresEvento {
  interacciones: number;
  posts: number;
  cuentas: number;
}

export const VENTANA_INTERES = 14;

const norm = (s: string) =>
  ` ${s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9ñ]+/g, ' ')
    .trim()} `;

// Palabras que solas no identifican nada: un título hecho solo de esto no alcanza.
const GENERICAS = new Set(
  'de del la las el los y en a con por para un una al feria visita guiada guiadas recorrido taller show concierto festival fiesta milonga noche dia muestra expo exposicion encuentro ciclo jornada tango jazz rock cine teatro gratis buenos aires ciudad navidad verano'.split(' '),
);

/**
 * ¿El texto nombra esta actividad? Título largo y específico (3 palabras o más, alguna que no sea genérica, 14 letras o
 * más) alcanza solo; uno corto necesita también la sala. Todo como palabras enteras, sin tildes ni mayúsculas.
 */
export function nombraActividad(texto: string, e: { title: string; venue: string }): boolean {
  const t = norm(texto);
  // "Obra X - Temporada 2026" → "Obra X": los posts nombran la obra, no el subtítulo.
  const corto = e.title.replace(/\s*[-–—|:(].*$/, '').trim();
  const titulo = norm(corto.length >= 6 ? corto : e.title);
  const palabras = titulo.trim().split(' ').filter(Boolean);
  if (palabras.length === 0 || palabras.every((p) => GENERICAS.has(p))) return false;
  if (!t.includes(titulo)) return false;
  const largo = titulo.trim().length;
  if (palabras.length >= 3 && largo >= 14) return true;
  const sala = norm(e.venue);
  return largo >= 5 && sala.trim().length >= 5 && t.includes(sala);
}

/** Suma por actividad los posts de la ventana (hasta `hoy`, `ventanaDias` para atrás). */
export function interesPorEvento(archivo: InteresArchivo | null | undefined, hoy: string): Map<string, InteresEvento> {
  const out = new Map<string, { interacciones: number; posts: number; cuentas: Set<string> }>();
  if (!archivo?.posts) return new Map();
  const desde = new Date(`${hoy}T12:00:00Z`);
  desde.setUTCDate(desde.getUTCDate() - (archivo.ventanaDias || VENTANA_INTERES));
  const piso = desde.toISOString().slice(0, 10);
  for (const p of Object.values(archivo.posts)) {
    if (!p || p.fecha < piso || p.fecha > hoy || !Array.isArray(p.ids)) continue;
    const n = Math.max(0, Math.round(Number(p.interacciones) || 0));
    for (const id of p.ids) {
      const v = out.get(id) ?? { interacciones: 0, posts: 0, cuentas: new Set<string>() };
      v.interacciones += n;
      v.posts += 1;
      v.cuentas.add(p.handle);
      out.set(id, v);
    }
  }
  return new Map([...out].map(([id, v]) => [id, { interacciones: v.interacciones, posts: v.posts, cuentas: v.cuentas.size }]));
}

/**
 * Une lo leído esta noche con el archivo anterior: un post que se volvió a leer actualiza sus interacciones; los que
 * salieron de la ventana se borran. `leidos` trae posts con su texto (que no se guarda).
 */
export function actualizarInteres(
  previo: InteresArchivo | null,
  leidos: readonly { code: string; handle: string; fecha: string; texto: string; interacciones: number | null }[],
  eventos: readonly { id: string; title: string; venue: string }[],
  hoy: string,
): InteresArchivo {
  const posts: Record<string, PostInteres> = { ...(previo?.posts ?? {}) };
  for (const p of leidos) {
    if (!p.code || !p.fecha || p.interacciones === null) continue;
    const ids = eventos.filter((e) => nombraActividad(p.texto, e)).map((e) => e.id);
    if (ids.length === 0 || ids.length > 3) {
      // Un post que nombra muchas actividades es una lista: no dice cuál espera la gente.
      delete posts[p.code];
      continue;
    }
    posts[p.code] = { handle: p.handle, fecha: p.fecha, interacciones: Math.max(0, Math.round(p.interacciones)), ids };
  }
  const desde = new Date(`${hoy}T12:00:00Z`);
  desde.setUTCDate(desde.getUTCDate() - VENTANA_INTERES);
  const piso = desde.toISOString().slice(0, 10);
  const vigentes = Object.entries(posts)
    .filter(([, p]) => p.fecha >= piso)
    .sort(([a], [b]) => a.localeCompare(b));
  return { actualizado: hoy, ventanaDias: VENTANA_INTERES, posts: Object.fromEntries(vigentes) };
}
