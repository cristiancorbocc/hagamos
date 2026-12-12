// SEG-07 (auditoría 09/12/2026): los datos que escriben los robots a partir de contenido no confiable (mails de
// propuestas, webs de fuentes) llegan a producción sin revisión humana. Esta barrera determinística corre en
// `npm test` / `npm run check` (antes de publicar) y recorre CADA texto y CADA URL de esos datos. Si falla, el mensaje
// dice el archivo y el campo exacto.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { BARRIO_INTROS, PLACE_DETAILS } from '../places/details';
import { PLACES } from '../places/places';
import { ESCAPADAS } from '../escapadas/escapadas';
import { ESCAPADAS_AVION } from '../escapadas/avion';

/** Largo máximo de cualquier texto de estos datos (el más largo de hoy tiene menos de la mitad). */
export const LARGO_MAXIMO = 2000;
/** Largo máximo de una URL. */
export const LARGO_MAXIMO_URL = 400;

/** HTML, esquemas ejecutables y manejadores de eventos: nada de esto es texto de un plan. */
const HTML = /<\s*\/?\s*[a-z!?]/i;
const ESQUEMAS = /(^|[^a-z0-9])(javascript|vbscript|data)\s*:/i;
const MANEJADOR = /(^|[\s"'`/])on[a-z]{3,}\s*=/i;
/** Controles C0/C1 (menos tab y salto de línea) e invisibles: bidi (202A–202E, 2066–2069), ancho cero (200B–200F, 2060–2064), BOM, guion blando, separadores de línea. */
const RANGOS_PROHIBIDOS: readonly (readonly [number, number])[] = [
  [0x00, 0x08], [0x0b, 0x0c], [0x0e, 0x1f], [0x7f, 0x9f], [0xad, 0xad], [0x61c, 0x61c], [0x180e, 0x180e], [0x200b, 0x200f],
  [0x2028, 0x202e], [0x2060, 0x2064], [0x2066, 0x2069], [0xfeff, 0xfeff], [0xfff9, 0xfffb],
];
const prohibido = (cp: number) => RANGOS_PROHIBIDOS.some(([a, b]) => cp >= a && cp <= b);
/** Acortadores y redirectores que ocultan el destino. */
const ACORTADORES = new Set([
  'bit.ly', 'bitly.com', 'tinyurl.com', 't.co', 'goo.gl', 'ow.ly', 'is.gd', 'buff.ly', 'cutt.ly', 'rebrand.ly', 'shorturl.at', 'rb.gy',
  'tiny.cc', 'lnkd.in', 'fb.me', 'wa.me', 'youtu.be', 'amzn.to', 'linktr.ee', 'bl.ink', 'short.io', 'soo.gd', 't.ly', 'v.gd', 'x.co', 'ift.tt', 'adf.ly',
]);
/** URLs `http:` que ya existían el 12/12/2026 (la fuente oficial no publica https). Lista cerrada: una nueva tiene que ser https. */
export const HTTP_PERMITIDAS = new Set<string>([]);

export function problemasDeTexto(s: string): string[] {
  const p: string[] = [];
  if (HTML.test(s)) p.push('tiene HTML');
  if (ESQUEMAS.test(s)) p.push('tiene javascript:/data:');
  if (MANEJADOR.test(s)) p.push('tiene un manejador on*=');
  for (const ch of s) {
    const cp = ch.codePointAt(0)!;
    if (prohibido(cp)) {
      p.push(`tiene un carácter de control o invisible (U+${cp.toString(16).toUpperCase().padStart(4, '0')})`);
      break;
    }
  }
  if (s.length > LARGO_MAXIMO) p.push(`largo ${s.length} > ${LARGO_MAXIMO}`);
  return p;
}

export function problemasDeUrl(u: string): string[] {
  const p: string[] = [];
  if (u.length > LARGO_MAXIMO_URL) p.push(`URL de ${u.length} caracteres`);
  let url: URL;
  try {
    url = new URL(u);
  } catch {
    return [...p, 'no es una URL válida'];
  }
  if (url.protocol === 'http:') {
    if (!HTTP_PERMITIDAS.has(u)) p.push('es http: (tiene que ser https:)');
  } else if (url.protocol !== 'https:') p.push(`protocolo ${url.protocol}`);
  if (url.username || url.password) p.push('lleva usuario o contraseña en la URL');
  const host = url.hostname.toLowerCase().replace(/\.$/, '');
  if (ACORTADORES.has(host)) p.push(`acortador (${host})`);
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.startsWith('[') || /^(0x[0-9a-f]+|\d+)$/i.test(host)) p.push('dominio de IP literal');
  if (!host.includes('.') || host === 'localhost') p.push(`host sin dominio (${host})`);
  if (/xn--/.test(host)) p.push(`dominio punycode (${host})`);
  return p;
}

const CLAVE_URL = /(^|[a-z])(url|href|link|src|website|web|sitio)$/i;
const URL_EN_TEXTO = /https?:\/\/[^\s"'<>)\]]+/gi;

/** Recorre cualquier estructura y devuelve "ruta: problema" por cada texto o URL que no pasa. */
export function revisar(valor: unknown, ruta: string, salida: string[] = [], clave = ''): string[] {
  if (typeof valor === 'string') {
    const esUrl = /^(https?|javascript|data|ftp|file|vbscript):/i.test(valor.trim()) || (CLAVE_URL.test(clave) && valor !== '');
    if (esUrl) for (const m of problemasDeUrl(valor)) salida.push(`${ruta}: ${m}`);
    for (const m of problemasDeTexto(valor)) salida.push(`${ruta}: ${m}`);
    if (!esUrl) for (const hallada of valor.match(URL_EN_TEXTO) ?? []) for (const m of problemasDeUrl(hallada.replace(/[.,;:!?]+$/, ''))) salida.push(`${ruta}: URL "${hallada}" ${m}`);
  } else if (Array.isArray(valor)) valor.forEach((v, i) => revisar(v, `${ruta}[${i}]`, salida, clave));
  else if (valor && typeof valor === 'object') for (const [k, v] of Object.entries(valor)) revisar(v, `${ruta}.${k}`, salida, k);
  return salida;
}

const json = (f: string) => JSON.parse(readFileSync(join(process.cwd(), 'content', f), 'utf8')) as unknown[];
const conId = (xs: unknown[]) => xs.map((x, i) => [(x as { id?: string }).id ?? String(i), x] as const);

describe('barrera de contenido no confiable (SEG-07)', () => {
  it('detecta lo que tiene que frenar', () => {
    expect(problemasDeTexto('Hola <script>alert(1)</script>')).toContain('tiene HTML');
    expect(problemasDeTexto('Tocá javascript:alert(1)')).toContain('tiene javascript:/data:');
    expect(problemasDeTexto('<img src=x onerror=alert(1)>')).toContain('tiene un manejador on*=');
    expect(problemasDeTexto('a' + String.fromCharCode(0x202e) + 'b')[0]).toMatch(/U\+202E/);
    expect(problemasDeTexto('a' + String.fromCharCode(0x200b) + 'b')[0]).toMatch(/U\+200B/);
    expect(problemasDeTexto('x'.repeat(LARGO_MAXIMO + 1))[0]).toMatch(/largo/);
    expect(problemasDeTexto('Metadata: sin problema, ¿on? Sí. Función = 3 < 5 y 5 > 3')).toEqual([]);
    expect(problemasDeUrl('http://ejemplo.com/x')[0]).toMatch(/http:/);
    expect(problemasDeUrl('https://user:pass@ejemplo.com/')[0]).toMatch(/contraseña/);
    expect(problemasDeUrl('https://bit.ly/abc')[0]).toMatch(/acortador/);
    expect(problemasDeUrl('https://192.168.0.1/x')[0]).toMatch(/IP literal/);
    expect(problemasDeUrl('https://2130706433/x')[0]).toMatch(/IP literal/);
    expect(problemasDeUrl('javascript:alert(1)')[0]).toMatch(/protocolo|válida/);
    expect(problemasDeUrl('https://teatrocolon.org.ar/produccion/el-cascanueces-2/')).toEqual([]);
    expect(revisar({ a: { sourceUrl: 'https://bit.ly/x' } }, 'x')[0]).toMatch(/^x\.a\.sourceUrl: acortador/);
  });

  it('la agenda curada (content/curated-events.json) está limpia', () => {
    expect(conId(json('curated-events.json')).flatMap(([id, e]) => revisar(e, `curated-events.json[${id}]`))).toEqual([]);
  });

  it('la agenda importada (content/events.json) está limpia', () => {
    expect(conId(json('events.json')).flatMap(([id, e]) => revisar(e, `events.json[${id}]`))).toEqual([]);
  });

  it('Escapadas en auto y en avión están limpias', () => {
    expect(ESCAPADAS.flatMap((e) => revisar(e, `escapadas.ts[${e.slug}]`))).toEqual([]);
    expect(ESCAPADAS_AVION.flatMap((e, i) => revisar(e, `avion.ts[${(e as { slug?: string }).slug ?? i}]`))).toEqual([]);
  });

  it('lugares (places.ts, details.ts y BARRIO_INTROS) están limpios', () => {
    expect(PLACES.flatMap((p, i) => revisar(p, `places.ts[${(p as { id?: string }).id ?? i}]`))).toEqual([]);
    expect(revisar(PLACE_DETAILS, 'details.ts')).toEqual([]);
    expect(revisar(BARRIO_INTROS, 'BARRIO_INTROS')).toEqual([]);
  });
});
