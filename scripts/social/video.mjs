// Video vertical (1080×1920, 9:16) a partir de las placas del día, para Reels y TikTok.
// Dos modos:
// - Animado (el de ahora): render.mjs dibuja cuadros verticales nativos por PASOS (NN-K.jpg: primero el título, después
//   cada línea). Acá se encadenan con fundidos cortos entre pasos, para que el texto aparezca de a una línea, y una
//   transición distinta entre placas (según el estilo). Música de licencia libre debajo.
// - Clásico (publicaciones viejas): placas 4:5 con zoom suave sobre su versión desenfocada.
// - Remotion (dueño, 04/12/2026): si la publicación trae un bloque "remotion" (el guion), el video lo arma
//   remotion/scripts/render.mjs con fotos de Pexels, cortes al compás y un look que no se repite (variedad.mjs).
// Necesita ffmpeg (en GitHub Actions se instala desde Ubuntu). Uso:
//   node scripts/social/video.mjs AAAA-MM-DD   → public/redes/v/AAAA-MM-DD.mp4
// Los videos de más de 10 días se borran (ya se publicaron; no tiene sentido servirlos).
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { VIDEO_QUALITY, videoProblems } from './calidad.mjs';
import { estaPodada } from './podar-medios.mjs';
import { queueStems } from './validate.mjs';
import { LOCAL, chooseMusic, musicHistory, temaFuera, trackById } from './musica.mjs';
import { LOUDNORM, mixAudio, sfxCues } from './audio-mix.mjs';
import { SFX } from './sfx.mjs';
import { bloquesDe, conCierre, generarVoz, generarVozBloques, ORDEN_TURNOS, quienPara } from './voz.mjs';
import { vozDePieza } from './voz-evolutiva.mjs';
import { CB_DIR, cbLista, generarVozCb, segmentosCb } from './voz-cb.mjs';
import { elegirPistaPropia, pistasGroove, vibraDe } from './musica-propia.mjs';
import { historial, remotionProblems } from './variedad.mjs';
import { ZONAS_VERSION, yaPublicada, zona } from './zonas-seguras.mjs';
import { coordsLugar, mapaDeParadas } from './mapa-real.mjs';
import { numerosAlDia, numerosVisibles } from './puestos.mjs';
import { fechaBA } from '../../src/lib/fechaBA.ts';

/** Paradas con coordenadas (las del guion o las del lugar del sitio), para saber si su mapa real ya está bajado. */
const conCoords = (paradas = []) => paradas.map((p) => ({ coords: p.coords ?? (p.lugar ? coordsLugar(p.lugar) : null) }));

const SECONDS = 3.2;
const FADE = 0.4;
const STEP_FADE = 0.18;
const FPS = 30;

/**
 * Música de los reels: la elige scripts/social/musica.mjs (catálogo de temas CC BY 4.0, ninguno repetido en 7 días).
 * Sin elección (ejemplos de formato), suena el tema guardado por defecto.
 */
export const DEFAULT_TRACK = { id: 'bossa-antigua', file: LOCAL['bossa-antigua'] };

export const TRANSITIONS = {
  naranja: ['slideleft', 'smoothup', 'slideleft', 'circleopen'],
  noche: ['fadeblack', 'circleopen', 'fadeblack', 'smoothleft'],
  papel: ['wipeleft', 'smoothup', 'wiperight', 'smoothdown'],
  foto: ['fade', 'zoomin', 'fade', 'smoothleft'],
};

/**
 * Zona segura universal 9:16 (zonas-seguras.json, la intersección de TikTok, Reels, Shorts, Reels de Facebook e
 * historias): arriba 290 px, abajo 560 px, izquierda 80 px y derecha 200 px. En el modo clásico la placa 4:5 se achica
 * para entrar en esa franja (840×1050, de y=290 a y=1340); en el animado, render.mjs ya dibuja dentro de la zona.
 */
const ZV = zona('vertical');
export const FG = { w: 840, h: 1050, x: ZV.x, y: ZV.y };

/**
 * Cuánto dura cada placa en pantalla. El video se entiende SIN texto en la publicación ni sonido: todo lo dice la
 * placa, así que cada una dura lo que lleva leerla (≈3,5 palabras por segundo + 1,2 s para ubicarse), entre 2,5 y 6 s.
 */
export function slideSeconds(slide) {
  if (!slide) return SECONDS;
  const words = [slide.title, slide.subtitle, ...(slide.lines ?? [])].filter(Boolean).join(' ').split(/\s+/).filter(Boolean).length;
  const s = 1.2 + words / 3.5;
  return Math.round(Math.min(6, Math.max(2.5, s)) * 10) / 10;
}

/**
 * Placas con voz (dueño, 07/12/2026: todo video lleva locución): cada placa dura lo que su bloque de voz (portada =
 * golpe + promesa, una placa por parada, la de cierre con el cierre hablado). Si no coinciden, null y queda el tiempo
 * de lectura. Mínimo 2 s por placa; la última suma 0,6 s de aire.
 */
export function segundosConVoz(n, bloques) {
  if (!Array.isArray(bloques) || bloques.length !== n || n < 2) return null;
  return bloques.map((b, i) => {
    const fin = i < n - 1 ? bloques[i + 1].desde : b.hasta + 0.6;
    return Math.round(Math.max(2, fin - b.desde) * 100) / 100;
  });
}

/** Audio: la música recortada al largo del video, con fundido de entrada y de salida; o silencio. */
// Volumen estándar (-14 LUFS), música de cortina fija bajo la voz y efectos: scripts/social/audio-mix.mjs.
export { LOUDNORM };

