/**
 * Publicidad directa, fase 1 (dueño, 17/12/2026). Todo arranca APAGADO: con `ANUNCIOS` vacío no se ve nada y el sitio
 * queda exactamente como antes (un espacio sin vender no deja hueco).
 *
 * Reglas que controla `anuncios.test.ts`:
 * - Como mucho 3 espacios por página (guías incluidas) y nunca antes del contenido.
 * - Siempre con etiqueta ("Publicidad" o "Patrocinado") y link https con `rel="sponsored"`.
 * - Video: nunca más de 15 segundos (dueño: "no tiene que bajar el rendimiento del sitio web, hasta 15"), sin sonido,
 *   con póster, y solo se baja cuando está en pantalla. Pesos máximos por formato en `PESO_MAXIMO_KB`.
 * - Fotos reales (nunca IA), servidas desde el sitio (`/publicidad/…`), sin scripts ni píxeles de terceros.
 *
 * Los precios NO van acá (el repo es público): viven en el archivo privado que lee `scripts/publicidad/reporte.mjs`.
 */

/** Formatos estándar (los mismos de /publicidad y del media kit). */
export type FormatoAnuncio = 'tarjeta' | 'banner' | 'video' | 'carrusel' | 'presentado';

/** Dónde puede ir un anuncio. Cada página usa como mucho 3 (ver `ESPACIOS_POR_PAGINA`). */
export type EspacioAnuncio =
  | 'home-medio' // home: a mitad de página, después de los primeros bloques de planes
  | 'listado-tarjeta' // listados: después del 3.er resultado
  | 'listado-banner' // listados: después del resultado 12
  | 'listado-final' // listados: al final de la lista
  | 'ficha-banner' // fichas: debajo de los datos
  | 'ficha-final' // fichas: al final
  | 'guia-arriba' // guías: "Presentada por", debajo del título
  | 'guia-medio' // guías: a mitad de la nota
  | 'guia-cierre' // guías: al cierre
  | 'juegos'; // /juegos: la tarjeta de patrocinio que ya existe

/** Secciones donde un anuncio puede salir (un anuncio elige las suyas; vacío = todas las de su espacio). */
export type SeccionAnuncio = 'home' | 'agenda' | 'lugares' | 'gastronomia' | 'escapadas' | 'ideas' | 'blog' | 'juegos';

/** Qué espacios tiene cada tipo de página. Nunca más de 3: lo controla el test. */
export const ESPACIOS_POR_PAGINA = {
  home: ['home-medio'],
  listado: ['listado-tarjeta', 'listado-banner', 'listado-final'],
  ficha: ['ficha-banner', 'ficha-final'],
  guia: ['guia-arriba', 'guia-medio', 'guia-cierre'],
  juegos: ['juegos'],
} as const satisfies Record<string, readonly EspacioAnuncio[]>;

export const MAXIMO_POR_PAGINA = 3;
/** Video: tope del dueño (17/12/2026). */
export const VIDEO_SEGUNDOS_MAXIMO = 15;
/** Pesos máximos de lo que se sirve (después de comprimir nosotros). */
export const PESO_MAXIMO_KB = { imagen: 150, banner_ancho: 200, carrusel_foto: 300, video: 2500, poster: 120 } as const;

export interface ImagenAnuncio {
  /** Ruta propia del sitio, siempre bajo /publicidad/ (nunca un dominio de terceros). */
  src: string;
  ancho: number;
  alto: number;
  alt: string;
}

export interface Anuncio {
  /** Identificador estable: va en la medición (item_id) y en el reporte. Ej.: "boardbuster-2027-01". */
  id: string;
  anunciante: string;
  formato: FormatoAnuncio;
  espacios: readonly EspacioAnuncio[];
  /** Vacío = en todas las secciones que tengan ese espacio. */
  secciones?: readonly SeccionAnuncio[];
  /** Primer y último día en Buenos Aires (AAAA-MM-DD), ambos incluidos. */
  desde: string;
  hasta: string;
  etiqueta?: 'Publicidad' | 'Patrocinado';
  titulo: string;
  texto?: string;
  cta?: string;
  /** Link del anunciante (https). Las UTM se suman solas. */
  url: string;
  imagen?: ImagenAnuncio;
  /** Banner: versión ancha para compu (970×250). */
  imagenAncha?: ImagenAnuncio;
  video?: { src: string; poster: ImagenAnuncio; segundos: number; ancho: number; alto: number };
  carrusel?: readonly ImagenAnuncio[];
  logo?: ImagenAnuncio;
}

/** Los anuncios vendidos. Vacío = apagado (decisión del dueño: un espacio sin vender no se ve). */
export const ANUNCIOS: readonly Anuncio[] = [];

const FECHA = /^\d{4}-\d{2}-\d{2}$/;

