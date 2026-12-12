// Banco de fotos de Buenos Aires de Pexels (dueño, 04/12/2026: "Pexels ya, gratis"), sin créditos visibles.
// - content/social/banco/pexels.json: fotos elegidas y miradas a mano (Pexels no da claves de API nuevas), cada una con
//   su tema y, si muestra un lugar del sitio, su id ("lugar").
// - Licencia de Pexels: uso comercial sin atribución. No se vende la foto tal cual ni se insinúa que alguien la respalda.
// - Las fotos se bajan en alta desde images.pexels.com con la descarga segura (media-safety.mjs) a .cache/pexels/.
//
//   node scripts/social/banco-pexels.mjs            → baja todas las aptas (las que falten)
//   node scripts/social/banco-pexels.mjs 33126408   → baja una
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { safeDownload } from '../lib/media-safety.mjs';

export const BANCO_PEXELS = 'content/social/banco/pexels.json';
export const CACHE_PEXELS = '.cache/pexels';
/** Lado largo pedido: alcanza para 1080×1920 con zoom (más grande pesa sin mejorar nada en el celular). */
export const LADO = 2400;

/**
 * @param {any} [file]
 */
export const bancoPexels = (file = BANCO_PEXELS) => JSON.parse(readFileSync(file, 'utf8')).medios;
/**
 * @param {any} [medios]
 */
export const aptas = (medios = bancoPexels()) => medios.filter((/** @type {any} */ m) => m.apto === true);

/** URL de la foto en alta: el CDN de Pexels la entrega recortada al lado largo pedido.
 * @param {any} id
 * @param {any} [vertical]
 * @param {any} [lado]
 */
export function pexelsUrl(id, vertical = true, lado = LADO) {
  if (!/^\d+$/.test(String(id))) throw new Error(`id de Pexels inválido: ${id}`);
  const medida = vertical ? `h=${lado}` : `w=${lado}`;
  return `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&${medida}`;
}

/** Fotos que muestran un lugar del sitio (para piezas sobre ese lugar).
 * @param {any} lugar
 * @param {any} [medios]
 */
export const fotosDe = (lugar, medios = aptas()) => medios.filter((/** @type {any} */ m) => m.lugar === lugar);

/** Ruta local de la foto en alta (la baja una vez).
 * @param {any} medio
 * @param {Record<string, any>} opts
 */
export async function fotoPexels(medio, { dir = CACHE_PEXELS, download = safeDownload } = {}) {
  const out = `${dir}/${medio.pexels}.jpg`;
  if (existsSync(out)) return out;
  const { buf } = await download(pexelsUrl(medio.pexels, medio.vertical), { kind: 'image' });
  mkdirSync(dir, { recursive: true });
  writeFileSync(out, buf);
  return out;
}

if (process.argv[1]?.endsWith('banco-pexels.mjs')) {
  const pedido = process.argv[2];
  const lista = aptas().filter((/** @type {any} */ m) => !pedido || String(m.pexels) === pedido);
  let ok = 0;
  for (const m of lista) {
    try {
      await fotoPexels(m);
      ok++;
    } catch (e) {
      console.warn(`- ${m.id}: ${e.message}`);
    }
  }
  console.log(`Pexels: ${ok} de ${lista.length} fotos en ${CACHE_PEXELS}`);
}
