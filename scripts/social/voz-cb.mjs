// Voz de Chatterbox (dueño, 07/12/2026: "me gusta mucho más Chatterbox. Más argentino porteño, fluido, puede tener
// expresiones"). Chatterbox es lento en CPU (~25 veces lo que dura el audio), así que la voz se prepara ANTES del
// turno: el robot de voces (.github/workflows/voces.yml) corre cuando cambia la cola y deja los audios en la caché de
// Actions (.cache/voz-cb, nunca en git). El turno (video.mjs) usa esa voz si están todos los segmentos de la pieza
// con el mismo texto; si falta alguno, sale con edge-tts como siempre (ningún turno sin voz).
//   node scripts/social/voz-cb.mjs <AAAA-MM-DD>... [--dir .cache/voz-cb] [--solo-pedido]
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { ORDEN_TURNOS, PYTHON, bloquesDe, conCierre, hablado, segmentosDe, unirYGuardar } from './voz.mjs';
import { vozDePieza } from './voz-evolutiva.mjs';
import { queueStems } from './validate.mjs';

export const CB_DIR = '.cache/voz-cb';
/** Versión del modelo y de los parámetros: si cambia, la huella cambia y todo se regenera. */
export const CB_MODELO = 'chatterbox-mtl-0.1.7-v1';
/** Expresividad por parte: el golpe exclama, el resto habla con soltura. */
export const CB_EXPRESION = { golpe: 0.9, gancho: 0.7, parada: 0.6, cierre: 0.6 };
/** Dúo: el golpe lo tira una voz femenina clonada desde una referencia sintética (no es la voz de una persona). */
export const CB_REF_DUO = 'scripts/social/voz-ref/duo.wav';
export const VOZ_CB = 'chatterbox';

const huella = (x) => createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0, 20);

/**
 * Segmentos de Chatterbox de una pieza (los mismos cortes, pausas y cierre que la voz de edge-tts). `ref`: timbre de
 * toda la pieza (null = voz base); en el dúo el golpe va con la otra (refDuo si la pieza es de voz base, base si no).
 */
export function segmentosCb(post, cierre, { refDuo = CB_REF_DUO, ref: refPieza = null } = {}) {
  if (!post?.voz) return [];
  const bloques = conCierre(bloquesDe(post), cierre);
  return segmentosDe(bloques, { golpe: true, duo: post.voz.duo === true ? 'duo' : null }).map((sg) => {
    const ref = sg.quien === 'duo' ? (refPieza ? null : existsSync(refDuo) ? refDuo : null) : refPieza;
    const exaggeration = CB_EXPRESION[sg.parte] ?? 0.6;
    return { id: huella([CB_MODELO, sg.texto, exaggeration, ref]), texto: sg.texto, exaggeration, ref, bloque: sg.bloque, pausa: sg.pausa, parte: sg.parte };
  });
}

/** ¿Están todos los audios de la pieza en la caché? */
export const cbLista = (segs, dir = CB_DIR) => segs.length > 0 && segs.every((s) => existsSync(`${dir}/${s.id}.wav`) && existsSync(`${dir}/${s.id}.json`));

/**
 * Palabras con tiempo aproximado: Chatterbox no da marcas por palabra, así que se reparten entre el comienzo y el fin
 * de la voz según el largo de cada palabra (alcanza para el subtítulo activo de Remotion).
 */
export function palabrasAprox(texto, t0, t1) {
  const ws = hablado(texto).trim().split(/\s+/).filter(Boolean);
  const pesos = ws.map((w) => Math.max(2, w.replace(/[^\p{L}\p{N}]/gu, '').length + 1));
  const total = pesos.reduce((a, b) => a + b, 0);
  const span = Math.max(0.1, t1 - t0);
  let t = t0;
  return ws.map((w, i) => {
    const d = (span * pesos[i]) / total;
    const p = { w, t0: Math.round(t * 1000) / 1000, t1: Math.round((t + d * 0.92) * 1000) / 1000 };
    t += d;
    return p;
  });
}

