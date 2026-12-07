// Pinterest (6.ª red, dueño 07/12/2026: "avancemos con Pinterest… queremos ser best-in-class").
// Pines verticales 2:3 (1000×1500) de lo que NO vence: lugares con su foto real en alta y guías del blog. Cada pin
// lleva el link a su ficha (medido con UTM), título y descripción con las palabras que la gente busca, texto
// alternativo y un tablero por tema. Pinterest premia los "pines frescos" (imagen nueva) y la constancia: pocos por día,
// todos los días, repartidos; el mismo link no vuelve antes de DIAS_SIN_REPETIR.
//
//   node scripts/social/pinterest.mjs dry-run [--n 4] [--salida <carpeta>]  → arma los próximos pines (JPG + datos), sin API
//   node scripts/social/pinterest.mjs run                                   → publica uno si toca (lo llama redes.yml)
//
// API oficial v5 (gratis). Credenciales SOLO por entorno (GitHub Secrets): PINTEREST_APP_ID, PINTEREST_APP_SECRET,
// PINTEREST_REFRESH_TOKEN (lo saca el dueño una vez con scripts/social/pinterest-auth.mjs). Sin las tres se saltea.
// PINTEREST_SANDBOX=true mientras la App tenga acceso de prueba (los pines solo los ve la cuenta); se saca cuando
// Pinterest aprueba el acceso estándar. PINTEREST_POR_DIA (por defecto 4).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';
import { Resvg } from '@resvg/resvg-js';
import { textPath, textWidth } from '../lib/archivo.mjs';
import { MAX_UPSCALE, hdPhoto } from './fotos-hd.mjs';
import { findSecrets } from '../security/gate.mjs';

export const W = 1000;
export const H = 1500;
const FOTO_H = 1040;
export const DIAS_SIN_REPETIR = 60;
export const MIN_ENTRE_PINES = 150; // minutos entre un pin y el siguiente
export const VENTANA = ['09:00', '23:00']; // hora de Buenos Aires
export const HISTORIAL = 'content/social/pinterest-historial.json';
const SITE = 'https://www.chehagamos.com';
const BG = '#1D1B1A';
const FG = '#FFF7F2';
const BRAND = '#FF4A1C';
const SUN = '#FFC21A';
const GRIS = '#BDB6B0';
const APP = /\bapps?\b/i;
const PRECIO = /\$\s?\d|\b\d[\d.]*\s?(pesos|ars|usd|d[oó]lares)\b/i;

export const pinReady = (env = process.env) => Boolean(env.PINTEREST_APP_ID && env.PINTEREST_APP_SECRET && env.PINTEREST_REFRESH_TOKEN);
export const pinBase = (env = process.env) => (env.PINTEREST_SANDBOX === 'true' ? 'https://api-sandbox.pinterest.com/v5' : 'https://api.pinterest.com/v5');
export const porDia = (env = process.env) => {
  const n = Number(env.PINTEREST_POR_DIA);
  return Number.isInteger(n) && n >= 1 && n <= 10 ? n : 4;
};

