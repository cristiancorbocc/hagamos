// Pinterest (6.ª red, dueño 07/12/2026; estrategia propia 09/12/2026: "no quiero que sea un copy and paste").
// Pinterest no es una red de "hoy": es un buscador visual donde la gente PLANIFICA y guarda. Por eso acá no se
// reenvía la pieza del turno: se arman pines propios (estrategia completa en docs/PINTEREST_ESTRATEGIA.md):
//   · lista     "Bodegones en Buenos Aires · 16 para conocer" / "Qué hacer en Palermo" → página de tipo o de barrio
//   · lugar     la foto real del lugar en alta + su ficha (dos diseños, para volver con un "pin fresco")
//   · escapada  pueblos y paseos a ≤4 h, con su foto real → ficha de la escapada
//   · guía      placa tipográfica → guía del blog (las de temporada, con prioridad y ~60 días antes del pico)
//   · del día   el tema de la cola de hoy/mañana pasado a formato Pinterest: sin "hoy" ni "este finde", con la
//               lista o el lugar que perdura y el link a la página que lo resuelve
// 5 pines por día en los turnos de redes (9 a 23 h), con un orden fijo de tipos; el mismo link no vuelve en 21 días
// (14 si es de temporada) y el mismo diseño del mismo link, en 60.
//
//   node scripts/social/pinterest.mjs dry-run [--n 5] [--salida <carpeta>]  → arma los próximos pines (JPG + datos), sin API
//   node scripts/social/pinterest.mjs run                                   → publica uno si toca (lo llama redes.yml)
//
// API oficial v5 (gratis). Credenciales SOLO por entorno (GitHub Secrets): PINTEREST_APP_ID, PINTEREST_APP_SECRET,
// PINTEREST_REFRESH_TOKEN (lo saca el dueño una vez con scripts/social/pinterest-auth.mjs). Sin las tres se saltea.
// PINTEREST_SANDBOX=true mientras la App tenga acceso de prueba; PINTEREST_POR_DIA (por defecto 5).
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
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
export const DIAS_MISMO_DISENO = 60;
export const DIAS_MISMO_LINK = 21;
export const DIAS_MISMO_LINK_TEMPORADA = 14;
export const MIN_ENTRE_PINES = 110; // minutos: 5 pines entran en los turnos de 10:30, 12:30, 15:30, 17:30 y 20:30
export const VENTANA = ['09:00', '23:00']; // hora de Buenos Aires
/** Orden de los tipos en el día: el primero adapta la cola, después lista, lugar, guía (temporada) y escapada. */
export const ORDEN_DEL_DIA = ['dia', 'lista', 'lugar', 'guia', 'escapada'];
export const HISTORIAL = 'content/social/pinterest-historial.json';
export const TEMPORADAS = 'content/social/pinterest-temporadas.json';
const SITE = 'https://www.chehagamos.com';
const BG = '#1D1B1A';
const FG = '#FFF7F2';
const BRAND = '#FF4A1C';
const SUN = '#FFC21A';
const GRIS = '#BDB6B0';
const APP = /\bapps?\b/i;
const PRECIO = /\$\s?\d|\b\d[\d.]*\s?(pesos|ars|usd|d[oó]lares)\b/i;
// Pinterest es para planificar: nada que caduque en el día.
const EFIMERO = /\b(hoy|mañana|esta (noche|tarde|mañana|semana)|este finde|finde largo|fin de semana largo|ahora|lunes|martes|miércoles|jueves|viernes|sábado|domingo)\b/gi;

