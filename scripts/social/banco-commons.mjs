// Banco grande de fotos de Buenos Aires de Wikimedia Commons, ya verificadas, para redes (dueño, 21/12/2026:
// «La web está llena de imágenes gratuitas y nosotros estamos siendo más papistas que el papa… resolvé cantidad y
// calidad sin pagar»).
// - Por qué: los moldes buscaban cada foto en vivo en Commons y la rutina de la nube no llega a Commons (20 y 21/12
//   quedaron turnos vacíos). Este catálogo vive en el repo: la rutina elige sin internet y el robot de GitHub (que sí
//   llega) baja la foto y vuelve a chequear licencia y autor en auto-pieza.mjs.
// - Qué junta: por cada lugar del sitio, cada barrio y una lista de temas de la ciudad, las fotos de Commons con
//   licencia libre (CC0, dominio público, CC BY, CC BY-SA), autor conocido, lado corto ≥ 1080 px y lado largo ≥ 1600 px.
//   Saca mapas, escudos, planos, dibujos, archivo histórico, IA, Unsplash y fotos con aviso de derechos de imagen.
// - Calidad: marca las fotos que la comunidad de Commons ya eligió (Destacada 3, Calidad 2, Valiosa 1) y ordena por eso.
// - Sale: content/social/banco/commons.json (se suma a lo que había; nunca borra lo que alguien marcó a mano).
//
//   node scripts/social/banco-commons.mjs juntar [--solo lugares|barrios|temas|calidad|buscador] [--max 40]
//   node scripts/social/banco-commons.mjs buscar "<texto>" [--lugar <id>] [--vertical] [--n 15]   (sin internet)
//   node scripts/social/banco-commons.mjs resumen | limpiar   (limpiar: vuelve a pasar los filtros sobre lo guardado)
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { EN_OBRA } from './fotos-criterio.mjs';

export const BANCO_COMMONS = 'content/social/banco/commons.json';
const API = 'https://commons.wikimedia.org/w/api.php';
const UA = { 'User-Agent': 'chehagamos-media/1.0 (banco de fotos libres)' };

export const LICENCIA_OK = /^(CC0|Public domain|PD|CC BY(-SA)? [\d.]+)/i;
/** Lo que no sirve como foto de redes aunque tenga buena licencia. */
const NO_SIRVE =
  /\b(map|mapa|plano|plan of|locator|diagram|diagrama|coat of arms|escudo|flag of|bandera de|logo|seal of|sello|drawing|dibujo|painting|pintura|engraving|grabado|postcard|postal|photomontage|montage|collage|screenshot|captura|chart|svg|scan|escaneo|document|documento|AI[- ]generated|generad[ao] por IA|unsplash|Archivo General de la Naci[oó]n|historical images|black and white photographs|monochrome|sepia|19th century|1[89]\d\d (photographs|in )|stamps? of)\b/i;
/** Otro «Buenos Aires» (Costa Rica, Galicia…) u otro país: la búsqueda los trae por el nombre. */
const OTRO_LUGAR =
  /\b(Costa Rica|Puntarenas|Puerto Rico|Spain|España|Galicia|Ribadeo|Mexico|México|Brazil|Brasil|São Paulo|Chile|Per[uú]|Colombia|Venezuela|Cuba|Philippines|Filipinas|Panam[aá]|Bolivia|Paraguay|Ecuador|Honduras|Nicaragua|Guatemala|El Salvador|United States|Italy|Italia|France|Francia|Germany|Portugal)\b/i;
/** Sin foco para redes de entretenimiento: especies (aves, insectos), modelos de auto, patrulleros, basura. */
const SIN_FOCO =
  /\([A-Z][a-z]+ [a-z]+( [a-z]+)?\)|\b(birds?|aves|insects?|Odonata|Lepidoptera|butterfl|moths?|spiders?|Columbidae|automobiles|cars of|police (cars|vehicles)|patrullero|Peugeot|Chevrolet|Renault|Volkswagen|Toyota|Fiat|Ford [A-Z]|license plates|contenedor|garbage|trash)\b/i;
