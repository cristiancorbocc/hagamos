// Control de audio de cada video de molde (dueño, 29/12/2026: «Agrega el control del audio al robot»). oir.py escribe lo
// que se oye y mide el sonido; acá se compara con el guion de esa versión (principal, TikTok o YouTube).
//   node scripts/social/control-audio.mjs <stem>[.tiktok|.youtube] <oido.json>
// Deja remotion/moldes/auto/salida/<stem>.audio.json. Sale con 3 si es GRAVE (falta un tramo del guion, no hay voz, silencio
// largo o sonido saturado): moldes-auto.yml lo rearma una vez y, si sigue igual, ese video no pasa. Lo demás es "revisar":
// una lista de palabras que el transcriptor oyó distinto. Es una pista (a veces se equivoca él) y nunca frena.
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { conCorte } from '../../remotion/moldes/herramientas/cortes.mjs';

export const LIMITES = { parecidoTotal: 0.6, tramo: 0.5, letrasDeTramo: 15, mudoGrave: 3, mudoRevisar: 1.5, saturadasGrave: 1600, volumenBajo: -35, nombre: 0.85, palabra: 0.65 };

const U = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciseis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte'];
const D = ['', '', 'veinti', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'];
const C = ['', 'ciento', 'doscientos', 'trescientos', 'cuatrocientos', 'quinientos', 'seiscientos', 'setecientos', 'ochocientos', 'novecientos'];
/** El número como se dice: 2003 → «dos mil tres». @param {number} n @returns {string} */
export function enPalabras(n) {
  if (n <= 20) return U[n];
  if (n < 30) return D[2] + U[n - 20];
  if (n < 100) return D[Math.floor(n / 10)] + (n % 10 ? ` y ${U[n % 10]}` : '');
  if (n === 100) return 'cien';
  if (n < 1000) return C[Math.floor(n / 100)] + (n % 100 ? ` ${enPalabras(n % 100)}` : '');
  if (n < 1e6) return (n < 2000 ? 'mil' : `${enPalabras(Math.floor(n / 1000))} mil`) + (n % 1000 ? ` ${enPalabras(n % 1000)}` : '');
  return String(n);
}
/** @param {string} r */
const romano = (r) => [...r].reduce((t, ch, i) => { const v = (/** @type {string} */ x) => ({ I: 1, V: 5, X: 10 })[x] ?? 0; return t + (v(ch) < v(r[i + 1] ?? '') ? -v(ch) : v(ch)); }, 0);

/** Cómo suena una palabra en Buenos Aires, sin ortografía: «Balvanera» y «balbanera» son lo mismo. @param {string} p */
export const comoSuena = (p) => p.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/ch/g, '1').replace(/h/g, '').replace(/v/g, 'b').replace(/qu(?=[ei])/g, 'k').replace(/gu(?=[ei])/g, 'g').replace(/g(?=[ei])/g, 'j')
  .replace(/z|c(?=[ei])/g, 's').replace(/c/g, 'k').replace(/ll/g, 'y').replace(/m(?=[bp])/g, 'n').replace(/y(?![aeiou])/g, 'i').replace(/[^a-z0-9]/g, '').replace(/(.)\1+/g, '$1');

/** @param {string} texto @returns {{ w: string, s: string, nombre: boolean }[]} */
export function palabras(texto) {
  const t = texto.replace(/\.com\b/gi, ' punto com').replace(/(\d)\.(?=\d{3}\b)/g, '$1')
    .replace(/\b[IVX]{2,}\b/g, (r) => enPalabras(romano(r))).replace(/\d+/g, (n) => ` ${enPalabras(Number(n))} `);
  /** @type {{ w: string, s: string, nombre: boolean }[]} */
  const out = [];
  let inicio = true;
  for (const m of t.matchAll(/[\p{L}\d]+|[.!?¿¡:]/gu)) {
    if (/^[.!?¿¡:]$/.test(m[0])) { inicio = true; continue; }
    const s = comoSuena(m[0]);
    if (s) out.push({ w: m[0], s, nombre: !inicio && /^\p{Lu}/u.test(m[0]) });
    inicio = false;
  }
  return out;
}

/** Pares [i, j] de la subsecuencia común más larga. @param {ArrayLike<string>} a @param {ArrayLike<string>} b */
function comunes(a, b) {
  const n = b.length + 1;
  const t = new Uint16Array((a.length + 1) * n);
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) t[i * n + j] = a[i] === b[j] ? t[(i + 1) * n + j + 1] + 1 : Math.max(t[(i + 1) * n + j], t[i * n + j + 1]);
  /** @type {[number, number][]} */
  const pares = [];
  for (let i = 0, j = 0; i < a.length && j < b.length;) {
    if (a[i] === b[j]) pares.push([i++, j++]);
    else if (t[(i + 1) * n + j] >= t[i * n + j + 1]) i++;
    else j++;
  }
  return pares;
}
/** @param {string} a @param {string} b */
export const parecido = (a, b) => (a.length + b.length ? (2 * comunes(a, b).length) / (a.length + b.length) : 1);