// ---------- Tableros (nombres con las palabras que se buscan) ----------
export const TABLEROS = {
  museos: { name: 'Museos y cultura en Buenos Aires', description: 'Museos, casas históricas y centros culturales de Buenos Aires, con qué ver y cómo llegar. Muchos gratis.' },
  paseos: { name: 'Paseos, parques y ferias en Buenos Aires', description: 'Plazas, parques, ferias y mercados de Buenos Aires para salir a caminar. Planes al aire libre y gratis.' },
  cafes: { name: 'Cafés notables y bares clásicos de Buenos Aires', description: 'Cafés notables, bares de siempre, cafés de especialidad y heladerías de Buenos Aires, barrio por barrio.' },
  bares: { name: 'Bares, cervecerías y terrazas en Buenos Aires', description: 'Coctelerías, bares escondidos, cervecerías y terrazas de Buenos Aires para salir de noche.' },
  musica: { name: 'Tango y música en vivo en Buenos Aires', description: 'Milongas, peñas y lugares con música en vivo en Buenos Aires, para escuchar o bailar.' },
  comer: { name: 'Dónde comer en Buenos Aires: bodegones, pizzerías y parrillas', description: 'Bodegones, pizzerías, parrillas y restaurantes de Buenos Aires que vale la pena conocer.' },
  planes: { name: 'Planes distintos en Buenos Aires', description: 'Experiencias, juegos y planes fuera de lo común en Buenos Aires, para hacer con amigos, en pareja o con chicos.' },
  guias: { name: 'Qué hacer en Buenos Aires: guías', description: 'Guías para armar la salida en Buenos Aires: barrios, planes gratis, findes y qué hacer según el momento.' },
};
const POR_TIPO = {
  Museo: 'museos', Cultura: 'museos',
  Paseo: 'paseos', Parque: 'paseos', 'Feria y mercado': 'paseos',
  'Bar notable': 'cafes', 'Café de especialidad': 'cafes', Heladería: 'cafes',
  Coctelería: 'bares', Cervecería: 'bares', Terraza: 'bares',
  'Música en vivo': 'musica', Milonga: 'musica', Peña: 'musica',
  Bodegón: 'comer', Pizzería: 'comer', Restaurante: 'comer', Parrilla: 'comer',
};
export const tableroDe = (item) => (item.tipo === 'guia' ? 'guias' : (POR_TIPO[item.kind] ?? 'planes'));

// ---------- Candidatos ----------
/** Créditos de las fotos de lugares (src/places/photos.ts): id → { author, license }. */
export function creditos(src = existsSync('src/places/photos.ts') ? readFileSync('src/places/photos.ts', 'utf8') : '') {
  const out = {};
  for (const m of src.matchAll(/^\s*"([\w-]+)":\s*(\{.*\}),?\s*$/gm)) {
    try {
      out[m[1]] = JSON.parse(m[2]);
    } catch {
      /* línea rara: sin crédito no hay pin */
    }
  }
  return out;
}

export const pinLink = (path) => {
  const u = new URL(path, SITE);
  u.searchParams.set('utm_source', 'pinterest');
  u.searchParams.set('utm_medium', 'social');
  u.searchParams.set('utm_campaign', 'pines');
  return u.toString();
};

const corta = (s, max) => (s.length <= max ? s : `${s.slice(0, max - 1).replace(/\s+\S*$/, '')}…`);
const barrioTxt = (b) => (b ? `${b}, Buenos Aires` : 'Buenos Aires');

/** Lugar del sitio → pin (solo con foto exacta y crédito; la foto en alta se mide después). */
export function pinDeLugar(l, credito) {
  if (!credito || !/\/lugares\/[\w-]+\.webp$/.test(l.photo ?? '')) return null;
  const tipo = (l.kind ?? 'Lugar').toLowerCase();
  return {
    tipo: 'lugar',
    id: l.id,
    path: `/lugares/${l.id}`,
    foto: `/lugares/${l.id}.webp`,
    credito: `© ${credito.author}${credito.license ? ` · ${credito.license}` : ''}`,
    kind: l.kind,
    kicker: `${l.kind ?? 'Lugar'}${l.barrio ? ` · ${l.barrio}` : ''}`.toUpperCase(),
    titulo: l.name,
    bajada: l.description ?? '',
    gratis: Boolean(l.free),
    title: corta(`${l.name}: ${tipo} en ${barrioTxt(l.barrio)}`, 100),
    description: corta(
      `${l.description}${l.free ? ' Gratis.' : ''} Qué hacer en ${barrioTxt(l.barrio)}: en la ficha tenés cómo llegar, el dato para ir y más planes cerca. Che, hagamos, la guía para salir en Buenos Aires.`,
      500,
    ),
    alt: corta(`Foto de ${l.name}, ${tipo} en ${barrioTxt(l.barrio)}.`, 500),
  };
}

/** Guía del blog → pin tipográfico de marca. */
export function pinDeGuia(g) {
  const path = new URL(g.url).pathname;
  return {
    tipo: 'guia',
    id: g.slug,
    path,
    kicker: (g.topics?.[0] ?? 'Guía').toUpperCase(),
    titulo: g.title.split(':')[0],
    bajada: g.title.includes(':') ? g.title.split(':').slice(1).join(':').trim() : g.description,
    title: corta(g.title, 100),
    description: corta(`${g.description} Guía completa y actualizada en Che, hagamos.`, 500),
    alt: corta(`Placa de Che, hagamos con el título de la guía: ${g.title}.`, 500),
  };
}

