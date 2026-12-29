/**
 * Anunciantes con reporte de rendimiento (dueño, 20/12/2026: "cada vez que tengamos un anunciante, un reporte bien
 * brandeado de cómo viene performando su publicidad"). Solo datos PÚBLICOS: el repo es público, así que acá no van
 * mails, contactos ni precios (viven en C:\Users\ACER\HAGAMOS_privado\publicidad\anunciantes.json; ver
 * scripts/anunciantes/anunciantes.example.json y docs/PUBLICIDAD_REPORTES.md).
 */

export interface ClicAnunciante {
  /** Evento de GA4 que cuenta el clic en su pieza. */
  evento: string;
  /** Si el evento se reparte por tipo de contenido (`content_type`), cuál es el de esta pieza. */
  contentType?: string;
}

export interface Anunciante {
  /** Identificador corto, en minúsculas: es el que se pasa al script (`reporte.mjs boardbuster`). */
  id: string;
  marca: string;
  rubro: string;
  /** Colores propios del anunciante (opcionales; si faltan, el reporte usa solo los de Che, hagamos). */
  colores?: { principal: string; texto?: string };
  /** Páginas donde aparece su pieza, como patrones: `/juegos` exacta o `/juegos/*` (todo lo que cuelga de ahí). */
  rutas: string[];
  /** Lugares donde está la pieza: el reporte da vistas y clics de cada uno. `id` = `label` del clic en GA4. */
  ubicaciones?: { id: string; nombre: string; rutas: string[]; desde?: string }[];
  /** Guías que escribimos para su rubro y la búsqueda que responden: el reporte trae cómo les va en Google
   * (Search Console). Dueño 20/12/2026: el patrocinio de rubro incluye una guía SEO/GEO. */
  guias?: { ruta: string; titulo: string; busqueda: string }[];
  /** Nombre humano de la pieza, para el texto del reporte. */
  pieza: string;
  clic: ClicAnunciante;
  /** Primer día de la campaña (AAAA-MM-DD, hora de Buenos Aires). */
  inicio: string;
  /** Último día de la campaña, si ya tiene fecha de fin (dispara el reporte final). */
  fin?: string;
  /** Cupón, solo si es público (se ve en el sitio). */
  cupon?: string;
  /** Link público de destino. */
  url?: string;
}

export const ANUNCIANTES: Anunciante[] = [
  {
    id: 'boardbuster',
    marca: 'Boardbuster',
    rubro: 'Alquiler y venta de juegos de mesa',
    rutas: ['/juegos', '/juegos/*', '/ideas/en-casa', '/ideas/en-casa/*', '/blog/alquiler-de-juegos-de-mesa-en-buenos-aires', '/agenda/este-finde'],
    // Dueño 20/12/2026: además de Juegos, en Planes caseros y en la guía de alquiler de juegos (SEO/GEO).
    ubicaciones: [
      { id: 'juegos', nombre: 'Juegos', rutas: ['/juegos', '/juegos/*'] },
      { id: 'en_casa', nombre: 'Planes caseros', rutas: ['/ideas/en-casa', '/ideas/en-casa/*'], desde: '2026-12-20' },
      { id: 'guia_alquiler', nombre: 'Guía de alquiler de juegos', rutas: ['/blog/alquiler-de-juegos-de-mesa-en-buenos-aires'], desde: '2026-12-20' },
      // Página con muchas más visitas que las del rubro: cuenta desde el día en que se sumó, nunca lo anterior.
      { id: 'este_finde', nombre: 'Este finde', rutas: ['/agenda/este-finde'], desde: '2026-12-29' },
    ],
    guias: [
      { ruta: '/blog/alquiler-de-juegos-de-mesa-en-buenos-aires', titulo: 'Alquiler de juegos de mesa en Buenos Aires: guía', busqueda: 'alquiler de juegos de mesa en buenos aires' },
    ],
    pieza: 'la tarjeta de patrocinio con el cupón',
    clic: { evento: 'affiliate_click', contentType: 'patrocinio' },
    inicio: '2026-12-16',
    cupon: 'CHEHAGAMOS',
    url: 'https://boardbusterar.com/catalogo/',
  },
];

export const anunciantePorId = (id: string): Anunciante | undefined => ANUNCIANTES.find((a) => a.id === id.toLowerCase());
