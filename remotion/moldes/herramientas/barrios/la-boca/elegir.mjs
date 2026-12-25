import {readFileSync,writeFileSync} from 'node:fs';
const l=JSON.parse(readFileSync('lista2.json')),o={};
for(const k of 'cm1 cm2 cm4 cm5 cm6 hb1 hb4 hb6 hb7 hb9 hb11 hb18 hc1 hc2 hc4 hc5 he2 he7 qm3 qm5 qm7 qm8 qm9 qm11 qm16 qm17 qm18 bh1 bo6 bo7 bo16 ri2 st7'.split(' '))o[k]=l[k];
for(const[a,b]of Object.entries({fug:'ba3',fug2:'ba6',usi:'us18',usi2:'ui2',usi3:'ui1',bom:'bx4',bom2:'bi8',bom3:'bi5',mus1:'mu1',mus2:'mu2'}))o[a]=l[b];
const F={mqf:'WLM2013 EscuelaPdeMendoza19 (1).JPG',cam:'El caminito2 - Buenos Aires - Argentina.jpg',ban:'Pizzeria Banchero.jpg'};
const j=JSON.parse(await(await fetch('https://commons.wikimedia.org/w/api.php?'+new URLSearchParams({action:'query',titles:Object.values(F).map(x=>'File:'+x).join('|'),prop:'imageinfo',iiprop:'url|size|extmetadata',iiextmetadatafilter:'LicenseShortName|Artist',iiurlwidth:'330',format:'json'}),{headers:{'User-Agent':'chehagamos-media/1.0'}})).text());
for(const p of Object.values(j.query.pages)){const i=p.imageinfo[0],k=Object.keys(F).find(k=>'File:'+F[k]===p.title);o[k]={file:p.title.slice(5),w:i.width,h:i.height,url:i.url,thumb:i.thumburl,autor:i.extmetadata.Artist.value.replace(/<[^>]+>/g,'').trim(),licencia:i.extmetadata.LicenseShortName.value};}
writeFileSync('lista.json',JSON.stringify(o,null,1));
const usadas=new Set(['../youtube-02-gratis/public/doc/creditos.json','../youtube-03-san-telmo/public/doc/creditos.json'].flatMap(f=>{try{return Object.values(JSON.parse(readFileSync(f))).map(v=>v.file)}catch{return[]}}));
console.log(Object.keys(o).length,'repetidas',Object.entries(o).filter(([,v])=>usadas.has(v.file)).map(([k,v])=>k+' '+v.file));for(const[k,v]of Object.entries(o))if(!v.autor||v.autor.length>60)console.log(k,v.autor);