/** Controles del texto (mismas reglas de marca que el resto de las redes). */
export function pinProblems(p) {
  const e = [];
  const todo = `${p.title} ${p.description} ${p.alt}`;
  if (!p.title || p.title.length > 100) e.push('título entre 1 y 100 caracteres');
  if (!p.description || p.description.length > 500) e.push('descripción entre 1 y 500 caracteres');
  if (APP.test(todo)) e.push('dice “app”: somos un sitio web');
  if (PRECIO.test(todo)) e.push('sin precios (a lo sumo Gratis)');
  if (findSecrets(todo).length) e.push('parece traer un secreto');
  if (!p.link?.startsWith(`${SITE}/`)) e.push('el link tiene que ir a chehagamos.com');
  return e;
}

/** Elección determinística del día: lo que no salió en DIAS_SIN_REPETIR, 3 lugares por cada guía, variando tableros. */
export function elegir(candidatos, historial, nowMs, n) {
  const recientes = new Set(historial.filter((h) => nowMs - Date.parse(h.at) < DIAS_SIN_REPETIR * 864e5).map((h) => h.clave));
  const dia = Math.floor(nowMs / 864e5);
  const orden = (a) => [...a].sort((x, y) => hash(`${dia}:${x.path}`) - hash(`${dia}:${y.path}`));
  const libres = (t) => orden(candidatos.filter((c) => c.tipo === t && !recientes.has(c.path)));
  const lugares = libres('lugar');
  const guias = libres('guia');
  const yaHoy = historial.filter((h) => Math.floor((Date.parse(h.at) - 3 * 3600e3) / 864e5) === Math.floor((nowMs - 3 * 3600e3) / 864e5));
  const out = [];
  const usados = new Set(yaHoy.map((h) => h.tablero));
  for (let i = 0; out.length < n && (lugares.length || guias.length); i++) {
    const turno = yaHoy.length + out.length;
    const quiereGuia = turno % 4 === 3 && guias.length;
    if (quiereGuia || !lugares.length) {
      out.push(guias.shift());
      continue;
    }
    // Primero un tablero que hoy no tuvo pin; si todos tuvieron, el que sigue.
    const k = lugares.findIndex((c) => !usados.has(tableroDe(c)));
    const [c] = lugares.splice(k >= 0 ? k : 0, 1);
    usados.add(tableroDe(c));
    out.push(c);
  }
  return out;
}
function hash(s) {
  let h = 2166136261;
  for (const ch of s) h = Math.imul(h ^ ch.codePointAt(0), 16777619);
  return h >>> 0;
}

// ---------- Imagen 2:3 ----------
/** Corta un texto en líneas que entren en `max` px (nunca parte palabras). */
export function lineas(text, size, max, tope = 3) {
  const out = [];
  let cur = '';
  for (const w of text.split(/\s+/)) {
    const t = cur ? `${cur} ${w}` : w;
    if (textWidth(t, size) <= max || !cur) cur = t;
    else {
      out.push(cur);
      cur = w;
    }
  }
  if (cur) out.push(cur);
  if (out.length <= tope) return out;
  const r = out.slice(0, tope);
  let last = r[tope - 1];
  while (last.length > 1 && textWidth(`${last}…`, size) > max) last = last.slice(0, -1).trimEnd();
  r[tope - 1] = `${last}…`;
  return r;
}
const pth = (text, x, y, size, fill) => `<path fill="${fill}" d="${textPath(text, x, y, size, -0.01).d}"/>`;
const bloque = (ls, x, y, size, fill, lh = 1.12) => ls.map((l, i) => pth(l, x, y + i * Math.round(size * lh), size, fill)).join('');