export const pinReady = (env = process.env) => Boolean(env.PINTEREST_APP_ID && env.PINTEREST_APP_SECRET && env.PINTEREST_REFRESH_TOKEN);
export const pinBase = (env = process.env) => (env.PINTEREST_SANDBOX === 'true' ? 'https://api-sandbox.pinterest.com/v5' : 'https://api.pinterest.com/v5');
export const porDia = (env = process.env) => {
  const n = Number(env.PINTEREST_POR_DIA);
  return Number.isInteger(n) && n >= 1 && n <= 10 ? n : 5;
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
  barrios: { name: 'Qué hacer en Buenos Aires, barrio por barrio', description: 'Guías de los barrios de Buenos Aires: Palermo, San Telmo, La Boca, Recoleta y más, con lugares para conocer en cada uno.' },
  escapadas: { name: 'Escapadas cerca de Buenos Aires', description: 'Pueblos, lagunas, ríos y paseos a menos de 4 horas en auto de Buenos Aires, para un día o un fin de semana.' },
  guias: { name: 'Qué hacer en Buenos Aires: guías', description: 'Guías para armar la salida en Buenos Aires: planes gratis, de noche, con lluvia, en pareja y según el momento.' },
  travel: { name: 'Buenos Aires travel guide', description: 'Things to do in Buenos Aires: free plans, neighborhoods, tango, nightlife and itineraries for your trip, by locals.' },
};
const POR_TIPO = {
  Museo: 'museos', Cultura: 'museos',
  Paseo: 'paseos', Parque: 'paseos', 'Feria y mercado': 'paseos',
  'Bar notable': 'cafes', 'Café de especialidad': 'cafes', Heladería: 'cafes',
  Coctelería: 'bares', Cervecería: 'bares', Terraza: 'bares',
  'Música en vivo': 'musica', Milonga: 'musica', Peña: 'musica',
  Bodegón: 'comer', Pizzería: 'comer', Restaurante: 'comer', Parrilla: 'comer',
};
/** Páginas de tipo del sitio (/lugares/tipo/<slug>) con su nombre para el pin. */
export const PAGINA_TIPO = {
  Museo: { slug: 'museos', label: 'Museos' },
  'Bar notable': { slug: 'bares-notables', label: 'Bares notables' },
  Bodegón: { slug: 'bodegones', label: 'Bodegones' },
  'Café de especialidad': { slug: 'cafes-de-especialidad', label: 'Cafés de especialidad' },
  Cervecería: { slug: 'cervecerias', label: 'Cervecerías' },
  Coctelería: { slug: 'coctelerias', label: 'Coctelerías' },
  'Feria y mercado': { slug: 'ferias-y-mercados', label: 'Ferias y mercados' },
  Heladería: { slug: 'heladerias', label: 'Heladerías' },
  Juegos: { slug: 'juegos-y-escape-rooms', label: 'Juegos y escape rooms' },
  Milonga: { slug: 'milongas', label: 'Milongas' },
  Parrilla: { slug: 'parrillas', label: 'Parrillas' },
  Pizzería: { slug: 'pizzerias', label: 'Pizzerías' },
};
const TABLERO_DE_TIPO_PAGINA = { museos: 'museos', 'bares-notables': 'cafes', bodegones: 'comer', 'cafes-de-especialidad': 'cafes', cervecerias: 'bares', coctelerias: 'bares', 'ferias-y-mercados': 'paseos', heladerias: 'cafes', 'juegos-y-escape-rooms': 'planes', milongas: 'musica', parrillas: 'comer', pizzerias: 'comer' };

export function tableroDe(p) {
  if (p.tablero) return p.tablero;
  if (p.tipo === 'guia') return p.ingles ? 'travel' : 'guias';
  if (p.tipo === 'escapada') return 'escapadas';
  if (p.tipo === 'lista') return p.clase === 'barrio' ? 'barrios' : (TABLERO_DE_TIPO_PAGINA[p.slug] ?? 'planes');
  return POR_TIPO[p.kind] ?? 'planes';
}
/** Datos del tablero: los fijos o el de temporada que trae el pin. */
export const datosTablero = (p) => p.tableroTemporada ?? TABLEROS[tableroDe(p)];

// ---------- Texto ----------
export const slugify = (s = '') => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const corta = (s, max) => (s.length <= max ? s : `${s.slice(0, max - 1).replace(/\s+\S*$/, '')}…`);
/** Corta en la última oración completa que entra (sin "…" de la fuente). */
const oraciones = (s = '', max = 300) => {
  const limpio = s.replace(/…$/, '').trim();
  if (limpio.length <= max && /[.!?]$/.test(limpio)) return limpio;
  const partes = limpio.slice(0, max).match(/^.*[.!?](?=\s|$)/s);
  return partes ? partes[0] : corta(limpio, max);
};
const barrioTxt = (b) => (b ? `${b}, Buenos Aires` : 'Buenos Aires');
/** Saca lo que caduca ("hoy", "este finde", días de la semana) de un título de la cola. */
export const sinEfimero = (s = '') =>
  s.replace(EFIMERO, '').replace(/\s*[:·,]\s*(?=[:·,]|$)/g, '').replace(/^\s*[:·,-]\s*/, '').replace(/\s{2,}/g, ' ').trim();
const elegirTexto = (opciones, semilla) => opciones[hash(semilla) % opciones.length];

export const pinLink = (path) => {
  const u = new URL(path, SITE);
  u.searchParams.set('utm_source', 'pinterest');
  u.searchParams.set('utm_medium', 'social');
  u.searchParams.set('utm_campaign', 'pines');
  return u.toString();
};

// ---------- Candidatos ----------
/** Créditos de fotos (src/places/photos.ts o src/escapadas/photos.ts): id → { file, author, license }. */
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
const creditoTxt = (c) => `© ${c.author}${c.license ? ` · ${c.license}` : ''}`;

