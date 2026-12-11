// Avisa a los buscadores que usan IndexNow (Bing, Yandex, Seznam, Naver…) solo lo nuevo, cambiado o que salió del
// sitio, como pide IndexNow (SEO-02, 10/12/2026: antes mandaba las 863 URLs todos los días). Lo que cambió sale del
// manifiesto que arma el prerender (/seo/lastmod.json, src/seo/lastmod.ts). Google no usa IndexNow: para Google está el
// sitemap, con la fecha real de cambio de cada página, y Search Console.
// Uso: node scripts/indexnow.mjs --dist   lo de la subida que se acaba de hacer (dist/; lo corre subida-cloudflare.yml)
//      node scripts/indexnow.mjs          lo de la última subida, leído del sitio (reintento a mano: buscadores.yml)
//      node scripts/indexnow.mjs --todo   todas las URLs del sitemap publicado, siguiendo el índice (solo a mano, si hace falta)
import { readFileSync } from 'node:fs';

const site = 'https://www.chehagamos.com';
const LASTMOD_PATH = '/seo/lastmod.json';
const key = /INDEXNOW_KEY = '([0-9a-f]{32})'/.exec(readFileSync('src/config/site.ts', 'utf8'))?.[1];
if (!key) throw new Error('No encontré INDEXNOW_KEY en src/config/site.ts');

const keyRes = await fetch(`${site}/${key}.txt`);
if (!keyRes.ok || (await keyRes.text()).trim() !== key) {
  console.log(`::warning::La clave de IndexNow todavía no está publicada en ${site}/${key}.txt; se reintenta en la próxima corrida.`);
  process.exit(0);
}

let urls;
if (process.argv.includes('--todo')) {
  // /sitemap.xml es un índice (SEO-02, 11/12/2026): se siguen los sitemap-<tipo>.xml.
  const indice = await (await fetch(`${site}/sitemap.xml`)).text();
  urls = [];
  for (const [, archivo] of indice.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const xml = await (await fetch(archivo)).text();
    urls.push(...[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));
  }
} else {
  const manifiesto = process.argv.includes('--dist')
    ? JSON.parse(readFileSync(`dist${LASTMOD_PATH}`, 'utf8'))
    : await (await fetch(`${site}${LASTMOD_PATH}`, { cache: 'no-store' })).json();
  if (manifiesto.sinAnterior) {
    console.log('IndexNow: esta subida no tuvo con qué compararse (no había manifiesto publicado); no se avisa nada.');
    process.exit(0);
  }
  urls = [...(manifiesto.cambios ?? []), ...(manifiesto.salieron ?? [])].map((ruta) => `${site}${ruta}`);
}
if (urls.length === 0) {
  console.log('IndexNow: no hay nada nuevo, cambiado ni borrado; no se avisa nada.');
  process.exit(0);
}

// IndexNow acepta hasta 10.000 URLs por pedido.
const lista = urls.slice(0, 10000);
const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'content-type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: new URL(site).host, key, keyLocation: `${site}/${key}.txt`, urlList: lista }),
});
console.log(`IndexNow: ${lista.length} URLs → ${res.status} ${res.statusText}`);
// 200 y 202 son "recibido". 429 es "frená" y 403 o 422 son clave o URLs rechazadas: se avisan como falla (SEO-02).
if (res.status >= 300) {
  console.log(`::warning::IndexNow respondió ${res.status} ${res.statusText}: el aviso no se tomó.`);
  process.exit(1);
}
