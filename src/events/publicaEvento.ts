/**
 * "Publicá tu evento gratis" (dueño, 17/12/2026): formulario para que salas, artistas y organizadores de la Ciudad de
 * Buenos Aires (solo CABA) nos manden sus planes. Va al Worker infra/fichas (/api/evento), que lo reenvía por mail a
 * chehagamos@gmail.com. Nada se publica solo: la tarea diaria de propuestas de difusión (docs/PROPUESTAS_DIFUSION.md)
 * lo confirma en una fuente pública antes de sumarlo a la agenda.
 */
export const PUBLICA_EVENTO_PATH = '/publica-tu-evento';
export const EVENTO_API = '/api/evento';

/** Se prende cuando el dueño despliega el Worker (infra/fichas/README.md). Con el Worker caído igual muestra un error amable. */
export const FORMULARIO_EVENTO_ACTIVO = true;

export const PERMISO_EVENTO =
  'Soy quien organiza este evento o tengo permiso para difundirlo, y autorizo a Che, hagamos a publicar estos datos (y la imagen, si la mando) en la agenda del sitio. El evento es en la Ciudad de Buenos Aires.';

/** Mensaje para cada código de error del Worker (infra/fichas/evento.mjs). */
export const ERRORES_EVENTO: Readonly<Record<string, string>> = {
  nombre: 'Escribí el nombre del evento.',
  cuando: 'Contanos el día y la hora de inicio (por ejemplo, sábado 20/12 a las 21 h).',
  lugar: 'Escribí el nombre de la sala o el lugar.',
  direccion: 'Escribí la dirección completa (calle y altura).',
  barrio: 'Escribí el barrio.',
  caba: 'Por ahora publicamos solo eventos de la Ciudad de Buenos Aires. Marcá la casilla si lo es.',
  link: 'Pegá un link público que muestre el evento: la web, la boletería o el Instagram del lugar o de quien organiza.',
  quien: 'Escribí tu nombre.',
  email: 'Revisá el mail: tiene que ser una dirección completa, como hola@tusala.com.ar.',
  permiso: 'Marcá la casilla del permiso para que podamos publicarlo.',
  foto: 'La imagen no se pudo leer o es muy pesada. Probá con otra en JPG o PNG, o mandalo sin imagen.',
};
export const ERROR_GENERICO_EVENTO = 'No se pudo enviar. Probá de nuevo en un rato.';

/** Formato válido de mail (el Worker vuelve a validarlo). */
export const pareceEmailEvento = (s: string) => /^[^\s@<>()[\]\\,;:"]{1,64}@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i.test(s.trim());

/** Link http(s) con dominio, sin espacios ni usuario (el Worker vuelve a validarlo). */
export function pareceLinkPublico(s: string): boolean {
  const v = s.trim();
  if (!v || /\s/.test(v)) return false;
  try {
    const u = new URL(/^https?:\/\//i.test(v) ? v : `https://${v}`);
    return (u.protocol === 'https:' || u.protocol === 'http:') && u.hostname.includes('.') && !u.username && !u.password;
  } catch {
    return false;
  }
}