/** Lugar del sitio → pin (solo con foto exacta y crédito; la foto en alta se mide después). */
export function pinDeLugar(l, credito, variante = 'a') {
  if (!credito || !/\/lugares\/[\w-]+\.webp$/.test(l.photo ?? '')) return null;
  const tipo = (l.kind ?? 'Lugar').toLowerCase();
  const desc = oraciones(l.description ?? '', 260);
  return {
    tipo: 'lugar',
    variante,
    id: l.id,
    path: `/lugares/${l.id}`,
    foto: `/lugares/${l.id}.webp`,
    credito: creditoTxt(credito),
    kind: l.kind,
    kicker: `${l.kind ?? 'Lugar'}${l.barrio ? ` · ${l.barrio}` : ''}`.toUpperCase(),
    titulo: l.name,
    bajada: desc,
    gratis: Boolean(l.free),
    title: corta(`${l.name}: ${tipo} en ${barrioTxt(l.barrio)}`, 100),
    description: corta(
      `${desc}${l.free ? ' Gratis.' : ''} ${elegirTexto(
        [
          `Qué hacer en ${barrioTxt(l.barrio)}: guardalo para tu próxima salida.`,
          `Un plan para tu lista de ${barrioTxt(l.barrio)}: en la ficha tenés cómo llegar y qué hay cerca.`,
          `Guardalo si estás armando qué hacer en ${barrioTxt(l.barrio)}.`,
        ],
        l.id + variante,
      )} Che, hagamos: la guía para salir en Buenos Aires.`,
      500,
    ),
    alt: corta(`Foto de ${l.name}, ${tipo} en ${barrioTxt(l.barrio)}.`, 500),
  };
}

const ESPANOL = /[áéíóúñ¿¡]|\b(qué|que|en|de|con|para|un|una|el|la|los|las)\b/i;
/** Guía del blog → pin tipográfico de marca (las guías en inglés van al tablero para turistas). */
export function pinDeGuia(g, variante = 'a', temporada = null) {
  const path = new URL(g.url).pathname;
  const ingles = !ESPANOL.test(g.title);
  const [cabeza, ...resto] = g.title.split(':');
  return {
    tipo: 'guia',
    variante,
    id: g.slug,
    path,
    ingles,
    temporada: temporada?.id ?? null,
    ...(temporada ? { tableroTemporada: temporada.tablero } : {}),
    kicker: (ingles ? 'Buenos Aires guide' : temporada ? `Guardalo para ${temporada.id === 'navidad' ? 'las fiestas' : temporada.id === 'verano' ? 'el verano' : temporada.id === 'enamorados' ? 'tu próxima cita' : 'las vacaciones'}` : (g.topics?.[0] ?? 'Guía')).toUpperCase(),
    titulo: cabeza,
    bajada: resto.length ? resto.join(':').trim() : oraciones(g.description, 160),
    boton: ingles ? 'Read the guide' : 'Leé la guía',
    title: corta(g.title, 100),
    description: corta(`${oraciones(g.description, 380)} ${ingles ? 'Full guide by locals at Che, hagamos.' : 'Guía completa y actualizada en Che, hagamos.'}`, 500),
    alt: corta(ingles ? `Che, hagamos graphic with the guide title: ${g.title}.` : `Placa de Che, hagamos con el título de la guía: ${g.title}.`, 500),
  };
}

/** Escapada (id, og:title, og:description de su ficha) → pin con la foto real. */
export function pinDeEscapada(e, credito, variante = 'a') {
  if (!credito || !e.title) return null;
  const nombre = e.title.replace(/^Escapada a\s+/i, '').split(':')[0].trim();
  const distancia = (e.title.match(/a\s+(\d[^:]*?)\s+de Buenos Aires/i) ?? [])[1];
  const desc = oraciones(e.description ?? '', 280);
  return {
    tipo: 'escapada',
    variante,
    id: e.id,
    path: `/escapadas/${e.id}`,
    foto: `/escapadas/${e.id}.webp`,
    commonsFile: credito.file,
    credito: creditoTxt(credito),
    kicker: (distancia ? `Escapada · a ${distancia}` : 'Escapada desde Buenos Aires').toUpperCase(),
    titulo: nombre,
    bajada: desc,
    title: corta(`${nombre}: escapada cerca de Buenos Aires${distancia ? ` (a ${distancia})` : ''}`, 100),
    description: corta(`${desc} Escapada a menos de 4 horas de Buenos Aires: guardala para el próximo finde. En la ficha, cómo llegar y qué hacer.`, 500),
    alt: corta(`Foto de ${nombre}, escapada cerca de Buenos Aires.`, 500),
  };
}

/** Lista de una página de tipo o de barrio: los lugares con foto real (3 a la vista) y cuántos hay en total. */
export function pinDeLista({ clase, slug, label, lugares, total }, cred) {
  const conFoto = lugares.filter((l) => cred[l.id] && /\/lugares\/[\w-]+\.webp$/.test(l.photo ?? ''));
  if (conFoto.length < 3 || total < 4) return null;
  const tres = conFoto.slice(0, 3);
  const barrio = clase === 'barrio';
  const titulo = barrio ? `Qué hacer en ${label}` : `${label} en Buenos Aires`;
  const bajada = barrio ? `${total} lugares para conocer en el barrio` : `${total} para conocer y guardar`;
  const nombres = tres.map((l) => l.name);
  return {
    tipo: 'lista',
    variante: 'a',
    clase,
    slug,
    id: `${clase}-${slug}`,
    path: barrio ? `/barrios/${slug}` : `/lugares/tipo/${slug}`,
    fotos: tres.map((l) => ({ foto: `/lugares/${l.id}.webp`, nombre: l.name })),
    credito: `Fotos: ${tres.map((l) => cred[l.id].author).join(', ')} (Wikimedia Commons)`,
    kicker: barrio ? 'BARRIOS DE BUENOS AIRES' : 'LISTA PARA GUARDAR',
    titulo,
    bajada,
    title: corta(barrio ? `Qué hacer en ${label}, Buenos Aires: ${total} lugares para conocer` : `${label} en Buenos Aires: ${total} para conocer`, 100),
    description: corta(
      `${barrio ? `Qué hacer en ${label}, Buenos Aires` : `Los mejores ${label.toLowerCase()} de Buenos Aires`}: ${nombres.join(', ')} y ${total - 3} más, con barrio, el dato para ir y cómo llegar. Guardá la lista para tu próxima salida. Che, hagamos.`,
      500,
    ),
    alt: corta(`Tres fotos: ${nombres.join(', ')}. Lista de ${barrio ? `lugares en ${label}` : label.toLowerCase()} en Buenos Aires.`, 500),
  };
}