/**
 * @param {string[]} tramos textos del guion, en orden
 * @param {{ oye: string, segundos: number, volumen: number, pico: number, saturadas: number, mudo: number }} oido lo que dejó oir.py
 */
export function controlar(tramos, oido) {
  const L = LIMITES;
  const partes = tramos.map(palabras);
  const guion = partes.flat();
  const oye = palabras(oido.oye);
  const a = guion.map((p) => p.s).join('');
  const b = oye.map((p) => p.s).join('');
  const pares = comunes(a, b);
  const total = a.length + b.length ? (2 * pares.length) / (a.length + b.length) : 0;
  /** @type {string[]} */
  const graves = [];
  /** @type {string[]} */
  const revisar = [];
  if (!oye.length) graves.push('no se oye ninguna voz');
  else if (total < L.parecidoTotal) graves.push(`lo que se oye coincide solo ${Math.round(total * 100)} % con el guion`);
  const dichas = new Set(pares.map(([i]) => i));
  let desde = 0;
  partes.forEach((p, k) => {
    const largo = p.reduce((n, x) => n + x.s.length, 0);
    let bien = 0;
    for (let i = desde; i < desde + largo; i++) if (dichas.has(i)) bien++;
    if (oye.length && largo >= L.letrasDeTramo && bien / largo < L.tramo) graves.push(`no se oye este tramo del guion: «${tramos[k]}»`);
    desde += largo;
  });
  if (oido.mudo >= L.mudoGrave) graves.push(`hay ${oido.mudo} s seguidos sin ningún sonido`);
  else if (oido.mudo >= L.mudoRevisar) revisar.push(`hay ${oido.mudo} s seguidos sin ningún sonido`);
  if (oido.saturadas > L.saturadasGrave) graves.push('el sonido está saturado');
  if (oye.length && oido.volumen < L.volumenBajo) revisar.push(`el volumen es muy bajo (${oido.volumen} dB)`);

  // Palabras que se oyeron distinto, de a grupos entre dos coincidencias («Villa Devoto» contra «villa de voto» es lo mismo).
  const anotar = (/** @type {string} */ x) => { if (!revisar.includes(x)) revisar.push(x); };
  let i = 0;
  let j = 0;
  for (const [x, y] of [...comunes(guion.map((p) => p.s), oye.map((p) => p.s)), [guion.length, oye.length]]) {
    const g = guion.slice(i, x);
    const o = oye.slice(j, y);
    i = x + 1; j = y + 1;
    if (!g.length || g.every((z) => z.s.length <= 2)) continue; // «al» o «el» no dicen nada
    const p = parecido(g.map((z) => z.s).join(''), o.map((z) => z.s).join(''));
    if (p < (g.some((z) => z.nombre) ? L.nombre : L.palabra)) anotar(`el guion dice «${g.map((z) => z.w).join(' ')}» y se oye «${o.map((z) => z.w).join(' ')}»`);
  }
  return { estado: graves.length ? 'grave' : revisar.length ? 'revisar' : 'bien', coincide: Math.round(total * 100), graves, revisar, segundos: oido.segundos, volumen: oido.volumen, pico: oido.pico, oye: oido.oye };
}

/** Los textos que dice la voz en esa versión, con el cierre. @param {any} pieza @param {string} [corte] @returns {string[]} */
export function guionDeVoz(pieza, corte) {
  const p = corte ? conCorte(pieza, corte) : pieza;
  return [...p.segmentos.map((/** @type {{ texto: string }} */ s) => s.texto), p.cierre].filter(Boolean);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [stem, archivo] = process.argv.slice(2);
  if (!/^[a-z0-9-]+(\.(tiktok|youtube))?$/.test(stem ?? '') || !archivo) throw new Error('Uso: node scripts/social/control-audio.mjs <stem>[.tiktok|.youtube] <oido.json>');
  const [base, corte] = stem.split('.');
  const r = controlar(guionDeVoz(JSON.parse(readFileSync(`remotion/moldes/auto/piezas/${base}.json`, 'utf8')), corte), JSON.parse(readFileSync(archivo, 'utf8')));
  writeFileSync(`remotion/moldes/auto/salida/${stem}.audio.json`, `${JSON.stringify(r, null, 1)}\n`);
  console.log(`audio ${stem}: ${r.estado}, coincide ${r.coincide} %, ${r.volumen} dB`);
  for (const x of [...r.graves, ...r.revisar]) console.log(`  - ${x}`);
  if (r.graves.length) process.exitCode = 3;
}
