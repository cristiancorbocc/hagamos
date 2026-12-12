// Parte pura de los formatos de video (sin dibujar): qué formatos hay, qué exige cada uno y el plan de segmentos.
// La usan validate.mjs (sin dependencias) y formats.mjs (que dibuja). Detalle de cada formato en formats.mjs.

export const FORMATOS = ['placas', 'paseo', 'versus', 'adivina', 'cuenta', 'pov'];

/** Frase de un POV: la portada empieza con "POV:" (así se reconoce el formato en TikTok y Reels). */
export const POV = /^POV: \S/;

/**
 * @param {Post} post
 */
const items = (post) => (post.slides ?? []).filter((/** @type {any} */ s) => s.kind === 'item');
/**
 * @param {...any} t
 */
const words = (...t) => t.filter(Boolean).join(' ').split(/\s+/).filter(Boolean).length;
/**
 * @param {any} n
 */
const secs = (n) => Math.round(n * 10) / 10;

/** Errores del formato (los suma validatePost). */
/** Clip filmado de una placa (banco de videos): el video reemplaza a la foto de fondo; la foto queda para placas e historias.
 * @param {any} s
 * @param {any} offset
 */
const clipOf = (s, offset) => (s.video?.url ? { clip: { url: s.video.url, start: secs((s.video.start ?? 0) + offset), height: s.video.height } } : {});
const CLIP_URL = /^https:\/\/cdn\.pixabay\.com\/video\/[\w./-]+\.mp4$/;

/**
 * @param {Post} post
 */
export function formatoErrors(post) {
  const f = post.formato ?? 'placas';
  if (!FORMATOS.includes(f)) return [`formato debe ser ${FORMATOS.join(', ')}`];
  if (f === 'placas') return [];
  const e = [];
  if (post.instagram?.format !== 'reel' && post.tiktok?.format !== 'video') e.push(`formato ${f}: es video, pedí reel en Instagram o video en TikTok`);
  const its = items(post);
  const photos = its.map((/** @type {any} */ s) => s.photo).filter(Boolean);
  if (photos.length !== its.length) e.push(`formato ${f}: cada plan necesita su foto`);
  if (new Set(photos).size !== photos.length) e.push(`formato ${f}: no repitas una foto en la misma publicación`);
  for (const s of its) if (s.video && !CLIP_URL.test(s.video.url ?? '')) e.push(`formato ${f}: el video de “${s.title}” tiene que ser de Pixabay (cdn.pixabay.com)`);
  if (its.some((/** @type {any} */ s) => s.video) && f !== 'paseo') e.push('los videos filmados van en el formato paseo');
  if (f === 'paseo') {
    if (its.length < 3 || its.length > 7) e.push('formato paseo: entre 3 y 7 fotos');
    for (const s of its) if ((s.title ?? '').length > 42) e.push(`formato paseo: “${s.title}” es largo para leerlo sobre la foto (máximo 42)`);
  }
  if (f === 'versus') {
    if (its.length !== 2) e.push('formato versus: exactamente 2 planes (A y B)');
    if (!post.slides?.find((/** @type {any} */ s) => s.kind === 'cover')?.title) e.push('formato versus: la portada lleva la pregunta');
    for (const s of its) if ((s.title ?? '').length > 30) e.push(`formato versus: “${s.title}” es largo para la etiqueta (máximo 30)`);
  }
  if (f === 'adivina' && (its.length < 2 || its.length > 5)) e.push('formato adivina: entre 2 y 5 lugares');
  if (f === 'cuenta') {
    if (its.length < 3 || its.length > 5) e.push('formato cuenta: entre 3 y 5 puestos (se cuentan del último al #1)');
    for (const s of its) if ((s.title ?? '').length > 38) e.push(`formato cuenta: “${s.title}” es largo para el puesto (máximo 38)`);
  }
  if (f === 'pov') {
    const c = post.slides?.find((/** @type {any} */ s) => s.kind === 'cover');
    if (!POV.test(c?.title ?? '')) e.push('formato pov: la portada empieza con "POV: " (la frase queda fija arriba todo el video)');
    if ((c?.title ?? '').length > 70) e.push('formato pov: la frase del POV hasta 70 caracteres (se lee de un vistazo)');
    if (its.length < 3 || its.length > 6) e.push('formato pov: entre 3 y 6 fotos');
    for (const s of its) if ((s.title ?? '').length > 32) e.push(`formato pov: “${s.title}” es largo para la etiqueta (máximo 32)`);
  }
  return e;
}

/**
 * Plan del video (puro, sin dibujar): cada segmento con su fondo, su capa de texto, cuánto dura y cómo se mueve.
 * bg: { photo } | { split: [fotoA, fotoB] } | { frame: índice de placa }. motion: in, out, pan, reveal o none.
 * @param {Post} post
 */