/** Grupos de listas desde los lugares del sitio: un pin por página de tipo y por barrio con página. */
export function listas(lugares, cred, barriosConPagina) {
  const grupos = [];
  for (const [kind, pag] of Object.entries(PAGINA_TIPO)) {
    const ls = lugares.filter((l) => l.kind === kind);
    grupos.push({ clase: 'tipo', slug: pag.slug, label: pag.label, lugares: ls, total: ls.length });
  }
  const porBarrio = new Map();
  for (const l of lugares) if (l.barrio) porBarrio.set(l.barrio, [...(porBarrio.get(l.barrio) ?? []), l]);
  for (const [barrio, ls] of porBarrio) if (barriosConPagina.has(slugify(barrio))) grupos.push({ clase: 'barrio', slug: slugify(barrio), label: barrio, lugares: ls, total: ls.length });
  return grupos.map((g) => pinDeLista(g, cred)).filter(Boolean);
}

/**
 * "Del día": la cola de hoy y mañana pasada a Pinterest. De los lugares que nombran las piezas, el grupo que perdura
 * (mismo barrio o mismo tipo con página propia) → pin de lista; si no hay, el primer lugar con foto → pin de lugar.
 * El título nunca lleva lo que caduca (hoy, este finde, días).
 */
export function delDia(posts, lugaresPorId, todasLasListas, cred) {
  const out = [];
  for (const post of posts) {
    const ids = (post.slides ?? []).map((s) => s.lugar ?? (post.link?.match(/\/lugares\/([\w-]+)$/) ?? [])[1]).filter((id) => id && lugaresPorId.has(id));
    const ls = [...new Set(ids)].map((id) => lugaresPorId.get(id));
    if (!ls.length) continue;
    const barrios = new Set(ls.map((l) => slugify(l.barrio ?? '')));
    const tipos = new Set(ls.map((l) => PAGINA_TIPO[l.kind]?.slug).filter(Boolean));
    const lista =
      (barrios.size === 1 && todasLasListas.find((p) => p.clase === 'barrio' && p.slug === [...barrios][0])) ||
      (tipos.size === 1 && ls.every((l) => PAGINA_TIPO[l.kind]) && todasLasListas.find((p) => p.clase === 'tipo' && p.slug === [...tipos][0]));
    const tema = sinEfimero((post.slides ?? []).find((s) => s.kind === 'cover')?.title ?? '');
    if (lista) out.push({ ...lista, origen: 'dia', tema });
    else {
      const l = ls.find((x) => cred[x.id]);
      const p = l && pinDeLugar(l, cred[l.id], 'b');
      if (p) out.push({ ...p, origen: 'dia', tema });
    }
  }
  return out;
}

/** Controles del texto (mismas reglas de marca que el resto de las redes, más "nada que caduque"). */
export function pinProblems(p) {
  const e = [];
  const todo = `${p.title} ${p.description} ${p.alt}`;
  const visible = `${p.titulo ?? ''} ${p.bajada ?? ''} ${p.kicker ?? ''}`;
  if (!p.title || p.title.length > 100) e.push('título entre 1 y 100 caracteres');
  if (!p.description || p.description.length > 500) e.push('descripción entre 1 y 500 caracteres');
  if (APP.test(todo + visible)) e.push('dice “app”: somos un sitio web');
  if (PRECIO.test(todo + visible)) e.push('sin precios (a lo sumo Gratis)');
  if (findSecrets(todo).length) e.push('parece traer un secreto');
  if (!p.link?.startsWith(`${SITE}/`)) e.push('el link tiene que ir a chehagamos.com');
  EFIMERO.lastIndex = 0;
  if (EFIMERO.test(`${p.title} ${p.titulo ?? ''}`)) e.push('nada que caduque en el título (hoy, este finde, días): Pinterest es para planificar');
  EFIMERO.lastIndex = 0;
  return e;
}

