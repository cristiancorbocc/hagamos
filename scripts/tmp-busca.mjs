import fs from 'node:fs';
import sharp from 'sharp';
import { personasSinRevisar } from './lib/personas-commons.mjs';
const UA = { 'user-agent': 'CheHagamosBot/1.0 (https://www.chehagamos.com)' };
const F = ['Wednesday Night Skate WNS NYC-2022-07-06-IMG 2483 FRD-scaled-2048.jpg', 'Rollerbladers pari roller 2.jpg', 'Rollerbladers pari roller 1.jpg', 'Bladenight3.JPG', 'Bladenight1.JPG', 'BladeNight 2023.jpg', 'Ball pit.jpg', 'Inside The Queens’ Lantern (31346799007).jpg', 'Bunny Wabbits (26218859322).jpg', 'El Zanjón.jpg', 'EL ZANJON.jpg'];
const r = await (await fetch(`https://commons.wikimedia.org/w/api.php?${new URLSearchParams({ format: 'json', action: 'query', titles: F.map((f) => `File:${f}`).join('|'), prop: 'imageinfo', iiprop: 'url|extmetadata|size', iiurlwidth: '1280' })}`, { headers: UA })).json();
const log = [];
for (const p of Object.values(r.query.pages)) {
  const i = p.imageinfo?.[0]; if (!i) { log.push(`no: ${p.title}`); continue; }
  const n = F.indexOf(p.title.replace(/^File:/, '')); const b = Buffer.from(await (await fetch(i.thumburl, { headers: UA })).arrayBuffer());
  await sharp(b).rotate().jpeg({ quality: 82 }).toFile(`tmp-busca/g${n}.jpg`);
  await sharp(b).rotate().resize(640, 400, { fit: 'cover', position: 'attention' }).webp({ quality: 62 }).toFile(`tmp-busca/c${n}.webp`);
  log.push(`${n} ${p.title} | ${(i.extmetadata?.ImageDescription?.value ?? '').replace(/<[^>]+>/g, '').slice(0, 300)}`);
  await new Promise((x) => setTimeout(x, 400));
}
log.push(JSON.stringify([...(await personasSinRevisar(F)).entries()]));
fs.writeFileSync('tmp-busca/detalle.txt', log.join('\n'));