/** Día de hoy en Buenos Aires: el del armado (igual en el HTML y al hidratar); en tests y scripts, el reloj. */
export function fechaAnuncios(): string {
  if (typeof __FECHA_ARMADO__ === 'string' && FECHA.test(__FECHA_ARMADO__)) return __FECHA_ARMADO__;
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Argentina/Buenos_Aires' }).format(new Date());
}

export const anuncioVigente = (a: Anuncio, fecha: string): boolean => a.desde <= fecha && fecha <= a.hasta;

/** Número de día estable para rotar parejo entre anunciantes de un mismo espacio. */
function diaNumero(fecha: string): number {
  return Math.floor(Date.UTC(+fecha.slice(0, 4), +fecha.slice(5, 7) - 1, +fecha.slice(8, 10)) / 86_400_000);
}

/**
 * El anuncio de un espacio en una sección y un día, o null (y entonces no se dibuja nada). Si hay varios, rota uno por
 * día (exclusivo = uno solo cargado). `salt` cambia el turno entre espacios para que un anunciante no ocupe dos lugares
 * de la misma pantalla el mismo día.
 */
export function anuncioPara(
  espacio: EspacioAnuncio,
  seccion: SeccionAnuncio,
  fecha: string = fechaAnuncios(),
  lista: readonly Anuncio[] = ANUNCIOS,
): Anuncio | null {
  const candidatos = lista.filter(
    (a) => a.espacios.includes(espacio) && (!a.secciones?.length || a.secciones.includes(seccion)) && anuncioVigente(a, fecha) && problemasAnuncio(a).length === 0,
  );
  if (candidatos.length === 0) return null;
  const salt = [...espacio].reduce((n, c) => n + c.charCodeAt(0), 0);
  return candidatos[(diaNumero(fecha) + salt) % candidatos.length] ?? null;
}

const rutaPropia = (src: string) => /^\/publicidad\/[a-z0-9][a-z0-9/_.-]*\.(webp|jpg|jpeg|png|avif|svg|mp4)$/i.test(src);

/** Lo que frena un anuncio (si hay algo, no sale y el test lo marca). */
export function problemasAnuncio(a: Anuncio): string[] {
  const p: string[] = [];
  if (!/^[a-z0-9-]+$/.test(a.id)) p.push('id con minúsculas, números y guiones');
  if (!FECHA.test(a.desde) || !FECHA.test(a.hasta) || a.desde > a.hasta) p.push('fechas desde/hasta AAAA-MM-DD');
  if (!a.espacios.length) p.push('sin espacio');
  if (!a.titulo.trim() || a.titulo.length > 50) p.push('título de 1 a 50 caracteres');
  if (a.texto && a.texto.length > 110) p.push('texto de hasta 110 caracteres');
  if (a.cta && a.cta.length > 18) p.push('botón de hasta 18 caracteres');
  try {
    if (new URL(a.url).protocol !== 'https:') p.push('link https');
  } catch {
    p.push('link inválido');
  }
  const imagenes = [a.imagen, a.imagenAncha, a.logo, a.video?.poster, ...(a.carrusel ?? [])].filter(Boolean) as ImagenAnuncio[];
  for (const i of imagenes) {
    if (!rutaPropia(i.src)) p.push(`imagen fuera de /publicidad/: ${i.src}`);
    if (!i.alt.trim()) p.push(`imagen sin texto alternativo: ${i.src}`);
    if (!(i.ancho > 0 && i.alto > 0)) p.push(`imagen sin medidas: ${i.src}`);
  }
  if (a.formato === 'video') {
    if (!a.video) p.push('video sin archivo');
    else {
      if (!rutaPropia(a.video.src) || !a.video.src.endsWith('.mp4')) p.push('video MP4 propio en /publicidad/');
      if (!(a.video.segundos > 0 && a.video.segundos <= VIDEO_SEGUNDOS_MAXIMO)) p.push(`video de hasta ${VIDEO_SEGUNDOS_MAXIMO} segundos`);
    }
  }
  if ((a.formato === 'tarjeta' || a.formato === 'banner') && !a.imagen) p.push('falta la imagen');
  if (a.formato === 'carrusel' && !((a.carrusel?.length ?? 0) >= 3 && (a.carrusel?.length ?? 0) <= 5)) p.push('carrusel de 3 a 5 fotos');
  if (a.formato === 'presentado' && !a.logo) p.push('falta el logo');
  return p;
}

/** UTM para que el anunciante vea en su Analytics lo que le mandamos (medium "display": canal Display en GA4). */
export function urlAnuncio(a: Anuncio, espacio: EspacioAnuncio): string {
  const u = new URL(a.url);
  const utm: Record<string, string> = { utm_source: 'chehagamos', utm_medium: 'display', utm_campaign: a.id, utm_content: espacio };
  for (const [k, v] of Object.entries(utm)) if (!u.searchParams.has(k)) u.searchParams.set(k, v);
  return u.toString();
}
