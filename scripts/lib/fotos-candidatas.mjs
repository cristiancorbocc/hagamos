// Parte pura (sin disco ni red propia) del robot de fotos de lugares: qué lugares se buscan, qué licencias sirven,
// cómo se arma content/fotos/candidatas.json y cómo se consulta la API de Commons (fetch inyectable para los tests).
// Lo usan scripts/fotos-candidatas.mjs (paso A) y scripts/fotos-aplicar.mjs (paso B).
const COMMONS = 'https://commons.wikimedia.org/w/api.php';
const UA = { 'user-agent': 'CheHagamosBot/1.0 (https://www.chehagamos.com)' };

export const MAX_LUGARES = 15;
export const MAX_CANDIDATAS = 3;
export const MIN_ANCHO = 1200;
export const RADIO_M = 200;
export const DIAS_DESCARTE = 30;

/** Licencias que se pueden usar (CC0 y dominio público primero; CC BY y BY-SA con crédito). Nada NC ni ND. */
export function licenciaAceptable(nombre) {
  const l = String(nombre ?? '').trim();
  if (!/^(CC0|CC BY|Public domain|PD)/i.test(l)) return false;
  return !/\b(NC|ND)\b/i.test(l);
}

/** 0 = sin atribución (mejor), 1 = pide crédito; Infinity si no sirve. */
export function rangoLicencia(nombre) {
  if (!licenciaAceptable(nombre)) return Infinity;
  return /^(CC0|Public domain|PD)/i.test(String(nombre).trim()) ? 0 : 1;
}

const esUnsplash = (s) => /unsplash/i.test(s);

/** Archivo de Commons sin el prefijo "File:". */
export const sinPrefijo = (titulo) => String(titulo ?? '').replace(/^(File|Archivo):/i, '');

const sinHtml = (s) => (s ?? '').replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim();

/** Coordenadas de src/places/coords.ts (texto del archivo) → { id: [lat, lon] }. */
export function parsearCoords(texto) {
  const out = {};
  for (const m of texto.matchAll(/'([^']+)':\s*\[\s*(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)\s*\]/g)) out[m[1]] = [Number(m[2]), Number(m[3])];
  return out;
}

/** ¿El descarte de este lugar sigue vigente (menos de 30 días)? descartes = { id: 'AAAA-MM-DD' }. */
export function descarteVigente(descartes, id, hoy, dias = DIAS_DESCARTE) {
  const f = descartes?.[id];
  if (!f) return false;
  const t = Date.parse(`${f}T00:00:00Z`);
  const h = Date.parse(`${hoy}T00:00:00Z`);
  return Number.isFinite(t) && Number.isFinite(h) && h - t < dias * 86400000;
}

/**
 * Elige hasta `max` lugares sin foto propia: primero los de la curaduría gastronómica (candidatos.json), después los más
 * nuevos (la lista crece al final). Salta los descartados hace menos de 30 días y los que ya esperan revisión.
 * @param {{ id: string, nombre: string }[]} sinFoto en el orden de places.ts
 */
export function elegirLugares({ sinFoto, gastroIds = [], descartes = {}, pendientes = [], hoy, max = MAX_LUGARES }) {
  const gastro = new Set(gastroIds);
  const espera = new Set(pendientes);
  const libres = sinFoto.filter((l) => !espera.has(l.id) && !descarteVigente(descartes, l.id, hoy));
  const nuevos = [...libres].reverse();
  return [...nuevos.filter((l) => gastro.has(l.id)), ...nuevos.filter((l) => !gastro.has(l.id))].slice(0, max);
}

/**
 * Páginas de la API de Commons (imageinfo con extmetadata) → hasta `max` candidatas ordenadas: sin atribución primero,
 * después la de mayor ancho. Descarta licencias no aptas, Unsplash, anchos menores a 1200 px, lo que no es mapa de bits
 * y lo que ya se usa en el sitio.
 */
export function filtrarCandidatas(paginas, { max = MAX_CANDIDATAS, minAncho = MIN_ANCHO, usados = new Set() } = {}) {
  const vistos = new Set();
  const out = [];
  for (const p of paginas ?? []) {
    const info = p?.imageinfo?.[0];
    if (!info) continue;
    const archivo = sinPrefijo(p.title);
    if (!archivo || vistos.has(archivo) || usados.has(archivo)) continue;
    if (!/^image\/(jpeg|png|webp)$/i.test(info.mime ?? '')) continue;
    const md = info.extmetadata ?? {};
    const licencia = md.LicenseShortName?.value ?? '';
    if (!licenciaAceptable(licencia)) continue;
    if (esUnsplash(`${archivo} ${md.Credit?.value ?? ''} ${md.Artist?.value ?? ''} ${info.descriptionurl ?? ''}`)) continue;
    if ((info.width ?? 0) < minAncho) continue;
    vistos.add(archivo);
    out.push({
      archivo,
      url: info.descriptionurl ?? `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(archivo.replace(/ /g, '_'))}`,
      autor: sinHtml(md.Artist?.value).replace(/^Unknown author.*$/i, '').slice(0, 80) || 'Autor desconocido',
      licencia,
      ancho: info.width,
      alto: info.height,
      miniatura: info.thumburl ?? '',
    });
  }
  out.sort((a, b) => rangoLicencia(a.licencia) - rangoLicencia(b.licencia) || b.ancho - a.ancho);
  return out.slice(0, max);
}