// Calidad alta (pedido del dueño, 03/12/2026: "imágenes pixeladas"): CRF 18 casi sin pérdida visible, con techo de
// bitrate para que Instagram, TikTok, Facebook y YouTube no lo recompriman de más.
const encode = (out) => ['-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-maxrate', '5M', '-bufsize', '10M', '-r', String(FPS), '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-c:a', 'aac', '-b:a', '128k', '-shortest', '-movflags', '+faststart', out];

/** Modo clásico: placas 4:5 con zoom suave sobre su versión desenfocada. */
export function videoArgs(images, out, seconds = images.map(() => SECONDS), music = null, { voice = null, sfx = null } = {}) {
  const inputs = images.flatMap((f) => ['-i', f]);
  const parts = images.map((_, i) => {
    const frames = Math.round(seconds[i] * FPS);
    return (
      `[${i}:v]split=2[a${i}][b${i}];` +
      `[a${i}]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,boxblur=40:2,eq=brightness=-0.18,loop=${frames - 1}:1:0,setpts=N/${FPS}/TB[bg${i}];` +
      `[b${i}]scale=${FG.w * 2}:${FG.h * 2},zoompan=z='min(1+0.0009*on,1.06)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${frames}:s=${FG.w}x${FG.h}:fps=${FPS}[fg${i}];` +
      `[bg${i}][fg${i}]overlay=${FG.x}:${FG.y},format=yuv420p,setsar=1[c${i}]`
    );
  });
  let chain = '';
  let last = 'c0';
  let t = 0;
  const cuts = [];
  for (let i = 1; i < images.length; i++) {
    t += seconds[i - 1] - FADE;
    cuts.push(t);
    chain += `;[${last}][c${i}]xfade=transition=fade:duration=${FADE}:offset=${t.toFixed(2)}[x${i}]`;
    last = `x${i}`;
  }
  const total = (t + seconds.at(-1)).toFixed(2);
  const a = mixAudio(images.length, total, { music, voice, sfx: sfxCues(cuts, sfx) });
  return ['-y', ...inputs, ...a.input, '-filter_complex', parts.join(';') + chain + a.filter, '-map', `[${last}]`, '-map', a.map, ...encode(out)];
}

/**
 * Pasos de una placa: cuánto queda cada cuadro en pantalla. El primero (título) se lee rápido, cada línea nueva
 * suma su lectura, y el último paso se queda lo que falte para completar el tiempo de la placa.
 */
export function stepSeconds(nSteps, total) {
  if (nSteps <= 1) return [total];
  const first = 1.0;
  const mid = 0.75;
  const rest = Math.max(1.6, total - first - mid * (nSteps - 2));
  return [first, ...Array(nSteps - 2).fill(mid), rest].map((s) => Math.round(s * 100) / 100);
}

/**
 * Modo animado: segmentos (un cuadro vertical cada uno) encadenados. Entre pasos de la misma placa, fundido corto
 * (el texto “aparece”); entre placas, la transición del estilo. Un zoom muy leve por segmento da vida al cuadro.
 * segments: [{ file, seconds, slide }] en orden; slide = índice de la placa a la que pertenece.
 */
export function animatedArgs(segments, out, { transitions = TRANSITIONS.naranja, music = null, voice = null, sfx = null } = {}) {
  const inputs = segments.flatMap((s) => ['-loop', '1', '-t', String(s.seconds + FADE), '-i', s.file]);
  const parts = segments.map((s, i) => `[${i}:v]scale=1080:1920,setsar=1,fps=${FPS},format=yuv420p[c${i}]`);
  let chain = '';
  let last = 'c0';
  let t = 0;
  let k = 0;
  const cuts = [];
  for (let i = 1; i < segments.length; i++) {
    const newSlide = segments[i].slide !== segments[i - 1].slide;
    const d = newSlide ? FADE : STEP_FADE;
    const kind = newSlide ? transitions[k++ % transitions.length] : 'fade';
    t += segments[i - 1].seconds - (newSlide ? FADE : STEP_FADE);
    if (newSlide) cuts.push(t);
    chain += `;[${last}][c${i}]xfade=transition=${kind}:duration=${d}:offset=${t.toFixed(2)}[x${i}]`;
    last = `x${i}`;
  }
  const total = (t + segments.at(-1).seconds).toFixed(2);
  const a = mixAudio(segments.length, total, { music, voice, sfx: sfxCues(cuts, sfx) });
  return ['-y', ...inputs, ...a.input, '-filter_complex', parts.join(';') + chain + a.filter, '-map', `[${last}]`, '-map', a.map, ...encode(out)];
}

/** Zoom de ffmpeg (zoompan) para cada movimiento. frames = cuadros del segmento. */
export function motionFilter(motion, frames) {
  const F = Math.max(1, frames);
  const center = `x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)'`;
  const z = {
    in: `z='1+0.10*on/${F}':${center}`,
    // Dos tramos seguidos del mismo acercamiento (portada y primer plan del paseo, sobre la misma foto).
    'in-a': `z='1+0.05*on/${F}':${center}`,
    'in-b': `z='1.05+0.05*on/${F}':${center}`,
    out: `z='1.10-0.10*on/${F}':${center}`,
    pan: `z='1.12':x='(iw-iw/zoom)*on/${F}':y='ih/2-(ih/zoom/2)'`,
    // De cerca (×1,5, lo que aguanta el fondo en alta sin pixelarse) a la foto entera en las tres cuartas partes del
    // segmento; después queda quieta.
    reveal: `z='max(1,1.5-0.5*on/${Math.round(F * 0.75)})':${center}`,
    none: `z='1':${center}`,
  }[motion] ?? `z='1':${center}`;
  return `zoompan=${z}:d=${F}:s=1080x1920:fps=30`;
}