/** Actos de gobierno y políticos: no son planes (abundan en las fotos oficiales de la Ciudad). */
const POLITICA =
  /\b(Macri|Larreta|Kirchner|Cristina|Alberto Fern[aá]ndez|Milei|Scioli|Vidal|Santilli|Bullrich|Massa|reuni[oó]n|conferencia|gabinete|ministr[oa]|legislatura|acto oficial|firma de|visita oficial|anuncio|jefe de gobierno|intendente|diputad|senador|campa[ñn]a|elecciones|gobernador)/i;
/** Lo que un agente o el dueño ya miró se respeta; lo demás pasa por los filtros de texto. */
export function sirve(f) {
  const txt = `${f.file} ${(f.cats ?? []).join(' ')}`;
  return !NO_SIRVE.test(txt) && !OTRO_LUGAR.test(txt) && !SIN_FOCO.test(txt) && !EN_OBRA.test(txt) && !POLITICA.test(f.file);
}

/** Avenidas, autopistas y calles: cruzan varios barrios. Commons las cuelga de todos y la foto puede ser de cualquier tramo. */
const AVENIDA = /^(Avenidas?|Autopista|Diagonal|Calle)\b/i;
const sinTildes = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
/**
 * El barrio de la foto, o null si solo lo heredó de una avenida (21/12/2026: 150 de las 154 de «Almagro» eran de la
 * avenida Corrientes, muchas del Obelisco; 22/12: también pasaba con calles, «Boedo» tenía San Telmo). Vale si el nombre o una categoría que no sea la avenida dice el barrio.
 */
export function barrioSeguro(f) {
  if (!f.barrio || f.lugar || f.apto === true) return f.barrio ?? null;
  const cats = f.cats ?? [];
  if (!cats.some((c) => AVENIDA.test(c))) return f.barrio;
  const txt = sinTildes([f.file, ...cats.filter((c) => !AVENIDA.test(c))].join(' | ')).replace(/\b(avenida|avda?\.?|av\.?) (general )?\w+/g, ' ');
  return txt.includes(sinTildes(f.barrio)) ? f.barrio : null;
}

/** Commons marca así las fotos con personas reconocibles: no van (regla CON-01, 09/12). */
const PERSONAS = /personality rights|derechos de imagen/i;

export const sinHtml = (s = '') => String(s).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

/** Calidad que ya le dio la comunidad de Commons (categorías de la foto). */
export function calidadDe(cats = '') {
  if (/Featured pictures/i.test(cats)) return 3;
  if (/Quality images/i.test(cats)) return 2;
  if (/Valued images/i.test(cats)) return 1;
  return 0;
}

/** Una página de la API de Commons → entrada del banco, o null si no cumple. */
export function entradaDe(p, extra = {}) {
  const i = p?.imageinfo?.[0];
  if (!i || !/^image\/(jpeg|png|webp)$/.test(i.mime ?? '')) return null;
  const md = i.extmetadata ?? {};
  const file = String(p.title ?? '').replace(/^File:/, '');
  const lic = sinHtml(md.LicenseShortName?.value);
  const cats = sinHtml(md.Categories?.value);
  const autor = sinHtml(md.Artist?.value).replace(/^I´?m the owner of this work, User:/, '').slice(0, 80);
  const corto = Math.min(i.width, i.height), largo = Math.max(i.width, i.height);
  if (!LICENCIA_OK.test(lic) || /\bNC\b|\bND\b|non-?commercial/i.test(lic)) return null;
  if (!/^(CC0|Public domain|PD)/i.test(lic) && (!autor || /unknown|desconocido/i.test(autor))) return null;
  if (corto < 1080 || largo < 1600) return null;
  if (NO_SIRVE.test(file) || NO_SIRVE.test(cats) || OTRO_LUGAR.test(`${file} ${cats}`) || SIN_FOCO.test(`${file} ${cats}`) || EN_OBRA.test(`${file} ${cats}`) || POLITICA.test(file)) return null;
  if (PERSONAS.test(cats) || PERSONAS.test(sinHtml(md.Restrictions?.value))) return null;
  return {
    file,
    w: i.width,
    h: i.height,
    autor,
    lic,
    calidad: calidadDe(cats),
    vertical: i.height > i.width,
    cats: cats.split('|').map((c) => c.trim()).filter((c) => c && !/^(CC-|License|Self-published|Pages with|Files with|Uploaded|Media needing|Taken with|Photographs taken on)/i.test(c)).slice(0, 6),
    ...extra,
  };
}

