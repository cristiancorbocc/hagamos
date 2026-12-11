// Banco de medios SIN créditos visibles para redes (dueño, 04/12/2026: "cero créditos visibles", sin Wikimedia
// Commons en redes; Pexels y Pixabay, priorizando clips verticales en movimiento).
// - Fuente: Pixabay (licencia de Pixabay: uso libre sin atribución). Pexels no da claves nuevas (03/12/2026).
// - Pixabay entrega fotos de 1280 px por API (quedan chicas para 1080×1920), así que las FOTOS salen de cuadros de
//   videos en alta: se baja el clip (descarga segura, media-safety.mjs), ffmpeg saca un cuadro y sharp lo recodifica sin
//   metadatos. Los videos se usan tal cual en los formatos (slides[i].video; los baja video.mjs al armar).
// - Corre en GitHub Actions (ahí están la clave PIXABAY_API_KEY y ffmpeg): .github/workflows/banco-libre.yml.
// - Sale: public/fotos/libres/<id>.jpg y content/social/banco/libre.json. Cada entrada nace sin "apto": se puede usar
//   recién cuando alguien MIRA el cuadro y le pone "apto": true y un "tema" (la escena que de verdad muestra). Pixabay
//   casi no tiene Buenos Aires: "lugar" queda null y ninguna toma se presenta como un lugar de la ciudad.
//
//   node scripts/social/banco-libre.mjs [--por-busqueda 3] [--maximo 90]
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { safeDownload } from '../lib/media-safety.mjs';
import { busquedasPlanas, esGenerico, puntajeAtmosfera } from './atmosfera.mjs';
import { fechaBA } from '../../src/lib/fechaBA.ts';

export const BUSQUEDAS = 'content/social/banco/busquedas.json';
export const BANCO = 'content/social/banco/libre.json';
export const FOTOS = 'public/fotos/libres';
const API = 'https://pixabay.com/api/videos/';

/** Búsqueda de videos (la clave va en la URL y nunca se imprime). */
export function videoSearchUrl(key, q, perPage = 30) {
  const u = new URL(API);
  for (const [k, v] of Object.entries({ key, q, per_page: String(perPage), safesearch: 'true', video_type: 'film', min_height: '1080' })) u.searchParams.set(k, v);
  return u.toString();
}

/** La versión más liviana que todavía tiene 1080 px en el lado corto (para no bajar 4K de 150 MB sin necesidad). */
export function pickVariant(hit) {
  const vs = Object.values(hit?.videos ?? {}).filter((v) => v?.url && Math.min(v.width, v.height) >= 1080);
  return vs.sort((a, b) => (a.size ?? 0) - (b.size ?? 0))[0] ?? null;
}

const slug = (s) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40);

/** Entrada del banco para un resultado de Pixabay (sin la foto todavía). Verticales primero. */
export function entryFrom(hit, q) {
  const v = pickVariant(hit);
  if (!v) return null;
  const id = `px-${hit.id}-${slug(q)}`.slice(0, 60).replace(/-$/, '');
  return {
    id,
    q,
    tags: hit.tags ?? '',
    page: hit.pageURL,
    vertical: v.height > v.width,
    video: { url: v.url, width: v.width, height: v.height, seconds: hit.duration },
    foto: `/fotos/libres/${id}.jpg`,
    licencia: 'Pixabay (sin atribución)',
    lugar: null,
  };
}

/**
 * Ordena candidatos (06/12/2026): fuera los planos genéricos de gente posando a cámara; primero los que más huelen a
 * atmósfera (detalle, luz, textura), después verticales y después los más largos.
 */
export const rank = (entries) =>
  entries
    .filter((e) => !esGenerico(e.tags))
    .sort((a, b) => puntajeAtmosfera(b.tags) - puntajeAtmosfera(a.tags) || Number(b.vertical) - Number(a.vertical) || (b.video.seconds ?? 0) - (a.video.seconds ?? 0));

/** Suma entradas nuevas sin repetir clips (el mismo video puede aparecer en varias búsquedas). */
export function merge(bank, fresh) {
  const seen = new Set(bank.map((e) => e.id.split('-')[1]));
  const out = [...bank];
  for (const e of fresh) {
    const pid = e.id.split('-')[1];
    if (seen.has(pid)) continue;
    seen.add(pid);
    out.push(e);
  }
  return out;
}

/** Cuadro en alta del clip: a 40 % de la duración, sin metadatos. */
async function still(clip, out, seconds) {
  const raw = `${out}.raw.jpg`;
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', String(Math.max(0.5, (seconds ?? 5) * 0.4)), '-i', clip, '-frames:v', '1', '-q:v', '2', raw]);
  const { default: sharp } = await import('sharp');
  const img = sharp(raw).rotate();
  const { width, height } = await img.metadata();
  writeFileSync(out, await img.jpeg({ quality: 86, mozjpeg: true }).toBuffer());
  rmSync(raw, { force: true });
  return { width, height };
}

if (process.argv[1]?.endsWith('banco-libre.mjs')) {
  const key = process.env.PIXABAY_API_KEY;
  if (!key) throw new Error('Falta PIXABAY_API_KEY (secreto de GitHub)');
  const arg = (name, def) => {
    const i = process.argv.indexOf(name);
    return i > 0 ? Number(process.argv[i + 1]) : def;
  };
  const per = arg('--por-busqueda', 3);
  const max = arg('--maximo', 90);
  const queries = busquedasPlanas(BUSQUEDAS).map((x) => x.q);
  const prev = existsSync(BANCO) ? JSON.parse(readFileSync(BANCO, 'utf8')) : {};
  let bank = prev.medios ?? [];
  mkdirSync(FOTOS, { recursive: true });
  mkdirSync('.cache/banco', { recursive: true });
  let added = 0;
  for (const q of queries) {
    if (added >= max) break;
    const res = await fetch(videoSearchUrl(key, q));
    if (!res.ok) {
      console.warn(`Pixabay ${res.status} para "${q}"`);
      continue;
    }
    const fresh = rank((await res.json()).hits.map((h) => entryFrom(h, q)).filter(Boolean)).map((e) => ({ ...e, categoria: busquedasPlanas(BUSQUEDAS).find((x) => x.q === q)?.cat ?? null }));
    const before = bank.length;
    bank = merge(bank, fresh);
    const nuevos = bank.slice(before, before + per);
    bank = [...bank.slice(0, before), ...nuevos];
    for (const e of nuevos) {
      try {
        const { buf } = await safeDownload(e.video.url, { kind: 'video' });
        const clip = `.cache/banco/${e.id}.mp4`;
        writeFileSync(clip, buf);
        const size = await still(clip, `public${e.foto}`, e.video.seconds);
        e.fotoSize = `${size.width}×${size.height}`;
        rmSync(clip, { force: true });
        added++;
        console.log(`+ ${e.id} (${e.fotoSize}${e.vertical ? ', vertical' : ''})`);
      } catch (err) {
        console.warn(`- ${e.id}: ${err.message}`);
        bank = bank.filter((x) => x !== e);
      }
    }
  }
  mkdirSync('content/social/banco', { recursive: true });
  writeFileSync(BANCO, `${JSON.stringify({ ...prev, actualizado: fechaBA(), fuente: 'Pixabay', medios: bank }, null, 2)}\n`);
  console.log(`Banco: ${bank.length} medios (${added} nuevos)`);
}