/**
 * Formatos nuevos: cada segmento es un fondo que se mueve (zoompan) con una capa de texto quieta encima. Entre
 * segmentos del mismo plan (el "¿dónde es?" y la respuesta) va un fundido corto; entre planes, la transición del estilo.
 * segments: [{ bg, overlay?, seconds, motion, slide }].
 */
export function formatArgs(segments, out, { transitions = TRANSITIONS.naranja, music = null, voice = null, sfx = null } = {}) {
  const inputs = [];
  const parts = [];
  let n = 0;
  const add = (...args) => (inputs.push(...args), n++);
  segments.forEach((s, i) => {
    const frames = Math.round((s.seconds + FADE) * FPS);
    let chain;
    if (s.clipFile) {
      // Clip filmado: recortado a vertical, a 30 cuadros y, si es corto, estirando el último cuadro.
      const bgIn = add('-ss', String(s.clip?.start ?? 0), '-i', s.clipFile);
      const base = `[${bgIn}:v]fps=${FPS},tpad=stop_mode=clone:stop_duration=${(s.seconds + FADE).toFixed(2)},trim=end_frame=${frames},setpts=PTS-STARTPTS`;
      if (clipFramed(s.clip)) {
        // Clip que no alcanza para llenar el vertical sin estirarse (más de 1,15×): va enmarcado y nítido, a lo ancho,
        // sobre una copia desenfocada y oscurecida que llena la pantalla (mismo criterio que las fotos chicas).
        const y = 300;
        parts.push(
          `${base},split[f${i}][g${i}]`,
          `[g${i}]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,boxblur=24:2,eq=brightness=-0.18[b${i}]`,
          `[f${i}]scale=1080:-2:flags=lanczos[s${i}]`,
        );
        chain = `[b${i}][s${i}]overlay=0:${y},setsar=1`;
      } else chain = `${base},scale=1080:1920:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:1920,setsar=1`;
    } else {
      const bgIn = add('-i', s.bg);
      chain = `[${bgIn}:v]scale=${2 * 1080}:${2 * 1920}:flags=lanczos,${motionFilter(s.motion, frames)},setsar=1`;
    }
    if (s.overlay) {
      const ovIn = add('-i', s.overlay);
      parts.push(`${chain}[m${i}]`, `[${ovIn}:v]format=rgba,loop=${frames - 1}:1:0,setpts=N/${FPS}/TB[o${i}]`, `[m${i}][o${i}]overlay=0:0:shortest=1,format=yuv420p[c${i}]`);
    } else parts.push(`${chain},format=yuv420p[c${i}]`);
  });
  let chain = '';
  let last = 'c0';
  let t = 0;
  let k = 0;
  const cuts = [];
  for (let i = 1; i < segments.length; i++) {
    const same = segments[i].slide === segments[i - 1].slide;
    const d = same ? STEP_FADE : FADE;
    const kind = same ? 'fade' : transitions[k++ % transitions.length];
    t += segments[i - 1].seconds - (same ? STEP_FADE : FADE);
    if (!same) cuts.push(t);
    chain += `;[${last}][c${i}]xfade=transition=${kind}:duration=${d}:offset=${t.toFixed(2)}[x${i}]`;
    last = `x${i}`;
  }
  const total = (t + segments.at(-1).seconds).toFixed(2);
  const a = mixAudio(n, total, { music, voice, sfx: sfxCues(cuts, sfx) });
  return ['-y', ...inputs, ...a.input, '-filter_complex', parts.join(';') + chain + a.filter, '-map', `[${last}]`, '-map', a.map, ...encode(out)];
}

/**
 * Duración de una placa animada: el texto se revela de a una línea y se lee mientras aparece, así que dura menos que
 * la estática (≈4,5 palabras por segundo + 0,9 s, entre 2,2 y 4,6 s) más un respiro corto por cada aparición.
 * Un reel de 5 planes queda en unos 25 s.
 */
export function animatedSeconds(slide, steps = 1) {
  if (!slide) return SECONDS;
  const words = [slide.title, slide.subtitle, ...(slide.lines ?? [])].filter(Boolean).join(' ').split(/\s+/).filter(Boolean).length;
  const base = Math.min(4.6, Math.max(2.2, 0.9 + words / 4.5));
  return Math.round((base + 0.25 * (steps - 1)) * 10) / 10;
}

/** Segmentos del modo animado a partir de los cuadros NN-K.jpg y de la duración de cada placa. */
export function segmentsFrom(files, slides, porPlaca = null) {
  const bySlide = new Map();
  for (const f of files) {
    const m = f.match(/(\d\d)-(\d)\.jpg$/);
    if (!m) continue;
    const i = Number(m[1]) - 1;
    bySlide.set(i, [...(bySlide.get(i) ?? []), f].sort());
  }
  const out = [];
  const orden = [...bySlide.keys()].sort((a, b) => a - b);
  for (const i of orden) {
    const steps = bySlide.get(i);
    // Con voz: la placa queda en pantalla lo que dura su bloque (se suman los fundidos, que se pisan entre cuadros).
    const conVoz = porPlaca?.[i] != null ? porPlaca[i] + (steps.length - 1) * STEP_FADE + (i === orden.at(-1) ? 0 : FADE) : null;
    const secs = stepSeconds(steps.length, conVoz ?? animatedSeconds(slides[i], steps.length));
    steps.forEach((file, k) => out.push({ file, seconds: secs[k], slide: i }));
  }
  return out;
}

