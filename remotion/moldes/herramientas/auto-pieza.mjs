// Arma el contenido de una pieza de molde sin la compu del dueño (dueño, 18/12/2026: «No debe depender de mí»).
// Uso (desde la raíz del repo): node remotion/moldes/herramientas/auto-pieza.mjs remotion/moldes/auto/piezas/<stem>.json [tiktok|youtube]
//   1. Controla que ningún plan haya salido en los últimos 14 días (dueño, 18/12: «estás repitiendo algo que ya subiste»).
//   2. Arma remotion/moldes/public/ con la base del molde (fuentes, efectos, cortinas propias, Albus: remotion/moldes/base/).
//   3. Baja la música (Incompetech o Pixabay sin Content ID; no va al repo), la lleva a cortina (-39 LUFS) y busca el golpe.
//   4. Baja las fotos (Commons con "file", Pexels con "pexels": id ya mirado en content/social/banco/pexels.json,
//      cuadros de videos de Pexels con "cuadro" (pexels-videos.json) o "prensa" del organizador) por
//      scripts/lib/media-safety.mjs y anota medidas y créditos. Dueño 21/12: más fotos y de más fuentes gratis.
//   5. Graba la voz de Elena por partes: cada parte arranca en un golpe de la música (vara manifiesto, «todo al golpe»).
//   6. Resuelve el molde y deja public/auto/corte.json para AutoRoot.tsx.
//
// Dos tipos de pieza:
//   - "dias" (molde Gratis y bueno, componente Gratis o Senior): días anclados a palabras de la voz.
//   - "segmentos" (los moldes del 17/12 en adelante: guia, duelo, numeros, mito…): el corte del molde se escribe tal cual
//     con marcadores que se resuelven acá: "@k" (golpe en que arranca la parte k), "@k.voz", "@k.fin",
//     "@k:palabra", "@k:palabra#2", "@k:palabra+0.2", "@desde" y "@marca" (cierre), "@fin2" (fin del video),
//     "@foto:clave" (ruta de la foto) y "@credito:clave" («Autor, licencia»).
import { MIRADA_DESDE, problemasDeEstirada } from '../../../scripts/social/fotos-criterio.mjs';
import { cpSync, mkdirSync, readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { safeDownload } from '../../../scripts/lib/media-safety.mjs';
import { aptas as pexelsAptas, pexelsUrl } from '../../../scripts/social/banco-pexels.mjs';
import { argsCuadro, cuadro } from '../../../scripts/social/banco-pexels-video.mjs';
import { fotoDeFlickr } from '../../../scripts/social/banco-flickr.mjs';
import { RATE_PRINCIPAL, conCorte } from './cortes.mjs';
import { mapaRincon } from './mapa-rincon.mjs';
import { mapaSalida, prepararSalida } from './mapa-salida.mjs';
import { CIELOS, bajarPronostico, pastilla } from '../../../scripts/social/pronostico.mjs';
import { fechaBA } from '../../../src/lib/fechaBA.ts';
import { respuestaDelGancho } from '../../../scripts/social/detalles.mjs';
import { problemasDeRondas } from './barrio-de.mjs';
import { eventosDeAgenda, problemasDeGratis } from '../../../scripts/social/gratis-con-fecha.mjs';
import { errorDeDuracion, problemasDeCortes } from '../../../scripts/social/video-por-red.mjs';

const UA = { 'user-agent': 'CheHagamosBot/1.0 (https://www.chehagamos.com)' };
const RAIZ = 'remotion/moldes';
const PUB = join(RAIZ, 'public');
const AUTO = join(PUB, 'auto');
const DIAS_SIN_REPETIR = 14;

// Franja de abajo que tapan Instagram y TikTok (scripts/social/zonas-seguras.json; dueño 18/12: los subtítulos quedaban fuera).
const ZONA_ABAJO = 420;
const limpia = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w]/g, '').toLowerCase();
const sinHtml = (s = '') => s.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
const url = (s) => String(s).split(' ')[0].replace(/\/$/, '');

// Reintentos de red (20/12/2026): con ~20 máquinas en paralelo, Incompetech y Commons cortan conexiones («fetch failed»)
// o responden 429/5xx. Se reintenta solo eso, con espera creciente; un 404, una licencia mala o un archivo raro fallan igual.
const ESPERAS = [10, 30, 60];
const esDeRed = (e) => /fetch failed|ECONN|ETIMEDOUT|EAI_AGAIN|socket|aborted|timeout|respondió (429|5\d\d)|Unexpected token|JSON/i.test(`${e?.message} ${e?.cause?.code ?? ''}`);
async function conReintentos(que, fn) {
  for (let i = 0; ; i++) {
    try { return await fn(); } catch (e) {
      if (i >= ESPERAS.length || !esDeRed(e)) throw e;
      const s = ESPERAS[i] + Math.floor(Math.random() * 10);
      console.log(`${que}: ${e.message}${e.cause?.code ? ` (${e.cause.code})` : ''}, reintento en ${s} s`);
      await new Promise((r) => setTimeout(r, s * 1000));
    }
  }
}