// ---------- Temporadas ----------
/** Temporadas activas en la fecha (MM-DD de Buenos Aires; si desde > hasta, cruza el año). */
export function temporadasActivas(nowMs, conf = leerTemporadas()) {
  const md = new Date(nowMs - 3 * 3600e3).toISOString().slice(5, 10);
  return (conf.temporadas ?? []).filter((t) => (t.desde <= t.hasta ? md >= t.desde && md <= t.hasta : md >= t.desde || md <= t.hasta));
}
const leerTemporadas = () => (existsSync(TEMPORADAS) ? JSON.parse(readFileSync(TEMPORADAS, 'utf8')) : { temporadas: [] });

// ---------- Elección del día ----------
function hash(s) {
  let h = 2166136261;
  for (const ch of s) h = Math.imul(h ^ ch.codePointAt(0), 16777619);
  return h >>> 0;
}
const diaBA = (ms) => Math.floor((ms - 3 * 3600e3) / 864e5);
const clave = (p) => `${p.path}#${p.variante ?? 'a'}`;

/** ¿Puede salir este pin? Mismo diseño del mismo link: 60 días; mismo link: 21 (14 si es de temporada). */
export function libre(p, historial, nowMs) {
  const dias = (h) => (nowMs - Date.parse(h.at)) / 864e5;
  if (historial.some((h) => (h.clave === clave(p) || h.clave === p.path) && dias(h) < DIAS_MISMO_DISENO)) return false;
  const minLink = p.temporada ? DIAS_MISMO_LINK_TEMPORADA : DIAS_MISMO_LINK;
  return !historial.some((h) => (h.path ?? h.clave.split('#')[0]) === p.path && dias(h) < minLink);
}

/**
 * Elige los próximos `n` pines siguiendo ORDEN_DEL_DIA (según cuántos salieron hoy). Las guías de temporada activas
 * van antes que el resto; dentro de cada tipo, un orden que cambia cada día. Si un tipo no tiene nada libre, sale otro.
 */
export function elegir(candidatos, historial, nowMs, n) {
  const dia = diaBA(nowMs);
  const yaHoy = historial.filter((h) => diaBA(Date.parse(h.at)) === dia);
  const orden = (a) => [...a].sort((x, y) => (y.temporada ? 1 : 0) - (x.temporada ? 1 : 0) || hash(`${dia}:${clave(x)}`) - hash(`${dia}:${clave(y)}`));
  const usados = new Set();
  const usadosTablero = new Set(yaHoy.map((h) => h.tablero));
  const pool = orden(candidatos.filter((p) => libre(p, historial, nowMs)));
  const tomar = (pred) => {
    const i = pool.findIndex((p) => pred(p) && !usados.has(p.path) && !usadosTablero.has(tableroDe(p)));
    const j = i >= 0 ? i : pool.findIndex((p) => pred(p) && !usados.has(p.path));
    if (j < 0) return null;
    const [p] = pool.splice(j, 1);
    usados.add(p.path);
    usadosTablero.add(tableroDe(p));
    return p;
  };
  const out = [];
  for (let k = 0; out.length < n && pool.length; k++) {
    const tipo = ORDEN_DEL_DIA[(yaHoy.length + k) % ORDEN_DEL_DIA.length];
    const p = (tipo === 'dia' ? tomar((x) => x.origen === 'dia') : tomar((x) => x.tipo === tipo && x.origen !== 'dia')) ?? tomar(() => true);
    if (!p) break;
    out.push(p);
  }
  return out;
}

