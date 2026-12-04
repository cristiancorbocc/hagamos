// Nivel 1 de la skill zero-attribution-image-pipeline: busca fotos de licencia sin atribución obligatoria
// (Pixabay y Pexels) para un lugar o tema de Buenos Aires y deja candidatos para que un agente o el dueño los MIRE.
// No publica nada: con --bajar deja la foto lista (WebP 640×400, < 80 KB, sin metadatos) en tmp-fotos/ para revisar.
//
//   node scripts/fotos-libres.mjs "<búsqueda>" [--id <lugar>] [--bajar]
//
// Claves (nunca en el código ni en el chat): PIXABAY_API_KEY y PEXELS_API_KEY como variables de entorno o secretos de
// GitHub. Sin clave, ese banco se saltea y se avisa. Unsplash no se usa: su API exige crédito visible y hotlinking.
import { mkdirSync, writeFileSync } from 'node:fs';
import { safeDownload, toWebp } from './lib/media-safety.mjs';

export const pixabayUrl = (key, q, perPage = 20) =>
  `https://pixabay.com/api/?${new URLSearchParams({ key, q, image_type: 'photo', safesearch: 'true', per_page: String(perPage), min_width: '1280', lang: 'es' })}`;

/** Fotos de una respuesta de Pixabay: solo fotos (no ilustraciones ni vectores), con su página y autor. */
export const pixabayPhotos = (data) =>
  (data?.hits ?? [])
    .filter((h) => h.type === 'photo' && h.largeImageURL)
    .map((h) => ({ source: 'pixabay', url: h.largeImageURL, page: h.pageURL, author: h.user, width: h.imageWidth, height: h.imageHeight, tags: h.tags, license: 'Pixabay' }));

export const pexelsUrl = (q, perPage = 20) => `https://api.pexels.com/v1/search?${new URLSearchParams({ query: q, per_page: String(perPage), locale: 'es-ES' })}`;

/** Fotos de una respuesta de Pexels (la API pide mostrar que la foto es de Pexels donde se pueda: lo guardamos). */
export const pexelsPhotos = (data) =>
  (data?.photos ?? [])
    .filter((p) => p.src?.large2x)
    .map((p) => ({ source: 'pexels', url: p.src.large2x, page: p.url, author: p.photographer, width: p.width, height: p.height, tags: p.alt ?? '', license: 'Pexels' }));

/** Primero las apaisadas y grandes (se recortan a 640×400 sin perder calidad). */
export const rankPhotos = (photos) =>
  [...photos].sort((a, b) => Number(b.width >= b.height) - Number(a.width >= a.height) || b.width * b.height - a.width * a.height);

async function json(url, headers = {}) {
  const res = await fetch(url, { headers, signal: AbortSignal.timeout(30000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export async function searchFreePhotos(q, env = process.env) {
  const found = [];
  const notes = [];
  if (env.PIXABAY_API_KEY) found.push(...pixabayPhotos(await json(pixabayUrl(env.PIXABAY_API_KEY, q)).catch((e) => (notes.push(`pixabay: ${e.message}`), null))));
  else notes.push('pixabay: sin PIXABAY_API_KEY');
  if (env.PEXELS_API_KEY) found.push(...pexelsPhotos(await json(pexelsUrl(q), { Authorization: env.PEXELS_API_KEY }).catch((e) => (notes.push(`pexels: ${e.message}`), null))));
  else notes.push('pexels: sin PEXELS_API_KEY');
  return { busqueda: q, candidatos: rankPhotos(found).slice(0, 10), notas: notes };
}

if (process.argv[1]?.endsWith('fotos-libres.mjs')) {
  const args = process.argv.slice(2);
  const q = args.find((a) => !a.startsWith('--') && args[args.indexOf(a) - 1] !== '--id');
  const id = args.includes('--id') ? args[args.indexOf('--id') + 1] : (q ?? '').toLowerCase().normalize('NFD').replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-');
  if (!q) {
    console.error('Uso: node scripts/fotos-libres.mjs "<búsqueda>" [--id <lugar>] [--bajar]');
    process.exit(1);
  }
  const r = await searchFreePhotos(q);
  mkdirSync('tmp-fotos', { recursive: true });
  writeFileSync(`tmp-fotos/${id}.json`, `${JSON.stringify(r, null, 2)}\n`);
  console.log(`${r.candidatos.length} candidata(s) para "${q}"${r.notas.length ? ` · ${r.notas.join(' · ')}` : ''} → tmp-fotos/${id}.json`);
  if (args.includes('--bajar')) {
    for (const [i, c] of r.candidatos.slice(0, 3).entries()) {
      try {
        const { buf } = await safeDownload(c.url, { kind: 'image' });
        const out = await toWebp(buf);
        const file = `tmp-fotos/${id}-${i + 1}.webp`;
        writeFileSync(file, out);
        console.log(`${file} (${Math.round(out.length / 1024)} KB) · ${c.source} · ${c.author} · ${c.page}`);
      } catch (e) {
        console.log(`no se bajó ${c.page}: ${e.message}`);
      }
    }
    console.log('Mirá cada foto antes de usarla: que muestre ESE lugar (si no, es ilustrativa), que no sea IA ni tenga marca de agua.');
  }
}
