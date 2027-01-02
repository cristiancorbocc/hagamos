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
import { textWidth } from '../lib/archivo.mjs';
import { MAX_UPSCALE, hdPhoto } from './fotos-hd.mjs';
import { BRAND, INK, PAPER, SUN, rect, text, wordmarkSvg } from './render.mjs';
import { TIPOS_CON_ALCOHOL, frasesDeAlcohol } from './sin-alcohol.mjs';
import { findSecrets } from '../security/gate.mjs';
// Lo que decide si toca un pin (claves, pausa, ventana, cupo y espera) vive en pinterest-turno.mjs, sin paquetes de
// npm: redes.yml lo consulta antes de instalarlos (09/12/2026). Se re-exporta para seguir importándolo desde acá.
import { ERRORES, motivoCorto } from '../lib/pinterest-semaforo.mjs';
import { HISTORIAL, ba, clavesFaltantes, decidir, leerHistorial, pinReady, porDia } from './pinterest-turno.mjs';
export {
  CLAVES_PINTEREST,
  HISTORIAL,
  MIN_ENTRE_PINES,
  VENTANA,
  avisoSinClaves,
  clavesFaltantes,
  decidir,
  leerHistorial,
  pausado,
  pinReady,
  porDia,
  tocaAhora,
} from './pinterest-turno.mjs';

export const W = 1000;
export const H = 1500;
export const DIAS_MISMO_DISENO = 60;
export const DIAS_MISMO_LINK = 21;
export const DIAS_MISMO_LINK_TEMPORADA = 14;
/** Orden de los tipos en el día: el primero adapta la cola, después lista, lugar, guía (temporada) y escapada. */
export const ORDEN_DEL_DIA = ['dia', 'lista', 'lugar', 'guia', 'escapada'];
export const TEMPORADAS = 'content/social/pinterest-temporadas.json';
const SITE = 'https://www.chehagamos.com';
const APP = /\bapps?\b/i;
const PRECIO = /\$\s?\d|\b\d[\d.]*\s?(pesos|ars|usd|d[oó]lares)\b/i;
// Pinterest es para planificar: nada que caduque en el día.
const EFIMERO = /\b(hoy|mañana|esta (noche|tarde|mañana|semana)|este finde|finde largo|fin de semana largo|ahora|lunes|martes|miércoles|jueves|viernes|sábado|domingo)\b/gi;

export const pinBase = (env = process.env) => (env.PINTEREST_SANDBOX === 'true' ? 'https://api-sandbox.pinterest.com/v5' : 'https://api.pinterest.com/v5');