// ---------- Imagen 2:3 ("stack your story": texto arriba o abajo, la foto al medio, la marca siempre visible) ----------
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
const svg = (body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${body}</svg>`;
const marca = (y, color = BRAND) => pth('chehagamos.com', 70, y, 34, color);
const creditoSvg = (txt, y, fill = '#FFFFFF') => `<g opacity="0.8">${pth(txt.length > 90 ? `${txt.slice(0, 89)}…` : txt, 32, y, 15, fill)}</g>`;
const gratisSvg = (x, y) => `<rect x="${x}" y="${y}" width="170" height="54" rx="27" fill="${SUN}"/>${pth('GRATIS', x + (170 - textWidth('GRATIS', 28)) / 2, y + 37, 28, BG)}`;

/** Diseño A: foto arriba, panel de marca abajo. Sirve para lugar y escapada. */
export function svgLugar(p) {
  let size = 70;
  let tl = lineas(p.titulo, size, W - 140, 2);
  if (tl.some((l) => l.endsWith('…'))) tl = lineas(p.titulo, (size = 58), W - 140, 3);
  return svg(`
  <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.55"/></linearGradient></defs>
  <rect y="${FOTO_H - 120}" width="${W}" height="120" fill="url(#g)"/>
  ${creditoSvg(p.credito, FOTO_H - 18)}
  <rect y="${FOTO_H}" width="${W}" height="${H - FOTO_H}" fill="${BG}"/>
  <rect y="${FOTO_H}" width="${W}" height="12" fill="${BRAND}"/>
  ${pth(corta(p.kicker, 44), 70, FOTO_H + 88, 32, SUN)}
  ${p.gratis ? gratisSvg(W - 70 - 170, FOTO_H + 50) : ''}
  ${bloque(tl, 70, FOTO_H + 88 + 26 + size, size, FG)}
  ${tl.length < 3 && p.bajada ? bloque(lineas(p.bajada, 30, W - 140, 2), 70, FOTO_H + 88 + 26 + size + tl.length * Math.round(size * 1.12) + 14, 30, GRIS, 1.3) : ''}
  ${marca(H - 52)}
  ${pth('Qué hacer en Buenos Aires', W - 70 - textWidth('Qué hacer en Buenos Aires', 26), H - 56, 26, GRIS)}`);
}

const TOPE_B = 430; // diseño B: franja de texto arriba
/** Diseño B ("pin fresco" del mismo link): título arriba sobre la marca, la foto abajo con la bajada encima. */
export function svgLugarB(p) {
  let size = 76;
  let tl = lineas(p.titulo, size, W - 140, 2);
  if (tl.some((l) => l.endsWith('…'))) tl = lineas(p.titulo, (size = 60), W - 140, 3);
  // Una sola oración, completa: en este diseño la bajada va sobre la foto y no puede terminar en "…".
  const primera = (p.bajada ?? '').match(/^.*?[.!?](?=\s|$)/s)?.[0] ?? '';
  const baj = primera && lineas(primera, 30, W - 140, 2).every((l) => !l.endsWith('…')) ? lineas(primera, 30, W - 140, 2) : [];
  return svg(`
  <rect width="${W}" height="${TOPE_B}" fill="${BRAND}"/>
  ${pth(corta(p.kicker, 44), 70, 92, 30, BG)}
  ${bloque(tl, 70, 92 + 28 + size, size, FG)}
  ${p.gratis ? gratisSvg(W - 70 - 170, 52) : ''}
  <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.78"/></linearGradient></defs>
  <rect y="${H - 360}" width="${W}" height="360" fill="url(#g)"/>
  ${bloque(baj, 70, H - 190, 30, '#FFFFFF', 1.3)}
  ${marca(H - 64, FG)}
  ${creditoSvg(p.credito, H - 22)}`);
}

/** Pin tipográfico de guía. Variante a: fondo oscuro; b: fondo naranja (pin fresco del mismo link). */
export function svgGuia(p) {
  const oscuro = p.variante !== 'b';
  const fondo = oscuro ? BG : BRAND;
  const acento = oscuro ? BRAND : BG;
  const tl = lineas(p.titulo, 96, W - 160, 4);
  const yT = 420;
  const bl = lineas(p.bajada ?? '', 40, W - 160, 4);
  const yB = yT + tl.length * Math.round(96 * 1.08) + 60;
  const boton = p.boton ?? 'Leé la guía';
  return svg(`
  <rect width="${W}" height="${H}" fill="${fondo}"/>
  <rect width="${W}" height="18" fill="${oscuro ? BRAND : SUN}"/>
  <circle cx="${W - 40}" cy="120" r="220" fill="${oscuro ? BRAND : SUN}"/>
  ${pth(corta(p.kicker, 36), 80, 300, 34, oscuro ? SUN : BG)}
  ${bloque(tl, 80, yT, 96, FG, 1.08)}
  ${bloque(bl, 80, yB, 40, oscuro ? GRIS : '#FFE3D6', 1.3)}
  <rect x="80" y="${H - 250}" width="380" height="88" rx="44" fill="${acento}"/>
  ${pth(boton, 80 + (380 - textWidth(boton, 38)) / 2, H - 192, 38, FG)}
  ${pth('chehagamos.com', 80, H - 70, 36, oscuro ? BRAND : FG)}`);
}

const LISTA_TOPE = 400;
const LISTA_FOTOS = [
  { x: 0, y: LISTA_TOPE, w: W, h: 520 },
  { x: 0, y: LISTA_TOPE + 528, w: 496, h: 400 },
  { x: 504, y: LISTA_TOPE + 528, w: 496, h: 400 },
];
/** Pin de lista: título arriba (palabra clave), 3 fotos reales al medio, nombres y marca abajo. */
export function svgLista(p) {
  const tl = lineas(p.titulo, 74, W - 140, 2);
  const yNombres = LISTA_TOPE + 528 + 400;
  const nombres = p.fotos.map((f, i) => `${i + 1}. ${f.nombre}`);
  return svg(`
  <rect width="${W}" height="${LISTA_TOPE}" fill="${BG}"/>
  <rect width="${W}" height="12" fill="${BRAND}"/>
  ${pth(p.kicker, 70, 90, 30, SUN)}
  ${bloque(tl, 70, 90 + 24 + 74, 74, FG)}
  ${pth(corta(p.bajada, 46), 70, 90 + 24 + 74 + tl.length * 83 + 8, 34, GRIS)}
  <rect y="${LISTA_TOPE + 520}" width="${W}" height="8" fill="${BG}"/>
  <rect x="496" y="${LISTA_TOPE + 528}" width="8" height="400" fill="${BG}"/>
  <rect y="${yNombres}" width="${W}" height="${H - yNombres}" fill="${BG}"/>
  ${nombres.map((t, i) => pth(corta(t, 38), 70, yNombres + 50 + i * 38, 26, FG)).join('')}
  ${creditoSvg(p.credito, yNombres - 14)}
  <rect x="${W - 70 - 300}" y="${yNombres + 22}" width="300" height="72" rx="36" fill="${BRAND}"/>
  ${pth('Ver la lista', W - 70 - 300 + (300 - textWidth('Ver la lista', 32)) / 2, yNombres + 70, 32, FG)}
  ${pth('chehagamos.com', W - 70 - textWidth('chehagamos.com', 26), yNombres + 136, 26, BRAND)}`);
}

const png = (s) => new Resvg(s, { fitTo: { mode: 'width', value: W } }).render().asPng();
async function fotoQueEntra(p, foto, w, h, hd) {
  const src = p.commonsFile ? await hd(foto, { file: p.commonsFile, cacheKey: `esc-${p.id}` }) : await hd(foto);
  const meta = await sharp(src).metadata();
  if (Math.max(w / meta.width, h / meta.height) > MAX_UPSCALE) return null;
  return sharp(src).rotate().resize(w, h, { fit: 'cover', position: 'attention' }).toBuffer();
}

/** JPG del pin, o null si alguna foto en alta no alcanza (nunca se estira de más). */
export async function renderPin(p, { hd = hdPhoto } = {}) {
  const jpg = (img) => img.jpeg({ quality: 90, mozjpeg: true }).toBuffer();
  const lienzo = () => sharp({ create: { width: W, height: H, channels: 3, background: BG } });
  if (p.tipo === 'guia') return jpg(sharp(png(svgGuia(p))));
  if (p.tipo === 'lista') {
    const capas = [];
    for (const [i, c] of LISTA_FOTOS.entries()) {
      const f = await fotoQueEntra(p, p.fotos[i].foto, c.w, c.h, hd);
      if (!f) return null;
      capas.push({ input: f, top: c.y, left: c.x });
    }
    return jpg(lienzo().composite([...capas, { input: png(svgLista(p)), top: 0, left: 0 }]));
  }
  if (p.variante === 'b') {
    const f = await fotoQueEntra(p, p.foto, W, H - TOPE_B, hd);
    return f ? jpg(lienzo().composite([{ input: f, top: TOPE_B, left: 0 }, { input: png(svgLugarB(p)), top: 0, left: 0 }])) : null;
  }
  const f = await fotoQueEntra(p, p.foto, W, FOTO_H, hd);
  return f ? jpg(lienzo().composite([{ input: f, top: 0, left: 0 }, { input: png(svgLugar(p)), top: 0, left: 0 }])) : null;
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
  // Con acceso de prueba el token es del entorno de prueba: se renueva ahí (si no, la API responde 401).
  const res = await fetch(`${pinBase(env)}/oauth/token`, {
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
export async function tableroId(t, token, env = process.env) {
  const { items = [] } = await pinApi('/boards?page_size=250', { token, env });
  const hay = items.find((b) => b.name === t.name);
  if (hay) return hay.id;
  return (await pinApi('/boards', { method: 'POST', json: { name: t.name, description: t.description, privacy: 'PUBLIC' }, token, env })).id;
}

export async function publicarPin(p, jpg, token, env = process.env) {
  const board_id = await tableroId(datosTablero(p), token, env);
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

// ---------- Fuentes ----------
async function leerJson(f) {
  try {
    const r = await fetch(`${SITE}/api/${f}.json`);
    if (r.ok) return await r.json();
  } catch {
    /* sin red: build local */
  }
  return existsSync(`dist/api/${f}.json`) ? JSON.parse(readFileSync(`dist/api/${f}.json`, 'utf8')) : { items: [] };
}
/** og:title y og:description de una página del sitio (en vivo; sin red, el build local). */
async function og(path) {
  let html = '';
  try {
    const r = await fetch(`${SITE}${path}`);
    if (r.ok) html = await r.text();
  } catch {
    /* sin red */
  }
  if (!html && existsSync(`dist${path}.html`)) html = readFileSync(`dist${path}.html`, 'utf8');
  const meta = (k) => (html.match(new RegExp(`<meta property="og:${k}" content="([^"]*)"`)) ?? [])[1]?.replace(/&quot;/g, '"').replace(/&amp;/g, '&');
  return html ? { title: meta('title'), description: meta('description') } : null;
}
async function barriosConPagina(lugares) {
  const ok = new Set();
  for (const slug of new Set(lugares.map((l) => slugify(l.barrio ?? '')).filter(Boolean))) {
    if (existsSync(`dist/barrios/${slug}.html`)) ok.add(slug);
    else {
      try {
        if ((await fetch(`${SITE}/barrios/${slug}`, { method: 'HEAD' })).ok) ok.add(slug);
      } catch {
        /* sin red: sin pin de ese barrio */
      }
    }
  }
  return ok;
}
function colaDeHoyYManana(nowMs) {
  const dir = 'content/social/cola';
  if (!existsSync(dir)) return [];
  const hoy = ba(nowMs).slice(0, 10);
  const manana = ba(nowMs + 864e5).slice(0, 10);
  return readdirSync(dir)
    .filter((f) => f.endsWith('.json') && (f.startsWith(hoy) || f.startsWith(manana)))
    .sort()
    .map((f) => {
      try {
        return JSON.parse(readFileSync(`${dir}/${f}`, 'utf8'));
      } catch {
        return null;
      }
    })
    .filter((p) => p && !p.borrado);
}

