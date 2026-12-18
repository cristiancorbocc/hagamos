// Arma el contenido de una pieza de molde sin la compu del dueño (dueño, 18/12/2026: «No debe depender de mí»).
// Uso (desde la raíz del repo): node remotion/moldes/herramientas/auto-pieza.mjs remotion/moldes/auto/piezas/<stem>.json
//   1. Arma remotion/moldes/public/ con la base del molde (fuentes, efectos, cortina, Albus: remotion/moldes/base/).
//   2. Baja las fotos de Commons (por scripts/lib/media-safety.mjs) y anota medidas y créditos.
//   3. Graba la voz de Elena (edge-tts, herramientas/voz.py) con los tiempos de cada palabra.
//   4. Calcula los tiempos del molde con los mismos armadores que usa el dueño y deja public/auto/corte.json.
// Molde soportado: "gratis-y-bueno" con el componente Gratis (el del 16/12/2026, 1.520 vistas en Instagram).
import { cpSync, mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { safeDownload } from '../../../scripts/lib/media-safety.mjs';

const UA = { 'user-agent': 'CheHagamosBot/1.0 (https://www.chehagamos.com)' };
const RAIZ = 'remotion/moldes';
const PUB = join(RAIZ, 'public');
const AUTO = join(PUB, 'auto');

const limpia = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w]/g, '').toLowerCase();
const sinHtml = (s = '') => s.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();

/** Foto de Commons a 2400 px de ancho como máximo, con autor y licencia de la ficha. */
async function fotoCommons(archivo, destino) {
  const api = `https://commons.wikimedia.org/w/api.php?action=query&titles=${encodeURIComponent('File:' + archivo)}&prop=imageinfo&iiprop=url|size|extmetadata&iiurlwidth=2400&format=json`;
  const r = await (await fetch(api, { headers: UA, signal: AbortSignal.timeout(60000) })).json();
  const info = Object.values(r.query.pages)[0].imageinfo?.[0];
  if (!info) throw new Error(`Commons no tiene «${archivo}»`);
  const md = info.extmetadata ?? {};
  const lic = sinHtml(md.LicenseShortName?.value);
  if (!/^(CC0|Public domain|CC BY(-SA)? [\d.]+)/i.test(lic)) throw new Error(`licencia no apta para «${archivo}»: ${lic}`);
  const url = info.thumburl ?? info.url;
  const { buf } = await safeDownload(url, { headers: UA });
  writeFileSync(destino, buf);
  const w = info.thumbwidth ?? info.width, h = info.thumbheight ?? info.height;
  const autor = sinHtml(md.Artist?.value).replace(/^I´?m the owner of this work, User:/, '');
  // Sin autor no hay crédito limpio (dueño: «© chico» con nombre): esa foto no entra.
  if (!/^(CC0|Public domain)/i.test(lic) && (!autor || /unknown author|desconocido/i.test(autor))) throw new Error(`«${archivo}» no tiene autor para el crédito`);
  return { medida: [w, h], credito: `Foto: ${autor} / Wikimedia Commons, ${lic}`, archivo };
}

/** Voz de Elena con los tiempos de cada palabra (edge-tts). */
function voz(texto, salida, rate) {
  execFileSync('python3', [join(RAIZ, 'herramientas/voz.py'), texto, salida], { env: { ...process.env, RATE: rate }, stdio: 'inherit' });
  return JSON.parse(readFileSync(salida + '.json', 'utf8'));
}

/** Junta la voz y el cierre (el mismo `unir` de Root.tsx): «chehagamos punto com» queda chehagamos.com. */
function unir(v, cierre, desde) {
  const out = [];
  for (let i = 0; i < cierre.length; i++) {
    const w = cierre[i];
    if (w.w === 'chehagamos' && cierre[i + 2]?.w.startsWith('com')) {
      const fin = cierre[i + 2];
      out.push({ w: 'chehagamos.com', t: w.t + desde, d: fin.t + fin.d - w.t });
      i += 2;
    } else out.push({ ...w, t: w.t + desde });
  }
  const marca = out.find((x) => x.w === 'chehagamos.com')?.t;
  if (marca == null) throw new Error('el cierre tiene que decir «chehagamos punto com»');
  return { palabras: [...v, ...out], desde, marca };
}

/** Primera palabra (sin tildes ni signos) desde un tiempo dado. */
const buscar = (pal, w, desde = 0) => {
  const x = pal.find((p) => p.t >= desde && limpia(p.w) === limpia(w));
  if (!x) throw new Error(`la voz no dice «${w}»${desde ? ` después de ${desde.toFixed(2)} s` : ''}`);
  return x;
};