// ---------- Tableros (nombres con las palabras que se buscan) ----------
export const TABLEROS = {
  museos: { name: 'Museos y cultura en Buenos Aires', description: 'Museos, casas históricas y centros culturales de Buenos Aires, con qué ver y cómo llegar. Muchos gratis.' },
  paseos: { name: 'Paseos, parques y ferias en Buenos Aires', description: 'Plazas, parques, ferias y mercados de Buenos Aires para salir a caminar. Planes al aire libre y gratis.' },
  cafes: { name: 'Cafés notables y bares clásicos de Buenos Aires', description: 'Cafés notables, bares de siempre, cafés de especialidad y heladerías de Buenos Aires, barrio por barrio.' },
  bares: { name: 'Bares, cervecerías y terrazas en Buenos Aires', description: 'Coctelerías, bares escondidos, cervecerías y terrazas de Buenos Aires para salir de noche.' },
  musica: { name: 'Tango y música en vivo en Buenos Aires', description: 'Milongas, peñas y lugares con música en vivo en Buenos Aires, para escuchar o bailar.' },
  // Pinterest rechaza nombres de 50 caracteres o más (400 «Name should be less than 50 characters», 16 y 17/12/2026:
  // 39 h sin pines). El test de pinterest.test.ts mide todos.
  comer: { name: 'Dónde comer en Buenos Aires: bodegones', description: 'Bodegones, pizzerías, parrillas y restaurantes de Buenos Aires que vale la pena conocer.' },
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

/**
 * Link del pin, con UTM. El pin no muestra la URL: `contenido` va en utm_content con el tipo y el diseño (por ejemplo
 * "lugar-b" o "lista-dia-a"); con la página de llegada, GA4 sabe qué pin y qué diseño trajo a cada persona (auditoría
 * RED-30, 10/12/2026).
 */
export const pinLink = (path, contenido) => {
  const u = new URL(path, SITE);
  u.searchParams.set('utm_source', 'pinterest');
  u.searchParams.set('utm_medium', 'social');
  u.searchParams.set('utm_campaign', 'pines');
  if (contenido) u.searchParams.set('utm_content', contenido);
  return u.toString();
};
/** utm_content de un pin: tipo, "dia" si sale de la cola del día y diseño (a o b). */
export const contenidoPin = (p) => [p.tipo, p.origen ? 'dia' : null, p.variante ?? 'a'].filter(Boolean).join('-');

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

const PAL_EN = /\b(the|to|do|in|and|of|for|where|what|when|guide|things|free|with|days?)\b/gi;
const PAL_ES = /(^|\s)(qué|que|en|de|con|para|el|la|los|las|un|una|del|y|hacer)(?=\s|$|:|,)/gi;
/** ¿La guía está en inglés? (más palabras comunes del inglés que del castellano en el título). */
export const esIngles = (t) => (t.match(PAL_EN)?.length ?? 0) > (t.match(PAL_ES)?.length ?? 0);
/** Guía del blog → pin tipográfico de marca (las guías en inglés van al tablero para turistas). */
export function pinDeGuia(g, variante = 'a', temporada = null, foto = null) {
  const path = new URL(g.url).pathname;
  const ingles = esIngles(g.title);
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
    ...(foto ?? {}),
    alt: corta(
      foto
        ? ingles ? `Photo of ${foto.lugarFoto} with the guide title: ${g.title}.` : `Foto de ${foto.lugarFoto} con el título de la guía: ${g.title}.`
        : ingles ? `Che, hagamos graphic with the guide title: ${g.title}.` : `Placa de Che, hagamos con el título de la guía: ${g.title}.`,
      500,
    ),
  };
}

/**
 * Fotos para el pin de una guía (dueño, 22/12/2026: material a la altura del producto): las de los lugares y escapadas
 * que la guía enlaza, en el orden del texto. Así la foto siempre es de algo que está en la guía.
 */
export function fotosDeGuia(texto, lugaresPorId, credL, credE) {
  const out = [];
  for (const [, clase, id] of texto.matchAll(/\/(lugares|escapadas)\/([a-z0-9-]+)/g)) {
    if (out.some((f) => f.foto === `/${clase}/${id}.webp`)) continue;
    if (clase === 'lugares') {
      const l = lugaresPorId.get(id);
      if (l && credL[id] && /\/lugares\/[\w-]+\.webp$/.test(l.photo ?? '')) out.push({ foto: `/lugares/${id}.webp`, credito: creditoTxt(credL[id]), lugarFoto: l.name });
    } else if (credE[id]) {
      const nombre = id.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ');
      out.push({ foto: `/escapadas/${id}.webp`, commonsFile: credE[id].file, fotoId: id, credito: creditoTxt(credE[id]), lugarFoto: nombre });
    }
  }
  return out;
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
  const conFoto = lugares.filter((l) => !TIPOS_CON_ALCOHOL.includes(l.kind) && cred[l.id] && /\/lugares\/[\w-]+\.webp$/.test(l.photo ?? ''));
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
      `${barrio ? `Qué hacer en ${label}, Buenos Aires` : `${label} en Buenos Aires`}: ${nombres.join(', ')} y ${total - 3} más, con barrio, el dato para ir y cómo llegar. Guardá la lista para tu próxima salida. Che, hagamos.`,
      500,
    ),
    alt: corta(`Tres fotos de lugares de Buenos Aires: ${nombres.join(', ')}. Lista de ${barrio ? `lugares en ${label}` : label.toLowerCase()} en Buenos Aires.`, 500),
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
  // Regla de oro (dueño, 02/01/2027): nada de alcohol en ninguna red.
  if (frasesDeAlcohol(todo + ' ' + visible).length || TIPOS_CON_ALCOHOL.includes(p.kind)) e.push('nombra alcohol: no va en redes');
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

