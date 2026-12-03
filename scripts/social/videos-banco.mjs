// Banco de videos filmados para redes (dueño, 03/12/2026: "usemos todos los bancos de fotos y videos").
// Fuente: Pixabay (licencia libre, sin atribución obligatoria; igual damos crédito). La clave vive solo en el secreto
// PIXABAY_API_KEY de GitHub: nunca en el repo ni en el chat. Pexels no da claves nuevas por ahora (03/12/2026).
// Uso: node scripts/social/videos-banco.mjs --prueba "buenos aires"   → prueba la clave y muestra qué encuentra
const API = 'https://pixabay.com/api/videos/';

/** Mínimo para un vertical 1080×1920 recortado de un horizontal: alto de 1080 o más. */
export const MIN_H = 1080;

/** URL de búsqueda (la clave va como parámetro; nunca se imprime). */
export function searchUrl(key, q, { perPage = 20, minWidth = 1920 } = {}) {
  const u = new URL(API);
  u.searchParams.set('key', key);
  u.searchParams.set('q', q);
  u.searchParams.set('per_page', String(Math.min(200, Math.max(3, perPage))));
  u.searchParams.set('min_width', String(minWidth));
  u.searchParams.set('safesearch', 'true');
  return u.toString();
}

/** De la respuesta de Pixabay a clips usables: el archivo más grande que alcance, con su crédito. */
export function clipsFrom(data) {
  return (data?.hits ?? [])
    .map((h) => {
      const v = ['large', 'medium'].map((k) => h.videos?.[k]).find((x) => x?.url && x.height >= MIN_H);
      return v ? { id: h.id, page: h.pageURL, tags: h.tags, seconds: h.duration, url: v.url, width: v.width, height: v.height, thumb: v.thumbnail, credit: `Video: ${h.user} / Pixabay` } : null;
    })
    .filter(Boolean);
}

if (process.argv[1]?.endsWith('videos-banco.mjs') && process.argv.includes('--prueba')) {
  const key = process.env.PIXABAY_API_KEY;
  if (!key) {
    console.log('PIXABAY_API_KEY: no está cargada');
    process.exit(1);
  }
  const arg = process.argv.at(-1) === '--prueba' ? 'buenos aires' : process.argv.at(-1);
  for (const q of arg.split('|').map((x) => x.trim()).filter(Boolean)) {
    const res = await fetch(searchUrl(key, q));
    if (!res.ok) {
      console.log(`Pixabay respondió ${res.status}: ${res.status === 400 ? 'la clave no es válida' : (await res.text()).slice(0, 120)}`);
      process.exit(1);
    }
    const data = await res.json();
    const clips = clipsFrom(data);
    console.log(`PIXABAY_API_KEY: funciona. "${q}": ${data.totalHits} videos, ${clips.length} en alta en esta página.`);
    // Una línea JSON por clip (sin la clave): se copia a la publicación tal cual.
    for (const c of clips) console.log(`CLIP ${JSON.stringify({ q, ...c })}`);
  }
}