async function main() {
  const archivo = process.argv[2];
  if (!archivo || !existsSync(archivo)) throw new Error('uso: auto-pieza.mjs remotion/moldes/auto/piezas/<stem>.json');
  const s = JSON.parse(readFileSync(archivo, 'utf8'));
  if (s.molde !== 'gratis-y-bueno') throw new Error(`molde todavía sin armador automático: ${s.molde}`);

  mkdirSync(AUTO, { recursive: true });
  cpSync(join(RAIZ, 'base'), PUB, { recursive: true });
  // Comercial2 importa las medidas de las fotos del 16 y el 17/12: en la corrida automática van vacías.
  for (const d of ['p16', 'p17']) { mkdirSync(join(PUB, d), { recursive: true }); writeFileSync(join(PUB, d, 'medidas.json'), '{}'); }

  // Fotos
  const medidas = {}, creditos = {};
  for (const [k, f] of Object.entries(s.fotos)) {
    const src = `auto/${k}.jpg`;
    const r = await fotoCommons(f.file, join(PUB, src));
    medidas[src] = r.medida; creditos[k] = r;
    console.log(`foto ${k}: ${f.file} ${r.medida.join('×')} · ${r.credito}`);
  }

  // Voz por partes: cada parte arranca en un golpe de la música (vara manifiesto, punto 2: «todo al golpe»).
  const B = 60 / s.bpm;
  const arriba = (t) => Math.ceil(t / B - 1e-6) * B;
  const rate = s.rate ?? '+12%';
  const v = [], partes = [];
  let t = 0.02;
  for (const [i, seg] of s.segmentos.entries()) {
    const w = voz(seg.texto, join(AUTO, 's-' + seg.k), rate);
    const at = i === 0 ? 0.02 : arriba(t + 0.3);
    w.forEach((x) => v.push({ ...x, t: x.t + at }));
    partes.push({ archivo: join(AUTO, 's-' + seg.k + '.mp3'), at });
    const e = w[w.length - 1]; t = at + e.t + e.d;
  }
  execFileSync('ffmpeg', ['-v', 'error', '-y', ...partes.flatMap((x) => ['-i', x.archivo]), '-filter_complex',
    partes.map((x, i) => `[${i}]adelay=${Math.round(x.at * 1000)}:all=1[a${i}]`).join(';') + ';' + partes.map((_, i) => `[a${i}]`).join('') +
    `amix=inputs=${partes.length}:normalize=0`, '-ar', '48000', join(AUTO, 'voz.mp3')]);
  const cv = voz(s.cierre, join(AUTO, 'cierre'), rate);
  console.log('voz:', v.map((x) => x.w).join(' '));
  const u = unir(v, cv, arriba(t + 0.35));
  const ult = u.palabras[u.palabras.length - 1];
  // El molde recibe una cortina muda: la música, con su drop, la pone AutoRoot.tsx por fuera.
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo', '-t', '1', join(PUB, 'silencio-cortina.mp3')]);

  // Tiempos (armarGr16 de Root.tsx)
  const g = s.gancho;
  const dias = s.anclas.dias.map((w) => buscar(v, w).t - 0.1);
  const tres = buscar(v, s.anclas.tres, dias[2]).t - 0.1;
  const gratis = buscar(v, s.anclas.gratis, tres).t;
  const guarda = buscar(v, s.anclas.guarda, gratis).t - 0.1;
  const DIAS = s.dias.map((d, i) => ({
    ...d,
    // Las claves tienen que ser la palabra exacta de la voz (Senior.tsx las busca tal cual).
    claves: d.claves.map((w) => buscar(v, w, dias[i]).w),
    planos: d.planos.map((p) => ({ src: `auto/${p.foto}.jpg`, a: p.a, b: p.b, credito: creditos[p.foto].credito })),
  }));
  const c = {
    red: s.stem, voz: 'auto/voz.mp3', palabras: u.palabras, musica: 'silencio.mp3', musicaDesde: 0, zonaAbajo: s.zonaAbajo ?? 260,
    web: { voz: 'auto/cierre.mp3', desde: u.desde, lineas: s.web.lineas, marca: u.marca },
    gancho: { lineas: g.lineas, tiempos: g.en.map((w) => buscar(v, w).t), sello: g.sello, tSello: buscar(v, g.enSello).t, fecha: g.fecha },
    a: { dias, tres, gratis, guarda, fin: ult.t + ult.d + 1.6 },
    guarda: s.guarda, icono: s.icono ?? 'guardar', dias: DIAS,
  };
  // Drop hacia el 40 %: en el golpe en que entra el segundo día (vara manifiesto, punto 3).
  const audio = { drop: dias[1] + 0.1, beat: B, musica: s.musica, musicaDesde: s.musicaDesde ?? 0, fin: c.a.fin };
  writeFileSync(join(AUTO, 'corte.json'), JSON.stringify({ componente: s.componente ?? 'gratis', medidas, c, audio }, null, 1));
  writeFileSync(join(AUTO, 'creditos.json'), JSON.stringify(creditos, null, 1));
  console.log(`listo: ${c.a.fin.toFixed(1)} s, drop ${audio.drop.toFixed(2)} s (${Math.round((audio.drop / c.a.fin) * 100)} %), gancho ${c.gancho.tiempos.map((t) => t.toFixed(2)).join('/')}, días ${dias.map((t) => t.toFixed(2)).join('/')}`);
}

main().catch((e) => { console.error('auto-pieza:', e.message); process.exit(1); });