/** ¿El clip va enmarcado? Si para llenar 1920 de alto hay que estirarlo más de 1,15× (o no se sabe su tamaño), sí. */
export const clipFramed = (clip) => !(clip?.height && 1920 / clip.height <= 1.15);

/** Baja un clip del banco de videos (la URL del CDN es pública: no lleva claves) y devuelve la ruta local. */
export function downloadClip(url, dir = '.cache/clips') {
  mkdirSync(dir, { recursive: true });
  const file = `${dir}/${url.split('/').slice(-2).join('-').replace(/[^\w.-]/g, '')}`;
  if (!existsSync(file)) execFileSync('curl', ['-sSfL', '--max-time', '120', '-o', file, url], { stdio: ['ignore', 'ignore', 'inherit'] });
  return file;
}

/**
 * Estilo nuevo (voz en off + efectos) en las publicaciones de la cola. Apagado por el dueño el 04/12/2026 ("no tiene
 * onda"); APROBADO el 06/12/2026 con la referencia final (reports/redes-editorial-prueba/test-reel-final.mp4): voz
 * respirada de Elena con prosodia SSML, gancho con golpe, portada sin texto duplicado y música en composé.
 */
export const ESTILO_NUEVO_APROBADO = true;

/** Arma el video. `music` = { id, file } (de chooseMusic), null = sin música, sin dato = el tema por defecto. */
/**
 * Temas sonados cerca de `stem`, del más viejo al más nuevo (08/12/2026: el historial venía en orden alfabético y
 * "las últimas 8" eran piezas de otros días; las 3 de la tarde salieron con el mismo tema). Mismo día y anterior.
 */
export function usadasRecientes(stem, history = musicHistory()) {
  const dia = stem.slice(0, 10);
  // Los ejemplos de formatos (ejemplo-<formato>, "Prueba de video" de redes.yml) no tienen fecha: no hay historial
  // cercano que evitar (09/12/2026: el push se caía con "Invalid time value").
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dia)) return [];
  const antes = new Date(Date.parse(`${dia}T12:00:00Z`) - 864e5).toISOString().slice(0, 10);
  const orden = (st) => `${st.slice(0, 10)}T${PUBLISH_ORDER(st)}`;
  return history.filter((h) => h.stem !== stem && (h.stem.startsWith(dia) || h.stem.startsWith(antes))).sort((a, b) => orden(a.stem).localeCompare(orden(b.stem))).map((h) => h.music);
}
const PUBLISH_ORDER = (st) => String(['-3', '-5', '', '-6', '-2', '-7', '-8', '-4'].indexOf(st.slice(10))).padStart(2, '0');