/** Arma la voz de la pieza con los audios de la caché (mismo formato que generarVozBloques). null si falta algo. */
export function generarVozCb(segs, base, { dir = CB_DIR, run, bin } = {}) {
  if (!cbLista(segs, dir)) return null;
  mkdirSync(base.replace(/\/[^/]+$/, ''), { recursive: true });
  const partes = segs.map((s) => {
    const m = JSON.parse(readFileSync(`${dir}/${s.id}.json`, 'utf8'));
    return { mp3: `${dir}/${s.id}.wav`, palabras: palabrasAprox(s.texto, m.t0, m.t1), dur: m.dur, bloque: s.bloque, pausa: s.pausa };
  });
  // Control de cordura: si un segmento dura más de 3 veces lo esperable (unas 2,6 palabras por segundo), el modelo
  // se trabó o inventó; mejor edge-tts que un video con la voz rota.
  const rota = partes.find((p) => p.dur > 1.5 + (p.palabras.length / 2.6) * 3);
  if (rota) {
    console.warn(`Chatterbox: un segmento dura ${rota.dur} s para ${rota.palabras.length} palabras; sale con edge-tts.`);
    return null;
  }
  return unirYGuardar(partes, base, VOZ_CB, { ...(run ? { run } : {}), ...(bin ? { bin } : {}) });
}

/** Cierre y voz elegidos para la pieza (los mismos que usa video.mjs, para que la huella coincida). */
export function vozElegidaDe(post, stem) {
  const leerPieza = (s) => (existsSync(`content/social/cola/${s}.json`) ? JSON.parse(readFileSync(`content/social/cola/${s}.json`, 'utf8')) : null);
  return vozDePieza(post, stem, { orden: ORDEN_TURNOS, leerPieza });
}

/** Borra de la caché lo que tiene más de `dias` días (la caché de Actions no es infinita). */
export function podar(dir = CB_DIR, dias = 4, ahora = Date.now()) {
  if (!existsSync(dir)) return 0;
  let n = 0;
  for (const f of readdirSync(dir)) {
    if (ahora - statSync(`${dir}/${f}`).mtimeMs > dias * 864e5) {
      rmSync(`${dir}/${f}`);
      n++;
    }
  }
  return n;
}

if (process.argv[1]?.endsWith('voz-cb.mjs')) {
  const args = process.argv.slice(2);
  const i = args.indexOf('--dir');
  const dir = i >= 0 ? args[i + 1] : CB_DIR;
  const fechas = args.filter((a) => /^\d{4}-\d{2}-\d{2}$/.test(a));
  mkdirSync(dir, { recursive: true });
  const podados = podar(dir);
  const cola = 'content/social/cola';
  const archivos = existsSync(cola) ? readdirSync(cola) : [];
  const pedido = [];
  for (const fecha of fechas) {
    // Por horario: lo que sale antes se genera primero.
    const leer = (st) => JSON.parse(readFileSync(`${cola}/${st}.json`, 'utf8'));
    for (const stem of queueStems(archivos, fecha).sort((a, b) => String(leer(a).publishAt ?? '').localeCompare(String(leer(b).publishAt ?? '')))) {
      const post = JSON.parse(readFileSync(`${cola}/${stem}.json`, 'utf8'));
      if (!post.voz || post.borrado) continue;
      // Solo las piezas a las que la rotación 70/30 les tocó una voz de Chatterbox (dueño, 07/12/2026).
      const v = vozElegidaDe(post, stem);
      if (v.locutor?.motor !== 'chatterbox') {
        console.log(`${stem}: voz ${v.locutor?.id ?? 'elena'} (edge-tts, se hace en el turno)`);
        continue;
      }
      const segs = segmentosCb(post, v.cierre.texto, { ref: v.locutor.ref ?? null });
      const faltan = segs.filter((s) => !existsSync(`${dir}/${s.id}.json`));
      console.log(`${stem}: voz ${v.locutor.id}, ${segs.length} segmentos, faltan ${faltan.length}`);
      pedido.push(...faltan.map(({ id, texto, exaggeration, ref }) => ({ id, texto, exaggeration, ref })));
    }
  }
  const unicos = [...new Map(pedido.map((p) => [p.id, p])).values()];
  writeFileSync(`${dir}/pedido.json`, JSON.stringify(unicos, null, 2));
  console.log(`voz-cb: ${unicos.length} segmentos a generar (podados ${podados})`);
  if (unicos.length && !args.includes('--solo-pedido')) {
    execFileSync(PYTHON, ['scripts/social/voz_chatterbox.py', `${dir}/pedido.json`, dir], { stdio: 'inherit' });
  }
}