/* ---------- 1. Sin repetir planes ---------- */
function controlarRepetidos(s) {
  const hoy = s.stem.slice(0, 10);
  const desde = new Date(Date.parse(hoy) - DIAS_SIN_REPETIR * 864e5).toISOString().slice(0, 10);
  // OpenStreetMap es el crédito del mapa (va en todos los rincones), no un plan (22/12/2026: frenaba la Iglesia Rusa).
  const mias = new Set((s.fuentes ?? []).map(url).filter((u) => !/openstreetmap\.org/.test(u)));
  const choques = [];
  for (const f of readdirSync('content/social/cola')) {
    const stem = f.replace(/\.json$/, '');
    if (!/^\d{4}-\d{2}-\d{2}/.test(stem) || stem === s.stem || stem.slice(0, 10) < desde || stem.slice(0, 10) > hoy) continue;
    const p = JSON.parse(readFileSync(join('content/social/cola', f), 'utf8'));
    for (const u of p.sources ?? []) if (mias.has(url(u))) choques.push(`${url(u)} ya salió en ${stem}`);
  }
  if (choques.length) throw new Error(`plan repetido en los últimos ${DIAS_SIN_REPETIR} días:\n  ${choques.join('\n  ')}`);
}

/** Rotación de moldes (dueño 19/12: «Estás repitiendo el molde de A vs B mucho, trabajamos en 10 moldes diferentes»):
 *  un molde no se repite en el mismo día y A o B sale como mucho 2 veces en cualquier semana. */
// Sin topes semanales (dueño 19/12: «No hace falta que lo limites, puede salir una vez por día»).
const TOPE_SEMANA = {};
function controlarRotacion(s) {
  // Una pieza que ya está en la cola (aprobada) se puede volver a armar aunque se haya aprobado antes de la regla.
  if (existsSync(join('content/social/cola', s.stem + '.json'))) return;
  const hoy = s.stem.slice(0, 10), dia = (d, n) => new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10);
  const moldes = new Map(); // stem → molde (la cola y las piezas que se están armando)
  for (const f of readdirSync('content/social/cola')) {
    const stem = f.replace(/\.json$/, ''); if (!/^\d{4}-\d{2}-\d{2}/.test(stem)) continue;
    try { const m = JSON.parse(readFileSync(join('content/social/cola', f), 'utf8')).molde; if (m && m !== 'marca') moldes.set(stem, m); } catch {}
  }
  for (const f of readdirSync(join(RAIZ, 'auto', 'piezas'))) {
    const stem = f.replace(/\.json$/, '');
    try { const m = JSON.parse(readFileSync(join(RAIZ, 'auto', 'piezas', f), 'utf8')).molde; if (m) moldes.set(stem, m); } catch {}
  }
  moldes.set(s.stem, s.molde);
  const mismoDia = [...moldes].filter(([st, m]) => st !== s.stem && st.slice(0, 10) === hoy && m === s.molde).map(([st]) => st);
  if (mismoDia.length) throw new Error(`el molde «${s.molde}» ya está el ${hoy} (${mismoDia.join(', ')}): un molde no se repite en el día`);
  const tope = TOPE_SEMANA[s.molde];
  if (tope) for (let k = 0; k < 7; k++) {
    const a = dia(hoy, -k), b = dia(a, 6);
    const n = [...moldes].filter(([st, m]) => m === s.molde && st.slice(0, 10) >= a && st.slice(0, 10) <= b).length;
    if (n > tope) throw new Error(`«${s.molde}» saldría ${n} veces entre el ${a} y el ${b} (tope ${tope} por semana)`);
  }
}

