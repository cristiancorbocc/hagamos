// por categorías de Commons (la búsqueda por texto suele estar saturada); guarda de a poco
import {writeFileSync,readFileSync,existsSync} from 'node:fs';
const zz=m=>new Promise(r=>setTimeout(r,m)),H={headers:{'User-Agent':'chehagamos-media/1.0'}};const out=existsSync('lista2.json')?JSON.parse(readFileSync('lista2.json')):{};
const C={bx:'Exterior of La Bombonera',bi:'Interior of La Bombonera',bh:'Aerial photographs of La Bombonera',bz:'La Bombonera in 2018',mb:'Benito Quinquela Martín Museum',mc:'Museo Quinquela Martín'};
const hist=['hc','hb','he','qm','fi','hj','bo'];
for(const[k,c]of Object.entries(C)){if(Object.keys(out).some(q=>q.startsWith(k)))continue;let j;
 for(let i=0;i<8;i++){const x=await(await fetch('https://commons.wikimedia.org/w/api.php?'+new URLSearchParams({action:'query',generator:'categorymembers',gcmtitle:'Category:'+c,gcmtype:'file',gcmlimit:'90',prop:'imageinfo',iiprop:'url|size|extmetadata',iiextmetadatafilter:'LicenseShortName|Artist',iiurlwidth:'330',format:'json'}),H)).text();if(x[0]==='{'){j=JSON.parse(x);if(!j.error)break;j=0;}await zz(9000);}
 let m=0;for(const p of Object.values(j?.query?.pages??{})){const i=p.imageinfo?.[0],h=hist.includes(k);if(!i||!/\.(jpe?g|png)$/i.test(p.title)||i.width<(h?600:1600)||(!h&&i.width<i.height)||Object.values(out).some(o=>o.file===p.title.slice(5)))continue;if(++m>18)break;
 out[k+m]={file:p.title.slice(5),w:i.width,h:i.height,thumb:i.thumburl,url:i.url,autor:(i.extmetadata.Artist?.value||'').replace(/<[^>]+>/g,'').trim(),licencia:i.extmetadata.LicenseShortName?.value};}
 writeFileSync('lista2.json',JSON.stringify(out,null,1));console.log(k,j?m:'SIN RESPUESTA');
 for(const[q,v]of Object.entries(out)){if(!q.startsWith(k)||existsSync(`prev/${q}.jpg`))continue;for(let i=0;i<4;i++){const r=await fetch(v.thumb,H);if(r.ok){writeFileSync(`prev/${q}.jpg`,Buffer.from(await r.arrayBuffer()));break;}await zz(5000);}await zz(200);}
 await zz(2500);}
console.log('LISTO',Object.keys(out).length);
