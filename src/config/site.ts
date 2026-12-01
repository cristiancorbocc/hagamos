// Configuración pública del sitio (SEO / GEO / AEO).

export const SITE_NAME = 'Che, hagamos';

/**
 * ID de medición de Google Analytics 4 (“G-XXXXXXXXXX”). Vacío = no se carga GA ni se muestra el aviso.
 * No es un secreto: va en el HTML público de cualquier sitio que usa GA.
 */
export const GA_MEASUREMENT_ID = 'G-Q683RLYTVP';

/** Contacto público del proyecto (comentarios, “Sumá tu evento”, prensa). */
export const CONTACT_EMAIL = 'chehagamos@gmail.com';
export const contactLink = (subject: string) => `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}`;

/** URL canónica. Cambiar cuando haya dominio propio aprobado. */
export const SITE_URL = 'https://hagamos.pages.dev';

/**
 * INTERRUPTOR DE INDEXACIÓN (decisión del CEO, 2026-11-10): `false` hasta aprobar el nombre
 * (búsqueda INPI). Con `false`: noindex en todas las páginas y robots.txt bloquea todo.
 * Con `true`: Google, Bing y los buscadores con IA pueden indexar y citar el sitio.
 */
export const INDEXING_ENABLED = false;

export const SITE_DESCRIPTION =
  'Planes en Buenos Aires en pareja, con amigos, en grupo o en familia: decí con quién salís y recibí tres ideas al toque, más la agenda de la ciudad. Sin cuenta.';