async function api(params, intentos = 5) {
  const u = new URL(API);
  for (const [k, v] of Object.entries({ format: 'json', formatversion: '2', maxlag: '5', ...params })) u.searchParams.set(k, v);
  for (let n = 1; ; n++) {
    try {
      const r = await fetch(u, { headers: UA, signal: AbortSignal.timeout(45000) });
      if (r.status === 429 || r.status >= 500) throw new Error(`Commons respondió ${r.status}`);
      // Con muchos pedidos Commons contesta texto («You are making too many requests»): se espera y se reintenta.
      const j = JSON.parse(await r.text());
      // «Ocupado» o «maxlag» se reintentan; cualquier otro error se informa (nunca pasa como «sin fotos»).
      if (j.error) throw new Error(`Commons: ${j.error.code}`);
      return j;
    } catch (e) {
      if (n >= intentos) throw e;
      await new Promise((ok) => setTimeout(ok, 4000 * n * n));
    }
  }
}

/** Fotos de una búsqueda de Commons (ya filtradas). */
export async function buscarCommons(q, { max = 40, extra = {}, paginas = 1, exigir, intentos = 5 } = {}) {
  const out = [];
  let offset = 0;
  for (let pag = 0; pag < paginas; pag++) {
  const j = await api({
    gsroffset: String(offset),
    action: 'query',
    generator: 'search',
    gsrnamespace: '6',
    gsrlimit: String(Math.min(max, 50)),
    gsrsearch: `${q} filetype:bitmap filew:>1079 fileh:>1079`,
    prop: 'imageinfo',
    iiprop: 'size|mime|extmetadata',
    iiextmetadatafilter: 'LicenseShortName|Artist|Categories|Restrictions',
  }, intentos);
  for (const p of j.query?.pages ?? []) {
    const e = entradaDe(p, extra);
    if (e && (!exigir || exigir.test(`${e.file} ${e.cats.join(' ')}`))) out.push(e);
  }
  if (!j.continue?.gsroffset) break;
  offset = j.continue.gsroffset;
  }
  return out;
}

const INFO = { prop: 'imageinfo', iiprop: 'size|mime|extmetadata', iiextmetadatafilter: 'LicenseShortName|Artist|Categories|Restrictions' };

/** Cuáles de estas categorías existen en Commons (de a 50 por pedido; no usa el buscador, que suele estar «ocupado»). */
export async function categoriasQueExisten(nombres) {
  const ok = new Set();
  const unicos = [...new Set(nombres)];
  for (let i = 0; i < unicos.length; i += 50) {
    const j = await api({ action: 'query', prop: 'categoryinfo', titles: unicos.slice(i, i + 50).map((n) => `Category:${n}`).join('|') });
    // Vacía = redirección o categoría sin uso: no cuenta.
    for (const p of j.query?.pages ?? []) if (!p.missing && !p.invalid && (p.categoryinfo?.files ?? 0) + (p.categoryinfo?.subcats ?? 0) > 0) ok.add(p.title.replace(/^Category:/, ''));
    await new Promise((r) => setTimeout(r, 1000));
  }
  return ok;
}