export function makeVideo(date, root = 'public', music = undefined) {
  const base = `${root}/redes/p/${date}`;
  mkdirSync(`${root}/redes/v`, { recursive: true });
  const out = `${root}/redes/v/${date}.mp4`;
  // Los ejemplos de formatos (ejemplo-<formato>) viven en content/social/ejemplos/<formato>.json.
  const queue = date.startsWith('ejemplo-') ? `content/social/ejemplos/${date.slice(8)}.json` : `content/social/cola/${date}.json`;
  const post = existsSync(queue) ? JSON.parse(readFileSync(queue, 'utf8')) : null;
  const slides = post?.slides ?? [];
  let chosen = music === undefined ? (post?.music === 'ninguna' ? null : DEFAULT_TRACK) : music;
  // Dueño, 08/12/2026: "la música suena horrible, parece un videojuego de los 90". Las placas sonaban con temas
  // chiptune y de dibujito del catálogo CC BY (Faster Does It, Spazzmatica Polka, Fluffing a Duck). Desde ahora TODO
  // video (no solo Remotion) usa la música propia con groove de banco-musical/ según la vibra del plan; el catálogo
  // CC BY queda de respaldo y sin los temas de videojuego (musica.mjs, MOODS_FUERA).
  if (chosen && !post?.remotion) {
    const usadas = usadasRecientes(date);
    const propia = elegirPistaPropia({ vibra: vibraDe(post), usadas });
    if (propia) chosen = { ...propia, credit: null };
  }
  const track = chosen && existsSync(chosen.file) ? chosen.file : null;
  // Voz en off porteña (opcional, "voz" en la publicación) y efectos (pop + whoosh) si la publicación los pide.
  // Candado (dueño, 04/12/2026): el estilo nuevo no sale hasta que lo apruebe; mientras tanto solo los ejemplos lo usan.
  const nuevo = ESTILO_NUEVO_APROBADO || date.startsWith('ejemplo-');
  // Voz respirada (dueño, 06/12/2026): un bloque por idea, pausas de 450 a 650 ms y el cierre a chehagamos.com.
  // Voz evolutiva (dueño, 06/12/2026): el cierre rota y el perfil de voz (prosodia + micro-variación frase a frase)
  // sale del registro vivo content/social/voz_registro.json, que aprende con las métricas.
  const vozElegida = nuevo && post?.voz ? vozDePieza(post, date, { orden: ORDEN_TURNOS, leerPieza: (s) => (existsSync(`content/social/cola/${s}.json`) ? JSON.parse(readFileSync(`content/social/cola/${s}.json`, 'utf8')) : null) }) : null;
  // Quién habla (dueño, 07/12/2026): "Siempre Elena primero 70%, luego 30% rotando con otras voces". Las de Chatterbox
  // salen de la caché que deja el robot de voces; si la pieza no está completa, va Elena (ningún turno sin voz).
  const loc = vozElegida?.locutor ?? null;
  const segsCb = loc?.motor === 'chatterbox' ? segmentosCb(post, vozElegida.cierre.texto, { ref: loc.ref ?? null }) : [];
  const voCb = segsCb.length ? generarVozCb(segsCb, `.cache/voz/${date}`) : null;
  const quien = vozElegida ? (loc ? (loc.motor === 'edge' ? loc.lider : 'elena') : quienPara(post, date)) : null;
  const vo = voCb ?? (quien ? (generarVozBloques(conCierre(bloquesDe(post), vozElegida.cierre.texto), quien, `.cache/voz/${date}`, { perfil: vozElegida.perfil, semilla: date, golpe: true, duo: post.voz.duo === true }) ?? (post.voz.texto ? generarVoz(post.voz.texto, quien, `.cache/voz/${date}`) : null)) : null);
  const locutorUsado = vo ? (voCb ? loc.id : loc?.motor === 'edge' ? loc.id : quien) : null;
  if (vo) writeFileSync(`${root}/redes/v/${date}.vtt`, readFileSync(vo.vtt));
  const mix = { voice: vo?.mp3 ?? null, sfx: (nuevo && post?.sfx) || vo ? SFX : null };
  const animDir = `${base}/animado`;
  const manifest = `${base}/formato/manifest.json`;
  let args = null;
  let remotion = null;
  if (post?.remotion) {
    // Nada de repetir plantilla, look, lugares, fotos ni ganchos: si repite, no hay video (y no se publica).
    const problemas = remotionProblems(post, historial());
    if (problemas.length) throw new Error(`${date}: el video de Remotion repite o está mal armado: ${problemas.join('; ')}`);
    let tema = chosen && existsSync(chosen.file) ? chosen : DEFAULT_TRACK;
    // Con voz: música propia con groove (banco-musical/) según la vibra del plan, sin repetir las últimas 8.
    if (vo?.bloques?.length) {
      const usadas = usadasRecientes(date);
      const propia = elegirPistaPropia({ vibra: vibraDe(post), usadas });
      if (propia) tema = propia;
    }
    // Voz con marcas por palabra (voz.mjs): Remotion la mezcla, baja la música y dibuja los subtítulos activos.
    const conVoz = vo?.palabras?.length ? ['--voz', `.cache/voz/${date}`, '--cierre', vozElegida.cierre.id] : [];
    const salida = execFileSync('node', ['remotion/scripts/render.mjs', queue, out, '--musica-id', tema.id, '--musica-archivo', tema.file, ...conVoz], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'inherit'],
      maxBuffer: 1e7,
    });
    remotion = JSON.parse(salida.trim().split('\n').at(-1));
  } else if (existsSync(manifest)) {
    // Formatos nuevos (paseo, versus, adivina): fondos que se mueven + texto quieto encima (scripts/social/formats.mjs).
    const { segments } = JSON.parse(readFileSync(manifest, 'utf8'));
    // Clips filmados (banco de videos): se bajan una vez a .cache/clips/ (no van al repo).
    for (const s of segments) if (s.clip?.url) s.clipFile = downloadClip(s.clip.url);
    args = formatArgs(segments, out, { transitions: TRANSITIONS[post?.estilo] ?? TRANSITIONS.naranja, music: track, ...mix });
  } else if (existsSync(animDir)) {
    const files = readdirSync(animDir).filter((f) => /^\d\d-\d\.jpg$/.test(f)).sort().map((f) => `${animDir}/${f}`);
    if (files.length < 2) throw new Error(`Faltan cuadros en ${animDir}`);
    args = animatedArgs(segmentsFrom(files, slides, segundosConVoz(new Set(files.map((f) => f.match(/(\d\d)-\d\.jpg$/)[1])).size, vo?.bloques)), out, { transitions: TRANSITIONS[post?.estilo] ?? TRANSITIONS.naranja, music: track, ...mix });
  } else {
    // Clásico: cuadros sin logo (p/<nombre>/video/) si existen; si no, las placas comunes.
    const dir = existsSync(`${base}/video`) ? `${base}/video` : base;
    const images = readdirSync(dir).filter((f) => f.endsWith('.jpg')).sort().map((f) => `${dir}/${f}`);
    if (images.length < 2) throw new Error(`Faltan placas en ${dir}`);
    args = videoArgs(images, out, segundosConVoz(images.length, vo?.bloques) ?? images.map((_, i) => slideSeconds(slides[i])), track, mix);
  }
  if (args) execFileSync('ffmpeg', args, { stdio: ['ignore', 'ignore', 'inherit'] });
  // Portada oficial como primer cuadro (dueño, 06/12/2026: armonía del perfil): TikTok, Shorts y los Reels de Facebook
  // toman la miniatura del arranque del video; así nunca arranca en un cuadro crudo. La dibuja render.mjs (portada.mjs).
  const portada = `${base}/portada.jpg`;
  const conPortada = existsSync(portada) && !date.startsWith('ejemplo-');
  if (conPortada) {
    const tmp = out.replace(/\.mp4$/, '.sin-portada.mp4');
    rmSync(tmp, { force: true });
    renameSync(out, tmp);
    execFileSync('ffmpeg', portadaArgs(tmp, portada, out, { audio: tieneAudio(tmp) }), { stdio: ['ignore', 'ignore', 'inherit'] });
    rmSync(tmp, { force: true });
    if (existsSync(`${root}/redes/v/${date}.vtt`)) writeFileSync(`${root}/redes/v/${date}.vtt`, correrVtt(readFileSync(`${root}/redes/v/${date}.vtt`, 'utf8'), PORTADA_SEG));
  }
  const mb = statSync(out).size / 1e6;
  // Cloudflare Pages no sirve archivos de más de 25 MiB.
  if (mb > 24) throw new Error(`El video pesa ${mb.toFixed(1)} MB (máximo 24)`);
  // Sello de calidad: medido con ffprobe (tamaño, bitrate, duración). publish.mjs no publica un video sin sello.
  const stamp = {
    guion: guionDe(post),
    numeros: remotion ? null : numerosVisibles(post?.slides),
    version: VIDEO_QUALITY,
    zonas: ZONAS_VERSION,
    ...probe(out),
    music: remotion ? remotion.musica.id : track ? chosen.id : null,
    voz: vo ? vo.voz : null,
    motorVoz: vo ? (voCb ? 'chatterbox' : 'edge') : null,
    vozLocutor: locutorUsado,
    ...(vo && vozElegida ? { vozCierre: vozElegida.cierre.id, vozPerfil: vozElegida.perfil.id } : {}),
    sfx: Boolean(mix.sfx) || Boolean(remotion),
    portada: conPortada ? PORTADA_SEG : 0,
    ...(remotion ? { remotion: { plantilla: remotion.plantilla, mapa: remotion.mapa ?? null, look: remotion.look, fotos: remotion.fotos, bpm: remotion.musica.bpm, choques: remotion.choques ?? null } } : {}),
    at: new Date().toISOString(),
  };
  // Chequeo de choques (dueño, 11/12/2026): si quedó algo que se pisa y ningún recorte lo arregla, se avisa y sale igual.
  if (remotion?.choques && !remotion.choques.ok) console.warn(`::warning::${date}: el video salió con choques sin arreglar o chequeo incompleto: ${(remotion.choques.sinArreglo ?? []).slice(0, 3).join('; ')}`);
  // RED-14: la pieza pedía voz y no se pudo generar (edge-tts caído): se avisa; calidad.mjs no deja salir este video mudo y
  // needsVideo lo rearma en la próxima pasada (Adelantar o el turno de respaldo).
  if (nuevo && post?.voz && !vo) console.warn(`::warning::${date}: la pieza pide voz y no se pudo generar; el video queda sin publicar hasta rearmarlo con voz`);
  // La voz tiene que entrar entera en el video (unos 13 caracteres por segundo a +10 %): si no, el final se corta.
  if (vo && !remotion?.voz && vo.seconds + 0.3 > stamp.seconds) {
    stamp.vozCortada = true;
    console.warn(`::warning::${date}: la voz dura ${vo.seconds.toFixed(1)} s y el video ${stamp.seconds} s; acortá voz.texto`);
  }
  const problems = videoProblems(stamp);
  writeFileSync(out.replace(/\.mp4$/, '.calidad.json'), `${JSON.stringify({ ...stamp, ok: !problems.length, problems }, null, 2)}\n`);
  if (problems.length) throw new Error(`El video no pasa el control de calidad: ${problems.join('; ')}`);
  return out;
}