/** Estructura de content/fotos/candidatas.json: lo ya pendiente se conserva y lo nuevo se suma (sin miniatura: es del paso A). */
export function armarJson(previo, nuevos) {
  const porId = new Map((previo ?? []).map((e) => [e.id, e]));
  for (const n of nuevos) {
    if (!n.candidatas?.length) continue;
    porId.set(n.id, {
      id: n.id,
      nombre: n.nombre,
      candidatas: n.candidatas.map(({ archivo, url, autor, licencia, ancho, alto }) => ({ archivo, url, autor, licencia, ancho, alto })),
    });
  }
  return [...porId.values()];
}

async function api(params, fetchImpl) {
  const url = `${COMMONS}?${new URLSearchParams({ format: 'json', formatversion: '2', ...params })}`;
  const res = await fetchImpl(url, { headers: UA, signal: AbortSignal.timeout(60000) });
  if (!res.ok) throw new Error(`Commons respondió ${res.status}`);
  return res.json();
}

const INFO = { prop: 'imageinfo', iiprop: 'url|size|mime|extmetadata', iiurlwidth: '480' };

/** Fotos de Commons a ≤ 200 m de la coordenada (bitmaps del espacio de archivos). */
export async function buscarPorCoordenadas([lat, lon], { fetchImpl = fetch, radio = RADIO_M } = {}) {
  const r = await api({ action: 'query', generator: 'geosearch', ggscoord: `${lat}|${lon}`, ggsradius: String(radio), ggsnamespace: '6', ggslimit: '40', ggsprimary: 'all', ...INFO }, fetchImpl);
  return r.query?.pages ?? [];
}

/** Búsqueda por nombre (solo mapas de bits), con "Buenos Aires" para no traer homónimos de otros países. */
export async function buscarPorNombre(nombre, { fetchImpl = fetch } = {}) {
  const r = await api({ action: 'query', generator: 'search', gsrsearch: `"${nombre}" Buenos Aires filetype:bitmap`, gsrnamespace: '6', gsrlimit: '20', ...INFO }, fetchImpl);
  return r.query?.pages ?? [];
}

/** Candidatas de un lugar: por coordenadas y por nombre, sumadas y filtradas. */
export async function candidatasDeLugar(lugar, coords, { fetchImpl = fetch, usados = new Set() } = {}) {
  const paginas = [];
  if (coords) paginas.push(...(await buscarPorCoordenadas(coords, { fetchImpl })));
  paginas.push(...(await buscarPorNombre(lugar.nombre, { fetchImpl })));
  return filtrarCandidatas(paginas, { usados });
}

const POSICIONES = new Set(['top', 'bottom', 'left', 'right', 'centre', 'center', 'attention', 'entropy', 'north', 'south', 'east', 'west']);

/**
 * Qué hacer con content/fotos/aprobadas.json ({ id: { archivo, position? } | null }):
 *  - aplicar: la elegida está entre las candidatas del lugar (nunca un archivo cualquiera);
 *  - descartar: `null`, el lugar no se vuelve a buscar por 30 días;
 *  - rechazar: id desconocido o archivo que no era candidata.
 */
export function planAplicacion({ aprobadas, candidatas }) {
  const porId = new Map((candidatas ?? []).map((e) => [e.id, e]));
  const aplicar = [];
  const descartar = [];
  const rechazar = [];
  for (const [id, v] of Object.entries(aprobadas ?? {})) {
    const e = porId.get(id);
    if (v === null) {
      descartar.push(id);
    } else if (!e) {
      rechazar.push({ id, motivo: 'no está en candidatas.json' });
    } else if (!v?.archivo || !e.candidatas.some((c) => c.archivo === sinPrefijo(v.archivo))) {
      rechazar.push({ id, motivo: 'el archivo no es una de sus candidatas' });
    } else {
      aplicar.push({ id, name: e.nombre, file: sinPrefijo(v.archivo), ...(v.position && POSICIONES.has(v.position) ? { position: v.position } : {}) });
    }
  }
  return { aplicar, descartar, rechazar };
}

/** Suma (o reemplaza) las entradas aplicadas en la lista de scripts/place-photos.json, sin tocar el resto. */
export function sumarAPlacePhotos(lista, aplicar) {
  const out = [...lista];
  for (const a of aplicar) {
    const i = out.findIndex((x) => x.id === a.id);
    if (i >= 0) out[i] = { ...a, ...(out[i].extra ? { extra: out[i].extra } : {}) };
    else out.push(a);
  }
  return out;
}
