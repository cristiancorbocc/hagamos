/**
 * "Publicá tu evento gratis" (dueño, 17/12/2026): formulario para que salas, artistas y organizadores de la Ciudad de
 * Buenos Aires (solo CABA) nos manden sus planes. Va al Worker infra/fichas (/api/evento), que lo reenvía por mail a
 * chehagamos@gmail.com. Nada se publica solo: la tarea diaria de propuestas de difusión (docs/PROPUESTAS_DIFUSION.md)
 * lo confirma en una fuente pública antes de sumarlo a la agenda.
 * Dueño, 17/12 (noche): diseño tope de gama ("estamos tomando la confianza de la persona"), descripción larga, mínimo
 * 3 fotos (por si el evento va a redes) y nada de eventos chicos o de poco movimiento.
 * Las listas y los mínimos tienen que ser los mismos que infra/fichas/evento.mjs (lo controla eventoWorker.test.ts).
 */
/** Subsección de la Agenda (dueño, 17/12/2026 noche: "tiene que ser una subsección dentro de la agenda"). */
export const PUBLICA_EVENTO_PATH = '/agenda/publica-tu-evento';
/** Dirección del primer día: sigue abriendo la misma página, sin indexar. */
export const PUBLICA_EVENTO_VIEJO = '/publica-tu-evento';
export const PUBLICA_EVENTO_TITULO = 'Publicá tu evento gratis';
export const PUBLICA_EVENTO_DESCRIPCION =
  '¿Tenés una sala, tocás o producís un evento en la Ciudad de Buenos Aires? Sumalo gratis a la agenda de Che, hagamos: lo revisa una persona, lo confirmamos en una fuente pública y los mejores salen también en redes.';
export const EVENTO_API = '/api/evento';

/** Se prende cuando el dueño despliega el Worker (infra/fichas/README.md). Con el Worker caído igual muestra un error amable. */
export const FORMULARIO_EVENTO_ACTIVO = true;

export const MIN_FOTOS_EVENTO = 3;
export const MAX_FOTOS_EVENTO = 6;
export const MIN_DESCRIPCION = 300;
export const MAX_DESCRIPCION = 2500;

export const TIPOS_EVENTO = ['Recital', 'Teatro', 'Stand-up', 'Fiesta', 'Festival', 'Feria', 'Muestra', 'Gastronomía', 'Deporte', 'Para chicos', 'Otro'] as const;
export const CONVOCATORIAS: Readonly<Record<string, string>> = {
  '100-300': 'Entre 100 y 300 personas',
  '300-1000': 'Entre 300 y 1.000 personas',
  'mas-1000': 'Más de 1.000 personas',
};
export const ENTRADAS: Readonly<Record<string, string>> = { gratis: 'Gratis', 'con-entrada': 'Con entrada' };
export const ROLES: Readonly<Record<string, string>> = {
  organizo: 'Organizo el evento',
  sala: 'Soy de la sala o el lugar',
  artista: 'Soy artista o del elenco',
  prensa: 'Hago prensa o difusión',
};

/** Los 48 barrios oficiales de la Ciudad de Buenos Aires. */
export const BARRIOS_CABA = [
  'Agronomía', 'Almagro', 'Balvanera', 'Barracas', 'Belgrano', 'Boedo', 'Caballito', 'Chacarita', 'Coghlan', 'Colegiales',
  'Constitución', 'Flores', 'Floresta', 'La Boca', 'La Paternal', 'Liniers', 'Mataderos', 'Monserrat', 'Monte Castro',
  'Nueva Pompeya', 'Núñez', 'Palermo', 'Parque Avellaneda', 'Parque Chacabuco', 'Parque Chas', 'Parque Patricios',
  'Puerto Madero', 'Recoleta', 'Retiro', 'Saavedra', 'San Cristóbal', 'San Nicolás', 'San Telmo', 'Vélez Sarsfield',
  'Versalles', 'Villa Crespo', 'Villa del Parque', 'Villa Devoto', 'Villa General Mitre', 'Villa Lugano', 'Villa Luro',
  'Villa Ortúzar', 'Villa Pueyrredón', 'Villa Real', 'Villa Riachuelo', 'Villa Santa Rita', 'Villa Soldati', 'Villa Urquiza',
] as const;

