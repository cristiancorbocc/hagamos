// TEMPORAL: hojas de contacto del banco para mirar fotos una por una.
import sharp from 'sharp'; import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
const fotos=JSON.parse(readFileSync('content/social/banco/commons.json','utf8')).fotos;
const UA={'User-Agent':'chehagamos-media/1.0 (banco de fotos libres)'};
const VIEJA=/\b(1[89]\d\d|19[0-9]\d)\b|panorama/i;
const lista=JSON.parse(readFileSync('.github/prueba/lista.json','utf8'));
const sel=lista.length?lista.map(file=>({file})):fotos.filter(f=>f.apto===undefined&&!VIEJA.test(f.file)&&(f.calidad>0||f.lugar||(f.vertical&&Math.min(f.w,f.h)>=2000&&f.barrio))).slice(0,576);
mkdirSync('sale',{recursive:true});
const urls={};
for(let i=0;i<sel.length;i+=50){const t=sel.slice(i,i+50).map(f=>'File:'+f.file).join('|');
 for(let n=0;n<5;n++){try{const r=await fetch('https://commons.wikimedia.org/w/api.php',{method:'POST',headers:{...UA,'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({action:'query',format:'json',formatversion:'2',prop:'imageinfo',iiprop:'url',iiurlwidth:'330',titles:t})});const j=await r.json();const norm=Object.fromEntries((j.query.normalized??[]).map(x=>[x.to,x.from]));
  for(const p of j.query.pages)if(p.imageinfo)urls[(norm[p.title]??p.title).replace(/^File:/,'')]=p.imageinfo[0].thumburl;break;}catch(e){await new Promise(r=>setTimeout(r,3000*(n+1)))}}}
const W=8,H=6,cw=240,ch=230,N=W*H;const idx=[];
async function mini(f,i){let b=null;for(let n=0;n<4&&!b;n++){try{const r=await fetch(urls[f.file],{headers:UA});if(!r.ok)throw 0;b=Buffer.from(await r.arrayBuffer())}catch{await new Promise(r=>setTimeout(r,1500*(n+1)))}}
 const base=sharp({create:{width:cw,height:ch,channels:3,background:'#222'}});const capas=[];
 if(b)capas.push({input:await sharp(b).resize(cw-4,ch-24,{fit:'contain',background:'#222'}).toBuffer(),left:2,top:2});
 capas.push({input:Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${cw}" height="22"><text x="4" y="17" font-family="DejaVu Sans" font-size="16" fill="#ff0">${i}</text></svg>`),left:0,top:ch-22});
 return base.composite(capas).png().toBuffer();}
for(let p=0;p*N<sel.length;p++){const lote=sel.slice(p*N,(p+1)*N);const ims=[];for(let k=0;k<lote.length;k+=8)ims.push(...await Promise.all(lote.slice(k,k+8).map((f,j)=>mini(f,p*N+k+j))));
 await sharp({create:{width:W*cw,height:H*ch,channels:3,background:'#000'}}).composite(ims.map((input,k)=>({input,left:(k%W)*cw,top:Math.floor(k/W)*ch}))).jpeg({quality:82}).toFile(`sale/hoja-${String(p).padStart(2,'0')}.jpg`);}
sel.forEach((f,i)=>idx.push([i,f.file,f.lugar??f.barrio??f.tema]));writeFileSync('sale/indice.json',JSON.stringify(idx));console.log(sel.length,Object.keys(urls).length);