/** Capa de texto del pin de lugar (sobre la foto arriba y el panel de marca abajo). */
export function svgLugar(p) {
  let size = 70;
  let tl = lineas(p.titulo, size, W - 140, 2);
  if (tl.some((l) => l.endsWith('…'))) tl = lineas(p.titulo, (size = 58), W - 140, 3);
  const credito = p.credito.length > 70 ? `${p.credito.slice(0, 69)}…` : p.credito;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.55"/></linearGradient></defs>
  <rect y="${FOTO_H - 120}" width="${W}" height="120" fill="url(#g)"/>
  <g opacity="0.8">${pth(credito, 32, FOTO_H - 18, 16, '#FFFFFF')}</g>
  <rect y="${FOTO_H}" width="${W}" height="${H - FOTO_H}" fill="${BG}"/>
  <rect y="${FOTO_H}" width="${W}" height="12" fill="${BRAND}"/>
  ${pth(corta(p.kicker, 44), 70, FOTO_H + 88, 32, SUN)}
  ${p.gratis ? `<rect x="${W - 70 - 170}" y="${FOTO_H + 50}" width="170" height="54" rx="27" fill="${SUN}"/>${pth('GRATIS', W - 70 - 170 + (170 - textWidth('GRATIS', 28)) / 2, FOTO_H + 87, 28, BG)}` : ''}
  ${bloque(tl, 70, FOTO_H + 88 + 26 + size, size, FG)}
  ${tl.length < 3 && p.bajada ? bloque(lineas(p.bajada, 30, W - 140, 2), 70, FOTO_H + 88 + 26 + size + tl.length * Math.round(size * 1.12) + 14, 30, GRIS, 1.3) : ''}
  ${pth('chehagamos.com', 70, H - 52, 34, BRAND)}
  ${pth('Qué hacer en Buenos Aires', W - 70 - textWidth('Qué hacer en Buenos Aires', 26), H - 56, 26, GRIS)}
</svg>`;
}

/** Pin tipográfico de guía (sin fotos: placa de marca). */
export function svgGuia(p) {
  const tl = lineas(p.titulo, 96, W - 160, 4);
  const yT = 420;
  const bl = lineas(p.bajada ?? '', 40, W - 160, 4);
  const yB = yT + tl.length * Math.round(96 * 1.08) + 60;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <rect width="${W}" height="${H}" fill="${BG}"/>
  <rect width="${W}" height="18" fill="${BRAND}"/>
  <circle cx="${W - 40}" cy="120" r="220" fill="${BRAND}"/>
  ${pth(corta(p.kicker, 36), 80, 300, 34, SUN)}
  ${bloque(tl, 80, yT, 96, FG, 1.08)}
  ${bloque(bl, 80, yB, 40, GRIS, 1.3)}
  <rect x="80" y="${H - 250}" width="380" height="88" rx="44" fill="${BRAND}"/>
  ${pth('Leé la guía', 80 + (380 - textWidth('Leé la guía', 38)) / 2, H - 192, 38, FG)}
  ${pth('chehagamos.com', 80, H - 70, 36, BRAND)}
</svg>`;
}

/** JPG del pin, o null si la foto en alta no alcanza (nunca se estira de más). */
export async function renderPin(p, { hd = hdPhoto } = {}) {
  if (p.tipo === 'guia') return sharp(new Resvg(svgGuia(p), { fitTo: { mode: 'width', value: W } }).render().asPng()).jpeg({ quality: 90, mozjpeg: true }).toBuffer();
  const src = await hd(p.foto);
  const meta = await sharp(src).metadata();
  const upscale = Math.max(W / meta.width, FOTO_H / meta.height);
  if (upscale > MAX_UPSCALE) return null;
  const foto = await sharp(src).rotate().resize(W, FOTO_H, { fit: 'cover', position: 'attention' }).toBuffer();
  const capa = new Resvg(svgLugar(p), { fitTo: { mode: 'width', value: W } }).render().asPng();
  return sharp({ create: { width: W, height: H, channels: 3, background: BG } })
    .composite([{ input: foto, top: 0, left: 0 }, { input: capa, top: 0, left: 0 }])
    .jpeg({ quality: 90, mozjpeg: true })
    .toBuffer();
}

