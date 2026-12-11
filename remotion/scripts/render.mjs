// Arma un video de Remotion listo para publicar: material, render, volumen a -14 LUFS y +faststart.
// Lo llama el robot (scripts/social/video.mjs) para las publicaciones con bloque "remotion"; sirve también a mano.
//
//   node remotion/scripts/render.mjs content/social/cola/2026-12-06-3.json public/redes/v/2026-12-06-3.mp4 \
//        --musica-id latin-industries --musica-archivo .cache/musica/latin-industries.mp3
//   node remotion/scripts/render.mjs remotion/guiones/ejemplo-versus.json remotion/out/ejemplo-versus.mp4
//
// El JSON puede ser un guion (remotion/guiones/) o una publicación de la cola (se usa su bloque "remotion").
// Imprime una línea JSON al final: { ok, segundos, mb, musica, plantilla, look }.
import { execFileSync, spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, renameSync, rmSync, statSync } from 'node:fs';
import path from 'node:path';
import { ffmpegBin } from '../../scripts/social/tempo.mjs';
import { asegurarMapa, mapaDeParadas, recuadro } from '../../scripts/social/mapa-real.mjs';
import { REMOTION, prepararFijos, prepararFotos, prepararMusica } from './preparar.mjs';

const arg = (k) => {
  const i = process.argv.indexOf(k);
  return i > 0 ? process.argv[i + 1] : null;
};