/** Segundos que dura la portada al principio del video (6 cuadros: se ve como miniatura, no como escena). */
export const PORTADA_SEG = 0.2;

/** Antepone la portada (1080×1920) al video y corre el audio lo mismo, sin cortar nada. */
export function portadaArgs(video, portada, out, { audio = true } = {}) {
  const ms = Math.round(PORTADA_SEG * 1000);
  const v = `[0:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1,fps=${FPS},format=yuv420p[c];[1:v]scale=1080:1920,setsar=1,fps=${FPS},format=yuv420p[v];[c][v]concat=n=2:v=1:a=0[vo]`;
  const a = audio ? `;[1:a]adelay=${ms}:all=1[ao]` : '';
  return ['-y', '-loop', '1', '-framerate', String(FPS), '-t', String(PORTADA_SEG), '-i', portada, '-i', video, '-filter_complex', v + a, '-map', '[vo]', ...(audio ? ['-map', '[ao]'] : []), ...encode(out)];
}

/** ¿El video tiene pista de audio? */
export function tieneAudio(file) {
  try {
    return execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'a', '-show_entries', 'stream=index', '-of', 'csv=p=0', file], { encoding: 'utf8' }).trim().length > 0;
  } catch {
    return false;
  }
}

/** Corre los tiempos de un .vtt (subtítulos de la voz) para que sigan en sincronía después de la portada. */
export function correrVtt(vtt, seg) {
  const t = (x) => {
    const [h, m, s] = x.split(':');
    const total = Math.max(0, Number(h) * 3600 + Number(m) * 60 + Number(s) + seg);
    const hh = String(Math.floor(total / 3600)).padStart(2, '0');
    const mm = String(Math.floor((total % 3600) / 60)).padStart(2, '0');
    return `${hh}:${mm}:${(total % 60).toFixed(3).padStart(6, '0')}`;
  };
  return vtt.replace(/(\d{2}:\d{2}:\d{2}\.\d{3}) --> (\d{2}:\d{2}:\d{2}\.\d{3})/g, (_, a, b) => `${t(a)} --> ${t(b)}`);
}

/** Mide un video con ffprobe: ancho, alto, bitrate (bits/s) y duración (s). */
export function probe(file) {
  const j = JSON.parse(
    execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,bit_rate:format=duration,bit_rate', '-of', 'json', file], { encoding: 'utf8' }),
  );
  const st = j.streams?.[0] ?? {};
  return { width: st.width, height: st.height, bitrate: Number(st.bit_rate ?? j.format?.bit_rate ?? 0), seconds: Math.round(Number(j.format?.duration ?? 0) * 10) / 10 };
}