export function planSegments(post) {
  const f = post.formato ?? 'placas';
  const slides = post.slides ?? [];
  const its = items(post);
  const cover = slides.findIndex((/** @type {any} */ s) => s.kind === 'cover');
  const closing = slides.findIndex((/** @type {any} */ s) => s.kind === 'closing');
  const out = [];
  const end = () => closing >= 0 && out.push({ bg: { frame: closing }, overlay: null, seconds: 2.6, motion: 'none' });
  if (f === 'paseo') {
    const c = slides[cover];
    // La portada va sobre la primera foto y el zoom sigue sin corte al primer plan (misma foto, fundido corto).
    const coverSecs = c ? secs(Math.max(2.4, 1.2 + words(c.title, c.subtitle) / 3.5)) : 0;
    if (c) out.push({ bg: { photo: its[0].photo }, ...clipOf(its[0], 0), overlay: { type: 'title', title: c.title, subtitle: c.subtitle }, seconds: coverSecs, motion: 'in-a', slide: 'p0' });
    const moves = ['out', 'pan', 'in'];
    its.forEach((/** @type {any} */ s, /** @type {any} */ i) =>
      out.push({
        bg: { photo: s.photo },
        ...clipOf(s, i === 0 ? coverSecs : 0),
        // Pixabay no pide crédito: en pantalla solo va el de las fotos que lo exigen (cero créditos visibles desde el 05/12).
        overlay: { type: 'caption', title: s.title, lines: s.lines ?? [], credit: s.credit },
        seconds: secs(Math.min(4.2, Math.max(2.6, 1.4 + words(s.title, ...(s.lines ?? [])) / 3.5))),
        motion: i === 0 && c ? 'in-b' : moves[i % moves.length],
        ...(i === 0 && c ? { slide: 'p0' } : {}),
      }),
    );
    end();
  } else if (f === 'versus') {
    const [a, b] = its;
    out.push({ bg: { split: [a.photo, b.photo] }, overlay: { type: 'versus', question: slides[cover]?.title, a: a.title, b: b.title, credits: [a.credit, b.credit] }, seconds: 6.5, motion: 'in' });
    end();
  } else if (f === 'adivina') {
    if (cover >= 0) out.push({ bg: { frame: cover }, overlay: null, seconds: 2.4, motion: 'none' });
    its.forEach((/** @type {any} */ s, /** @type {any} */ i) => {
      out.push({ bg: { photo: s.photo }, overlay: { type: 'quiz', n: i + 1, total: its.length, hint: (s.lines ?? [])[0] }, seconds: 3.8, motion: 'reveal', slide: `q${i}` });
      out.push({ bg: { photo: s.photo }, overlay: { type: 'answer', title: s.title, lines: (s.lines ?? []).slice(1), credit: s.credit }, seconds: 2.6, motion: 'none', slide: `q${i}` });
    });
    end();
  } else if (f === 'cuenta') {
    // "Cuenta regresiva" (no es un ranking por reseñas ni votos: descartado por el dueño el 04/12/2026; el orden es un criterio verificable, como horario, distancia o antigüedad): hace esperar al #1. La cola lista los puestos del #1 para abajo; el video los
    // muestra al revés (del último al primero) y el #1 dura más y se acerca.
    if (cover >= 0) out.push({ bg: { frame: cover }, overlay: null, seconds: 2.2, motion: 'none' });
    const moves = ['out', 'pan', 'in'];
    [...its].reverse().forEach((s, k) => {
      const n = its.length - k;
      const first = n === 1;
      out.push({
        bg: { photo: s.photo },
        overlay: { type: 'rank', n, title: s.title, lines: s.lines ?? [], credit: s.credit },
        seconds: first ? 4.2 : secs(Math.min(3.8, Math.max(2.6, 1.4 + words(s.title, ...(s.lines ?? [])) / 3.5))),
        motion: first ? 'reveal' : moves[k % moves.length],
      });
    });
    end();
  } else if (f === 'pov') {
    // "POV: …": la frase de la portada queda fija arriba y las fotos pasan rápido abajo (cortes de 1,6 a 2,2 s):
    // el gancho se lee desde el primer cuadro, sin placa de portada, y el ritmo cambia respecto de los otros formatos.
    const line = slides[cover]?.title ?? '';
    its.forEach((/** @type {any} */ s, /** @type {any} */ i) =>
      out.push({
        bg: { photo: s.photo },
        overlay: { type: 'pov', pov: line, title: s.title, credit: s.credit },
        seconds: i === 0 ? 2.6 : secs(Math.min(2.2, Math.max(1.6, 1 + words(s.title) / 4))),
        motion: ['in', 'out', 'pan'][i % 3],
      }),
    );
    end();
  }
  return out;
}