/** Mide el volumen y lo deja en -14 LUFS (dos pasadas, lineal) copiando el video tal cual. */
export function normalizar(entrada, salida, bin = ffmpegBin()) {
  // loudnorm escribe su medición en stderr.
  const medir = spawnSync(bin, ['-hide_banner', '-i', entrada, '-vn', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', process.platform === 'win32' ? 'NUL' : '/dev/null'], { encoding: 'utf8' }).stderr;
  const j = JSON.parse(medir.slice(medir.lastIndexOf('{'), medir.lastIndexOf('}') + 1));
  const af = `loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=${j.input_i}:measured_TP=${j.input_tp}:measured_LRA=${j.input_lra}:measured_thresh=${j.input_thresh}:offset=${j.target_offset}:linear=true`;
  execFileSync(bin, ['-hide_banner', '-loglevel', 'error', '-y', '-i', entrada, '-c:v', 'copy', '-af', af, '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', salida]);
  return Number(j.input_i);
}

/** [lat, lon] de cada lugar del sitio (src/places/coords.ts, generado desde OpenStreetMap), para el mini-mapa. */
export function coordsDelSitio(file = path.join(REMOTION, '..', 'src/places/coords.ts')) {
  if (!existsSync(file)) return {};
  const out = {};
  for (const [, id, lat, lon] of readFileSync(file, 'utf8').matchAll(/'([a-z0-9-]+)':\s*\[(-?\d+\.\d+),\s*(-?\d+\.\d+)\]/g)) out[id] = [Number(lat), Number(lon)];
  return out;
}

/**
 * Completa el guion con lo que sale de la publicación y del sitio: formato editorial y clima (etiquetas), coordenadas
 * de cada parada (mini-mapa) y la voz con marcas por palabra (subtítulos activos). `voz`: base de voz.mjs
 * (<base>.mp3 + <base>.palabras.json) o null.
 */
export function completarGuion(g, datos = {}, { voz = null, coords = coordsDelSitio(), cierre = null } = {}) {
  // Cierre rotativo (dueño, 06/12/2026): la placa final dice lo mismo que la voz, desde content/social/voz_registro.json.
  const idCierre = cierre ?? datos.voz?.cierre ?? null;
  const regVoz = path.join(REMOTION, '..', 'content/social/voz_registro.json');
  if (idCierre && existsSync(regVoz)) {
    const c = JSON.parse(readFileSync(regVoz, 'utf8')).cierres?.find((x) => x.id === idCierre);
    if (c?.lineas?.length === 2) g.cierre = { ...(g.cierre ?? { sitio: 'chehagamos.com' }), lineas: [...c.lineas] };
  }
  if (!g.formato && datos.formatoEditorial) g.formato = datos.formatoEditorial;
  // Formatos nuevos del motor evolutivo: la etiqueta sale del registro vivo (content/social/formatos_activos.json).
  const registro = path.join(REMOTION, '..', 'content/social/formatos_activos.json');
  if (g.formato && !g.formatoNombre && existsSync(registro)) g.formatoNombre = JSON.parse(readFileSync(registro, 'utf8')).formatos?.find((f) => f.id === g.formato)?.nombre;
  if (!g.clima && datos.clima) g.clima = { tipo: datos.clima.tipo, temp: datos.clima.temp };
  for (const p of g.paradas ?? []) if (!p.coords && p.lugar && coords[p.lugar]) p.coords = coords[p.lugar];
  // Mapa real de OpenStreetMap (dueño, 08/12/2026: "que sea real, no una referencia"); sin datos guardados, null.
  g.mapa = mapaDeParadas(g.paradas);
  if (voz && existsSync(`${voz}.mp3`) && existsSync(`${voz}.palabras.json`)) {
    mkdirSync(path.join(REMOTION, 'public', 'voz'), { recursive: true });
    const archivo = `voz/${path.basename(voz)}.mp3`;
    copyFileSync(`${voz}.mp3`, path.join(REMOTION, 'public', archivo));
    g.voz = { archivo, palabras: JSON.parse(readFileSync(`${voz}.palabras.json`, 'utf8')) };
    // Voz respirada: el tramo de cada bloque marca los cortes de escena (voz.mjs → <base>.bloques.json).
    if (existsSync(`${voz}.bloques.json`)) g.voz.bloques = JSON.parse(readFileSync(`${voz}.bloques.json`, 'utf8'));
  }
  return g;
}

/**
 * Mezcla (dueño, 06/12/2026: "presencia musical con groove", ducking suave, que suba en las pausas). Relativo a la voz:
 * la música sola queda 1 dB debajo (≈ -15 LUFS cuando el video termina en -14), en las pausas 5 dB debajo y mientras
 * habla 10 dB debajo. Se mide la voz y el tema y se pasa a volúmenes lineales para Remotion.
 */
// Niveles de la música respecto de la voz (dB, medidos en LUFS). Composé del 06/12/2026: arranque arriba con el
// golpe del tema, unos 15 dB debajo mientras habla, sube en las pausas y remata con el cierre.
export const MEZCLA_DB = { sola: -1, gancho: -4, pausa: -5, bajo: -15, cierre: -8 };
export function lufsDe(file, bin = ffmpegBin()) {
  const err = spawnSync(bin, ['-hide_banner', '-nostats', '-i', file, '-af', 'loudnorm=print_format=json', '-f', 'null', process.platform === 'win32' ? 'NUL' : '/dev/null'], { encoding: 'utf8' }).stderr ?? '';
  const m = err.match(/"input_i" : "(-?[\d.]+)"/);
  return m ? Number(m[1]) : null;
}
export function mezclaDe(lufsVoz, lufsMusica, db = MEZCLA_DB) {
  if (lufsVoz == null || lufsMusica == null || !Number.isFinite(lufsVoz) || !Number.isFinite(lufsMusica)) return null;
  const lin = (rel) => Math.min(1, Math.round(10 ** ((lufsVoz + rel - lufsMusica) / 20) * 1000) / 1000);
  return Object.fromEntries(Object.entries(db).map(([k, v]) => [k, lin(v)]));
}

export async function renderizar(json, salida, { musicaId = null, musicaArchivo = null, voz = null, cierre = null, crf = 21, log = console.log } = {}) {
  const datos = JSON.parse(readFileSync(json, 'utf8'));
  const g = completarGuion(structuredClone(datos.remotion ?? datos), datos, { voz, cierre });
  // Si el mapa de estas paradas no está bajado, se baja ahora (si Overpass no responde, el video va sin mapa).
  const pts = (g.paradas ?? []).map((p) => p.coords).filter(Boolean);
  if (!g.mapa && pts.length) g.mapa = await asegurarMapa(recuadro(pts));
  await prepararFotos(g, { log });
  const segundosVoz = g.voz?.bloques?.length ? g.voz.bloques.at(-1).hasta + 2 : 0;
  await prepararMusica(g, { id: musicaId ?? g.musica?.id, archivo: musicaArchivo, minimo: segundosVoz });
  if (g.voz?.bloques?.length) g.mezcla = mezclaDe(lufsDe(path.join(REMOTION, 'public', g.voz.archivo)), lufsDe(path.join(REMOTION, 'public', 'musica', `${g.musica.id}.mp3`))) ?? undefined;
  prepararFijos();
  // Import dinámico con nombre en variable y @vite-ignore: los tests (vitest) importan este archivo por `mezclaDe` y
  // en CI no están las dependencias de remotion/; así Vite no intenta resolverlas (06/12/2026).
  const [bundler, renderer] = ['@remotion/bundler', '@remotion/renderer'];
  const { bundle } = await import(/* @vite-ignore */ bundler);
  const { renderMedia, selectComposition } = await import(/* @vite-ignore */ renderer);
  const serveUrl = await bundle({ entryPoint: path.join(REMOTION, 'src/index.ts'), rootDir: REMOTION, publicDir: path.join(REMOTION, 'public') });
  // Chequeo de choques (dueño, 11/12/2026): antes de renderizar se miden los cuadros con Chrome y, si alguna escena
  // pisa texto con mapa o subtítulos, se rearma con un recorte de la maqueta (mapa más chico, sin porqué, título menor).
  // Nunca frena ni demora la publicación: si el chequeo falla o se pasa de tiempo, se arma igual y queda el aviso.
  let choques = null;
  if (!process.env.SIN_CHOQUES) {
    try {
      const { chequearChoques } = await import('./choques.mjs');
      choques = await chequearChoques(g, { serveUrl, log });
      log(choques.ok ? `choques: ${choques.revisados} cuadros sin choques${Object.keys(choques.niveles).length ? `, con recortes ${JSON.stringify(choques.niveles)}` : ''}` : `choques SIN ARREGLO (${choques.residuales.length}): ${choques.residuales.map((p) => p.detalle).join('; ')}`);
    } catch (e) {
      log(`choques: el chequeo no pudo correr (${String(e.message).slice(0, 120)}); se arma sin recortes`);
      g.maqueta = undefined;
    }
  }
  const inputProps = { g };
  const composition = await selectComposition({ serveUrl, id: 'Cola', inputProps });
  const tmp = path.join(REMOTION, 'out', `.${path.basename(salida)}`);
  mkdirSync(path.dirname(tmp), { recursive: true });
  mkdirSync(path.dirname(path.resolve(salida)), { recursive: true });
  let ultimo = -1;
  await renderMedia({
    composition,
    serveUrl,
    codec: 'h264',
    crf,
    pixelFormat: 'yuv420p',
    outputLocation: tmp,
    inputProps,
    onProgress: ({ progress }) => {
      const p = Math.floor(progress * 10);
      if (p !== ultimo) log(`render ${p * 10}%`);
      ultimo = p;
    },
  });
  const lufs = normalizar(tmp, salida);
  rmSync(tmp, { force: true });
  // Cloudflare Pages no sirve archivos de más de 25 MiB: si se pasa, se vuelve a comprimir un poco más.
  let mb = statSync(salida).size / 1e6;
  if (mb > 22) {
    const menos = `${salida}.tmp.mp4`;
    execFileSync(ffmpegBin(), ['-hide_banner', '-loglevel', 'error', '-y', '-i', salida, '-c:v', 'libx264', '-crf', '25', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-movflags', '+faststart', menos]);
    renameSync(menos, salida);
    mb = statSync(salida).size / 1e6;
  }
  return { ok: true, segundos: Math.round((composition.durationInFrames / composition.fps) * 10) / 10, mb: Math.round(mb * 10) / 10, lufsAntes: lufs, musica: g.musica, plantilla: g.plantilla ?? 'lista', mapa: g.paradas.some((p) => p.coords) ? Boolean(g.mapa) : null, look: g.look ?? null, formato: g.formato ?? null, voz: Boolean(g.voz), bloques: g.voz?.bloques ?? null, choques: choques ? { ok: choques.ok, cuadros: choques.revisados, recortes: choques.niveles, sinArreglo: choques.residuales?.map((p) => p.detalle) ?? [] } : null, mezcla: g.mezcla ?? null, fotos: [...new Set([...(g.gancho?.fotos ?? []), ...g.paradas.flatMap((p) => p.fotos)].map((f) => f.id))] };
}

if (process.argv[1]?.endsWith('render.mjs')) {
  const [json, salida] = process.argv.slice(2);
  if (!json || !salida) throw new Error('Uso: node remotion/scripts/render.mjs <guion o publicación.json> <salida.mp4> [--musica-id id --musica-archivo f.mp3] [--voz .cache/voz/<stem>] [--cierre <id>] [--crf 21]');
  const r = await renderizar(json, salida, { musicaId: arg('--musica-id'), musicaArchivo: arg('--musica-archivo'), voz: arg('--voz'), cierre: arg('--cierre'), crf: Number(arg('--crf') ?? 21), log: (m) => console.error(m) });
  console.log(JSON.stringify(r));
}
