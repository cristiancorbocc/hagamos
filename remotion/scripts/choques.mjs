// Chequeo de choques del video (dueño, 11/12/2026: "los subtítulos se pisan con el texto del video y el texto con los
// mapas… todos los videos tienen que estar prolijos"). Renderiza cuadros sueltos del guion con Chrome (el mismo de
// Remotion, sin red), lee el rectángulo real de cada capa (data-capa, ver Medidor en src/Video.tsx) y falla si dos
// capas de texto/mapa/subtítulos se tocan o si alguna sale de la zona segura. Si una escena choca, sube su nivel de
// recorte (src/maqueta.ts: mapa más chico → sin porqué → título más chico → sin mapa) y vuelve a medir.
//
// Nunca frena ni demora una publicación (regla del dueño): si el chequeo mismo falla, se arma el video sin recortes
// y queda el aviso. Uso desde render.mjs (chequearChoques) o a mano:
//
//   node remotion/scripts/choques.mjs --todos                       # remotion/guiones/*.json + cola de hoy en adelante
//   node remotion/scripts/choques.mjs content/social/cola/2026-12-11.json remotion/guiones/pov.json
//   node remotion/scripts/choques.mjs <archivo> --cuadros 120,360 --salida remotion/out/cuadros   # además guarda PNG
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { REMOTION, RAIZ, prepararFijos } from './preparar.mjs';
import { cuadrosAMedir, problemasDeCuadro, vozDePrueba } from './choques-reglas.mjs';

const arg = (k) => {
  const i = process.argv.indexOf(k);
  return i > 0 ? process.argv[i + 1] : null;
};

/** Fotos grises de relleno para las que no se bajaron: el chequeo mide la maqueta, no las fotos. */
export async function fotosDePrueba(g) {
  const dir = path.join(REMOTION, 'public', 'fotos');
  mkdirSync(dir, { recursive: true });
  const ids = new Set([...(g.gancho?.fotos ?? []), ...g.paradas.flatMap((p) => p.fotos)].map((f) => f.id));
  for (const id of ids) {
    const f = path.join(dir, `${id}.jpg`);
    if (!existsSync(f)) await sharp({ create: { width: 64, height: 64, channels: 3, background: '#777' } }).jpeg().toFile(f);
  }
}

/** Mide un cuadro: devuelve las capas que reportó el Medidor. */
async function medirCuadro({ renderStill, composition, serveUrl, browser }, g, frame) {
  let capas = null;
  const props = { g, medir: true };
  await renderStill({
    composition: { ...composition, props },
    serveUrl,
    frame,
    inputProps: props,
    puppeteerInstance: browser,
    imageFormat: 'jpeg',
    jpegQuality: 5,
    scale: 0.1,
    logLevel: 'error',
    onBrowserLog: (l) => {
      if (l.text?.startsWith('@@CAPAS@@')) capas = JSON.parse(l.text.slice(9)).capas;
    },
  });
  return capas;
}

/**
 * Revisa el guion completo. Devuelve { ok, revisados, niveles, residuales, vueltas }. Muta g.maqueta.niveles con los
 * recortes que hicieron falta (lo lee Video.tsx). `residuales`: choques que ningún recorte arregla (o fuera de escenas).
 */
