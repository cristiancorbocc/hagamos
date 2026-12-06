// Avisa a los buscadores que usan IndexNow (Bing, Yandex, Seznam, Naver…) qué páginas tiene el sitio.
// Lee el sitemap publicado y manda todas las URLs. Google no usa IndexNow: para Google está el sitemap
// (robots.txt lo anuncia) y Search Console.
// Uso: node scripts/indexnow.mjs   (lo corre .github/workflows/buscadores.yml)
//      node scripts/indexnow.mjs --dist   usa dist/sitemap.xml del build recién hecho (agenda-diaria.yml)
import { readFileSync } from 'node:fs';

const site = 'https://www.chehagamos.com';
const key = /INDEXNOW_KEY = '([0-9a-f]{32})'/.exec(readFileSync('src/config/site.ts', 'utf8'))?.[1];
if (!key) throw new Error('No encontré INDEXNOW_KEY en src/config/site.ts');

const keyRes = await fetch(`${site}/${key}.txt`);
if (!keyRes.ok || (await keyRes.text()).trim() !== key) {
  console.log(`::warning::La clave de IndexNow todavía no está publicada en ${site}/${key}.txt; se reintenta en la próxima corrida.`);
  process.exit(0);
}

const sitemap = await (await fetch(`${site}/sitemap.xml`)).text();
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
if (urls.length === 0) {
  console.log('::warning::El sitemap no tiene URLs (¿indexación apagada?).');
  process.exit(0);
}

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'content-type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: new URL(site).host, key, keyLocation: `${site}/${key}.txt`, urlList: urls }),
});
console.log(`IndexNow: ${urls.length} URLs → ${res.status} ${res.statusText}`);
if (res.status >= 400 && res.status !== 429) process.exit(1);