// ---------- Cuándo toca ----------
const ba = (ms) => new Date(ms - 3 * 3600e3).toISOString();
/** ¿Toca publicar un pin ahora? Dentro de la ventana, con cupo del día y separado del anterior. */
export function tocaAhora(historial, nowMs, n = porDia()) {
  const hora = ba(nowMs).slice(11, 16);
  if (hora < VENTANA[0] || hora > VENTANA[1]) return { ok: false, motivo: `fuera de la ventana ${VENTANA.join('–')}` };
  const hoy = ba(nowMs).slice(0, 10);
  const deHoy = historial.filter((h) => ba(Date.parse(h.at)).slice(0, 10) === hoy);
  if (deHoy.length >= n) return { ok: false, motivo: `ya salieron los ${n} pines de hoy` };
  const ultimo = Math.max(0, ...historial.map((h) => Date.parse(h.at)));
  const faltan = MIN_ENTRE_PINES - Math.round((nowMs - ultimo) / 60000);
  if (faltan > 0) return { ok: false, motivo: `el último pin salió hace poco (faltan ${faltan} min)` };
  return { ok: true };
}

// ---------- API ----------
export async function pinToken(env = process.env) {
  const res = await fetch('https://api.pinterest.com/v5/oauth/token', {
    method: 'POST',
    headers: { Authorization: `Basic ${Buffer.from(`${env.PINTEREST_APP_ID}:${env.PINTEREST_APP_SECRET}`).toString('base64')}`, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: env.PINTEREST_REFRESH_TOKEN }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.access_token) throw new Error(`Pinterest no renovó el acceso (${data.message ?? res.status})`);
  // Con "refresco continuo" Pinterest entrega también un refresh token nuevo: redes.yml lo guarda solo.
  if (data.refresh_token && data.refresh_token !== env.PINTEREST_REFRESH_TOKEN && env.RUNNER_TEMP)
    writeFileSync(`${env.RUNNER_TEMP}/pin_refresh`, data.refresh_token, { mode: 0o600 });
  return data.access_token;
}

async function pinApi(path, { method = 'GET', json, token, env = process.env }) {
  const res = await fetch(`${pinBase(env)}${path}`, {
    method,
    headers: { Authorization: `Bearer ${token}`, ...(json ? { 'Content-Type': 'application/json' } : {}) },
    body: json ? JSON.stringify(json) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`Pinterest ${method} ${path} → ${res.status} ${data.message ?? ''}`.trim());
  return data;
}

/** Id del tablero (lo crea público si no existe). */
export async function tableroId(clave, token, env = process.env) {
  const t = TABLEROS[clave];
  const { items = [] } = await pinApi('/boards?page_size=100', { token, env });
  const hay = items.find((b) => b.name === t.name);
  if (hay) return hay.id;
  return (await pinApi('/boards', { method: 'POST', json: { name: t.name, description: t.description, privacy: 'PUBLIC' }, token, env })).id;
}

export async function publicarPin(p, jpg, token, env = process.env) {
  const board_id = await tableroId(tableroDe(p), token, env);
  const data = await pinApi('/pins', {
    method: 'POST',
    token,
    env,
    json: {
      board_id,
      title: p.title,
      description: p.description,
      link: p.link,
      alt_text: p.alt,
      media_source: { source_type: 'image_base64', content_type: 'image/jpeg', data: jpg.toString('base64') },
    },
  });
  return { id: data.id, url: `https://www.pinterest.com/pin/${data.id}/` };
}

export const leerHistorial = () => (existsSync(HISTORIAL) ? JSON.parse(readFileSync(HISTORIAL, 'utf8')) : []);
function anotar(entry) {
  const corte = Date.now() - 120 * 864e5;
  const h = [...leerHistorial(), entry].filter((x) => Date.parse(x.at) >= corte);
  mkdirSync('content/social', { recursive: true });
  writeFileSync(HISTORIAL, JSON.stringify(h, null, 2) + '\n');
}

/** Lugares y guías del sitio publicado (la misma fuente abierta que leen las IA); si no hay red, el build local. */
export async function leerCandidatos() {
  const leer = async (f) => {
    try {
      const r = await fetch(`${SITE}/api/${f}.json`);
      if (r.ok) return await r.json();
    } catch {
      /* sin red: build local */
    }
    return existsSync(`dist/api/${f}.json`) ? JSON.parse(readFileSync(`dist/api/${f}.json`, 'utf8')) : { items: [] };
  };
  const cred = creditos();
  const lugares = (await leer('lugares')).items.map((l) => pinDeLugar(l, cred[l.id])).filter(Boolean);
  const guias = (await leer('guias')).items.map(pinDeGuia);
  return [...lugares, ...guias].map((p) => ({ ...p, link: pinLink(p.path), tablero: tableroDe(p) }));
}

/** Prepara los próximos `n` pines que pasan todos los controles (con su JPG). */
export async function proximos(n, { nowMs = Date.now(), historial = leerHistorial(), candidatos } = {}) {
  const todos = candidatos ?? (await leerCandidatos());
  const out = [];
  const descartes = [];
  for (const p of elegir(todos, historial, nowMs, todos.length)) {
    if (out.length >= n) break;
    const prob = pinProblems(p);
    if (prob.length) {
      descartes.push(`${p.path}: ${prob.join(', ')}`);
      continue;
    }
    const jpg = await renderPin(p).catch((e) => (descartes.push(`${p.path}: ${e.message}`), null));
    if (!jpg) {
      descartes.push(`${p.path}: la foto en alta no alcanza para 1000×1500`);
      continue;
    }
    out.push({ ...p, jpg });
  }
  return { pines: out, descartes };
}

if (process.argv[1]?.endsWith('pinterest.mjs')) {
  const modo = process.argv[2] ?? 'dry-run';
  const arg = (k, d) => {
    const i = process.argv.indexOf(k);
    return i >= 0 ? process.argv[i + 1] : d;
  };
  const historial = leerHistorial();
  if (modo === 'run') {
    if (!pinReady()) {
      console.log('Pinterest: sin credenciales (no se publica).');
      process.exit(0);
    }
    if (process.env.SOCIAL_PAUSED === 'true' || existsSync('content/social/PAUSA')) {
      console.log('Pinterest: redes en pausa.');
      process.exit(0);
    }
    const toca = tocaAhora(historial, Date.now());
    if (!toca.ok) {
      console.log(`Pinterest: no toca (${toca.motivo}).`);
      process.exit(0);
    }
    const { pines, descartes } = await proximos(1, { historial });
    for (const d of descartes) console.log(`Pinterest: salteado ${d}`);
    if (!pines.length) {
      console.log('Pinterest: no hay pines nuevos que pasen los controles.');
      process.exit(0);
    }
    const p = pines[0];
    try {
      const token = await pinToken();
      const r = await publicarPin(p, p.jpg, token);
      anotar({ clave: p.path, tipo: p.tipo, tablero: p.tablero, id: r.id, url: r.url, sandbox: process.env.PINTEREST_SANDBOX === 'true', at: new Date().toISOString() });
      console.log(`Pinterest publicado: ${r.url} (${p.path} → ${TABLEROS[p.tablero].name})`);
    } catch (e) {
      console.log(`::warning::Pinterest: ${String(e.message).slice(0, 200)}`);
    }
  } else {
    const n = Number(arg('--n', 4));
    const salida = arg('--salida', join(tmpdir(), 'pinterest-prueba'));
    mkdirSync(salida, { recursive: true });
    const { pines, descartes } = await proximos(n, { historial });
    for (const p of pines) {
      const f = join(salida, `${p.tipo}-${p.id}.jpg`);
      writeFileSync(f, p.jpg);
      console.log(`── ${p.tipo} · ${TABLEROS[p.tablero].name}\n${f}\n${JSON.stringify({ title: p.title, description: p.description, alt_text: p.alt, link: p.link }, null, 2)}\n`);
    }
    for (const d of descartes) console.log(`(salteado) ${d}`);
    console.log(`Credenciales: ${pinReady() ? 'cargadas' : 'faltan PINTEREST_APP_ID / PINTEREST_APP_SECRET / PINTEREST_REFRESH_TOKEN'} · ${pinBase()} · ${porDia()} por día · prueba: no se llamó a la API.`);
  }
}
