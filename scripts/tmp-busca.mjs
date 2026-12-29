import fs from 'node:fs';
import sharp from 'sharp';
const UA = { 'user-agent': 'CheHagamosBot/1.0 (https://www.chehagamos.com)' };
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const Q = {
  patin: ['Wednesday Night Skate', 'BladeNight', 'Friday Night Skate inline', 'Rollerblade night street', 'Pari Roller', 'Skate Night Berlin', 'Blade Night München', 'Inline skating event city night', 'roller night', 'patinadores noche ciudad', 'Rollers et Coquillages', 'incategory:"Inline skating events"', 'incategory:"Night skating"', 'incategory:"Inline skaters"', 'inline skates street crowd'],
  blow: ['Balloon Museum', 'inflatable art installation', 'inflatable sculpture museum', 'ball pit installation', 'ball pit adults', 'inflatable installation light', 'incategory:"Inflatable art"', 'incategory:"Inflatable sculptures"', 'incategory:"Ball pits"', 'balloons art installation museum', 'Balloon Museum Pop Air', 'Luminarium Architects of Air', 'inflatable balloons exhibition room', 'giant inflatable balls exhibition', 'arte inflable'],
  zanjon: ['Zanjón de Granados', 'El Zanjón San Telmo', 'túneles San Telmo Buenos Aires', 'incategory:"El Zanjón"'],
  buzon: ['El Viejo Buzón Caballito', 'buzón rojo Buenos Aires', 'buzón Correo Argentino', 'buzones Buenos Aires'],
};
for (const [k, qs] of Object.entries(Q)) {
  const vistos = new Map();
  for (const q of qs) {
    try {
      const r = await (await fetch(`https://commons.wikimedia.org/w/api.php?${new URLSearchParams({ format: 'json', action: 'query', generator: 'search', gsrnamespace: '6', gsrlimit: '40', gsrsearch: `${q} filetype:bitmap`, prop: 'imageinfo', iiprop: 'url|extmetadata|size', iiurlwidth: '500' })}`, { headers: UA })).json();
      for (const p of Object.values(r.query?.pages ?? {}).sort((a, b) => a.index - b.index)) {
        const i = p.imageinfo?.[0]; if (!i || vistos.has(p.title)) continue;
        const l = i.extmetadata?.LicenseShortName?.value ?? ''; const ra = i.width / i.height;
        if (!/\.jpe?g$/i.test(p.title) || !/^(CC0|CC BY|Public domain)/i.test(l) || /NC|ND/.test(l) || i.width < 1000 || ra < 1.2 || ra > 2.2) continue;
        vistos.set(p.title, { q, l, w: i.width, h: i.height, a: (i.extmetadata?.Artist?.value ?? '').replace(/<[^>]+>/g, '').trim().slice(0, 60), d: (i.extmetadata?.DateTimeOriginal?.value ?? '').replace(/<[^>]+>/g, '').slice(0, 20), u: i.thumburl });
      }
    } catch (e) { console.log(k, q, String(e)); }
    await espera(700);
  }
  const l = [...vistos].slice(0, 120);
  const txt = [];
  for (let s = 0; s * 20 < l.length; s++) {
    const comps = [];
    for (const [j, [t, v]] of l.slice(s * 20, s * 20 + 20).entries()) {
      const n = s * 20 + j + 1; txt.push(`${n}\t${t}\t${v.w}x${v.h}\t${v.l}\t${v.a}\t${v.d}\t${v.q}`);
      try {
        const b = Buffer.from(await (await fetch(v.u, { headers: UA })).arrayBuffer());
        const x = (j % 5) * 400, y = Math.floor(j / 5) * 275;
        comps.push({ input: await sharp(b).rotate().resize(400, 250, { fit: 'cover', position: 'attention' }).toBuffer(), left: x, top: y });
        comps.push({ input: Buffer.from(`<svg width="400" height="25"><rect width="100%" height="100%" fill="white"/><text x="4" y="19" font-size="18" font-family="Arial">${n}</text></svg>`), left: x, top: y + 250 });
      } catch (e) { console.log(t, String(e)); }
      await espera(250);
    }
    await sharp({ create: { width: 2000, height: 1100, channels: 3, background: 'white' } }).composite(comps).jpeg({ quality: 75 }).toFile(`tmp-busca/${k}-${s + 1}.jpg`);
  }
  fs.writeFileSync(`tmp-busca/${k}.txt`, txt.join('\n'));
  console.log(k, l.length);
}
