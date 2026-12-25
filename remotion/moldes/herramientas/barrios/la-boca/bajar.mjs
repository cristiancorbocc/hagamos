import { safeDownload } from 'file:///C:/HAGAMOS_Paquete_Claude_v1.4/.claude/worktrees/instagram-account-recovery-chat-9ec435/scripts/lib/media-safety.mjs';
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
const H={headers:{'User-Agent':'chehagamos-media/1.0'}},zz=m=>new Promise(r=>setTimeout(r,m));const l=JSON.parse(readFileSync('lista.json'));
let cola=(process.argv.slice(2).join(' ')||Object.keys(l).join(' ')).split(' ');
const cred=existsSync('creditos.json')?JSON.parse(readFileSync('creditos.json')):{};const fin=Date.now()+20*60e3;
while(cola.length&&Date.now()<fin){const k=cola.shift(),v=l[k],f=`crudas/${k}.jpg`;
 if(!existsSync(f)){const u=v.url.split('?')[0];const m=u.match(/commons\/(\w\/\w\w)\/(.+)$/);const an=v.w>1920?1920:v.w>1280?1280:v.w>960?960:0;const url=an?`https://upload.wikimedia.org/wikipedia/commons/thumb/${m[1]}/${m[2]}/${an}px-${m[2]}`:u;
  try{const{buf}=await safeDownload(url,H);writeFileSync(f,buf);console.log('ok',k);await zz(7000);}catch(x){console.log('no',k,x.message.slice(0,50));cola.push(k);await zz(30000);continue;}}
 cred[k]={file:v.file,autor:v.autor,licencia:v.licencia};writeFileSync('creditos.json',JSON.stringify(cred,null,1));}
console.log('faltan',cola.join(' ')||'ninguna');
