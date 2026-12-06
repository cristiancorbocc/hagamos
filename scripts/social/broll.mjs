// B-roll filmado para los videos de redes (dueño, 04/12/2026: "descargar B-roll real según las escenas del guion").
// Skill: .claude/skills/dynamic-media-fetcher. Busca clips por escena en tres bancos gratuitos y deja una lista de
// candidatos con su licencia y crédito, para elegir a ojo (nunca se publica un clip sin mirarlo):
// - Wikimedia Commons (sin clave): licencias libres; el crédito lleva autor y licencia.
// - Pixabay (clave PIXABAY_API_KEY, ya cargada como secreto de GitHub): licencia de Pixabay, damos crédito igual.
// - Coverr (clave COVERR_API_KEY, opcional; se pide por email a Coverr): se excluyen los videos hechos con IA.
// Reglas (docs/REDES_PLAYBOOK.md §9): un clip "de Buenos Aires" tiene que ser de Buenos Aires; si es genérico
// (gente brindando, una pizza al horno), se usa como ilustrativo y nunca para mostrar un lugar concreto.
// Uso:
//   node scripts/social/broll.mjs <fecha>[-N] --escenas "obelisco de noche|tango en san telmo" [--bajar]
//   → content/social/broll/<fecha>[-N].json con los candidatos; con --bajar, el mejor de cada escena en tmp-broll/.
import { mkdirSync, writeFileSync } from 'node:fs';
import { clipsFrom, MIN_H, searchUrl } from './videos-banco.mjs';
import { safeDownload } from '../lib/media-safety.mjs';
import { esGenerico, puntajeAtmosfera } from './atmosfera.mjs';

const COMMONS = 'https://commons.wikimedia.org/w/api.php';
const COVERR = 'https://api.coverr.co/videos';
const UA = 'HAGAMOS-bot/1.0 (+https://www.chehagamos.com; b-roll para redes)';

/** Búsqueda de videos en Commons (espacio de archivos, solo tipo video). */
export function commonsSearchUrl(q, limit = 20) {
  const u = new URL(COMMONS);
  for (const [k, v] of Object.entries({
    action: 'query',
    format: 'json',
    generator: 'search',
    gsrnamespace: '6',
    gsrsearch: `filetype:video ${q}`,
    gsrlimit: String(limit),
    prop: 'imageinfo',
    iiprop: 'url|size|mediatype|extmetadata',
    origin: '*',
  }))
    u.searchParams.set(k, v);
  return u.toString();
}

const stripHtml = (s = '') => s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

/** De la respuesta de Commons a clips usables (alto mínimo para recortar a vertical sin pixelar). */
export function commonsClipsFrom(data, minH = MIN_H) {
  return Object.values(data?.query?.pages ?? {})
    .map((p) => {
      const i = p.imageinfo?.[0];
      if (!i || i.mediatype !== 'VIDEO' || (i.height ?? 0) < minH) return null;
      const meta = i.extmetadata ?? {};
      const author = stripHtml(meta.Artist?.value) || 'autor en Commons';
      const license = stripHtml(meta.LicenseShortName?.value) || 'licencia en Commons';
      return { source: 'commons', id: p.title, page: i.descriptionurl, url: i.url, width: i.width, height: i.height, seconds: i.duration ?? null, credit: `Video: ${author} / Wikimedia Commons (${license})` };
    })
    .filter(Boolean);
}

/** Búsqueda en Coverr: con URLs de archivo y sin videos generados por IA (regla de fotos del playbook). */
export function coverrSearchUrl(q, pageSize = 20) {
  const u = new URL(COVERR);
  u.searchParams.set('query', q);
  u.searchParams.set('page_size', String(pageSize));
  u.searchParams.set('urls', 'true');
  u.searchParams.set('filter', 'is_ai_generated:false');
  return u.toString();
}

export function coverrClipsFrom(data, minH = MIN_H) {
  return (data?.hits ?? [])
    .filter((h) => !h.is_ai_generated && !h.is_premium && (h.max_height ?? 0) >= minH && (h.urls?.mp4_download || h.urls?.mp4))
    .map((h) => ({ source: 'coverr', id: h.id, page: `https://coverr.co/videos/${h.id}`, url: h.urls.mp4_download ?? h.urls.mp4, width: h.max_width, height: h.max_height, seconds: h.duration ?? null, credit: 'Video: Coverr' }));
}

