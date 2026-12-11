// Arma los tiempos del video con la voz nueva (9 bloques: sin la escena de la IA y con el final "Ahora ya sabés").
// Copia de la lógica de scripts/social/presentacion.mjs (datos y dominio), sin importar ese archivo porque se ejecuta solo.
// Uso: node datos-nuevos.mjs <carpeta con voz.bloques.json y voz.palabras.json> → escribe <carpeta>/datos.json
import fs from 'node:fs';
import { frases } from '../../../../../scripts/social/voz.mjs';
const dir = process.argv[2] ?? 'voz-nueva';
const bloques = JSON.parse(fs.readFileSync(`${dir}/voz.bloques.json`, 'utf8'));
const palabras = JSON.parse(fs.readFileSync(`${dir}/voz.palabras.json`, 'utf8'));
function dominio(ps) {
  const out = [];
  for (let i = 0; i < ps.length; i++) {
    const [a, b, c] = ps.slice(i, i + 3);
    if (/^chehagamos$/i.test(a?.w) && /^punto$/i.test(b?.w) && /^com\W*$/i.test(c?.w ?? '')) { out.push({ w: `chehagamos.com${c.w.slice(3)}`, t0: a.t0, t1: c.t1 }); i += 2; } else out.push(ps[i]);
  }
  return out;
}
const total = Math.round((bloques.at(-1).hasta + 1.6) * 100) / 100;
const escenas = bloques.map((b, i) => ({ desde: i === 0 ? 0 : b.desde - 0.15 }));
const pal = dominio(palabras);
const dom = pal.find((p) => /^chehagamos\.com/i.test(p.w));
const fr0 = frases(pal);
// "Buenos Aires" no se parte en dos subtítulos
for (let i = 0; i < fr0.length - 1; i++) if (/^Buenos$/.test(fr0[i].palabras.at(-1).w)) { fr0[i].palabras.push(...fr0[i + 1].palabras); fr0[i].hasta = fr0[i + 1].hasta; fr0.splice(i + 1, 1); }
const fr = fr0.map((f) => ({ desde: f.desde, hasta: f.hasta, texto: f.palabras.map((p) => p.w).join(' ') }));
const datos = { escenas, frases: fr, total, dom: dom ? { t0: dom.t0, t1: dom.t1 } : null, palabras: pal };
fs.writeFileSync(`${dir}/datos.json`, JSON.stringify(datos, null, 1));
console.log(`bloques ${bloques.length}, total ${total}, dominio ${dom?.t0}`);
console.log(fr.map((f) => `${f.desde.toFixed(2)} ${f.texto}`).join('\n'));
