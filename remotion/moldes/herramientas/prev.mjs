import { safeDownload } from 'file:///C:/HAGAMOS_Paquete_Claude_v1.4/.claude/worktrees/che-content-strategy-08fb12/scripts/lib/media-safety.mjs';
import { writeFileSync } from 'node:fs';
const UA = { 'User-Agent': 'chehagamos-media/1.0' };
const [dir, ancho, ...files] = process.argv.slice(2);
let n = 0;
for (const f of files) {
  const r = await (await fetch(`https://commons.wikimedia.org/w/api.php?action=query&titles=${encodeURIComponent('File:' + f)}&prop=imageinfo&iiprop=url|size&iiurlwidth=${ancho}&format=json`, { headers: UA })).json();
  const i = Object.values(r.query.pages)[0].imageinfo[0];
  const u = i.width > Number(ancho) ? i.thumburl : i.url;
  const { buf } = await safeDownload(u, { headers: UA });
  const name = `${dir}/${process.env.PREF || 'p'}${n++}.jpg`; writeFileSync(name, buf); console.log(name, f, i.width, i.height);
}