/* ---------- 3. Música ---------- */
function pcm(archivo, desde, dur, sr) {
  const r = spawnSync('ffmpeg', ['-v', 'error', '-ss', String(desde), '-t', String(dur), '-i', archivo, '-ac', '1', '-ar', String(sr), '-f', 's16le', '-'], { maxBuffer: 1 << 28 });
  const b = r.stdout; const out = new Float32Array(b.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = b.readInt16LE(i * 2) / 32768;
  return out;
}
/** Golpe de la música: tempo (si no viene) y fase, salteando la intro tranquila. */
function golpe(archivo, bpm) {
  const SR = 11025, HOP = 128, x = pcm(archivo, 0, 90, SR);
  const env = []; for (let i = 0; i + HOP < x.length; i += HOP) { let e = 0; for (let j = 0; j < HOP; j++) e += x[i + j] * x[i + j]; env.push(Math.sqrt(e / HOP)); }
  const onset = env.map((v, i) => Math.max(0, v - (env[i - 1] ?? v)));
  const fps = SR / HOP;
  // Intro: primer segundo con al menos el 60 % de la energía máxima.
  const seg = []; for (let i = 0; i < env.length; i += Math.round(fps)) seg.push(env.slice(i, i + Math.round(fps)).reduce((a, b) => a + b, 0));
  const max = Math.max(...seg); const ini = Math.max(0, seg.findIndex((v) => v >= 0.6 * max));
  const desde = Math.round(ini * fps), hasta = Math.min(onset.length, desde + Math.round(30 * fps));
  const score = (B, fase) => { let s = 0; for (let t = fase; t * fps < hasta; t += B) { const k = Math.round(t * fps); if (k >= desde) s += onset[k] + 0.5 * (onset[k - 1] ?? 0) + 0.5 * (onset[k + 1] ?? 0); } return s; };
  let mejor = { s: -1 };
  const tempos = bpm ? [bpm] : Array.from({ length: 91 }, (_, i) => 90 + i);
  for (const t of tempos) { const B = 60 / t; for (let f = 0; f < B; f += 1 / fps) { const s = score(B, f) / (bpm ? 1 : Math.sqrt(30 / B)); if (s > mejor.s) mejor = { s, B, f }; } }
  const n = Math.ceil((ini - mejor.f) / mejor.B - 1e-6);
  return { beat: mejor.B, musicaDesde: +(mejor.f + Math.max(0, n) * mejor.B).toFixed(3) };
}
async function musica(m) {
  const nombre = 'auto/' + limpia(m.titulo) + '.mp3';
  // En Incompetech el archivo no siempre se llama como el tema («Sax, Rock, and Roll» → Sax Rock and Roll.mp3): va en «archivo» si difiere.
  const u = m.fuente === 'incompetech' ? `https://incompetech.com/music/royalty-free/mp3-royaltyfree/${encodeURIComponent(m.archivo ?? m.titulo)}.mp3` : m.url;
  // Copia temporal por tema: las tres versiones de una pieza usan el mismo y el servidor corta la conexión de a ratos (23/12/2026).
  // Si el tema está guardado en el repo (auto/musica, los primeros 2 minutos), no se le pide al servidor: el 23/12/2026 cayó
  // justo con los videos del 25 y dejó cinco sin armar.
  const propia = join(RAIZ, 'auto', 'musica', `${limpia(m.titulo)}.mp3`);
  const copia = existsSync(propia) ? propia : join(tmpdir(), `moldes-musica-${limpia(m.titulo)}.mp3`);
  if (!existsSync(copia)) {
    const { buf } = await conReintentos(`música ${m.titulo}`, () => safeDownload(u, { kind: 'audio', headers: UA }));
    writeFileSync(copia, buf);
  }
  cpSync(copia, join(PUB, nombre));
  execFileSync('node', [join(RAIZ, 'herramientas/cortina.mjs'), AUTO, limpia(m.titulo) + '.mp3'], { stdio: 'inherit' });
  const g = golpe(join(PUB, nombre), m.bpm);
  console.log(`música: ${m.titulo} · golpe ${(60 / g.beat).toFixed(1)} BPM desde ${g.musicaDesde} s`);
  return { musica: nombre, ...g };
}

/* ---------- 4. Fotos ---------- */
async function fotoCommons(archivo, destino) {
  const pedir = async (ancho) => {
    const api = `https://commons.wikimedia.org/w/api.php?action=query&titles=${encodeURIComponent('File:' + archivo)}&prop=imageinfo&iiprop=url|size|extmetadata&iiurlwidth=${ancho}&iiurlheight=2400&format=json`;
    const r = await conReintentos(`Commons ${archivo}`, async () => {
      const res = await fetch(api, { headers: UA, signal: AbortSignal.timeout(60000) });
      if (!res.ok) throw new Error(`respondió ${res.status} (Commons)`);
      return res.json();
    });
    return Object.values(r.query.pages)[0].imageinfo?.[0];
  };
  let info = await pedir(2400);
  // Si el original entra en 2400×2400, Commons devuelve el original entero (puede pesar decenas de MB): se pide uno apenas más chico.
  if (info && info.width <= 2400 && info.height <= 2400) info = await pedir(Math.max(800, info.width - 1));
  // Las muy apaisadas (16:9 o más) se piden más grandes: el recorte vertical de 2400 de ancho daba 759 px y se estiraba (22/12/2026).
  else if (info && info.width > 2400 && info.width / info.height > 1.6) info = await pedir(Math.min(3840, info.width - 1));
  if (!info) throw new Error(`Commons no tiene «${archivo}»`);
  const md = info.extmetadata ?? {};
  const lic = sinHtml(md.LicenseShortName?.value);
  if (!/^(CC0|Public domain|CC BY(-SA)? [\d.]+)/i.test(lic)) throw new Error(`licencia no apta para «${archivo}»: ${lic}`);
  const autor = sinHtml(md.Artist?.value).replace(/^I´?m the owner of this work, User:/, '').replace(/^Taken by the uploader,\s*/i, '').replace(/^w:\w+:(?:User|Usuario):/i, '').replace(/^(?:unknown author\s*)+$/i, 'autor desconocido');
  // Sin autor no hay crédito limpio (dueño: «© chico» con nombre): esa foto no entra.
  if (!/^(CC0|Public domain)/i.test(lic) && (!autor || /unknown author|desconocido/i.test(autor))) throw new Error(`«${archivo}» no tiene autor para el crédito`);
  const { buf } = await conReintentos(`foto ${archivo}`, () => safeDownload(info.thumburl ?? info.url, { headers: UA }));
  writeFileSync(destino, buf);
  return { medida: [info.thumbwidth ?? info.width, info.thumbheight ?? info.height], autor, lic: /^public domain$/i.test(lic) ? 'dominio público' : lic, archivo };
}

/** Foto de Pexels (licencia sin atribución obligatoria): solo las miradas y aptas del banco. */
async function fotoPexels(id, destino) {
  const m = pexelsAptas().find((x) => String(x.pexels) === String(id));
  if (!m) throw new Error(`Pexels ${id} no está mirada y apta en content/social/banco/pexels.json`);
  if (m.cara) throw new Error(`Pexels ${id} muestra una cara reconocible: elegí otra`);
  const { buf } = await conReintentos(`Pexels ${id}`, () => safeDownload(pexelsUrl(id, m.vertical), { headers: UA }));
  writeFileSync(destino, buf);
  const medida = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', destino])
    .toString().trim().split(',').map(Number);
  if (Math.min(...medida) < 1080) throw new Error(`Pexels ${id} es chica (${medida.join('×')}): lado corto menor a 1080`);
  return { medida, autor: 'Pexels', lic: 'licencia Pexels', archivo: `pexels-${id}`, fuente: 'Pexels', lugar: m.lugar ?? null };
}
/** Foto de Flickr con licencia libre ya mirada (content/social/banco/flickr.json): el crédito lleva autor y licencia. */
async function fotoFlickr(id, destino) {
  const m = fotoDeFlickr(id);
  const { buf } = await conReintentos(`Flickr ${id}`, () => safeDownload(m.archivo, { headers: UA }));
  writeFileSync(destino, buf);
  const medida = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', destino])
    .toString().trim().split(',').map(Number);
  if (Math.min(...medida) < 1080) throw new Error(`Flickr ${id} es chica (${medida.join('×')}): lado corto menor a 1080`);
  return { medida, autor: m.autor, lic: m.licencia, archivo: `flickr-${id}`, fuente: 'Flickr', lugar: m.lugar ?? null };
}
/** Cuadro de un video de Pexels o Coverr ya mirado (content/social/banco/pexels-videos.json y coverr-videos.json): ffmpeg lee solo ese tramo. */
async function fotoCuadro(id, destino) {
  const m = cuadro(id);
  await conReintentos(`cuadro ${id}`, async () => {
    try { execFileSync('ffmpeg', argsCuadro(m, destino), { stdio: 'pipe', timeout: 120000 }); } catch (e) { throw new Error(`fetch failed: ${String(e.stderr ?? e.message).slice(0, 200)}`); }
  });
  const medida = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', destino])
    .toString().trim().split(',').map(Number);
  if (Math.min(...medida) < 1080) throw new Error(`cuadro ${id} es chico (${medida.join('×')}): lado corto menor a 1080`);
  const fuente = id.startsWith('coverr-') ? 'Coverr' : 'Pexels';
  return { medida, autor: fuente, lic: `licencia ${fuente}`, archivo: id, fuente, lugar: m.lugar ?? null };
}
/** Dominio base (www.teatrocolon.org.ar → teatrocolon.org.ar) para comparar la página de prensa con las fuentes. */
export const dominioBase = (u) => {
  const h = new URL(u).hostname.toLowerCase().replace(/^www\./, '').split('.');
  const n = /^(com|org|gob|gov|net|edu|tur|mus|int)$/.test(h.at(-2) ?? '') && (h.at(-1) ?? '').length === 2 ? 3 : 2;
  return h.slice(-n).join('.');
};
/** ¿La página nombra la foto, tal cual o codificada? Una página puede traer un «%» suelto: decodificarla entera frenaba la pieza (28/12/2026). */
export const paginaNombra = (html, nombre) => html.includes(nombre) || html.includes(encodeURIComponent(nombre)) || html.includes(encodeURI(nombre));
/**
 * Foto de prensa del organizador (dueño 21/12/2026: «Sí, sumalas»). Solo en la pieza que promociona ese plan:
 * la página donde el organizador la publica tiene que ser del mismo sitio que una de las "fuentes" de la pieza,
 * la foto tiene que aparecer en esa página y el crédito dice «Foto: prensa de X». Lado corto ≥ 1080.
 */
export async function fotoPrensa(p, fuentes, destino) {
  if (!p?.url || !p?.pagina || !p?.de) throw new Error('prensa necesita "url" (la foto), "pagina" (donde la publica el organizador) y "de" (quién)');
  const sitios = (fuentes ?? []).map((f) => { try { return dominioBase(url(f)); } catch { return null; } });
  if (!sitios.includes(dominioBase(p.pagina))) throw new Error(`prensa de ${p.de}: ${p.pagina} no es del sitio de ninguna fuente de la pieza (solo va en la pieza de ese plan)`);
  const html = await conReintentos(`página de prensa ${p.de}`, async () => {
    const res = await fetch(p.pagina, { headers: UA, signal: AbortSignal.timeout(60000) });
    if (!res.ok) throw new Error(`respondió ${res.status} (página de prensa)`);
    return res.text();
  });
  const nombre = decodeURIComponent(new URL(p.url).pathname.split('/').pop() ?? '');
  if (!nombre || !(html.includes(p.url) || paginaNombra(html, nombre))) throw new Error(`prensa de ${p.de}: la foto no aparece en ${p.pagina}`);
  const host = new URL(p.url).hostname.toLowerCase();
  const { buf } = await conReintentos(`prensa ${p.de}`, () => safeDownload(p.url, { headers: UA, hosts: [host] }));
  writeFileSync(destino, buf);
  const medida = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', destino])
    .toString().trim().split(',').map(Number);
  if (Math.min(...medida) < 1080) throw new Error(`prensa de ${p.de} es chica (${medida.join('×')}): lado corto menor a 1080`);
  return { medida, autor: `prensa de ${p.de}`, lic: 'foto de prensa', archivo: p.url, fuente: 'prensa', pagina: p.pagina };
}
/** Crédito de una foto para la pantalla: Commons lleva autor y licencia; Pexels, solo la fuente; prensa, de quién. */
const SIN_ATRIBUCION = ['Pexels', 'Coverr'];
export const creditoDe = (f) => (SIN_ATRIBUCION.includes(f.fuente) ? f.fuente : f.fuente === 'prensa' ? f.autor : `${f.autor}, ${f.lic}`);
export const creditoPlano = (f) => (SIN_ATRIBUCION.includes(f.fuente) ? `Foto: ${f.fuente}` : f.fuente === 'prensa' ? `Foto: ${f.autor}` : `Foto: ${f.autor} / ${f.fuente === 'Flickr' ? 'Flickr' : 'Wikimedia Commons'}, ${f.lic}`);

/* ---------- 5. Voz ---------- */
function voz(texto, salida, rate) {
  execFileSync('python3', [join(RAIZ, 'herramientas/voz.py'), texto, salida], { env: { ...process.env, RATE: rate }, stdio: 'inherit' });
  return JSON.parse(readFileSync(salida + '.json', 'utf8'));
}
/** Cierre: «chehagamos punto com» queda chehagamos.com (como `unir` en Root.tsx). */
function cierre(cv, desde) {
  const out = []; let marca;
  for (let i = 0; i < cv.length; i++) {
    const w = cv[i];
    if (w.w === 'chehagamos' && cv[i + 2]?.w.startsWith('com')) { const juegos = limpia(cv[i + 3]?.w ?? '') === 'barra' && limpia(cv[i + 4]?.w ?? '') === 'juegos'; // «… punto com barra juegos» (Famoso por barrio, 29/12/2026)
      const n = juegos ? 4 : 2, e = cv[i + n]; marca = w.t + desde; out.push({ w: juegos ? 'chehagamos.com/juegos' : 'chehagamos.com', t: w.t + desde, d: e.t + e.d - w.t }); i += n; }
    else out.push({ ...w, t: w.t + desde });
  }
  if (marca == null) throw new Error('el cierre tiene que decir «chehagamos punto com»');
  return { palabras: out, marca };
}
const buscar = (pal, w, desde = 0, n = 1) => {
  let xs = pal.filter((p) => p.t >= desde && limpia(p.w) === limpia(w));
  if (!xs[n - 1]) xs = pal.filter((p) => p.t >= desde && limpia(p.w).includes(limpia(w)));
  if (!xs[n - 1]) throw new Error(`la voz no dice «${w}»${n > 1 ? ` (${n}.ª vez)` : ''}${desde ? ` después de ${desde.toFixed(2)} s` : ''}`);
  return xs[n - 1];
};

/** Aire mínimo cuando un segmento termina en pregunta y la respuesta está en el siguiente (dueño, 27/12/2026: «dejar un espacio
 *  muy chiquitito para el suspenso»). Rige para piezas del 30/12 en adelante y reservas; las anteriores quedan como se aprobaron. */
export const aireDePregunta = (stem, texto) => (/\?["»)]?\s*$/.test(texto ?? '') && (!/^\d{4}/.test(stem ?? '') || stem.slice(0, 10) >= '2026-12-30') ? 0.7 : 0);

/* ---------- Tipo "segmentos" ---------- */
function armarSegmentos(s, m, fotos) {
  const B = m.beat, arriba = (t) => Math.ceil(t / B - 1e-6) * B, rate = s.rate ?? RATE_PRINCIPAL;
  const partes = {}, segs = [], palabras = [];
  let T = s.segmentos[0].at ?? 0, prev = null;
  for (const seg of s.segmentos) {
    if (prev) T = arriba(Math.max(prev.fin + Math.max(prev.gap ?? 0.35, aireDePregunta(s.stem, prev.texto)), prev.T + (prev.minBeats ?? 0) * B));
    const w = voz(seg.texto, join(AUTO, 's-' + seg.k), rate);
    const at = T + (seg.pad ?? (prev ? 0.1 : 0.02));
    segs.push({ src: `auto/s-${seg.k}.mp3`, at });
    const e = w[w.length - 1];
    if (seg.cierre) { const c = cierre(w, at); palabras.push(...c.palabras); partes.marca = c.marca; partes.desde = T; }
    else w.forEach((x) => palabras.push({ ...x, t: x.t + at }));
    partes[seg.k] = { T, at, fin: at + e.t + e.d, w, gap: seg.gap, minBeats: seg.minBeats, texto: seg.texto };
    prev = partes[seg.k];
  }
  const fin2 = prev.fin + (s.cola ?? 1.3);
  const resolver = (v) => {
    if (Array.isArray(v)) return v.map(resolver);
    if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, resolver(x)]));
    if (typeof v !== 'string' || !v.startsWith('@')) return v;
    if (v === '@desde') return partes.desde;
    if (v === '@marca') return partes.marca;
    if (v === '@fin2') return fin2;
    if (v.startsWith('@foto:')) { const k = v.slice(6); if (!fotos[k]) throw new Error(`falta la foto ${k}`); return `auto/${k}.jpg`; }
    if (v.startsWith('@credito:')) { const f = fotos[v.slice(9)]; if (!f) throw new Error(`falta la foto ${v.slice(9)}`); return creditoDe(f); }
    const r = /^@([\w-]+)(?:\.(voz|fin))?(?::([^#+]+?)(?:#(\d+))?)?([+-][\d.]+)?$/.exec(v);
    if (!r) throw new Error(`marcador inválido: ${v}`);
    const [, k, prop, palabra, nth, off] = r; const p = partes[k];
    if (!p) throw new Error(`no hay parte «${k}» (${v})`);
    let t = prop === 'voz' ? p.at : prop === 'fin' ? p.fin : p.T;
    if (palabra) {
      let x = p.w.filter((q) => limpia(q.w) === limpia(palabra))[(Number(nth) || 1) - 1];
      // La voz a veces pega dos palabras en una («calle Florida») o parte un año: se busca la que la contiene.
      if (!x) x = p.w.filter((q) => limpia(q.w).includes(limpia(palabra)))[(Number(nth) || 1) - 1];
      if (!x) throw new Error(`la parte «${k}» no dice «${palabra}» (dice: ${p.w.map((q) => q.w).join(' ')})`);
      t = p.at + x.t;
    }
    return +(t + (off ? Number(off) : 0)).toFixed(3);
  };
  const c = { red: s.stem, zonaAbajo: Math.max(s.zonaAbajo ?? 0, ZONA_ABAJO), musica: 'silencio.mp3', musicaDesde: 0, beat: B, segs, palabras, ...resolver(s.corte), fin2 };
  return { c, fin: fin2, drop: resolver(s.drop) };
}

/* ---------- Tipo "dias" (Gratis y bueno) ---------- */
function armarDias(s, m, fotos) {
  const B = m.beat, arriba = (t) => Math.ceil(t / B - 1e-6) * B, rate = s.rate ?? RATE_PRINCIPAL;
  const v = [], partes = []; let t = 0.02;
  for (const [i, seg] of s.segmentos.entries()) {
    const w = voz(seg.texto, join(AUTO, 's-' + seg.k), rate);
    const at = i === 0 ? 0.02 : arriba(t + Math.max(0.3, aireDePregunta(s.stem, s.segmentos[i - 1].texto)));
    w.forEach((x) => v.push({ ...x, t: x.t + at }));
    partes.push({ archivo: join(AUTO, 's-' + seg.k + '.mp3'), at });
    const e = w[w.length - 1]; t = at + e.t + e.d;
  }
  execFileSync('ffmpeg', ['-v', 'error', '-y', ...partes.flatMap((x) => ['-i', x.archivo]), '-filter_complex',
    partes.map((x, i) => `[${i}]adelay=${Math.round(x.at * 1000)}:all=1[a${i}]`).join(';') + ';' + partes.map((_, i) => `[a${i}]`).join('') +
    `amix=inputs=${partes.length}:normalize=0`, '-ar', '48000', join(AUTO, 'voz.mp3')]);
  const desde = arriba(t + 0.35);
  const cv = cierre(voz(s.cierre, join(AUTO, 'cierre'), rate), desde);
  const pal = [...v, ...cv.palabras], ult = pal[pal.length - 1];
  const g = s.gancho;
  const dias = s.anclas.dias.map((w) => buscar(v, w).t - 0.1);
  const tres = buscar(v, s.anclas.tres, dias[2]).t - 0.1;
  const gratis = buscar(v, s.anclas.gratis, tres).t;
  const guarda = buscar(v, s.anclas.guarda, gratis).t - 0.1;
  // El sello no tapa el listado antes de que se lean los tres planes (dueño 29/12/2026); siempre se ve casi un segundo.
  const tSello = Math.max(buscar(v, g.enSello).t, Math.min(4.2, dias[0] - 0.9));
  const DIAS = s.dias.map((d, i) => ({
    ...d,
    claves: d.claves.map((w) => buscar(v, w, dias[i]).w), // el molde las busca tal cual
    planos: d.planos.map((p) => ({ src: `auto/${p.foto}.jpg`, a: p.a, b: p.b, credito: creditoPlano(fotos[p.foto]) })),
  }));
  const fin = ult.t + ult.d + 1.6;
  const c = {
    red: s.stem, voz: 'auto/voz.mp3', palabras: pal, musica: 'silencio.mp3', musicaDesde: 0, zonaAbajo: Math.max(s.zonaAbajo ?? 0, ZONA_ABAJO),
    web: { voz: 'auto/cierre.mp3', desde, lineas: s.web.lineas, marca: cv.marca },
    gancho: { lineas: g.lineas, tiempos: g.en.map((w) => buscar(v, w).t), sello: g.sello, tSello, fecha: g.fecha },
    a: { dias, tres, gratis, guarda, fin },
    guarda: s.guarda, icono: s.icono ?? 'guardar', dias: DIAS, etiqueta: s.etiqueta, total: s.total, remate: s.remate,
  };
  return { c, fin, drop: dias[1] + 0.1 };
}

/** «Plan según el cielo»: el número de la pantalla es el pronóstico real del día de la pieza. Un modelo sin fecha lleva "ejemplo". */
async function pronosticoDe(s) {
  if (/^reserva-/.test(s.stem)) return { ...s.cielo.ejemplo, fuente: 'Muestra del molde: pronóstico de ejemplo' };
  const fecha = s.stem.slice(0, 10), dia = (await conReintentos('pronóstico', bajarPronostico))[fecha];
  if (!dia) throw new Error(`Open-Meteo no da pronóstico para el ${fecha}`);
  if (!CIELOS[s.cielo.tipo].sigue(dia)) throw new Error(`el pronóstico del ${fecha} ya no es de ${s.cielo.tipo} (${Math.round(dia.max)} °C, lluvia ${Math.round(dia.lluvia)} %): va otro molde`);
  return pastilla(fecha, s.cielo.tipo, dia, fechaBA());
}

async function main() {
  const archivo = process.argv[2];
  if (!archivo || !existsSync(archivo)) throw new Error('uso: auto-pieza.mjs remotion/moldes/auto/piezas/<stem>.json');
  const principal = JSON.parse(readFileSync(archivo, 'utf8'));
  // Tercer argumento opcional: el corte por red a armar (tiktok | youtube; moldes-auto.yml). Ver cortes.mjs.
  const corte = process.argv[3];
  const s = corte ? conCorte(principal, corte) : principal;
  // Los controles de repetidos ya los pasó el video principal (y la pieza ya puede estar en la cola).
  if (!corte) {
    // Control previo (dueño 20/12/2026): pieza nueva sin cortes de TikTok y YouTube, o con un corte más largo que el máximo de su red.
    const malos = problemasDeCortes(principal.stem, principal, conCorte);
    if (malos.length) throw new Error(`cortes por red:\n  ${malos.join('\n  ')}`);
    const gratis = problemasDeGratis(principal, eventosDeAgenda());
    if (gratis.length) throw new Error(`«gratis este finde» sin eventos:\n  ${gratis.join('\n  ')}`);
    const rondas = s.componente === 'barrio' ? problemasDeRondas(s.corte?.items) : [];
    if (rondas.length) throw new Error(`¿De qué barrio es?:\n  ${rondas.join('\n  ')}`);
    if (!/^reserva-/.test(s.stem)) { // una reserva no tiene fecha: la repetición la cuida reemplazo.mjs (45 días)
      controlarRepetidos(s);
      controlarRotacion(s);
    }
  }

  mkdirSync(AUTO, { recursive: true });
  cpSync(join(RAIZ, 'base'), PUB, { recursive: true });
  // Comercial2 y Mito importan las medidas de las fotos del 16 y el 17/12: en la corrida automática van vacías.
  for (const d of ['p16', 'p17']) { mkdirSync(join(PUB, d), { recursive: true }); writeFileSync(join(PUB, d, 'medidas.json'), '{}'); }
  // El molde recibe una cortina muda: la música, con su drop, la pone AutoRoot.tsx por fuera.
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo', '-t', '1', join(PUB, 'silencio-cortina.mp3')]);

  const m = s.musica?.titulo ? await musica(s.musica) : { musica: s.musica, musicaDesde: s.musicaDesde ?? 0, beat: 60 / s.bpm };

  const medidas = {}, fotos = {};
  for (const [k, f] of Object.entries(s.fotos)) {
    const src = `auto/${k}.jpg`;
    const r = f.prensa ? await fotoPrensa(f.prensa, s.fuentes, join(PUB, src))
      : f.cuadro ? await fotoCuadro(f.cuadro, join(PUB, src))
      : f.flickr ? await fotoFlickr(f.flickr, join(PUB, src))
      : f.pexels ? await fotoPexels(f.pexels, join(PUB, src)) : await fotoCommons(f.file, join(PUB, src));
    medidas[src] = r.medida; fotos[k] = r;
    console.log(`foto ${k}: ${f.file ?? (f.pexels ? 'pexels ' + f.pexels : f.cuadro ? 'cuadro ' + f.cuadro : f.flickr ? 'flickr ' + f.flickr : 'prensa ' + f.prensa.url)} ${r.medida.join('×')} · ${r.autor}, ${r.lic}`);
  }

  // Dueño, 29/12/2026: «tienen que ser las mejores». Una foto estirada a más del doble sale borrosa en el celular.
  if (s.stem >= MIRADA_DESDE) {
    const borrosas = problemasDeEstirada(s, fotos);
    if (borrosas.length) throw new Error(`fotos:\n  ${borrosas.join('\n  ')}`);
  }

  const { c, fin, drop } = (s.tipo ?? 'dias') === 'segmentos' ? armarSegmentos(s, m, fotos) : armarDias(s, m, fotos);
  if (s.componente === 'rincon') {
    c.gancho.respuesta = respuestaDelGancho(s); // el sello dice lo mismo que la voz (dueño, 27/12/2026)
    c.mapa.m = await mapaRincon(s); // calles reales de OpenStreetMap
  }
  if (s.componente === 'salida') {
    c.mapa = await mapaSalida(s); // calles y recorrido a pie reales (28/12/2026)
    prepararSalida(c, c.mapa);
  }
  if (s.componente === 'cielo') c.pron = await pronosticoDe(s);
  // Tope de duración de la red (video-por-red.json): un corte largo nunca se publica; el control mide el audio ya armado.
  // También el principal (22/12/2026: el Autódromo salía de 54 s con tope de 45 en Instagram).
  const largo = errorDeDuracion(corte ?? 'principal', fin);
  if (largo) throw new Error(largo);
  console.log('voz:', c.palabras.map((x) => x.w).join(' '));
  const audio = { drop, beat: m.beat, musica: m.musica, musicaDesde: m.musicaDesde, fin };
  writeFileSync(join(AUTO, 'corte.json'), JSON.stringify({ stem: s.stem, componente: s.componente, medidas, c, audio, fin }, null, 1));
  writeFileSync(join(AUTO, 'creditos.json'), JSON.stringify({ fotos, musica: s.musica }, null, 1));
  console.log(`listo: ${fin.toFixed(1)} s, drop ${drop.toFixed(2)} s (${Math.round((drop / fin) * 100)} %)`);
}

// Solo corre como comando: los tests importan fotoPrensa y dominioBase sin armar nada.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((e) => { console.error('auto-pieza:', e.message); if (process.env.GITHUB_ACTIONS) console.log(`::error::${String(e.message).replace(/\s+/g, ' ').slice(0, 600)}`); /* a la vista sin entrar al registro (27/12/2026) */ process.exit(1); });
}