/** "Destacar mi evento" (dueño, 20/12/2026): opcional y pago. Sin montos acá: el precio y el link de pago llegan por mail. */
export const DESTACAR_VALORES = ['si', 'no'] as const;
/**
 * Llave de «Destacar mi evento» (dueño, 20/12/2026): queda construido pero APAGADO hasta que el sitio promedie
 * 100 visitas por día (docs/MONETIZAR_DESDE_100.md). Con false no se ve la opción ni se menciona que es pago.
 */
export const DESTACAR_EVENTO_ACTIVO = false;

export const DESTACAR_TITULO = 'Quiero destacarlo';
export const DESTACAR_INCLUYE = [
  'Arriba en la agenda del día y en la página del finde, con la marca «Destacado».',
  'En la portada, cuando corresponde.',
] as const;
export const DESTACAR_AVISO =
  'Es un servicio pago. Te mandamos el precio y el link de pago por mail. Solo se destaca después de verificar el evento y confirmar el pago. Publicarlo en la agenda sigue siendo gratis.';

export const PERMISO_EVENTO =
  'Organizo este evento o tengo permiso para difundirlo, y autorizo a Che, hagamos a publicar estos datos y estas fotos en el sitio y en sus redes sociales, con el crédito que indico. Las fotos son mías o tengo permiso de quien las sacó. El evento es en la Ciudad de Buenos Aires.';

/** Mensaje para cada código de error del Worker (infra/fichas/evento.mjs). */
export const ERRORES_EVENTO: Readonly<Record<string, string>> = {
  nombre: 'Escribí el nombre del evento.',
  tipo: 'Elegí qué tipo de evento es.',
  fecha: 'Elegí la fecha: de hoy en adelante.',
  hora: 'Elegí la hora de inicio.',
  lugar: 'Escribí el nombre de la sala o el lugar.',
  direccion: 'Escribí la dirección completa (calle y altura).',
  barrio: 'Elegí el barrio.',
  caba: 'Por ahora publicamos solo eventos de la Ciudad de Buenos Aires.',
  convocatoria: 'Contanos cuánta gente esperás.',
  entrada: 'Contanos si es gratis o con entrada.',
  link: 'Pegá un link público que muestre el evento: la web, la boletería o el Instagram del lugar o de quien organiza.',
  descripcion: `Contanos un poco más: la descripción necesita al menos ${MIN_DESCRIPCION} caracteres.`,
  fotos: `Subí entre ${MIN_FOTOS_EVENTO} y ${MAX_FOTOS_EVENTO} fotos del evento.`,
  foto: 'Una de las fotos no se pudo leer o es muy pesada. Probá con otra en JPG o PNG.',
  quien: 'Escribí tu nombre.',
  rol: 'Contanos qué relación tenés con el evento.',
  email: 'Revisá el mail: tiene que ser una dirección completa, como hola@tusala.com.ar.',
  permiso: 'Marcá la casilla del permiso para que podamos publicarlo.',
  destacar: 'No pudimos leer esa opción. Probá de nuevo.',
};
export const ERROR_GENERICO_EVENTO = 'No se pudo enviar. Probá de nuevo en un rato.';

/** Fecha AAAA-MM-DD de hoy en Buenos Aires (UTC-3, sin horario de verano). */
export const hoyBA = (ahora = new Date()) => new Date(ahora.getTime() - 3 * 3_600_000).toISOString().slice(0, 10);

/** Largo de la descripción como la cuenta el Worker (espacios juntos). */
export const largoDescripcion = (s: string) => s.trim().replace(/\s+/g, ' ').length;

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

/** "2026-12-20" → "sábado 20 de diciembre" (para la vista previa). */
export function fechaLarga(iso: string): string {
  const d = new Date(`${iso}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat('es-AR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(d);
}