// ---------- Imagen 2:3 con el sistema de las placas de las otras redes (dueño, 09/12/2026: "mismo look and feel…
// alineado al brand book") ----------
// Mismas piezas que scripts/social/render.mjs: Archivo (800 títulos, 600 bajadas), paleta BRAND/INK/PAPER/SUN, la
// pastilla de 120×18 arriba del título, la etiqueta en pastilla sobre foto, el logo oficial “che, hagamos”
// (src/brand/wordmark.ts) y los mismos estilos (naranja, noche, papel, foto). Pinterest suma lo suyo: vertical 2:3,
// título que se busca bien grande y "chehagamos.com" chico al lado del logo (el link es el destino).
const PAD = 70;
const ANCHO = W - PAD * 2;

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

const capaSvg = (w, h, body) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`);
const barra = async (color) => (await rect(120, 18, color).png().toBuffer());
/** Degradado oscuro de abajo hacia arriba, como `shade` de las portadas con foto. */
const sombra = (h, desde = 0.35) =>
  capaSvg(W, h, `<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="${desde}" stop-color="${INK}" stop-opacity="0"/><stop offset="1" stop-color="${INK}" stop-opacity="0.92"/></linearGradient></defs><rect width="${W}" height="${h}" fill="url(#s)"/>`);
/** Etiqueta en pastilla (la de las portadas con foto: "NÚÑEZ · JUEVES"). */
async function pastilla(txt, fondo, tinta) {
  const t = await text(txt.toUpperCase(), { size: 26, weight: 700, color: tinta, width: ANCHO, maxH: 40 });
  const w = t.width + 36;
  const h = t.height + 16;
  const base = await sharp(capaSvg(w, h, `<rect width="${w}" height="${h}" rx="8" fill="${fondo}"/>`)).composite([{ input: t.input, left: 18, top: 8 }]).png().toBuffer();
  return { input: base, height: h, width: w };
}
/** «Buenos Aires» nunca queda partido en dos renglones. */
export const sinPartir = (s = '') => s.replace(/Buenos Aires/g, 'Buenos\u00a0Aires');
/** Pie de marca: logo oficial a la izquierda y "chehagamos.com" a la derecha (como "RADAR DE BARRIO" en las placas). */
async function pie(y, { ink, accent, tag }) {
  const logo = wordmarkSvg(300, { ink, accent });
  const t = await text('chehagamos.com', { size: 28, weight: 700, color: tag, width: 400, maxH: 40 });
  return [
    { input: logo, left: PAD, top: y },
    { input: t.input, left: W - PAD - t.width, top: y + 8 },
  ];
}
/** La primera oración entera si entra en `max` caracteres; si no, nada (nunca una bajada cortada con "…"). */
const primeraOracion = (s = '', max = 150) => {
  const o = s.replace(/…$/, '').match(/^.*?[.!?](?=\s|$)/s)?.[0] ?? '';
  return o.length <= max ? o : '';
};
const creditoCapa = async (txt, top, color = PAPER) => ({ input: (await text(txt.length > 90 ? `${txt.slice(0, 89)}…` : txt, { size: 20, weight: 600, color, width: ANCHO, maxH: 30 })).input, left: PAD, top });

async function fotoQueEntra(p, foto, w, h, hd) {
  const src = p.commonsFile ? await hd(foto, { file: p.commonsFile, cacheKey: `esc-${p.fotoId ?? p.id}` }) : await hd(foto);
  const meta = await sharp(src).metadata();
  if (Math.max(w / meta.width, h / meta.height) > MAX_UPSCALE) return null;
  return sharp(src).rotate().resize(w, h, { fit: 'cover', position: 'attention' }).toBuffer();
}
const jpg = (capas, fondo) => sharp({ create: { width: W, height: H, channels: 3, background: fondo } }).composite(capas).jpeg({ quality: 90, mozjpeg: true }).toBuffer();

/** Diseño A (estilo foto): foto a sangre, degradado, pastilla con la etiqueta, barra naranja, título y bajada. */
async function lugarFoto(p, foto) {
  const titulo = await text(sinPartir(p.titulo), { size: 96, color: PAPER, width: ANCHO, maxH: 330 });
  const bajTxt = primeraOracion(p.bajada, 150);
  const baj = bajTxt ? await text(bajTxt, { size: 38, weight: 600, color: SUN, width: ANCHO, maxH: 150 }) : null;
  const yPie = H - 120;
  let y = yPie - 60 - (baj ? baj.height + 28 : 0) - titulo.height;
  const tag = await pastilla(p.kicker, BRAND, INK);
  const capas = [
    { input: foto, left: 0, top: 0 },
    { input: sombra(H, 0.3), left: 0, top: 0 },
    { input: capaSvg(W, 160, `<defs><linearGradient id="t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${INK}" stop-opacity="0.6"/><stop offset="1" stop-color="${INK}" stop-opacity="0"/></linearGradient></defs><rect width="${W}" height="160" fill="url(#t)"/>`), left: 0, top: 0 },
    await creditoCapa(p.credito, 36),
    { input: tag.input, left: PAD, top: y - 60 - tag.height },
    { input: await barra(BRAND), left: PAD, top: y - 40 },
    { input: titulo.input, left: PAD, top: y },
  ];
  y += titulo.height + 28;
  if (baj) capas.push({ input: baj.input, left: PAD, top: y });
  if (p.gratis) {
    const g = await pastilla('Gratis', SUN, INK);
    capas.push({ input: g.input, left: PAD + tag.width + 14, top: yPie - 60 - (baj ? baj.height + 28 : 0) - titulo.height - 60 - g.height });
  }
  capas.push(...(await pie(yPie, { ink: PAPER, accent: BRAND, tag: PAPER })));
  return jpg(capas, INK);
}

const FOTO_ARRIBA = 860;
/** Diseño B (portada con foto arriba y panel negro, como "Historia propia o historia nacional"). */
async function lugarPanel(p, foto) {
  const titulo = await text(sinPartir(p.titulo), { size: 88, color: PAPER, width: ANCHO, maxH: 300 });
  const bajTxt = primeraOracion(p.bajada, 150);
  const baj = bajTxt ? await text(bajTxt, { size: 36, weight: 600, color: '#CFC8C2', width: ANCHO, maxH: 130 }) : null;
  const tag = await pastilla(p.kicker, SUN, INK);
  let y = FOTO_ARRIBA + 70;
  const capas = [
    { input: foto, left: 0, top: 0 },
    { input: await rect(W, 12, BRAND).png().toBuffer(), left: 0, top: FOTO_ARRIBA },
    await creditoCapa(p.credito, FOTO_ARRIBA - 36),
    { input: tag.input, left: PAD, top: y },
  ];
  if (p.gratis) capas.push({ input: (await pastilla('Gratis', BRAND, INK)).input, left: PAD + tag.width + 14, top: y });
  y += tag.height + 30;
  capas.push({ input: titulo.input, left: PAD, top: y });
  y += titulo.height + 34;
  if (baj && y + baj.height < H - 150) capas.push({ input: baj.input, left: PAD, top: y });
  capas.push(...(await pie(H - 110, { ink: PAPER, accent: BRAND, tag: '#CFC8C2' })));
  return jpg(capas, INK);
}

/** Estilos de las placas tipográficas (los mismos de render.mjs). */
const PALETA = {
  naranja: { fondo: BRAND, titulo: INK, sub: INK, barra: SUN, logo: { ink: PAPER, accent: SUN }, tag: INK, boton: INK, botonTxt: PAPER },
  noche: { fondo: INK, titulo: PAPER, sub: SUN, barra: BRAND, logo: { ink: PAPER, accent: BRAND }, tag: SUN, boton: BRAND, botonTxt: INK },
  papel: { fondo: PAPER, titulo: BRAND, sub: INK, barra: SUN, logo: { ink: INK, accent: BRAND }, tag: INK, boton: BRAND, botonTxt: PAPER },
};
/** Guía: placa tipográfica como las portadas (barra, etiqueta, título enorme, bajada) más el botón a la guía. */
async function guia(p) {
  const pal = PALETA[p.ingles ? 'papel' : p.variante === 'b' ? 'noche' : 'naranja'];
  const titulo = await text(sinPartir(p.titulo), { size: 120, color: pal.titulo, width: ANCHO, maxH: 620 });
  const baj = p.bajada ? await text(p.bajada, { size: 44, weight: 600, color: pal.sub, width: ANCHO, maxH: 230 }) : null;
  const kicker = await text(p.kicker, { size: 28, weight: 700, color: pal.tag, width: ANCHO, maxH: 40 });
  const boton = await text(p.boton ?? 'Leé la guía', { size: 36, weight: 700, color: pal.botonTxt, width: ANCHO, maxH: 50 });
  const bw = boton.width + 80;
  const bh = boton.height + 44;
  const bloque = 18 + 34 + kicker.height + 40 + titulo.height + (baj ? 40 + baj.height : 0) + 70 + bh;
  let y = Math.max(200, Math.round((H - 160 - bloque) * 0.45));
  const capas = [{ input: await barra(pal.barra), left: PAD, top: y }];
  y += 18 + 34;
  capas.push({ input: kicker.input, left: PAD, top: y });
  y += kicker.height + 40;
  capas.push({ input: titulo.input, left: PAD, top: y });
  y += titulo.height;
  if (baj) {
    y += 40;
    capas.push({ input: baj.input, left: PAD, top: y });
    y += baj.height;
  }
  y += 70;
  capas.push({ input: await sharp(capaSvg(bw, bh, `<rect width="${bw}" height="${bh}" rx="${bh / 2}" fill="${pal.boton}"/>`)).composite([{ input: boton.input, left: 40, top: 22 }]).png().toBuffer(), left: PAD, top: y });
  capas.push(...(await pie(H - 130, { ...pal.logo, tag: pal.tag })));
  return jpg(capas, pal.fondo);
}

const FOTO_GUIA = 760;
/** Guía con foto (dueño, 22/12/2026): foto real arriba, título grande, bajada con aire y botón. */
async function guiaConFoto(p, foto) {
  const pal = PALETA[p.ingles ? 'papel' : p.variante === 'b' ? 'noche' : 'naranja'];
  const kicker = await text(p.kicker, { size: 28, weight: 700, color: pal.tag, width: ANCHO, maxH: 40 });
  const titulo = await text(sinPartir(p.titulo), { size: 88, color: pal.titulo, width: ANCHO, maxH: 300 });
  const boton = await text(p.boton ?? 'Leé la guía', { size: 34, weight: 700, color: pal.botonTxt, width: ANCHO, maxH: 48 });
  const bw = boton.width + 76;
  const bh = boton.height + 40;
  const yPie = H - 110;
  const capas = [
    { input: foto, left: 0, top: 0 },
    { input: capaSvg(W, 60, `<rect width="${W}" height="60" fill="${INK}" fill-opacity="0.5"/>`), left: 0, top: FOTO_GUIA - 60 },
    await creditoCapa(p.credito, FOTO_GUIA - 42),
    { input: await barra(pal.barra), left: PAD, top: FOTO_GUIA + 50 },
  ];
  let y = FOTO_GUIA + 50 + 18 + 26;
  capas.push({ input: kicker.input, left: PAD, top: y });
  y += kicker.height + 24;
  capas.push({ input: titulo.input, left: PAD, top: y });
  y += titulo.height + 30;
  const libre = yPie - 40 - bh - 34 - y; // la bajada entra entera o no va
  const baj = p.bajada && libre > 44 ? await text(p.bajada, { size: 36, weight: 600, color: pal.sub, width: ANCHO, maxH: 400 }) : null;
  if (baj && baj.height <= libre) {
    capas.push({ input: baj.input, left: PAD, top: y });
    y += baj.height + 34;
  }
  capas.push({ input: await sharp(capaSvg(bw, bh, `<rect width="${bw}" height="${bh}" rx="${bh / 2}" fill="${pal.boton}"/>`)).composite([{ input: boton.input, left: 38, top: 20 }]).png().toBuffer(), left: PAD, top: y });
  capas.push(...(await pie(yPie, { ...pal.logo, tag: pal.tag })));
  return jpg(capas, pal.fondo);
}

const LISTA_TOPE = 420;
const LISTA_FOTOS = [
  { x: 0, y: LISTA_TOPE, w: W, h: 430 },
  { x: 0, y: LISTA_TOPE + 438, w: 496, h: 330 },
  { x: 504, y: LISTA_TOPE + 438, w: 496, h: 330 },
];
/** Lista: panel negro con barra, etiqueta y título; tres fotos reales; números en amarillo como las placas de planes. */
async function lista(p, fotos) {
  const titulo = await text(sinPartir(p.titulo), { size: 84, color: PAPER, width: ANCHO, maxH: 200 });
  const kicker = await text(p.kicker, { size: 26, weight: 700, color: SUN, width: ANCHO, maxH: 40 });
  const baj = await text(p.bajada, { size: 34, weight: 600, color: '#CFC8C2', width: ANCHO, maxH: 50 });
  const capas = [{ input: await barra(BRAND), left: PAD, top: 70 }, { input: kicker.input, left: PAD, top: 110 }];
  let y = 110 + kicker.height + 26;
  capas.push({ input: titulo.input, left: PAD, top: y });
  y += titulo.height + 30;
  if (y + baj.height < LISTA_TOPE - 20) capas.push({ input: baj.input, left: PAD, top: y });
  LISTA_FOTOS.forEach((c, i) => capas.push({ input: fotos[i], left: c.x, top: c.y }));
  const yN = LISTA_TOPE + 438 + 330 + 28;
  for (const [i, f] of p.fotos.entries()) {
    const n = await text(String(i + 1).padStart(2, '0'), { size: 30, color: SUN, width: 60, maxH: 40 });
    const t = await text(f.nombre, { size: 30, weight: 700, color: PAPER, width: 560, maxH: 40 });
    capas.push({ input: n.input, left: PAD, top: yN + i * 44 }, { input: t.input, left: PAD + 56, top: yN + i * 44 });
  }
  const ver = await text('Ver la lista', { size: 32, weight: 700, color: INK, width: 300, maxH: 46 });
  const bw = ver.width + 64;
  const bh = ver.height + 36;
  capas.push({ input: await sharp(capaSvg(bw, bh, `<rect width="${bw}" height="${bh}" rx="${bh / 2}" fill="${BRAND}"/>`)).composite([{ input: ver.input, left: 32, top: 18 }]).png().toBuffer(), left: W - PAD - bw, top: yN + 10 });
  capas.push({ input: capaSvg(W, 44, `<rect width="${W}" height="44" fill="${INK}" fill-opacity="0.55"/>`), left: 0, top: LISTA_TOPE + 438 + 330 - 44 });
  capas.push(await creditoCapa(p.credito, LISTA_TOPE + 438 + 330 - 34));
  capas.push(...(await pie(H - 90, { ink: PAPER, accent: BRAND, tag: '#CFC8C2' })));
  return jpg(capas, INK);
}

/** JPG del pin, o null si alguna foto en alta no alcanza (nunca se estira de más). */
export async function renderPin(p, { hd = hdPhoto } = {}) {
  if (p.tipo === 'guia') {
    // Con foto de un lugar de la guía; si no hay o no alcanza en alta, la placa tipográfica (un pin nunca se estira).
    const f = p.foto ? await fotoQueEntra(p, p.foto, W, FOTO_GUIA, hd).catch(() => null) : null;
    return f ? guiaConFoto(p, f) : guia(p);
  }
  if (p.tipo === 'lista') {
    const fotos = [];
    for (const [i, c] of LISTA_FOTOS.entries()) {
      const f = await fotoQueEntra(p, p.fotos[i].foto, c.w, c.h, hd);
      if (!f) return null;
      fotos.push(f);
    }
    return lista(p, fotos);
  }
  if (p.variante === 'b') {
    const f = await fotoQueEntra(p, p.foto, W, FOTO_ARRIBA, hd);
    return f ? lugarPanel(p, f) : null;
  }
  const f = await fotoQueEntra(p, p.foto, W, H, hd);
  return f ? lugarFoto(p, f) : null;
}

// ---------- Cuándo toca: tocaAhora y decidir, en pinterest-turno.mjs ----------

// ---------- API ----------
/**
 * Access token a partir del refresh token. Con acceso de prueba el token es del entorno de prueba y se renueva ahí (si
 * no, la API responde 401). Si el entorno que dice PINTEREST_SANDBOX lo rechaza, prueba el otro (10/12/2026: "The
 * authorization grant is invalid" desde la primera corrida del día): si ahí anda, sigue en ese entorno el resto de la
 * corrida (lo deja en `env`) y lo avisa; si no anda en ninguno, la llave no sirve y hay que reconectar.
 */
export async function pinToken(env = process.env, { avisar = (m) => console.log(m) } = {}) {
  const pedir = async (sandbox) => {
    const res = await fetch(`${pinBase({ PINTEREST_SANDBOX: String(sandbox) })}/oauth/token`, {
      method: 'POST',
      headers: { Authorization: `Basic ${Buffer.from(`${env.PINTEREST_APP_ID}:${env.PINTEREST_APP_SECRET}`).toString('base64')}`, 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: env.PINTEREST_REFRESH_TOKEN }),
    });
    const data = await res.json().catch(() => ({}));
    return res.ok && data.access_token ? { data } : { error: data.message ?? res.status };
  };
  const en = (sandbox) => (sandbox ? 'el entorno de prueba' : 'producción');
  const de = (sandbox) => (sandbox ? 'del entorno de prueba' : 'de producción');
  const sandbox = env.PINTEREST_SANDBOX === 'true';
  let r = await pedir(sandbox);
  if (r.error) {
    const otro = await pedir(!sandbox);
    if (otro.error) throw new Error(`Pinterest no renovó el acceso (${r.error}; tampoco en ${en(!sandbox)}): hay que reconectar con pinterest-auth.mjs`);
    env.PINTEREST_SANDBOX = String(!sandbox);
    avisar(`::notice::Pinterest: la llave es ${de(!sandbox)} y PINTEREST_SANDBOX apunta a ${en(sandbox)}: se usó ${en(!sandbox)}.`);
    r = otro;
  }
  const { data } = r;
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

/** Pinterest rechaza nombres de tablero de 50 caracteres o más (400 «Name should be less than 50 characters»). */
export const MAX_NOMBRE_TABLERO = 49;
const COLA_SUELTA = /\s+(?:de|del|en|y|e|o|u|a|con|para|por|la|el|las|los|un|una)$/i;
const PUNTA = /[\s:,;.\-–—]+$/;
/** Nombre de tablero que entra en Pinterest: corta en palabra entera, sin «…» ni conectores colgados. */
export function nombreTablero(name = '') {
  const n = name.trim().replace(/\s+/g, ' ');
  if (n.length <= MAX_NOMBRE_TABLERO) return n;
  // La palabra que se pasa de largo no entra: se vuelve al último espacio.
  const corte = n.slice(0, MAX_NOMBRE_TABLERO + 1).replace(/\s+\S*$/, '');
  let out = corte.replace(PUNTA, '');
  while (COLA_SUELTA.test(out)) out = out.replace(COLA_SUELTA, '').replace(PUNTA, '');
  return out || n.slice(0, MAX_NOMBRE_TABLERO).trim();
}

/** Id del tablero (lo crea público si no existe; si ya existe con el nombre recortado, lo reusa). */
export async function tableroId(t, token, env = process.env) {
  const name = nombreTablero(t.name);
  const { items = [] } = await pinApi('/boards?page_size=250', { token, env });
  const hay = items.find((b) => b.name === name || b.name === t.name);
  if (hay) return hay.id;
  return (await pinApi('/boards', { method: 'POST', json: { name, description: t.description, privacy: 'PUBLIC' }, token, env })).id;
}

/** ¿El error de la API es por el tablero (no existe, id viejo, nombre rechazado)? Se reintenta una vez buscándolo de nuevo. */
export const errorDeTablero = (e) => /board/i.test(String(e?.message)) && /(404|not found|does not exist|invalid|400)/i.test(String(e?.message));

/** Publica el pin; si falla por el tablero, vuelve a buscarlo por nombre (o lo crea) y reintenta UNA vez (18/12/2026). */
export async function publicarPin(p, jpg, token, env = process.env) {
  try {
    return await publicarPinUna(p, jpg, token, env);
  } catch (e) {
    if (!errorDeTablero(e)) throw e;
    console.log(`::notice::Pinterest: el tablero falló (${String(e.message).slice(0, 80)}); se busca de nuevo y se reintenta una vez.`);
    return publicarPinUna(p, jpg, token, env);
  }
}

async function publicarPinUna(p, jpg, token, env = process.env) {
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

function anotar(entry) {
  const corte = Date.now() - 120 * 864e5;
  const h = [...leerHistorial(), entry].filter((x) => Date.parse(x.at) >= corte);
  mkdirSync('content/social', { recursive: true });
  writeFileSync(HISTORIAL, JSON.stringify(h, null, 2) + '\n');
}

/** Una fila por corrida fallida (la leen el semáforo del parte y el vigía de redes.yml). Se queda 30 días. */
function anotarError(e) {
  try {
    const corte = Date.now() - 30 * 864e5;
    const previo = existsSync(ERRORES) ? JSON.parse(readFileSync(ERRORES, 'utf8')) : [];
    const h = [...previo, { at: new Date().toISOString(), motivo: motivoCorto(e?.message), mensaje: String(e?.message).slice(0, 200) }].filter((x) => Date.parse(x.at) >= corte);
    mkdirSync('content/social', { recursive: true });
    writeFileSync(ERRORES, JSON.stringify(h, null, 2) + '\n');
  } catch {
    /* anotar el error nunca rompe el turno */
  }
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
    ...guias.flatMap((g) => {
      const art = `src/blog/articulos/${g.slug}.ts`;
      const fotos = existsSync(art) ? fotosDeGuia(readFileSync(art, 'utf8'), porId, credL, credE) : [];
      return ['a', 'b'].map((v, i) => pinDeGuia(g, v, temporadaDe(g.slug), fotos[i] ?? fotos[0] ?? null));
    }),
    ...delDia(colaDeHoyYManana(nowMs), porId, todasListas, credL),
  ].filter(Boolean);
  return todos.map((p) => ({ ...p, link: pinLink(p.path, contenidoPin(p)), tablero: tableroDe(p) }));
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
    // Lo mismo que preguntó redes.yml con pinterest-turno.mjs antes de instalar: si se corre a mano, también frena acá.
    const d = decidir({ historial });
    if (!d.toca) {
      console.log(d.aviso ?? `Pinterest: no toca (${d.motivo}).`);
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
      anotarError(e);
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
    console.log(`Credenciales: ${pinReady() ? 'cargadas' : `faltan ${clavesFaltantes().join(', ')}`} · ${pinBase()} · ${porDia()} por día · temporadas activas: ${temporadasActivas(Date.now()).map((t) => t.id).join(', ') || 'ninguna'} · prueba: no se llamó a la API.`);
  }
}
