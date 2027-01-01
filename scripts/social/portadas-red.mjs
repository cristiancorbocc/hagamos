// Portada en Facebook y YouTube, con reintento (dueño, 01/01/2027: «¿Estás usando la portada para YouTube y Facebook?»).
// Hasta ese día Facebook recibía solo el video y el texto: se contaba con que la portada fuera el primer cuadro, pero los
// videos de molde (pieza-molde.mjs) no la llevan pegada. Y en YouTube, si la miniatura fallaba, no se volvía a probar.
//
// Cómo: cada red queda anotada con "portada": false al publicar. Al final de la corrida, este repaso sube la portada de
// lo que quedó en false en las últimas HORAS y anota true, o el motivo en "portadaError". Lo que falla se vuelve a probar en la
// corrida siguiente, hasta INTENTOS veces. Para reponer una portada a mano: poner "portada": false en el registro
// (content/social/publicado/<pieza>.json) y subirlo a main. Nunca frena ni repite una publicación.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { motivoMeta } from './meta-errores.mjs';

export const HORAS = 72;
export const INTENTOS = 4;
const FB = 'https://graph.facebook.com/v23.0';

/** La portada oficial de la pieza (la misma que usa Instagram). @param {string} stem */
export const portadaDe = (stem) => `public/redes/p/${stem}/portada.jpg`;

/** Redes de ese registro a las que les falta la portada y todavía se puede reintentar.
 * @param {Record<string, any>} registro
 * @param {number} ahora
 * @returns {('facebook' | 'youtube')[]}
 */
export function faltaPortada(registro, ahora = Date.now()) {
  return /** @type {const} */ (['facebook', 'youtube']).filter((red) => {
    const v = registro?.[red];
    if (!v?.id || v.portada !== false || (v.portadaIntentos ?? 0) >= INTENTOS) return false;
    const horas = (ahora - Date.parse(v.at)) / 3_600_000;
    return horas >= 0 && horas <= HORAS;
  });
}

/** Sube la portada como miniatura elegida de un reel de la página.
 * @param {string} videoId
 * @param {string} archivo
 * @param {string} token
 * @param {typeof fetch} pedir
 */
export async function fbPortada(videoId, archivo, token, pedir = fetch) {
  const form = new FormData();
  form.set('is_preferred', 'true');
  form.set('source', new Blob([readFileSync(archivo)], { type: 'image/jpeg' }), 'portada.jpg');
  const res = await pedir(`${FB}/${encodeURIComponent(videoId)}/thumbnails`, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: form });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.error || data.success === false) throw new Error(motivoMeta(data.error, res.status) || 'Facebook no aceptó la portada');
}

/** Repasa los registros y sube las portadas que faltan.
 * @param {{ subir: Record<string, ((id: string, archivo: string) => Promise<void>) | null>, guardar: (stem: string, registro: any) => void, archivoDe?: (stem: string, red: string) => string | null, dir?: string, ahora?: number }} opts
 * `subir[red]` en null = red sin credenciales: no gasta intentos.
 * @returns {Promise<{ stem: string, red: string, ok: boolean, error?: string, ultimo?: boolean }[]>}
 */
export async function repasarPortadas({ subir, guardar, archivoDe = portadaDe, dir = 'content/social/publicado', ahora = Date.now() }) {
  const hechos = [];
  for (const f of existsSync(dir) ? readdirSync(dir).filter((x) => x.endsWith('.json')).sort() : []) {
    const stem = f.slice(0, -5);
    let registro;
    try {
      registro = JSON.parse(readFileSync(`${dir}/${f}`, 'utf8'));
    } catch {
      continue;
    }
    for (const red of faltaPortada(registro, ahora)) {
      const sube = subir[red];
      const archivo = archivoDe(stem, red);
      if (!sube || !archivo || !existsSync(archivo)) continue;
      const v = { ...registro[red] };
      delete v.portadaError;
      const portadaIntentos = (v.portadaIntentos ?? 0) + 1;
      try {
        await sube(v.id, archivo);
        registro[red] = { ...v, portada: true, portadaIntentos };
        hechos.push({ stem, red, ok: true });
      } catch (e) {
        const error = String(/** @type {any} */ (e)?.message ?? e).slice(0, 200);
        registro[red] = { ...v, portada: false, portadaIntentos, portadaError: error };
        hechos.push({ stem, red, ok: false, error, ultimo: portadaIntentos >= INTENTOS });
      }
      guardar(stem, registro);
    }
  }
  return hechos;
}