export function pruneVideos(today, days = 10, root = 'public/redes/v') {
  if (!existsSync(root)) return;
  const limit = new Date(Date.parse(today) - days * 864e5).toISOString().slice(0, 10);
  for (const f of readdirSync(root)) if (f.slice(0, 10) < limit) rmSync(`${root}/${f}`);
}

/** ¿La publicación de esta fecha pide video y todavía no está hecho? */
/**
 * Huella de lo que se ve y se oye en el video (voz, guion de Remotion, placas, estilo, música). Dueño, 07/12/2026:
 * los videos del día se armaban una sola vez; si la pieza cambiaba después (por ejemplo, sumaba la voz), salía el
 * video viejo. Con la huella en el sello, el robot lo vuelve a armar en el turno.
 */
export const guionDe = (post) =>
  createHash('sha256')
    .update(JSON.stringify([post?.voz ?? null, post?.remotion ?? null, post?.slides ?? null, post?.estilo ?? null, post?.music ?? null]))
    .digest('hex')
    .slice(0, 16);

/** ¿La caché de Chatterbox tiene toda la voz de esta pieza? (mismo cierre que elige makeVideo). */
export function cbListaDePieza(post, stem, dir = CB_DIR) {
  if (!post?.voz || !existsSync(dir)) return false;
  try {
    const leerPieza = (s) => (existsSync(`content/social/cola/${s}.json`) ? JSON.parse(readFileSync(`content/social/cola/${s}.json`, 'utf8')) : null);
    const v = vozDePieza(post, stem, { orden: ORDEN_TURNOS, leerPieza });
    if (v.locutor?.motor !== 'chatterbox') return false;
    return cbLista(segmentosCb(post, v.cierre.texto, { ref: v.locutor.ref ?? null }), dir);
  } catch {
    return false;
  }
}

/** Minutos hacia adelante que cubre un turno al armar videos (el Worker lo larga 3 minutos antes y otra vez 12 después). */
export const TURNO_ADELANTE_MIN = 45;

/** ¿La pieza sale en este turno? (de 6 h atrás, lo atrasado, hasta TURNO_ADELANTE_MIN minutos adelante). */
export function enTurno(post, now = Date.now()) {
  if (!post?.date || !post?.publishAt) return false;
  const diff = (Date.parse(`${post.date}T${post.publishAt}:00-03:00`) - now) / 60e3;
  return diff <= TURNO_ADELANTE_MIN && diff >= -360;
}

/**
 * ¿Las placas o la portada se dibujaron después de armar el video? (auditoría RED-31, 09/12/2026: el video de las 18:30
 * salió con las placas anteriores aunque la pieza ya decía otra cosa). La portada es el primer cuadro de todos los
 * videos (portada.json → cambio, portada.mjs); las placas son los cuadros del video salvo en Remotion (calidad.json → at).
 */
export function redibujadoDespues(post, stem, sello, root = 'public') {
  if (!sello?.at) return false;
  const leer = (f) => {
    try {
      return JSON.parse(readFileSync(f, 'utf8'));
    } catch {
      return null;
    }
  };
  const portada = leer(`${root}/redes/p/${stem}/portada.json`);
  if (portada?.cambio && portada.cambio > sello.at) return true;
  if (post.remotion || !post.slides?.length) return false;
  const placas = leer(`${root}/redes/p/${stem}/calidad.json`);
  return Boolean(placas?.at) && placas.at > sello.at;
}

export function needsVideo(post, root = 'public', stem = post.date, { mejoras = true } = {}) {
  // stem = nombre en la cola (fecha o fecha-2). El mismo video sirve para el reel, la historia y TikTok.
  // También si el video es de antes del control de calidad o de otra codificación: se rehace.
  // Un carrusel también lleva video si va a YouTube (dueño, 07/12/2026: "en todas las redes"): Shorts es solo video.
  // Desde el 14/12/2026 Instagram es solo reels (validate.mjs SOLO_REELS_DESDE): toda pieza con Instagram lleva video.
  const wants = post.instagram?.format === 'reel' || (Boolean(post.instagram) && (post.date ?? '') >= '2026-12-14') || post.tiktok?.format === 'video' || Boolean(post.youtube && !post.youtube.skip);
  if (!wants || estaPodada(stem)) return false; // podada: salió hace más de 3 días y no se rearma
  // Video hecho afuera y aprobado por el dueño (molde, comercial o YouTube largo): el robot nunca lo rearma. El 14/12/2026
  // a las 08:00 el paso Adelantar pisó 4 moldes del 15/12 con videos de 4 s porque cambió la huella del guion. Si falta
  // el video, calidad.mjs frena la pieza; el robot no tiene con qué armarla.
  if (/^\d{4}-\d{2}-\d{2}$/.test(post?.piezaDelDueno?.aprobada ?? '')) return false;
  if (!existsSync(`${root}/redes/v/${stem}.mp4`)) return true;
  try {
    const sello = JSON.parse(readFileSync(`${root}/redes/v/${stem}.calidad.json`, 'utf8'));
    if (sello.version !== VIDEO_QUALITY) return true;
    // Ranking armado con las placas 01, 02, 03 y la voz 3, 2, 1 (dueño, 12/12/2026): se rehace, también en el turno.
    if (!post.remotion && !numerosAlDia(sello, post.slides) && !yaPublicada(stem)) return true;
    // Zonas seguras (dueño, 08/12/2026): lo armado con el diseño anterior se rehace, pero solo "sin apuro" (paso
    // Adelantar, mejoras = true) y si todavía no salió. En el turno (--turno) no: el video viejo sale igual en hora.
    if (mejoras && sello.zonas !== ZONAS_VERSION && !yaPublicada(stem)) return true;
    // Mapa real (08/12/2026): el video salió sin mapa porque OpenStreetMap no respondió y ahora el mapa está bajado.
    if (mejoras && sello.remotion?.mapa === false && post.remotion && mapaDeParadas(conCoords(post.remotion.paradas)) && !yaPublicada(stem)) return true;
    // Placas o portada redibujadas después de armar el video: se rearma sin apuro (nunca en el turno) si no salió.
    if (mejoras && !yaPublicada(stem) && redibujadoDespues(post, stem, sello, root)) return true;
    // Dueño, 08/12/2026: música de videojuego. Lo armado con un tema que quedó afuera se rehace con música propia.
    if (temaFuera(sello.music)) return true;
    // Y lo armado con el catálogo CC BY (respaldo) se rehace con la música propia si el banco tiene pistas.
    if (trackById(sello.music) && pistasGroove().length) return true;
    // Voz cortada (placas viejas o pocas): se rehace; si sigue cortada, calidad.mjs no la deja salir.
    if (sello.vozCortada) return true;
    // La pieza pide voz y el video salió sin voz, o el guion cambió desde que se armó: se rehace.
    if (post.voz && !sello.voz) return true;
    // Salió con edge-tts y ahora está lista la voz de Chatterbox: se rearma con la voz nueva.
    if (post.voz && sello.motorVoz !== 'chatterbox' && cbListaDePieza(post, stem)) return true;
    return Boolean(sello.guion) && sello.guion !== guionDe(post);
  } catch {
    return true;
  }
}

