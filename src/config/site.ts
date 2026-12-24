// Configuración pública del sitio (SEO / GEO / AEO).

export const SITE_NAME = 'Che, hagamos';

/**
 * ID de medición de Google Analytics 4 (“G-XXXXXXXXXX”). Vacío = no se carga GA ni se muestra el aviso.
 * No es un secreto: va en el HTML público de cualquier sitio que usa GA.
 */
export const GA_MEASUREMENT_ID = 'G-Q683RLYTVP';
/** Píxel de Meta (dueño, 04/12/2026). Vacío = no se carga. Mismo interruptor que GA (ver src/analytics/meta.ts). */
export const META_PIXEL_ID = '4028152460655128';

/** Contacto público del proyecto (comentarios, “Sumá tu evento”, prensa). */
export const CONTACT_EMAIL = 'chehagamos@gmail.com';
export const contactLink = (subject: string) => `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}`;

/**
 * Publicidad (dueño, 17/12/2026): el único contacto es por mail. El asunto fijo es lo que busca el robot de mails
 * (`che-hagamos-contactos-comerciales`, diario 08:30) para avisarle al dueño. No cambiarlo sin cambiar
 * también esas tareas.
 */
export const PUBLICIDAD_ASUNTO = 'Publicidad en Che, hagamos';
export const PUBLICIDAD_CUERPO = [
  'Hola, quiero anunciar en Che, hagamos.',
  '',
  'Marca o lugar:',
  'Rubro:',
  'Web o Instagram:',
  'Qué me interesa (tarjeta destacada, banner, video, carrusel, guía, nota patrocinada o lo que recomienden):',
  'Fechas o duración:',
  'Nombre y teléfono (opcional):',
].join('\n');
export const publicidadLink = () =>
  `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(PUBLICIDAD_ASUNTO)}&body=${encodeURIComponent(PUBLICIDAD_CUERPO)}`;
/** Media kit en PDF (sin precios ni números de tráfico por ahora, dueño 17/12/2026). Lo arma scripts/publicidad/media-kit.mjs. */
export const MEDIA_KIT_PDF = '/publicidad/media-kit-che-hagamos.pdf';
/** Ficha técnica para anunciantes: qué mandar para cada espacio, imagen o video (17/12/2026). */
export const ESPECIFICACIONES_PDF = '/publicidad/especificaciones-che-hagamos.pdf';

/** Redes oficiales (las maneja el Social Media Manager). Van en el pie y en los datos estructurados (sameAs). */
export const SOCIAL_PROFILES = [
  { name: 'Instagram', handle: '@chehagamos.ba', url: 'https://www.instagram.com/chehagamos.ba/' },
  { name: 'TikTok', handle: '@chehagamos', url: 'https://www.tiktok.com/@chehagamos' },
  { name: 'YouTube', handle: '@CheHagamos', url: 'https://www.youtube.com/@CheHagamos' },
  { name: 'Facebook', handle: 'Che, Hagamos.', url: 'https://www.facebook.com/profile.php?id=61596995138508' },
  { name: 'Threads', handle: '@chehagamos', url: 'https://www.threads.com/@chehagamos' },
  { name: 'Pinterest', handle: 'chehagamos', url: 'https://www.pinterest.com/chehagamos/' },
] as const;

/** URL canónica: dominio propio desde el 01/12/2026 (antes hagamos.pages.dev, que ahora redirige acá). */
export const SITE_URL = 'https://www.chehagamos.com';

/**
 * INTERRUPTOR DE INDEXACIÓN. Prendido por decisión del dueño el 30/11/2026 (antes esperaba la búsqueda INPI del nombre).
 * Con `true`: Google, Bing y los buscadores con IA pueden indexar y citar el sitio.
 * Con `false`: noindex en todas las páginas y robots.txt bloquea todo.
 */
export const INDEXING_ENABLED = true;

/** Código de Google Search Console (método “etiqueta HTML”). Vacío = no se agrega la etiqueta. */
export const GOOGLE_SITE_VERIFICATION = '';

/** Código para reclamar el sitio en Pinterest (método “etiqueta HTML”, 07/12/2026). Público por diseño. Vacío = sin etiqueta. */
export const PINTEREST_DOMAIN_VERIFY = '10765329035d29538e2ff8e9f24927ad';

/** Clave de IndexNow (Bing, Yandex, Seznam…): avisa al instante cuando hay páginas nuevas. Es pública por diseño. */
export const INDEXNOW_KEY = '4d3730fa0c98384c24f9d7cd83683be8';

export const SITE_DESCRIPTION =
  'Planes en Buenos Aires en pareja, con amigos, en grupo o en familia: decí con quién salís y recibí tres ideas al toque, más la agenda de la ciudad. Sin cuenta.';