/** Todos los candidatos (con link medido): lugares (2 diseños), listas, escapadas (2 diseños), guías y "del día". */
export async function leerCandidatos(nowMs = Date.now()) {
  const credL = creditos();
  const credE = creditos(existsSync('src/escapadas/photos.ts') ? readFileSync('src/escapadas/photos.ts', 'utf8') : '');
  const lugares = (await leerJson('lugares')).items;
  const guias = (await leerJson('guias')).items;
  const activas = temporadasActivas(nowMs);
  const temporadaDe = (slug) => activas.find((t) => t.guias.includes(slug)) ?? null;
  const todasListas = listas(lugares, credL, await barriosConPagina(lugares));
  const porId = new Map(lugares.map((l) => [l.id, l]));
  const escapadas = [];
  for (const id of Object.keys(credE)) {
    const meta = await og(`/escapadas/${id}`);
    for (const v of ['a', 'b']) escapadas.push(meta && pinDeEscapada({ id, ...meta }, credE[id], v));
  }
  const todos = [
    ...lugares.flatMap((l) => ['a', 'b'].map((v) => pinDeLugar(l, credL[l.id], v))),
    ...todasListas,
    ...escapadas,
    ...guias.flatMap((g) => ['a', 'b'].map((v) => pinDeGuia(g, v, temporadaDe(g.slug)))),
    ...delDia(colaDeHoyYManana(nowMs), porId, todasListas, credL),
  ].filter(Boolean);
  return todos.map((p) => ({ ...p, link: pinLink(p.path), tablero: tableroDe(p) }));
}