/**
 * Mejor clip primero: sin planos genéricos de gente posando (atmosfera.mjs), de 5 a 30 segundos, más atmósfera
 * (detalle, luz, textura) y más alto (más margen para recortar a 9:16).
 */
export function rankClips(clips) {
  const fits = (c) => (c.seconds == null || (c.seconds >= 5 && c.seconds <= 30) ? 1 : 0);
  return clips.filter((c) => !esGenerico(`${c.tags ?? ''} ${c.id ?? ''}`)).sort((a, b) => fits(b) - fits(a) || puntajeAtmosfera(`${b.tags ?? ''} ${b.id}`) - puntajeAtmosfera(`${a.tags ?? ''} ${a.id}`) || (b.height ?? 0) - (a.height ?? 0));
}

async function getJson(url, headers = {}) {
  const res = await fetch(url, { headers: { 'User-Agent': UA, ...headers } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

/** Candidatos de una escena en los bancos disponibles (los que no tienen clave se saltean y se avisa). */
export async function searchScene(q, env = process.env) {
  const found = [];
  const notes = [];
  try {
    found.push(...commonsClipsFrom(await getJson(commonsSearchUrl(q))));
  } catch (e) {
    notes.push(`commons: ${e.message}`);
  }
  if (env.PIXABAY_API_KEY) {
    try {
      found.push(...clipsFrom(await getJson(searchUrl(env.PIXABAY_API_KEY, q))).map((c) => ({ source: 'pixabay', ...c })));
    } catch (e) {
      notes.push(`pixabay: ${e.message}`);
    }
  } else notes.push('pixabay: sin PIXABAY_API_KEY (corre en GitHub Actions)');
  if (env.COVERR_API_KEY) {
    try {
      found.push(...coverrClipsFrom(await getJson(coverrSearchUrl(q), { 'x-api-key': env.COVERR_API_KEY })));
    } catch (e) {
      notes.push(`coverr: ${e.message}`);
    }
  } else notes.push('coverr: sin COVERR_API_KEY');
  return { escena: q, candidatos: rankClips(found).slice(0, 8), notas: notes };
}

if (process.argv[1]?.endsWith('broll.mjs')) {
  const args = process.argv.slice(2);
  const stem = args.find((a) => /^\d{4}-\d{2}-\d{2}(-\d+)?$/.test(a));
  const scenes = (args[args.indexOf('--escenas') + 1] ?? '').split('|').map((s) => s.trim()).filter(Boolean);
  if (!stem || !args.includes('--escenas') || !scenes.length) {
    console.error('Uso: node scripts/social/broll.mjs <fecha>[-N] --escenas "escena 1|escena 2" [--bajar]');
    process.exit(1);
  }
  const result = [];
  for (const q of scenes) result.push(await searchScene(q));
  mkdirSync('content/social/broll', { recursive: true });
  writeFileSync(`content/social/broll/${stem}.json`, `${JSON.stringify({ stem, buscado: new Date().toISOString(), escenas: result }, null, 2)}\n`);
  for (const r of result) console.log(`${r.escena}: ${r.candidatos.length} candidato(s)${r.notas.length ? ` · ${r.notas.join(' · ')}` : ''}`);
  if (args.includes('--bajar')) {
    mkdirSync(`tmp-broll/${stem}`, { recursive: true });
    for (const [i, r] of result.entries()) {
      const best = r.candidatos[0];
      if (!best) continue;
      // Solo bancos permitidos y archivos que de verdad son video (scripts/lib/media-safety.mjs).
      let got;
      try {
        got = await safeDownload(best.url, { kind: 'video', headers: { 'User-Agent': UA } });
      } catch (e) {
        console.log(`no se bajó ${best.url}: ${e.message}`);
        continue;
      }
      const file = `tmp-broll/${stem}/${String(i + 1).padStart(2, '0')}.${got.type}`;
      writeFileSync(file, got.buf);
      console.log(`bajado: ${file} (${best.width}×${best.height}, ${best.credit})`);
    }
  }
}
