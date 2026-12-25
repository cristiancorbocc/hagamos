import { safeDownload } from 'file:///C:/HAGAMOS_Paquete_Claude_v1.4/.claude/worktrees/instagram-account-recovery-chat-9ec435/scripts/lib/media-safety.mjs';
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
const H={headers:{'User-Agent':'chehagamos-media/1.0'}},zz=m=>new Promise(r=>setTimeout(r,m));const l=JSON.parse(readFileSync('lista.json'));
if(!l.wt2){const p=Object.values((await(await fetch('https://commons.wikimedia.org/w/api.php?'+new URLSearchParams({action:'query',titles:'File:Buenos Aires - San Telmo - La Casa Mínima.jpg',prop:'imageinfo',iiprop:'url|size|extmetadata',iiextmetadatafilter:'LicenseShortName|Artist',iiurlwidth:'330',format:'json'}),H)).json()).query.pages)[0],i=p.imageinfo[0];l.wt2={file:p.title.slice(5),w:i.width,h:i.height,url:i.url,thumb:i.thumburl,autor:i.extmetadata.Artist.value.replace(/<[^>]+>/g,'').trim(),licencia:i.extmetadata.LicenseShortName.value};writeFileSync('lista.json',JSON.stringify(l,null,1));}
let cola=(process.argv.slice(2).join(' ')||'wt2 fa maf mac pl11 pl12 x21 vista cong plano pa7 pa4 pa1 pa8 mk14 mk5 mk11 mk7 fe1 fe2 fe3 le5 le11 mhn1 belg x12 ct1 x16 x27 mk4 x14 x5 x20 st8 x18 st4 pl3 pl1 pl7 pl9 cind st13 mosq dm sm2 x11 le4 le7 mhn3 mhn2').split(' ');
const cred=existsSync('creditos.json')?JSON.parse(readFileSync('creditos.json')):{};const fin=Date.now()+20*60e3;
while(cola.length&&Date.now()<fin){const k=cola.shift(),v=l[k],f=`crudas/${k}.jpg`;
 if(!existsSync(f)){const u=v.url.split('?')[0];const m=u.match(/commons\/(\w\/\w\w)\/(.+)$/);const url=v.w>1920?`https://upload.wikimedia.org/wikipedia/commons/thumb/${m[1]}/${m[2]}/1920px-${m[2]}`:u;
  try{const{buf}=await safeDownload(url,H);writeFileSync(f,buf);console.log('ok',k);await zz(7000);}catch(x){console.log('no',k,x.message.slice(0,50));cola.push(k);await zz(30000);continue;}}
 cred[k]={file:v.file,autor:v.autor,licencia:v.licencia};writeFileSync('creditos.json',JSON.stringify(cred,null,1));}
console.log('faltan',cola.join(' ')||'ninguna');