/** Prepara los próximos `n` pines que pasan todos los controles (con su JPG). */
export async function proximos(n, { nowMs = Date.now(), historial = leerHistorial(), candidatos } = {}) {
  const todos = candidatos ?? (await leerCandidatos(nowMs));
  const out = [];
  const descartes = [];
  const vistos = [...historial];
  while (out.length < n) {
    const [p] = elegir(todos, vistos, nowMs, 1);
    if (!p) break;
    // Lo elegido (o descartado) no se vuelve a ofrecer en esta corrida.
    vistos.push({ clave: clave(p), path: p.path, tablero: p.tablero, at: new Date(nowMs).toISOString(), prueba: true });
    const prob = pinProblems(p);
    if (prob.length) {
      descartes.push(`${p.path}: ${prob.join(', ')}`);
      vistos.pop();
      todos.splice(todos.indexOf(p), 1);
      continue;
    }
    const jpg = await renderPin(p).catch((e) => (descartes.push(`${p.path}: ${e.message}`), null));
    if (!jpg) {
      descartes.push(`${p.path} (${p.variante}): la foto en alta no alcanza para el pin`);
      vistos.pop();
      todos.splice(todos.indexOf(p), 1);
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
      anotar({ clave: clave(p), path: p.path, tipo: p.tipo, origen: p.origen ?? null, temporada: p.temporada ?? null, tablero: p.tablero, id: r.id, url: r.url, sandbox: process.env.PINTEREST_SANDBOX === 'true', at: new Date().toISOString() });
      console.log(`Pinterest publicado: ${r.url} (${p.tipo}${p.origen ? ' del día' : ''} → ${datosTablero(p).name})`);
    } catch (e) {
      console.log(`::warning::Pinterest: ${String(e.message).slice(0, 200)}`);
    }
  } else {
    const n = Number(arg('--n', 5));
    const salida = arg('--salida', join(tmpdir(), 'pinterest-prueba'));
    mkdirSync(salida, { recursive: true });
    const { pines, descartes } = await proximos(n, { historial });
    for (const p of pines) {
      const f = join(salida, `${p.tipo}${p.origen ? '-dia' : ''}-${p.id}-${p.variante}.jpg`);
      writeFileSync(f, p.jpg);
      console.log(`── ${p.tipo}${p.origen ? ' (del día)' : ''}${p.temporada ? ` [temporada ${p.temporada}]` : ''} · ${datosTablero(p).name}\n${f}\n${JSON.stringify({ title: p.title, description: p.description, alt_text: p.alt, link: p.link }, null, 2)}\n`);
    }
    for (const d of descartes) console.log(`(salteado) ${d}`);
    console.log(`Credenciales: ${pinReady() ? 'cargadas' : 'faltan PINTEREST_APP_ID / PINTEREST_APP_SECRET / PINTEREST_REFRESH_TOKEN'} · ${pinBase()} · ${porDia()} por día · temporadas activas: ${temporadasActivas(Date.now()).map((t) => t.id).join(', ') || 'ninguna'} · prueba: no se llamó a la API.`);
  }
}