if (process.argv[1]?.endsWith('video.mjs')) {
  const arg = process.argv[2];
  if (/^ejemplo-[a-z]+$/.test(arg ?? '')) {
    const out = makeVideo(arg);
    console.log(`${out} (${(statSync(out).size / 1e6).toFixed(1)} MB)`);
    process.exit(0);
  }
  // 'hoy' y 'manana' = fechas de Buenos Aires (UTC−3).
  const hoyBA = fechaBA();
  const date = arg === 'hoy' ? hoyBA : arg === 'manana' ? new Date(Date.parse(`${hoyBA}T12:00:00Z`) + 864e5).toISOString().slice(0, 10) : arg;
  if (!/^\d{4}-\d{2}-\d{2}(-[2-9])?$/.test(date ?? '')) throw new Error('Uso: node scripts/social/video.mjs AAAA-MM-DD[-N]|hoy|manana [--check] [--turno]');
  const dir = 'content/social/cola';
  const day = date.slice(0, 10);
  const leer = (s) => (existsSync(`${dir}/${s}.json`) ? JSON.parse(readFileSync(`${dir}/${s}.json`, 'utf8')) : null);
  // --turno: solo las piezas que salen en este turno (de 6 h atrás a TURNO_ADELANTE_MIN adelante). El resto se arma
  // después de publicar (paso "Adelantar videos"): el 08/12/2026 el turno de las 08:00 salía 6 a 15 minutos tarde
  // porque la primera corrida del día armaba los 8 videos antes de publicar.
  const soloTurno = process.argv.includes('--turno');
  const pending = (date.length > 10 ? [date] : queueStems(existsSync(dir) ? readdirSync(dir) : [], day).filter((s) => needsVideo(leer(s), 'public', s, { mejoras: !soloTurno }))).filter(
    (s) => !soloTurno || enTurno(leer(s)),
  );
  // Por orden de horario: si no alcanza el tiempo, sale primero lo que se publica antes.
  pending.sort((a, b) => (leer(a)?.publishAt ?? '').localeCompare(leer(b)?.publishAt ?? ''));
  if (process.argv.includes('--check')) console.log(pending.length ? 'si' : 'no');
  // ¿Hace falta instalar Remotion en esta corrida? (Actions solo lo instala si alguna pendiente lo usa.)
  else if (process.argv.includes('--remotion')) console.log(pending.some((s) => leer(s)?.remotion) ? 'si' : 'no');
  else {
    const inicio = Date.now();
    let fallidos = 0;
    for (const stem of pending.length ? pending : [date]) {
      // Tope de 14 minutos por corrida (Remotion tarda 1 o 2 minutos por video): lo que falta sale en la próxima.
      if (Date.now() - inicio > 14 * 60e3) {
        console.log(`${stem}: queda para la próxima corrida (tope de tiempo)`);
        continue;
      }
      // Uno por vez: cada sello anota su tema, así el próximo video del día no lo repite.
      const queued = `${dir}/${stem}.json`;
      const post = existsSync(queued) ? JSON.parse(readFileSync(queued, 'utf8')) : null;
      // Una pieza rota no frena a las demás (08/12/2026: el video de las 15:30 falló por placas faltantes y, como el
      // paso entero cortaba, no salió nada en ninguna red). La rota queda sin sello y publish.mjs no la publica.
      try {
        const music = await chooseMusic(post, stem);
        const out = makeVideo(stem, 'public', music);
        if (music) console.log(`${stem}: ${music.credit}`);
        console.log(`${out} (${(statSync(out).size / 1e6).toFixed(1)} MB)`);
      } catch (e) {
        if (date.length > 10) throw e;
        fallidos++;
        console.log(`::error::${stem}: no se pudo armar el video: ${String(e.message ?? e).slice(0, 300)}`);
      }
    }
    pruneVideos(day);
    if (fallidos) console.log(`${fallidos} video(s) no se pudieron armar; el resto sigue.`);
  }
}