/** Subcategorías que no traen fotos para redes (historia, archivo, placas, planos, logos, otra época). */
const SUBCAT_NO = /History|Historical|Old (photographs|images)|Plaques|Maps|Plans|Logos|Drawings|Paintings|Postcards|Documents|Videos|Audio|in the 1[89]|in 1[89]\d\d|\b1[89]\d0s\b/i;

/** Fotos de una categoría de Commons y de sus subcategorías directas (son fotos de ESE lugar o tema). */
export async function deCategoria(cat, { max = 60, extra = {}, sub = 12 } = {}) {
  const out = [];
  const cats = [cat];
  if (sub) {
    const j = await api({ action: 'query', list: 'categorymembers', cmtitle: `Category:${cat}`, cmtype: 'subcat', cmlimit: String(sub * 2) });
    for (const c of j.query?.categorymembers ?? []) if (!SUBCAT_NO.test(c.title)) cats.push(c.title.replace(/^Category:/, ''));
    cats.splice(sub + 1);
  }
  for (const c of cats) {
    if (out.length >= max) break;
    // Se pagina: las categorías grandes (fotos oficiales de la Ciudad) tienen miles.
    let sigue = {};
    do {
      const j = await api({ action: 'query', generator: 'categorymembers', gcmtitle: `Category:${c}`, gcmtype: 'file', gcmlimit: '50', ...INFO, ...sigue });
      for (const p of j.query?.pages ?? []) { const e = entradaDe(p, extra); if (e) out.push(e); }
      sigue = j.continue?.gcmcontinue ? { gcmcontinue: j.continue.gcmcontinue } : null;
      await new Promise((r) => setTimeout(r, 700));
    } while (sigue && out.length < max);
  }
  return out.slice(0, max);
}

/** Categorías con miles de fotos: se recorren más hondo. */
const CATEGORIAS_GRANDES = { 'Photographs by the Government of the City of Buenos Aires': 3000, 'Buenos Aires': 1500 };

/** Categorías de la ciudad para fotos de ambiente (se usan las que existen). */
export const CATEGORIAS_TEMA = [
  'Skylines of Buenos Aires', 'Buenos Aires at night', 'Night in Buenos Aires', 'Sunsets in Buenos Aires', 'Puerto Madero',
  'Puente de la Mujer', 'Obelisco de Buenos Aires', 'Avenida 9 de Julio', 'Avenida de Mayo', 'Avenida Corrientes',
  'Caminito', 'Plaza Dorrego', 'Feria de San Telmo', 'Bosques de Palermo', 'Rosedal de Palermo', 'Jardín Japonés (Buenos Aires)',
  'Reserva Ecológica Costanera Sur', 'Costanera Sur', 'Río de la Plata', 'Paraná Delta', 'Tigre, Buenos Aires', 'Tango in Buenos Aires',
  'Tango in Argentina', 'Bandoneons', 'Fileteado', 'Asado in Argentina', 'Empanadas of Argentina', 'Cafés in Buenos Aires',
  'Bares notables de Buenos Aires', 'Pizza in Argentina', 'Mate (beverage)', 'Ice cream shops in Buenos Aires',
  'Buses in Buenos Aires', 'Buenos Aires Underground', 'Jacaranda mimosifolia in Buenos Aires', 'Teatro Colón',
  'Interior of Teatro Colón', 'Usina del Arte', 'Centro Cultural Kirchner', 'Museo de Arte Latinoamericano de Buenos Aires',
  'Museo Nacional de Bellas Artes (Buenos Aires)', 'Galerías Pacífico', 'Palacio Barolo', 'Palacio del Congreso de la Nación Argentina',
  'Casa Rosada', 'Plaza de Mayo', 'Planetario Galileo Galilei', 'Estadio Monumental Antonio Vespucio Liberti', 'La Bombonera',
  'Hipódromo Argentino de Palermo', 'Feria de Mataderos', 'Barrio Chino (Buenos Aires)', 'Parque Centenario', 'Parque Lezama',
  'Mercado de San Telmo', 'Floralis Genérica', 'Biblioteca Nacional Mariano Moreno', 'La Recoleta Cemetery', 'El Ateneo Grand Splendid',
  'Streets in Buenos Aires', 'Balconies in Buenos Aires', 'Bicycles in Buenos Aires', 'Concerts in Buenos Aires', 'Festivals in Buenos Aires',
  'Bookshops in Buenos Aires', 'Restaurants in Buenos Aires', 'Bars in Buenos Aires', 'Parks in Buenos Aires', 'Plazas in Buenos Aires',
  'Basílica de Nuestra Señora de Luján', 'San Antonio de Areco', 'Colonia del Sacramento', 'Catedral de La Plata', 'Laguna de Chascomús',
  'Photographs by the Government of the City of Buenos Aires', 'Buenos Aires', 'Tourism in Buenos Aires', 'Culture of Buenos Aires',
  'Pampas', 'Estancias in Argentina', 'Mar del Plata', 'San Isidro, Buenos Aires', 'Martín García Island',
];

