// Fecha real de cambio de cada página para el sitemap (`lastmod`) y lo que se avisa a IndexNow (SEO-02, 10/12/2026).
// Antes las 863 URLs decían "cambió hoy" en cada build, y Google ignora un `lastmod` que siempre dice hoy. Ahora cada
// build guarda una huella del contenido de cada página del sitemap (título, descripción y el <main>, sin scripts ni
// estilos) en /seo/lastmod.json y la compara con la del sitio publicado: solo cambia la fecha de lo que cambió de verdad.
// Cambiar el código (otro nombre de archivo de JS) o el menú no mueve la fecha; cambiar lo que se lee en la página, sí.

export const LASTMOD_PATH = '/seo/lastmod.json';

export interface PaginaLastmod {
  /** Huella del contenido. */
  h: string;
  /** Fecha (AAAA-MM-DD) del build en que cambió por última vez. */
  d: string;
}

export interface ManifiestoLastmod {
  generado: string;
  /** No se pudo leer el manifiesto publicado: las fechas son las de hoy y no se sabe qué cambió (IndexNow no avisa). */
  sinAnterior?: true;
  paginas: Record<string, PaginaLastmod>;
  /** Páginas nuevas o cambiadas en este build. */
  cambios: string[];
  /** Páginas que salieron del sitemap en este build (borradas o sin indexar). */
  salieron: string[];
}

const fnv1a = (texto: string, semilla: number): string => {
  let h = semilla >>> 0;
  for (let i = 0; i < texto.length; i++) {
    h ^= texto.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
};

/** Huella de lo que se lee en la página: título, descripción y <main>, sin scripts, estilos ni espacios de más. */
export function huellaDePagina(html: string): string {
  const titulo = /<title>([\s\S]*?)<\/title>/i.exec(html)?.[1] ?? '';
  const descripcion = /<meta\s+name="description"\s+content="([^"]*)"/i.exec(html)?.[1] ?? '';
  const main = /<main[\s\S]*<\/main>/i.exec(html)?.[0] ?? html;
  const texto = `${titulo}\n${descripcion}\n${main}`
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    // El .ics de "Agregar al calendario" lleva la hora del build (DTSTAMP, la pide la norma): no es un cambio de la página.
    .replace(/DTSTAMP(?::|%3A)\d{8}T\d{6}Z/gi, '')
    .replace(/>\s+</g, '><')
    .replace(/\s+/g, ' ')
    .trim();
  return fnv1a(texto, 0x811c9dc5) + fnv1a(texto, 0x5bd1e995);
}

const esManifiesto = (m: unknown): m is ManifiestoLastmod =>
  typeof m === 'object' && m !== null && typeof (m as ManifiestoLastmod).paginas === 'object' && (m as ManifiestoLastmod).paginas !== null && Object.keys((m as ManifiestoLastmod).paginas).length > 0;

/**
 * Compara las huellas de este build con el manifiesto publicado. Lo igual conserva su fecha; lo nuevo o cambiado lleva la
 * de hoy y va a `cambios`; lo que ya no está va a `salieron`. Sin manifiesto anterior válido, todo lleva la fecha de hoy
 * y no se sabe qué cambió.
 */
export function calcularLastmod(paginas: ReadonlyArray<{ ruta: string; huella: string }>, anterior: unknown, hoy: string): ManifiestoLastmod {
  const previo = esManifiesto(anterior) ? anterior.paginas : null;
  const actuales: Record<string, PaginaLastmod> = {};
  const cambios: string[] = [];
  for (const { ruta, huella } of paginas) {
    const antes = previo?.[ruta];
    if (antes && antes.h === huella && typeof antes.d === 'string') {
      actuales[ruta] = { h: huella, d: antes.d };
    } else {
      actuales[ruta] = { h: huella, d: hoy };
      if (previo) cambios.push(ruta);
    }
  }
  const salieron = previo ? Object.keys(previo).filter((ruta) => !(ruta in actuales)) : [];
  return { generado: hoy, ...(previo ? {} : { sinAnterior: true as const }), paginas: actuales, cambios, salieron };
}