export async function chequearChoques(g, { serveUrl, paso = 12, maxVueltas = 14, maxMs = 4 * 60_000, log = () => {}, browser: browserDado = null } = {}) {
  const t0 = Date.now();
  const renderer = '@remotion/renderer';
  const { selectComposition, renderStill, openBrowser } = await import(/* @vite-ignore */ renderer);
  const browser = browserDado ?? (await openBrowser('chrome', { logLevel: 'error' }));
  try {
    const composition = await selectComposition({ serveUrl, id: 'Cola', inputProps: { g, medir: true }, puppeteerInstance: browser, logLevel: 'error' });
    const ctx = { renderStill, composition, serveUrl, browser };
    let frames = cuadrosAMedir(composition.durationInFrames, paso);
    const revisados = new Set();
    g.maqueta = { ...g.maqueta, niveles: { ...g.maqueta?.niveles } };
    let residuales = [];
    let firmaPrevia = '';
    for (let vuelta = 1; vuelta <= maxVueltas; vuelta++) {
      const malos = new Map(); // cuadro → problemas
      for (const f of frames) {
        // Tope de tiempo: la publicación no espera (regla del dueño); lo que no se alcanzó a medir queda sin chequear.
        if (Date.now() - t0 > maxMs) return { ok: false, abortado: true, revisados: revisados.size, niveles: g.maqueta.niveles, residuales: [{ cuadro: f, tipo: 'tiempo', detalle: 'el chequeo se pasó de tiempo y quedó incompleto' }], vueltas: vuelta };
        const capas = await medirCuadro(ctx, g, f);
        revisados.add(f);
        if (!capas) continue;
        const ps = problemasDeCuadro(capas);
        if (ps.length) malos.set(f, ps);
      }
      if (!malos.size) return { ok: true, revisados: revisados.size, niveles: g.maqueta.niveles, residuales: [], vueltas: vuelta };
      // Cada escena con problemas baja un escalón de la maqueta; lo que no tiene escena no se arregla recortando.
      const escenas = new Set();
      residuales = [];
      for (const [f, ps] of malos)
        for (const p of ps) {
          // Una escena que ya está en el recorte más fuerte no se puede arreglar más: queda como residual.
          if (p.escena && (g.maqueta.niveles[p.escena] ?? 0) < NIVEL_MAXIMO) escenas.add(p.escena);
          else residuales.push({ cuadro: f, ...p });
        }
      for (const e of escenas) g.maqueta.niveles[e] = (g.maqueta.niveles[e] ?? 0) + 1;
      log(`choques vuelta ${vuelta}: ${malos.size} cuadros con problemas (${[...malos.values()][0][0]?.detalle ?? ''}); recorto ${[...escenas].join(', ') || '(nada que recortar)'}`);
      // Si recortar no cambió nada (mismos choques que la vuelta anterior), el problema no es de la escena: se informa y se sigue.
      const firma = [...malos.values()].flat().map((p) => p.detalle).join('|');
      const igual = firma === firmaPrevia;
      firmaPrevia = firma;
      if (igual) {
        residuales = [...malos].flatMap(([cuadro, ps]) => ps.map((p) => ({ cuadro, ...p })));
        return { ok: false, revisados: revisados.size, niveles: g.maqueta.niveles, residuales: residuales.slice(0, 12), vueltas: vuelta };
      }
      if (!escenas.size) return { ok: false, revisados: revisados.size, niveles: g.maqueta.niveles, residuales: residuales.slice(0, 12), vueltas: vuelta };
      frames = [...malos.keys()];
    }
    return { ok: false, revisados: revisados.size, niveles: g.maqueta.niveles, residuales: residuales.slice(0, 12), vueltas: maxVueltas };
  } finally {
    if (!browserDado) await browser.close({ silent: true }).catch(() => {});
  }
}

/** Recetas de recorte de la maqueta (src/maqueta.ts): más que esto no hay. */
const NIVEL_MAXIMO = 12;

/** Cuadros sueltos en PNG (con la maqueta aplicada) para mirarlos a ojo. */
export async function sacarCuadros(g, { serveUrl, cuadros, dir, medir = false }) {
  const { selectComposition, renderStill } = await import(/* @vite-ignore */ '@remotion/renderer');
  const props = { g, medir };
  const composition = await selectComposition({ serveUrl, id: 'Cola', inputProps: props, logLevel: 'error' });
  mkdirSync(dir, { recursive: true });
  const salidas = [];
  for (const f of cuadros) {
    const output = path.join(dir, `cuadro-${String(f).padStart(4, '0')}.png`);
    await renderStill({ composition: { ...composition, props }, serveUrl, frame: f, inputProps: props, output, imageFormat: 'png', scale: 0.5, logLevel: 'error' });
    salidas.push(output);
  }
  return salidas;
}