/** De Buenos Aires (ciudad, conurbano o provincia): para búsquedas amplias que traen fotos de otras ciudades. */
export const ES_BA = /Buenos Aires|Argentin|CABA|porte[ñn]|Palermo|Recoleta|San Telmo|La Boca|Puerto Madero|Tigre/i;

/** Lugares del sitio (id, nombre, barrio) leídos de src/places/places.ts sin compilar TypeScript. */
export function lugaresDelSitio(src = readFileSync('src/places/places.ts', 'utf8')) {
  const out = [];
  for (const m of src.matchAll(/\{ id: '([^']+)', name: '((?:[^'\\]|\\.)+)', barrio: '([^']+)', zone: '[^']+', kind: '([^']+)'/g)) {
    out.push({ id: m[1], name: m[2].replace(/\\'/g, "'"), barrio: m[3], kind: m[4] });
  }
  return out;
}

/** Temas de la ciudad para fotos ilustrativas (siempre «Foto ilustrativa» si no es el lugar exacto). */
export const TEMAS = [
  'Buenos Aires skyline', 'Buenos Aires noche', 'Buenos Aires night', 'Buenos Aires atardecer', 'Buenos Aires sunset',
  'Puerto Madero', 'Puente de la Mujer', 'Obelisco Buenos Aires', 'Avenida 9 de Julio', 'Avenida de Mayo',
  'Avenida Corrientes noche', 'Caminito La Boca', 'San Telmo feria', 'Plaza Dorrego', 'Recoleta', 'Palermo Soho',
  'Bosques de Palermo', 'Rosedal Palermo', 'Jardín Japonés Buenos Aires', 'Costanera Sur', 'Reserva Ecológica Costanera Sur',
  'Río de la Plata', 'Tigre delta', 'Delta del Paraná', 'tango Buenos Aires', 'milonga Buenos Aires', 'bandoneón',
  'fileteado porteño', 'asado parrilla Argentina', 'empanadas Argentina', 'café notable Buenos Aires', 'pizza porteña',
  'dulce de leche', 'mate Argentina', 'helado Buenos Aires', 'colectivo Buenos Aires', 'subte Buenos Aires',
  'jacarandá Buenos Aires', 'Teatro Colón', 'Teatro Colón interior', 'Usina del Arte', 'Centro Cultural Kirchner',
  'MALBA', 'Museo Nacional de Bellas Artes', 'Galerías Pacífico', 'Palacio Barolo', 'Congreso Nación Argentina',
  'Casa Rosada', 'Plaza de Mayo', 'Planetario Galileo Galilei', 'Estadio Monumental River Plate', 'La Bombonera',
  'Hipódromo de Palermo', 'Mataderos feria', 'Barrio Chino Belgrano', 'Parque Centenario', 'Parque Lezama',
  'Abasto shopping', 'Mercado de San Telmo', 'Floralis Genérica', 'Biblioteca Nacional Argentina', 'Cementerio de la Recoleta',
  'Buenos Aires street', 'Buenos Aires calle', 'Buenos Aires architecture', 'Buenos Aires balcones', 'Buenos Aires plaza',
  'Buenos Aires bicicleta', 'Buenos Aires concierto', 'Buenos Aires festival', 'Buenos Aires feria artesanal',
  'Buenos Aires librería', 'El Ateneo Grand Splendid', 'Buenos Aires vereda', 'Buenos Aires terraza', 'Buenos Aires río',
  'Luján basílica', 'San Antonio de Areco', 'Colonia del Sacramento', 'La Plata catedral', 'Chascomús laguna',
  'pampa Argentina campo', 'estancia Argentina caballos', 'Mar del Plata', 'San Isidro Buenos Aires', 'Isla Martín García',
];

const ORDEN = (a, b) => b.calidad - a.calidad || Math.min(b.w, b.h) - Math.min(a.w, a.h);

export function leerBanco(file = BANCO_COMMONS) {
  if (!existsSync(file)) return { nota: '', actualizado: null, fotos: [] };
  return JSON.parse(readFileSync(file, 'utf8'));
}

/** Suma fotos nuevas sin pisar lo que ya tenía cada foto (marcas a mano: apto, nota, lugar corregido). */
export function sumar(banco, nuevas) {
  const por = new Map(banco.fotos.map((f) => [f.file, f]));
  let n = 0;
  for (const f of nuevas) {
    const v = por.get(f.file);
    if (v) {
      for (const k of ['lugar', 'barrio', 'tema']) if (v[k] == null && f[k] != null) v[k] = f[k];
      if (f.calidad > v.calidad) v.calidad = f.calidad;
      continue;
    }
    por.set(f.file, f); n++;
  }
  banco.fotos = [...por.values()].sort(ORDEN);
  return n;
}

/** Búsqueda local (sin internet) en el banco: por texto en nombre, categorías, lugar, barrio o tema. Primero las ya miradas (`apto: true`, 22/12/2026). */
export function buscarLocal(banco, texto = '', { lugar, vertical, n = 15 } = {}) {
  const norm = (s) => String(s ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  const palabras = norm(texto).split(/\s+/).filter(Boolean);
  return banco.fotos
    .filter((f) => f.apto !== false)
    .filter((f) => !lugar || f.lugar === lugar)
    .filter((f) => !vertical || f.vertical)
    .map((f) => {
      const hay = norm([f.file, f.cats?.join(' '), f.lugar, f.barrio, f.tema].join(' '));
      return { f, puntos: palabras.filter((p) => hay.includes(p)).length };
    })
    .filter((x) => !palabras.length || x.puntos === palabras.length)
    .sort((a, b) => b.puntos - a.puntos || Number(b.f.apto === true) - Number(a.f.apto === true) || ORDEN(a.f, b.f))
    .slice(0, n)
    .map((x) => x.f);
}

async function juntar({ solo, max }) {
  const banco = leerBanco();
  const tareas = [];
  if (!solo || solo === 'calidad') {
    for (const [c, calidad] of [['Featured_pictures', 3], ['Quality_images', 2], ['Valued_images', 1]]) {
      for (const lugar of ['"Buenos Aires"', 'Argentina']) tareas.push({ q: `${lugar} incategory:${c}`, extra: { calidad }, max: 50, paginas: 10, exigir: ES_BA });
    }
  }
  // Categorías (no pasan por el buscador de Commons, que suele estar «ocupado», y son fotos de ese lugar o tema).
  if (!solo || solo === 'temas') {
    const hay = await categoriasQueExisten(CATEGORIAS_TEMA);
    for (const c of CATEGORIAS_TEMA) if (hay.has(c)) tareas.push({ cat: c, extra: { tema: c }, max: CATEGORIAS_GRANDES[c] ?? 150 });
  }
  if (!solo || solo === 'barrios') {
    const barrios = [...new Set(lugaresDelSitio().map((l) => l.barrio))];
    const nombres = barrios.flatMap((b) => [`${b}, Buenos Aires`, `${b} (Buenos Aires)`]);
    const hay = await categoriasQueExisten(nombres);
    for (const b of barrios) for (const c of [`${b}, Buenos Aires`, `${b} (Buenos Aires)`]) if (hay.has(c)) tareas.push({ cat: c, extra: { barrio: b }, max: 200 });
  }
  if (!solo || solo === 'lugares') {
    const lugares = lugaresDelSitio();
    const opciones = (l) => {
      const corto = l.name.split(/ y | \(|,| - /)[0].trim();
      return [...new Set([l.name, corto, `${corto} (Buenos Aires)`, `${corto}, Buenos Aires`])];
    };
    const hay = await categoriasQueExisten(lugares.flatMap(opciones));
    for (const l of lugares) {
      const c = opciones(l).find((x) => hay.has(x));
      if (c) tareas.push({ cat: c, extra: { lugar: l.id, barrio: l.barrio }, max: 40, sub: 8 });
    }
    console.log(`${tareas.length} categorías de lugares encontradas en Commons`);
  }
  // El buscador, como extra: si está ocupado, se saltea sin frenar nada.
  if (solo === 'buscador') {
    for (const t of TEMAS) tareas.push({ q: t, extra: { tema: t }, max, intentos: 2 });
    for (const l of lugaresDelSitio()) {
      const nombre = l.name.split(/ y | \(|,| - /)[0].trim();
      tareas.push({ q: `"${nombre}" Buenos Aires`, extra: { lugar: l.id, barrio: l.barrio }, max: Math.min(max, 12), intentos: 2 });
    }
  }
  let nuevas = 0, hechas = 0, errores = 0;
  for (const t of tareas) {
    try {
      const fotos = t.cat
        ? await deCategoria(t.cat, { max: t.max, extra: t.extra, sub: t.sub ?? 12 })
        : await buscarCommons(t.q, { max: t.max, extra: t.extra, paginas: t.paginas, exigir: t.exigir, intentos: t.intentos });
      nuevas += sumar(banco, fotos);
    } catch (e) {
      errores++;
      console.error(`  ✗ ${t.q ?? t.cat}: ${e.message}`);
    }
    if (++hechas % 25 === 0) {
      guardar(banco);
      console.log(`${hechas}/${tareas.length} búsquedas · ${banco.fotos.length} fotos en el banco (+${nuevas})`);
    }
    await new Promise((ok) => setTimeout(ok, 900));
  }
  guardar(banco);
  console.log(`Listo: ${hechas} búsquedas, ${errores} con error, ${nuevas} fotos nuevas, ${banco.fotos.length} en total.`);
}

function guardar(banco) {
  banco.fotos = banco.fotos.filter((f) => f.apto === true || sirve(f));
  for (const f of banco.fotos) if (f.barrio && !barrioSeguro(f)) delete f.barrio;
  banco.nota =
    'Fotos de Wikimedia Commons ya filtradas por licencia (CC0, dominio público, CC BY, CC BY-SA), autor, tamaño (lado corto ≥ 1080) y tipo (sin mapas, dibujos, archivo, IA ni derechos de imagen). calidad: 3 destacada, 2 de calidad, 1 valiosa (elegidas por la comunidad de Commons). lugar = id de src/places/places.ts cuando salió de buscar ese lugar: confirmá que la foto lo muestra antes de presentarla como el lugar; si no, va como «Foto ilustrativa». apto:false = mirada y descartada. La arma scripts/social/banco-commons.mjs.';
  banco.actualizado = new Date().toISOString().slice(0, 10);
  writeFileSync(BANCO_COMMONS, JSON.stringify(banco, null, 0).replace(/\},\{"file"/g, '},\n{"file"') + '\n');
}

function arg(nombre, def) {
  const i = process.argv.indexOf(`--${nombre}`);
  return i > 0 ? process.argv[i + 1] : def;
}

if (process.argv[1]?.endsWith('banco-commons.mjs')) {
  const cmd = process.argv[2];
  if (cmd === 'juntar') await juntar({ solo: arg('solo'), max: Number(arg('max', 40)) });
  else if (cmd === 'buscar') {
    const r = buscarLocal(leerBanco(), process.argv[3] && !process.argv[3].startsWith('--') ? process.argv[3] : '', {
      lugar: arg('lugar'),
      vertical: process.argv.includes('--vertical'),
      n: Number(arg('n', 15)),
    });
    for (const f of r) console.log(`${f.apto === true ? '✓' : ' '}${'★'.repeat(f.calidad).padEnd(3)} ${f.w}×${f.h} ${f.file} | ${f.lic} | ${f.autor}${f.lugar ? ` | lugar:${f.lugar}` : ''}${f.apto === true && f.tema ? ` | ${f.tema}` : ''}`);
    if (!r.length) console.log('Sin fotos de Commons para esa búsqueda en el banco.');
    // Pexels (sin crédito obligatorio): mismas palabras sobre el tema de cada foto ya mirada.
    const { aptas } = await import('./banco-pexels.mjs');
    const px = buscarLocal({ fotos: aptas().filter((m) => !m.cara).map((m) => ({ ...m, file: m.tema, calidad: 0 })) },
      process.argv[3] && !process.argv[3].startsWith('--') ? process.argv[3] : '',
      { lugar: arg('lugar'), vertical: process.argv.includes('--vertical'), n: Number(arg('n', 15)) });
    for (const m of px) console.log(`PX  "pexels": ${m.pexels} | ${m.vertical ? 'vertical' : 'horizontal'} | ${m.tema}${m.lugar ? ` | lugar:${m.lugar}` : ''}`);
    // Cuadros de videos de Pexels (21/12/2026): van como "cuadro": "<id>".
    const { cuadrosAptos } = await import('./banco-pexels-video.mjs');
    const pv = buscarLocal({ fotos: cuadrosAptos().map((m) => ({ ...m, file: m.tema, calidad: 0 })) },
      process.argv[3] && !process.argv[3].startsWith('--') ? process.argv[3] : '',
      { lugar: arg('lugar'), vertical: process.argv.includes('--vertical'), n: Number(arg('n', 15)) });
    for (const m of pv) console.log(`PV  "cuadro": "${m.id}" | ${m.vertical ? 'vertical' : 'horizontal'} | ${m.tema}${m.lugar ? ` | lugar:${m.lugar}` : ''}`);
    // Flickr con licencia libre (21/12/2026): van como "flickr": "<id>" y siempre con crédito.
    const { flickrAptas } = await import('./banco-flickr.mjs');
    const fl = buscarLocal({ fotos: flickrAptas().map((m) => ({ ...m, file: m.tema, calidad: 0 })) },
      process.argv[3] && !process.argv[3].startsWith('--') ? process.argv[3] : '',
      { lugar: arg('lugar'), vertical: process.argv.includes('--vertical'), n: Number(arg('n', 15)) });
    for (const m of fl) console.log(`FL  "flickr": "${m.flickr}" | ${m.vertical ? 'vertical' : 'horizontal'} | ${m.tema}${m.lugar ? ` | lugar:${m.lugar}` : ''} | ${m.autor}, ${m.licencia}`);
  } else if (cmd === 'limpiar') {
    const b = leerBanco(); const antes = b.fotos.length; guardar(b); console.log(`Limpieza: ${antes} → ${b.fotos.length} fotos.`);
  } else if (cmd === 'resumen') {
    const b = leerBanco();
    const conLugar = new Set(b.fotos.filter((f) => f.lugar).map((f) => f.lugar));
    console.log(`${b.fotos.length} fotos · ${b.fotos.filter((f) => f.calidad).length} elegidas por Commons · ${b.fotos.filter((f) => f.vertical).length} verticales · ${conLugar.size} lugares con foto · actualizado ${b.actualizado}`);
  } else console.log('Uso: banco-commons.mjs juntar|buscar|resumen (ver el encabezado)');
}