/** Guion listo para medir a partir de un archivo: guion de remotion/guiones/ o publicación de la cola. */
export async function guionDeArchivo(archivo) {
  // render.mjs importa este módulo (chequearChoques) y espera su propio top-level await: importarlo acá de forma
  // estática armaría un ciclo que se cuelga. Solo el uso a mano lo necesita, así que va dinámico.
  const { completarGuion } = await import('./render.mjs');
  const datos = JSON.parse(readFileSync(archivo, 'utf8'));
  const g = completarGuion(structuredClone(datos.remotion ?? datos), datos, { voz: null });
  // Sin tema elegido todavía (lo trae prepararMusica en el render real): uno de relleno al compás típico.
  g.musica ??= { id: 'prueba', desde: 0 };
  g.musica.bpm ??= 100;
  g.musica.desde ??= 0;
  // Sin voz real a mano: una voz de prueba con los textos de la publicación (o del guion) para medir los subtítulos.
  if (!g.voz) {
    const textos = datos.voz?.bloques?.length ? [...datos.voz.bloques] : [g.gancho.lineas.join(' '), ...g.paradas.map((p) => `${p.nombre}. ${p.porque ?? ''}`)];
    textos.push('Para innovar en tus planes, chehagamos punto com.');
    const esperadas = { versus: 5, foco: 2 + (g.datos?.length ?? 0) }[g.plantilla ?? 'lista'] ?? g.paradas.length + 2;
    while (textos.length < esperadas) textos.splice(textos.length - 1, 0, textos[textos.length - 2] ?? '…');
    g.voz = vozDePrueba(textos.slice(0, esperadas));
  }
  return g;
}

if (process.argv[1]?.endsWith('choques.mjs')) {
  let archivos = process.argv.slice(2).filter((a) => a.endsWith('.json') && !a.startsWith('--'));
  if (process.argv.includes('--todos')) {
    const hoy = new Date().toISOString().slice(0, 10);
    archivos = [
      ...readdirSync(path.join(REMOTION, 'guiones')).map((f) => path.join(REMOTION, 'guiones', f)),
      ...readdirSync(path.join(RAIZ, 'content/social/cola'))
        .filter((f) => f >= hoy && /^\d{4}-\d\d-\d\d(-\d+)?\.json$/.test(f))
        .map((f) => path.join(RAIZ, 'content/social/cola', f))
        .filter((f) => JSON.parse(readFileSync(f, 'utf8')).remotion),
    ];
  }
  if (!archivos.length) throw new Error('Uso: node remotion/scripts/choques.mjs --todos | <guion o publicación.json>… [--cuadros 120,360 --salida carpeta] [--paso 12]');
  prepararFijos();
  const bundler = '@remotion/bundler';
  const { bundle } = await import(/* @vite-ignore */ bundler);
  const guiones = [];
  for (const a of archivos) {
    const g = await guionDeArchivo(a);
    await fotosDePrueba(g);
    guiones.push([a, g]);
  }
  const serveUrl = await bundle({ entryPoint: path.join(REMOTION, 'src/index.ts'), rootDir: REMOTION, publicDir: path.join(REMOTION, 'public') });
  let malos = 0;
  const informe = [];
  for (const [a, g] of guiones) {
    const t0 = Date.now();
    const r = await chequearChoques(g, { serveUrl, paso: Number(arg('--paso') ?? 12), log: (m) => console.error(`  ${m}`) });
    const nombre = path.relative(RAIZ, a).replaceAll('\\', '/');
    console.log(`${r.ok ? 'OK ' : 'MAL'} ${nombre}: ${r.revisados} cuadros en ${Math.round((Date.now() - t0) / 1000)} s${Object.keys(r.niveles).length ? `, recortes ${JSON.stringify(r.niveles)}` : ''}`);
    for (const p of r.residuales) console.log(`     cuadro ${p.cuadro}: ${p.detalle}`);
    if (!r.ok) malos++;
    informe.push({ archivo: nombre, ok: r.ok, niveles: r.niveles, residuales: r.residuales });
    if (arg('--cuadros')) {
      const dir = path.resolve(arg('--salida') ?? path.join(REMOTION, 'out', 'cuadros', path.basename(a, '.json')));
      const out = await sacarCuadros(g, { serveUrl, cuadros: arg('--cuadros').split(',').map(Number), dir });
      console.log(`     cuadros: ${out.join(', ')}`);
    }
  }
  if (arg('--informe')) writeFileSync(arg('--informe'), `${JSON.stringify(informe, null, 2)}\n`);
  process.exit(malos ? 1 : 0);
}
